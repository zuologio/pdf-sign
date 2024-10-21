import { Component, ViewChild, ElementRef, inject, OnInit } from '@angular/core';
import * as pdfjsLib from 'pdfjs-dist';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { CommonModule } from '@angular/common';
import { OverlayImageComponent } from "./overlay-image.component";
import { OverlayItemsService } from '../services/overlay-items.service';
import { OverlayItem } from '../models/overlay-item.model';
import { ActionsComponent } from "./actions.component";
import { PdfService } from '../services/pdf.service';
import { Observable, of, tap } from 'rxjs';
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
      <div style="display: flex; flex-direction: row">
        @if(uploadedFile$ | async; as pdfFile) {
          <app-actions style="position: sticky; top: 0; float: right;" />
        }
        <div id="pdf-canvas">
          <div style="background-color: aqua; height: 1682px; width:1192px">
            <canvas #pdfCanvas></canvas>

            @if(overlayItems$ | async; as items) {
              @for(item of items; track item) {
                <app-overlay-image [item]="item" />
              }
            }
          </div>
        </div>    
      </div>
    
    </div>
  `,
  styles: [`  
    #pdf-canvas {
      position: relative;
      display: inline-block;
      width: 100%;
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
  pdfService = inject(PdfService);

  router = inject(Router);
  @ViewChild('pdfCanvas', { static: true }) pdfCanvas!: ElementRef<HTMLCanvasElement>;

  isLoading = false;
  items: OverlayItem[] = [];

  canvasRect!: DOMRect;
  uploadedFile$: Observable<UploadedFile | null> = of(null);

  constructor() {
    (pdfjsLib as any).GlobalWorkerOptions.workerSrc = 'assets/pdfjs/pdf.worker.mjs';
  }

  ngOnInit() {
    this.isLoading = true; 
    
    this.uploadedFile$ = this.pdfService.pdfFile.pipe(
      tap(pdfFile => 
        pdfFile === null ? 
          this.router.navigate(['']) : 
          this.loadPdf(structuredClone(pdfFile))
      ))
  }

  async loadPdf(pdf: UploadedFile) {
    const canvas = this.pdfCanvas.nativeElement;
    const context = canvas.getContext('2d')!;
    // context.clearRect(0, 0, canvas.width, canvas.height)

    pdfjsLib.getDocument({ data: pdf.data }).promise.then((pdf: any) => {
      // console.log('pdf loaded');
      pdf.getPage(1).then((page: any) => {
        
        const viewport = page.getViewport({ scale: this.pdfService.scale });

        canvas.width = viewport.width;
        canvas.height = viewport.height;
        console.log('pdf page:', viewport.height, viewport.width);

        const renderContext = {
          canvasContext: context,
          viewport: viewport
        };
        page.render(renderContext).promise.then(() => {
          // console.log('pdf rendered');
          this.isLoading = false;
          
          // this.canvasRect = this.pdfCanvas.nativeElement.getBoundingClientRect();
          
          // console.log('canvas page:', this.canvasRect.height, this.canvasRect.width);
        });
      });
    });
  }

}
