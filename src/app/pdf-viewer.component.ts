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
  
    try {
      const pdf = await pdfjsLib.getDocument({ data: this.pdfData }).promise;
      const page = await pdf.getPage(1);
      const viewport = page.getViewport({ scale: 1.5 });
  
      canvas.width = viewport.width;
      canvas.height = viewport.height;
  
      const renderContext = {
        canvasContext: context,
        viewport: viewport
      };
  
      const renderTask = page.render(renderContext);
      await renderTask.promise;
  
      console.log('Rendering complete');
      this.isLoading = false;
    } catch (error) {
      console.error('Error loading PDF:', error);
      this.isLoading = false;
    }
  }
}