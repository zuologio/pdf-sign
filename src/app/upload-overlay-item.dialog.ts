import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogActions, MatDialogClose, MatDialogContent, MatDialogTitle } from '@angular/material/dialog';
import { UploadFileComponent } from "./upload-file.component";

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
    <h2 mat-dialog-title>Upload file</h2>
    <mat-dialog-content>
      <app-upload-file
        [inputLabel]="'Choose a file to upload'"
        [fileType]= "'image/*'"
        (file)="selectedFile = $event"
       />
    </mat-dialog-content>
    <mat-dialog-actions>
      <button mat-button mat-dialog-close>Cancel</button>
      <button mat-button mat-dialog-close cdkFocusInitial>Confirm</button>
    </mat-dialog-actions>

  `
})

export class UploadOverlayItemDialog {
  selectedFile: Uint8Array | null = null;
}