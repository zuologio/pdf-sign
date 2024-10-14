import { Component, inject, Input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { OverlayItem } from '../models/overlay-item.model';
import { MatDialog } from '@angular/material/dialog';
import { UploadOverlayItemDialog } from './upload/upload-overlay-item.dialog';

@Component({
  selector: 'app-actions',
  standalone: true,
  imports: [
    MatButtonModule,
    MatIconModule
  ],
  template: `
    <div style="padding: 20px;">
        <button type="button" mat-fab (click)="uploadItem()" style="margin-right: 20px;">
          <mat-icon>add</mat-icon>
        </button>
        <button type="button" mat-fab (click)="addOverlayItemsToPDF()">
          <mat-icon>download</mat-icon>
        </button>
    </div>
  `
})

export class ActionsComponent {

  @Input() pdfDoc: any;
  @Input() pdfName!: string;
  @Input() items: OverlayItem[] = [];
  @Input() scale: number = 1;

  readonly dialog = inject(MatDialog);

  uploadItem() {
    this.dialog.open(UploadOverlayItemDialog, {
      width: '504px',
      height: '390px'
    });
  }

  async addOverlayItemsToPDF():Promise<void> {
    const page = this.pdfDoc!.getPage(0);

    console.log('pdf lib page: ', page.getHeight(), page.getWidth());

    this.items.forEach(async i=> {      
      const pngImage = await this.pdfDoc!.embedPng(i.base64Image!);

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