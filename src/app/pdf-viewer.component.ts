import { Component, ViewChild, ElementRef, Input, OnChanges } from '@angular/core';
import * as pdfjsLib from 'pdfjs-dist';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { CommonModule } from '@angular/common';


@Component({
  selector: 'app-pdf-viewer',
  standalone: true,
  imports: [MatProgressBarModule, CommonModule],
  template: `
    <div style="display: flex; flex-direction: column; align-items: center;">
      @if(isLoading) {
        <mat-progress-bar mode="indeterminate"></mat-progress-bar>
      }
      <div id="pdf-canvas">
        <canvas #pdfCanvas></canvas>

        <img
          #signatureImg
          src="assets/signature.png"
          class="draggable-signature"
          [ngStyle]="{ top: signaturePosition.top + 'px', left: signaturePosition.left + 'px' }"
          draggable="true"
          (dragstart)="onDragStart($event)"
          (dragend)="onDragEnd($event)"
          style="position: absolute; width: 150px; height: auto;"
        />
      </div>
    </div>
  `,
  styles: [`  
    #pdf-canvas {
      padding: 20px;
      margin: 20px;
      border: 1px solid #ccc;
      border-radius: 10px;
      width: 920px;
      position: relative;
      display: inline-block;
    }

    canvas {
      display: block;
      width: 100%;
      height: auto;
    }

    .draggable-signature {
      position: absolute;
      cursor: grab; 
      width: 150px; 
      height: auto;
    }

    .draggable-signature:active {
      cursor: grabbing;
      opacity: 0.8; 
    }
  `]
})
export class PdfViewerComponent implements OnChanges {
  @Input() pdfData!: Uint8Array;
  @ViewChild('pdfCanvas', { static: true }) pdfCanvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild('signatureImg', { static: true }) signatureImg!: ElementRef<HTMLImageElement>;

  isLoading = false;
   // Posizione iniziale della firma
  signaturePosition = { top: 0, left: 0 };

  canvasRect!: DOMRect;
  private offsetX = 0;
  private offsetY = 0;
  private isDragging = false;

  constructor() {
    (pdfjsLib as any).GlobalWorkerOptions.workerSrc = 'assets/pdfjs/pdf.worker.mjs';
  }

  ngOnChanges() {
    this.isLoading = true;
    this.loadPdf();
  }

  loadPdf() {
    const canvas = this.pdfCanvas.nativeElement;
    const context = canvas.getContext('2d')!;
    // context.clearRect(0, 0, canvas.width, canvas.height)

    pdfjsLib.getDocument({ data: this.pdfData }).promise.then((pdf: any) => {
      pdf.getPage(1).then((page: any) => {
        const viewport = page.getViewport({ scale: 1.5 });

        canvas.width = viewport.width;
        canvas.height = viewport.height;

        const renderContext = {
          canvasContext: context,
          viewport: viewport
        };
        page.render(renderContext).promise.then(() => {
          this.isLoading = false;
          this.canvasRect = this.pdfCanvas.nativeElement.getBoundingClientRect();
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

      console.log('Coordinate finali della firma rispetto al canvas:', this.signaturePosition);
    }
  }

  // // Funzione per inserire la firma nel PDF utilizzando pdf-lib
  // async addSignatureToPDF() {
  //   const existingPdfBytes = await fetch('assets/document.pdf').then(res => res.arrayBuffer());
  //   const pdfDoc = await PDFDocument.load(existingPdfBytes);

  //   const page = pdfDoc.getPage(0);

  //   // Carica l'immagine della firma
  //   const pngImageBytes = await fetch('assets/firma.png').then(res => res.arrayBuffer());
  //   const pngImage = await pdfDoc.embedPng(pngImageBytes);

  //   // Calcola la posizione della firma rispetto alle dimensioni PDF
  //   const x = this.signaturePosition.left;
  //   const y = page.getHeight() - this.signaturePosition.top - this.signatureImg.nativeElement.height;

  //   page.drawImage(pngImage, {
  //     x: x,
  //     y: y,
  //     width: 150, // Larghezza dell'immagine
  //     height: 50  // Altezza dell'immagine
  //   });

  //   // Salva il nuovo PDF
  //   const pdfBytes = await pdfDoc.save();
  //   this.downloadPDF(pdfBytes, 'document-signed.pdf');
  // }

  // // Funzione per scaricare il PDF firmato
  // downloadPDF(pdfBytes: Uint8Array, filename: string) {
  //   const blob = new Blob([pdfBytes], { type: 'application/pdf' });
  //   const url = window.URL.createObjectURL(blob);
  //   const a = document.createElement('a');
  //   a.href = url;
  //   a.download = filename;
  //   a.click();
  //   window.URL.revokeObjectURL(url);
  // }

}
