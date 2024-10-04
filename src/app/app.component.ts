import { Component, ElementRef, ViewChild } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';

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
    MatFormFieldModule],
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
            <!-- <mat-hint>Errors appear instantly!</mat-hint> -->
          </mat-form-field>
          
          @if (!selectedFile) {
            <button type="button" mat-fab (click)="fileInput.click()">
              <mat-icon>folder_open</mat-icon>
            </button>
          } @else {
            <button type="button" mat-fab extended (click)="onUpload()">
              <mat-icon>upload</mat-icon> Upload
            </button>
          }
          
        </form>
    </div>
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

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.selectedFile = input.files[0];
    }
  }

  onClear(): void {
    this.selectedFile = null;
    this.fileInput.nativeElement.value = '';
  }

  onUpload(): void {
    if (this.selectedFile) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const arrayBuffer = event.target?.result as ArrayBuffer;
        const byteArray = new Uint8Array(arrayBuffer);
        // Now you have the byte array of the PDF file
        console.log('Byte array:', byteArray);
        // You can process the byte array further as needed
      };
      reader.readAsArrayBuffer(this.selectedFile);
    } else {
      console.log('No file selected.');
    }
  }
}
