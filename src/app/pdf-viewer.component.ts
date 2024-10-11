import { Component, ViewChild, ElementRef, Input, OnChanges, inject } from '@angular/core';
import * as pdfjsLib from 'pdfjs-dist';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { PDFDocument } from 'pdf-lib';
import { OverlayImageComponent } from "./overlay-image.component";
import { OverlayItemsService } from './overlay-items.service';
import { map, tap } from 'rxjs';
import { OverlayItem } from '../models/overlay-item.model';

@Component({
  selector: 'app-pdf-viewer',
  standalone: true,
  imports: [
    MatProgressBarModule,
    CommonModule,
    MatButtonModule,
    MatIconModule,
    OverlayImageComponent
],
  template: `
    <div style="display: flex; flex-direction: column; align-items: center;">
      @if(isLoading) {
        <mat-progress-bar mode="indeterminate"></mat-progress-bar>
      }
      <div style="padding: 20px;">
        <button type="button" mat-fab (click)="addSignatureToPDF()">
          <mat-icon>download</mat-icon>
        </button>
      </div>
      <div style="display: flex; flex-direction: row">
        <div id="pdf-canvas">
          <canvas #pdfCanvas></canvas>

          @if(overlayItems$ | async; as items) {
            @for(item of items; track item) {
              <app-overlay-image [item]="item" />
            }
          }
        </div>
      
      </div>
    </div>
  `,
  styles: [`  
    #pdf-canvas {
      position: relative;
      display: inline-block;
      background-color: #ccc;
    }

    canvas {
      display: block;
      width: 100%;
      height: auto;
    }
  `]
})
export class PdfViewerComponent implements OnChanges {
  @Input() pdfData!: Uint8Array;
  @Input() pdfName!: string;

  overlayItems$ = inject(OverlayItemsService).overlayItems.pipe(tap(i=> {
    this.items = i;
    // console.log('overlay items:', i);
  }));

  @ViewChild('pdfCanvas', { static: true }) pdfCanvas!: ElementRef<HTMLCanvasElement>;

  scale = 2;
  isLoading = false;
  items: OverlayItem[] = [];

  canvasRect!: DOMRect;
  pdfDoc: PDFDocument | null = null;

  constructor() {
    (pdfjsLib as any).GlobalWorkerOptions.workerSrc = 'assets/pdfjs/pdf.worker.mjs';
  }

  ngOnChanges() {
    this.isLoading = true;
    this.loadPdf();
  }

  async loadPdf() {
    this.pdfDoc = await PDFDocument.load(this.pdfData, { ignoreEncryption: true });

    const canvas = this.pdfCanvas.nativeElement;
    const context = canvas.getContext('2d')!;
    // context.clearRect(0, 0, canvas.width, canvas.height)

    pdfjsLib.getDocument({ data: this.pdfData }).promise.then((pdf: any) => {
      pdf.getPage(1).then((page: any) => {
        
        const viewport = page.getViewport({ scale: this.scale }); // scale: 1.5 is sharper

        canvas.width = viewport.width;
        canvas.height = viewport.height;
        console.log('pdf page:', viewport.height, viewport.width);

        const renderContext = {
          canvasContext: context,
          viewport: viewport
        };
        page.render(renderContext).promise.then(() => {
          this.isLoading = false;
          this.canvasRect = this.pdfCanvas.nativeElement.getBoundingClientRect();
          
          console.log('canvas page:', this.canvasRect.height, this.canvasRect.width);
        });
      });
    });
  }

  async addSignatureToPDF():Promise<void> {
    const page = this.pdfDoc!.getPage(0);

    console.log('pdf lib page: ', page.getHeight(), page.getWidth());

    this.items.forEach(async i=> {      
      const pngImage = await this.pdfDoc!.embedPng(i.base64Image!);

      const x = i.x / this.scale;
      const y = page.getHeight() - (i.y / this.scale) - (i.height / this.scale);
      console.log('pdf lib page coords:', x, y);
      page.drawImage(pngImage, {
        x: x,
        y: y,
        width: i.width / this.scale,
        height: i.height / this.scale
      });
    });

    const signedPdf= await this.pdfDoc!.save();
    this.onDownload(signedPdf);
  }

  onDownload(pdfBytes: Uint8Array) {
      const filename = this.pdfName; 
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      window.URL.revokeObjectURL(url);  
  }
}
