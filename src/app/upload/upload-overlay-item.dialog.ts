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
    <h2 mat-dialog-title>Add image</h2>
    <mat-dialog-content>
      <div style="display: flex; flex-direction: column;">
        <app-upload-file
          [inputLabel]="'Choose an image to upload'"
          [fileType]= "'image/*'"
          (uploadedFile)="getImageInfo($event)"
        />

        @if(overlayItem) {
          <div style="display: flex; justify-content: space-between;">
            <img [src]="overlayItem.base64Image" style="height: 100px;" />
            <div>
              <p>Width: {{overlayItem.width}}</p>
              <p>Height: {{overlayItem.height}}</p>
              <button mat-button (click)="optimize()">Optimize</button>
            </div>
          </div>
        }
      </div>
    </mat-dialog-content>
    <mat-dialog-actions>
      <button mat-button mat-dialog-close cdkFocusInitial>Cancel</button>
      <button mat-flat-button mat-dialog-close [disabled]="overlayItem===null" (click)="confirm()">Confirm</button>
    </mat-dialog-actions>

  `
})

export class UploadOverlayItemDialog {

  overlayItemsService = inject(OverlayItemsService);
  overlayItem: OverlayItem | null = null;

  getViewportWidth(): number {
    return window.innerWidth || document.documentElement.clientWidth || document.body.clientWidth;
  }

  getViewportHeight(): number {
    return window.innerHeight || document.documentElement.clientHeight || document.body.clientHeight;
  }

  async getImageInfo(uploadedFile: UploadedFile | null) {
    if(uploadedFile) {
      const imageInfo = await this.extractImageInfo(uploadedFile.data);
      this.overlayItem = {
        id: crypto.randomUUID(), 
        type: 'image',
        x: this.getViewportWidth() / 2 - imageInfo.width / 2,
        y: this.getViewportHeight() / 2 - imageInfo.height / 2,
        width: imageInfo.width,
        height: imageInfo.height,
        base64Image: imageInfo.base64,
        mimeType: imageInfo.mimeType
      } as OverlayItem;

      if(this.overlayItem.mimeType === 'unknown') {
        this.optimize();
      }
    } else {
      this.overlayItem = null;
    }
  }

  async extractImageInfo(uint8Array: Uint8Array): Promise<
    { base64: string, width: number, height: number, mimeType: string }> {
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
  
          resolve({ base64: base64data, width, height, mimeType: this.getMimeType(uint8Array) });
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

  getMimeType(data: Uint8Array): 'jpeg' | 'png' | 'unknown' {
    const header = Array.from(data.subarray(0, 4)).map(byte => byte.toString(16).padStart(2, '0')).join(' ');

    if (header.startsWith('ff d8 ff')) {
      return 'jpeg';
    } else if (header.startsWith('89 50 4e 47')) {
      return 'png';
    } else {
      return 'unknown';
    }
  }

  optimize() {
    const img = new Image();
    img.src = this.overlayItem!.base64Image!;

    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (ctx) {
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);

        // Rimuovi il bianco
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        for (let i = 0; i < data.length; i += 4) {
          const red = data[i];
          const green = data[i + 1];
          const blue = data[i + 2];

          // Se il pixel è bianco (o quasi), rendilo trasparente
          if (red > 240 && green > 240 && blue > 240) {
            data[i + 3] = 0; // Imposta l'alpha a 0 (trasparente)
          }
        }
        ctx.putImageData(imageData, 0, 0);

        // Converte il canvas in PNG
        const pngDataUrl = canvas.toDataURL('image/png');
        // console.log(pngDataUrl); // Qui puoi usare l'immagine PNG
        this.overlayItem!.base64Image = pngDataUrl;
        this.overlayItem!.mimeType = 'png';
      }
    };
  }

  confirm() {
    if (this.overlayItem) {
      this.overlayItemsService.add(this.overlayItem);
    }
  }
}