import { Component, inject, OnInit } from '@angular/core';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { OverlayItem } from '../../models/overlay-item.model';
import { PDFDocument } from 'pdf-lib';
import { PdfService } from '../../services/pdf.service';
import { CommonModule } from '@angular/common';
import { Observable, of, tap } from 'rxjs';
import { UploadedFile } from '../../models/uploaded-file.model';
import { OverlayItemsService } from '../../services/overlay-items.service';
import { MatDialog } from '@angular/material/dialog';

@Component({
  selector: 'app-download-pdf',
  standalone: true,
  imports: [
    MatProgressBarModule,
    CommonModule
  ],
  template: `
    @if(overlayItems$ | async; as items) {
      @if(uploadedFile$ | async; as pdfFile) {
        <mat-progress-bar mode="indeterminate"></mat-progress-bar>
      }
    }
  `
})

export class DownloadPdfComponent implements OnInit {
  overlayItems$ = inject(OverlayItemsService).overlayItems
    .pipe(tap(items => this.items = items));
  pdfservice = inject(PdfService);
  uploadedFile$: Observable<UploadedFile | null> = of(null);
  items: OverlayItem[] = [];

  constructor(private dialog: MatDialog) { }

  ngOnInit(): void {
    this.uploadedFile$ = this.pdfservice.pdfFile.pipe(
      tap(pdfFile => this.downloadPdf(pdfFile!)))
  }

  async downloadPdf(pdf: UploadedFile):Promise<void> {
    const pdfDoc = await PDFDocument.load(pdf.data, { ignoreEncryption: true });
    const page = pdfDoc!.getPage(0);

    // console.log('pdf lib page: ', page.getHeight(), page.getWidth());

    this.items.forEach(async i=> {      
      const image = i.mimeType === 'jpeg' ? 
        await pdfDoc!.embedJpg(i.base64Image!) : 
        await pdfDoc!.embedPng(i.base64Image!);

      //const x = (i.x-60) / this.pdfservice.scale;
      const x = (i.x) / this.pdfservice.scale;
      //const y = (page.getHeight() - ((i.y-160) / this.pdfservice.scale) - (i.height / this.pdfservice.scale));
      const y = (page.getHeight() - ((i.y) / this.pdfservice.scale) - (i.height / this.pdfservice.scale));
      // console.log('pdf lib page coords:', x, y);
      page.drawImage(image, {
        x: x,
        y: y,
        width: i.width / this.pdfservice.scale,
        height: i.height / this.pdfservice.scale
      });
    });

    const signedPdf= await pdfDoc!.save();
    
    const blob = new Blob([signedPdf], { type: 'application/pdf' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = pdf.name;
    a.click();
    window.URL.revokeObjectURL(url);  
    this.dialog.closeAll();
  }
}