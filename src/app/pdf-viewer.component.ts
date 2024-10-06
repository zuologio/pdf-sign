import { Component, ViewChild, ElementRef, Input, OnChanges } from '@angular/core';
import * as pdfjsLib from 'pdfjs-dist';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { PDFDocument } from 'pdf-lib';

@Component({
  selector: 'app-pdf-viewer',
  standalone: true,
  imports: [
    MatProgressBarModule, 
    CommonModule,
    MatButtonModule,
    MatIconModule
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

          <img
            id="signatureImg"
            #signatureImg
            src="assets/signature.png"
            class="draggable-signature"
            [ngStyle]="{ top: signaturePosition.top + 'px', left: signaturePosition.left + 'px' }"
            draggable="true"
            (dragstart)="onDragStart($event)"
            (dragend)="onDragEnd($event)"
          />
        </div>
        <!-- <div style="padding: 20px;">
          <button type="button" mat-fab (click)="addSignatureToPDF()">
              <mat-icon>download</mat-icon>
            </button>
        </div> -->
      </div>
    </div>
  `,
  styles: [`  
    #pdf-canvas {
      // margin: 20px;
      // border: 10px solid #ccc;
      // border-radius: 10px;
      position: relative;
      display: inline-block;
      background-color: #ccc;
    }

    #signatureImg {
      border: 1px dashed #ccc;
    }

    canvas {
      display: block;
      width: 100%;
      height: auto;
    }

    .draggable-signature {
      position: absolute;
      cursor: grab; 
    }

    .draggable-signature:active {
      cursor: grabbing;
      opacity: 0.8; 
    }
  `]
})
export class PdfViewerComponent implements OnChanges {
  @Input() pdfData!: Uint8Array;
  @Input() pdfName!: string;

  @ViewChild('pdfCanvas', { static: true }) pdfCanvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild('signatureImg', { static: true }) signatureImg!: ElementRef<HTMLImageElement>;

  scale = 2;
  isLoading = false;
  signaturePosition = { top: 0, left: 0 };

  canvasRect!: DOMRect;
  private offsetX = 0;
  private offsetY = 0;
  private isDragging = false;
  pdfDoc: PDFDocument | null = null;

  constructor() {
    (pdfjsLib as any).GlobalWorkerOptions.workerSrc = 'assets/pdfjs/pdf.worker.mjs';
  }

  ngOnChanges() {
    this.isLoading = true;
    this.loadPdf();
  }

  async loadPdf() {
    this.pdfDoc = await PDFDocument.load(this.pdfData);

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

  onDragStart(event: DragEvent) {
    const rect = this.signatureImg.nativeElement.getBoundingClientRect();
    this.offsetX = event.clientX - rect.left;
    this.offsetY = event.clientY - rect.top;
    this.isDragging = true;
  }

  onDragEnd(event: DragEvent) {
    if (this.isDragging) {
      const rect = this.pdfCanvas.nativeElement.getBoundingClientRect();

      // Calculate the final position of the signature relative to the canvas
      this.signaturePosition.top = event.clientY - rect.top - this.offsetY;
      this.signaturePosition.left = event.clientX - rect.left - this.offsetX;

      this.isDragging = false;

      console.log('canvas signature coords:', this.signaturePosition);
    }
  }

  async addSignatureToPDF():Promise<void> {
    const page = this.pdfDoc!.getPage(0);

    console.log('pdf lib page: ', page.getHeight(), page.getWidth());

    const pngImageBytes = await fetch('assets/signature.png').then(res => res.arrayBuffer());
    const pngImage = await this.pdfDoc!.embedPng(pngImageBytes);

    const x = this.signaturePosition.left / this.scale;
    const y = page.getHeight() - (this.signaturePosition.top / this.scale) - (this.signatureImg.nativeElement.height / this.scale);
    console.log('pdf lib page coords:', x, y);
    page.drawImage(pngImage, {
      x: x,
      y: y,
      width: this.signatureImg.nativeElement.width / this.scale,
      height: this.signatureImg.nativeElement.height / this.scale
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
