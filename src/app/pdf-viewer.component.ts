import { Component, ViewChild, ElementRef, inject, OnInit } from '@angular/core';
import * as pdfjsLib from 'pdfjs-dist';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { CommonModule } from '@angular/common';
import { PDFDocument } from 'pdf-lib';
import { OverlayImageComponent } from "./overlay-image.component";
import { OverlayItemsService } from '../services/overlay-items.service';
import { OverlayItem } from '../models/overlay-item.model';
import { ActionsComponent } from "./actions.component";
import { PdfService } from '../services/pdf.service';
import { map, Observable, of, tap } from 'rxjs';
import { UploadedFile } from '../models/uploaded-file.model';
import { Router } from '@angular/router';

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
      
      @if(uploadedFile$ | async; as pdfFile) {
        @if(overlayItems$ | async; as items) {
          <app-actions 
            [items]="items" 
            [pdfName]="pdfFile.name"
            [scale]="scale"
            [pdfDoc]="pdfDoc" />
        }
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
export class PdfViewerComponent implements OnInit {
  overlayItems$ = inject(OverlayItemsService).overlayItems;
  pdfFile$ = inject(PdfService).pdfFile;

  router = inject(Router);
  @ViewChild('pdfCanvas', { static: true }) pdfCanvas!: ElementRef<HTMLCanvasElement>;

  scale = 2;
  isLoading = false;
  items: OverlayItem[] = [];

  canvasRect!: DOMRect;
  pdfDoc: PDFDocument | null = null;
  pdfRef: any | null = null;
  uploadedFile$: Observable<UploadedFile | null> = of(null);

  constructor() {
    (pdfjsLib as any).GlobalWorkerOptions.workerSrc = 'assets/pdfjs/pdf.worker.mjs';
  }

  ngOnInit() {
    this.isLoading = true;

    // this.pdfFile$.subscribe(pdfFile => {
    //   this.loadPdf(pdfFile!.data);
    // });   
    
    this.uploadedFile$ = this.pdfFile$.pipe(
      tap(pdfFile => 
        pdfFile === null ? 
          this.router.navigate(['']) : 
          this.loadPdf(pdfFile!.data)
      ))
  }

  async loadPdf(pdfData: Uint8Array) {
    this.pdfDoc = await PDFDocument.load(pdfData, { ignoreEncryption: true });

    const canvas = this.pdfCanvas.nativeElement;
    const context = canvas.getContext('2d')!;
    // context.clearRect(0, 0, canvas.width, canvas.height)

    pdfjsLib.getDocument({ data: pdfData }).promise.then((pdf: any) => {
      console.log('pdf loaded');
      this.pdfRef = pdf;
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
          console.log('pdf rendered');
          this.isLoading = false;
          // this.canvasRect = this.pdfCanvas.nativeElement.getBoundingClientRect();
          
          // console.log('canvas page:', this.canvasRect.height, this.canvasRect.width);
        });
      });
    });
  }

  // Pulizia nel caso di navigazione via dal componente
  ngOnDestroy() {
    if (this.pdfRef) {
      this.pdfDoc = null;
      this.pdfRef.destroy();  // Libera il worker e le risorse
    }
  }
}
