import { Component, inject, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog } from '@angular/material/dialog';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { OverlayItem } from '../../models/overlay-item.model';
import { PDFDocument } from 'pdf-lib';
import { PdfService } from '../../services/pdf.service';
import { CommonModule } from '@angular/common';
import { Observable, of, tap } from 'rxjs';
import { UploadedFile } from '../../models/uploaded-file.model';

@Component({
  selector: 'app-download-pdf',
  standalone: true,
  imports: [
    MatProgressBarModule,
    CommonModule
  ],
  template: `
    @if(uploadedFile$ | async; as pdfFile) {
      <mat-progress-bar mode="indeterminate"></mat-progress-bar>
    }
  `
})

export class DownloadPdfComponent implements OnInit {
  items: OverlayItem[];
  scale: number;

  pdfFile$ = inject(PdfService).pdfFile;
  uploadedFile$: Observable<UploadedFile | null> = of(null);

  constructor(
      @Inject(MAT_DIALOG_DATA) public data: any,
      private dialog: MatDialog
    ) {
    this.items = data.items;
    this.scale = data.scale;
  }

  ngOnInit(): void {
    this.uploadedFile$ = this.pdfFile$.pipe(
      tap(pdfFile => this.downloadPdf(pdfFile!)))
  }

    async downloadPdf(pdf: UploadedFile):Promise<void> {
      const pdfDoc = await PDFDocument.load(pdf.data, { ignoreEncryption: true });
      const page = pdfDoc!.getPage(0);
  
      // console.log('pdf lib page: ', page.getHeight(), page.getWidth());
  
      this.items.forEach(async i=> {      
        const pngImage = await pdfDoc!.embedPng(i.base64Image!);
  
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
  
      const signedPdf= await pdfDoc!.save();
      this.onDownload(signedPdf, pdf.name);
    }
  
    onDownload(pdfBytes: Uint8Array, filename: string) {
        const blob = new Blob([pdfBytes], { type: 'application/pdf' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        window.URL.revokeObjectURL(url);  
        this.dialog.closeAll();
    }
}