import { Component, inject, Input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog } from '@angular/material/dialog';
import { UploadOverlayItemDialog } from './upload/upload-overlay-item.dialog';
import { DownloadPdfComponent } from './upload/download-pdf.dialog';
import {MatMenuModule} from '@angular/material/menu';

@Component({
  selector: 'app-actions',
  standalone: true,
  imports: [
    MatButtonModule,
    MatIconModule,
    MatMenuModule
  ],
  template: `
    <!-- <div style="padding: 20px;"> -->
        <!-- <button type="button" mat-fab (click)="uploadItem()" style="margin-right: 20px;">
          <mat-icon>add</mat-icon>
        </button> -->

      <button mat-fab [matMenuTriggerFor]="menu"><mat-icon>menu</mat-icon></button>
        <mat-menu #menu="matMenu">
          <button mat-menu-item (click)="uploadItem()"> <mat-icon>add</mat-icon> Add item</button>
          <button mat-menu-item (click)="downloadPdf()"><mat-icon>download</mat-icon> Download</button>
        </mat-menu>
        <!-- <button type="button" mat-fab (click)="downloadPdf()">
          <mat-icon>download</mat-icon>
        </button> -->
    <!-- </div> -->
  `,
  styles: `
    :host {
      position: fixed;
      bottom: 20px;
      right: 20px;
      z-index: 1000;
    }
  `
})

export class ActionsComponent {
  readonly dialog = inject(MatDialog);

  uploadItem() {
    this.dialog.open(UploadOverlayItemDialog, {
      width: '504px',
      height: '390px'
    });
  }

  downloadPdf() {
    this.dialog.open(DownloadPdfComponent, {
      width: '504px',
    });
  }
}