import { Component, ViewChild, ElementRef, Input, OnChanges, AfterViewInit } from '@angular/core';
import * as pdfjsLib from 'pdfjs-dist';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { PDFDocument } from 'pdf-lib';
import interact from 'interactjs';
import { OverlayImageComponent } from "./overlay-image.component";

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

          <!-- <img
            id="signatureImg"
            #signatureImg
            src="assets/signature.png"
            class="draggable-signature"
            style="top: 0px; left: 0px;"
          /> -->
          <app-overlay-image></app-overlay-image>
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

    // #signatureImg {
    //   border: 1px dashed #ccc;
    // }

    canvas {
      display: block;
      width: 100%;
      height: auto;
    }

    // .draggable-signature {
    //   position: absolute;
    //   cursor: grab; 
    // }

    // .draggable-signature:active {
    //   cursor: grabbing;
    //   opacity: 0.8; 
    // }
  `]
})
export class PdfViewerComponent implements OnChanges {
  @Input() pdfData!: Uint8Array;
  @Input() pdfName!: string;

  @ViewChild('pdfCanvas', { static: true }) pdfCanvas!: ElementRef<HTMLCanvasElement>;
  //@ViewChild('signatureImg', { static: true }) signatureImg!: ElementRef<HTMLImageElement>;

  scale = 2;
  isLoading = false;

  canvasRect!: DOMRect;
  pdfDoc: PDFDocument | null = null;
  // signatureImgX = 0;
  // signatureImgY = 0;

  constructor() {
    (pdfjsLib as any).GlobalWorkerOptions.workerSrc = 'assets/pdfjs/pdf.worker.mjs';
  }

  ngOnChanges() {
    this.isLoading = true;
    this.loadPdf();
  }

  // ngAfterViewInit() {
  //     interact(this.signatureImg.nativeElement).resizable({
  //       edges: { left: true, right: true, bottom: true, top: true },
  //       listeners: {
  //           move(event) {
  //           const { target } = event;
  //           let x = (parseFloat(target.getAttribute('data-x')) || 0);
  //           let y = (parseFloat(target.getAttribute('data-y')) || 0);

  //           // Maintain aspect ratio
  //           const aspectRatio = target.naturalWidth / target.naturalHeight;
  //           const newWidth = event.rect.width;
  //           const newHeight = newWidth / aspectRatio;

  //           // Update the element's style
  //           target.style.width = `${newWidth}px`;
  //           target.style.height = `${newHeight}px`;

  //           // Translate when resizing from top or left edges
  //           x += event.deltaRect.left;
  //           y += event.deltaRect.top;

  //           target.style.transform = `translate(${x}px, ${y}px)`;

  //           target.setAttribute('data-x', x.toString());
  //           target.setAttribute('data-y', y.toString());
  //           }
  //       }, modifiers: [
  //         // keep the edges inside the parent
  //         interact.modifiers.restrictEdges({
  //           outer: 'parent'
  //         }),

  //         // minimum size
  //         interact.modifiers.restrictSize({
  //           min: { width: 100, height: 50 }
  //         })
  //       ],

  //       inertia: true
  //     }).draggable({
  //   listeners: { move: this.dragMoveListener.bind(this) },
  //   inertia: true,
  //   modifiers: [
  //     interact.modifiers.restrictRect({
  //           restriction: 'parent',
  //           endOnly: true
  //         })
  //       ]
  //     });
  //   }

  // dragMoveListener(event: any) {
  //   const target = event.target;
  //   const x = (parseFloat(target.getAttribute('data-x')) || 0) + event.dx;
  //   const y = (parseFloat(target.getAttribute('data-y')) || 0) + event.dy;

  //   target.style.transform = `translate(${x}px, ${y}px)`;
  //   target.setAttribute('data-x', x.toString());
  //   target.setAttribute('data-y', y.toString());

  //   // console.log('dragging:', x, y);
  //   this.signatureImgX = x;
  //   this.signatureImgY = y;
  // }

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

    const pngImageBytes = await fetch('assets/signature.png').then(res => res.arrayBuffer());
    const pngImage = await this.pdfDoc!.embedPng(pngImageBytes);

    // const x = this.signatureImgX / this.scale;
    // const y = page.getHeight() - (this.signatureImgY / this.scale) - (this.signatureImg.nativeElement.height / this.scale);
    // console.log('pdf lib page coords:', x, y);
    // page.drawImage(pngImage, {
    //   x: x,
    //   y: y,
    //   width: this.signatureImg.nativeElement.width / this.scale,
    //   height: this.signatureImg.nativeElement.height / this.scale
    // });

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
