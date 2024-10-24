import { Component, ElementRef, inject, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { UploadFileComponent } from "./upload-file.component";
import { PdfService } from '../../services/pdf.service';
import { UploadedFile } from '../../models/uploaded-file.model';
import { OverlayItemsService } from '../../services/overlay-items.service';


@Component({
  selector: 'app-upload-pdf',
  standalone: true,
  imports: [
    UploadFileComponent
],
  template: `
    <div class="container">
      <app-upload-file
          [inputLabel]="'Choose a pdf file to upload'"
          [fileType]= "'application/pdf'"
          [fullpage]= "true"
          (uploadedFile)="onFileUploaded($event)"
        />
    </div>
  `, 
  styles: [`
    .container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      height: calc(100vh - 64px); /* Full viewport height */
    }
  `]
})
export class UploadPdfComponent {
  @ViewChild('fileInput') fileInput!: ElementRef;
  
  pdfFileName: string | null = null;
  pdfByteArray: Uint8Array | null = null;

  pdfService = inject(PdfService);
  overlayItemsService = inject(OverlayItemsService);
  router = inject(Router)

  onFileUploaded(uploadedFile: UploadedFile | null) {
    if (uploadedFile) {
      this.pdfService.pdfFile = uploadedFile;
      this.overlayItemsService.reset();
      this.router.navigate(['/pdf']);
    }
  }
  
}
