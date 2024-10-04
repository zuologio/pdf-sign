import { Component, ViewChild, ElementRef, Input, OnChanges } from '@angular/core';
import * as pdfjsLib from 'pdfjs-dist';
import { MatProgressBarModule } from '@angular/material/progress-bar';


@Component({
  selector: 'app-pdf-viewer',
  standalone: true,
  imports: [MatProgressBarModule],
  template: `
    @if(isLoading) {
      <mat-progress-bar mode="indeterminate"></mat-progress-bar>
    }

    <div>
      <canvas #pdfCanvas></canvas>
    </div>
  
    
  `,
  styles: [`  
    div {
      padding: 20px;
      margin: 20px;
      border: 1px solid #ccc;
      border-radius: 10px;
    }
  `]
})
export class PdfViewerComponent implements OnChanges {
  @Input() pdfData!: Uint8Array;
  @ViewChild('pdfCanvas', { static: true }) pdfCanvas!: ElementRef<HTMLCanvasElement>;

  isLoading = false;

  constructor() {
    (pdfjsLib as any).GlobalWorkerOptions.workerSrc = 'assets/pdfjs/pdf.worker.mjs';
  }


  ngOnChanges() {
    this.isLoading = true;
    this.loadPdf();
  }

  async loadPdf() {
    const canvas = this.pdfCanvas.nativeElement;
    const context = canvas.getContext('2d')!;

    pdfjsLib.getDocument({ data: this.pdfData }).promise.then((pdf: any) => {
      pdf.getPage(1).then((page: any) => {
        const viewport = page.getViewport({ scale: 1.5 });

        canvas.width = viewport.width;
        canvas.height = viewport.height;

        const renderContext = {
          canvasContext: context,
          viewport: viewport
        };
        page.render(renderContext);

        this.isLoading = false;
      });
    });
  }
}