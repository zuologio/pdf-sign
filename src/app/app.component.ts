import { Component, ElementRef, ViewChild } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { PdfViewerComponent } from "./pdf-viewer.component";
import { PdfEditorComponent } from './pdf-editor.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    MatButtonModule,
    MatInputModule,
    MatIconModule,
    FormsModule,
    CommonModule,
    MatFormFieldModule,
    PdfViewerComponent,
    PdfEditorComponent
],
  template: `
  
    <div style="display: flex; flex-direction: row; align-content: center; justify-content: center;">
        <form>
          <mat-form-field>
            <mat-label>Choose a pdf file to sign</mat-label>
            <input matInput type="text" [value]="selectedFile?.name" (click)="selectedFile === null && fileInput.click()">
            @if (selectedFile) {
              <button matSuffix mat-icon-button aria-label="Clear" (click)="onClear()">
                <mat-icon>close</mat-icon>
              </button>
            }
            
            <input hidden (change)="onFileSelected($event)" #fileInput type="file" accept="application/pdf">
            <!-- <mat-hint>Suggest how pdf upload works!</mat-hint> -->
          </mat-form-field>
          
          @if (!selectedFile) {
            <button type="button" mat-fab (click)="fileInput.click()">
              <mat-icon>folder_open</mat-icon>
            </button>
          } @else {
            <button type="button" mat-fab extended (click)="onUpload()">
              <mat-icon>upload</mat-icon> UPLOAD
            </button>
          }
          
        </form>
      
    </div>

    @if(pdfByteArray) {
      <app-pdf-viewer 
        [pdfData]="pdfByteArray" 
        [pdfName]="selectedFile!.name">
      </app-pdf-viewer>  
      <!-- <app-pdf-editor [pdfData]="pdfByteArray"></app-pdf-editor> -->
    }
  `, 
  styles: [`
    div {
      padding: 20px;
    }
    mat-form-field {
      width: 400px;
    }

    button {
      margin-left: 20px;
    }
  `]

})
export class AppComponent {
  @ViewChild('fileInput') fileInput!: ElementRef;
  
  selectedFile: File | null = null;
  pdfByteArray: Uint8Array | null = null;

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.selectedFile = input.files[0];
    }
  }

  onClear(): void {
    this.pdfByteArray = null;
    this.selectedFile = null;
    this.fileInput.nativeElement.value = '';
  }

  onUpload(): void {
    if (this.selectedFile) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const arrayBuffer = event.target?.result as ArrayBuffer;
        this.pdfByteArray = new Uint8Array(arrayBuffer);
        // console.log('Byte array:', this.pdfByteArray);
      };
      reader.readAsArrayBuffer(this.selectedFile);
    } else {
      console.log('No file selected.');
    }
  }
}
