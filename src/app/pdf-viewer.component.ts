import { Component, ViewChild, ElementRef, Input, OnChanges, inject } from '@angular/core';
import * as pdfjsLib from 'pdfjs-dist';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { CommonModule } from '@angular/common';
import { PDFDocument } from 'pdf-lib';
import { OverlayImageComponent } from "./overlay-image.component";
import { OverlayItemsService } from './overlay-items.service';
import { OverlayItem } from '../models/overlay-item.model';
import { ActionsComponent } from "./actions.component";

@Component({
  selector: 'app-pdf-viewer',
  standalone: true,
  imports: [
    MatProgressBarModule,
    CommonModule,
    OverlayImageComponent,
    ActionsComponent
],
  template: `
    <div style="display: flex; flex-direction: column; align-items: center;">
      @if(isLoading) {
        <mat-progress-bar mode="indeterminate"></mat-progress-bar>
      }
      
      @if(overlayItems$ | async; as items) {
        <app-actions 
          [items]="items" 
          [pdfName]="pdfName"
          [scale]="scale"
          [pdfDoc]="pdfDoc" />
      }
      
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

  overlayItems$ = inject(OverlayItemsService).overlayItems;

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
}
