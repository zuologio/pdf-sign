import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogActions, MatDialogClose, MatDialogContent, MatDialogTitle } from '@angular/material/dialog';
import { UploadFileComponent } from "./upload-file.component";
import { OverlayItemsService } from '../../services/overlay-items.service';
import { OverlayItem } from '../../models/overlay-item.model';
import { UploadedFile } from '../../models/uploaded-file.model';

@Component({
  selector: 'app-upload-overlay-item',
  standalone: true,
  imports: [
    MatButtonModule,
    MatDialogActions,
    MatDialogClose,
    MatDialogTitle,
    MatDialogContent,
    UploadFileComponent
],
  template: `
    <h2 mat-dialog-title>Upload image</h2>
    <mat-dialog-content>
      <app-upload-file
        [inputLabel]="'Choose an image to upload'"
        [fileType]= "'image/*'"
        [showUploadButtonText]="false"
        (uploadedFile)="getImageInfo($event)"
      />
    </mat-dialog-content>
    <mat-dialog-actions>
      <button mat-button mat-dialog-close>Cancel</button>
      <button mat-button mat-dialog-close cdkFocusInitial>Confirm</button>
    </mat-dialog-actions>

  `
})

export class UploadOverlayItemDialog {

  overlayItemsService = inject(OverlayItemsService);

  async getImageInfo(uploadedFile: UploadedFile) {
    const imageInfo = await this.extractImageInfo(uploadedFile.data);
    const overlayItem = {
      id: crypto.randomUUID(), 
      type: 'image',
      x: 0,
      y: 0,
      width: imageInfo.width,
      height: imageInfo.height,
      base64Image: imageInfo.base64,
    } as OverlayItem;

    this.overlayItemsService.add(overlayItem);

    console.log(overlayItem);
  }

  async extractImageInfo(uint8Array: Uint8Array): Promise<{ base64: string, width: number, height: number }> {
    return new Promise((resolve, reject) => {
      const blob = new Blob([uint8Array]);
      const reader = new FileReader();
  
      reader.onloadend = () => {
        const base64data = reader.result as string;
  
        // Crea un URL oggetto dal blob
        const url = URL.createObjectURL(blob);
        const img = new Image();
  
        img.onload = () => {
          // Ottieni le dimensioni dell'immagine
          const width = img.width;
          const height = img.height;
  
          // Rilascia l'URL oggetto
          URL.revokeObjectURL(url);
  
          resolve({ base64: base64data, width, height });
        };
  
        img.onerror = (error) => {
          reject(error);
          // Rilascia l'URL oggetto in caso di errore
          URL.revokeObjectURL(url);
        };
  
        img.src = url; // Imposta la sorgente dell'immagine
      };
  
      reader.onerror = (error) => {
        reject(error);
      };
  
      reader.readAsDataURL(blob);
    });
  }
}