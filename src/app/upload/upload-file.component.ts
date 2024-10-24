import { CommonModule } from '@angular/common';
import { Component, ElementRef, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { UploadedFile } from '../../models/uploaded-file.model';

@Component({
  selector: 'app-upload-file',
  standalone: true,
  imports: [
    MatButtonModule,
    MatInputModule,
    MatIconModule,
    FormsModule,
    CommonModule,
    MatFormFieldModule,
  ],
  template: `
      <form>
        <div style="display: flex;">
        <mat-form-field [ngStyle]="fullpage ? {'width': '90vw'} : {'flex-grow': 1}">
          <mat-label>{{inputLabel}}</mat-label>
          <input matInput type="text" [value]="selectedFile?.name" (click)="selectedFile === null && fileInput.click()">
          @if (selectedFile) {
            <button matSuffix mat-icon-button aria-label="Clear" (click)="onClear()">
              <mat-icon>close</mat-icon>
            </button>
          }
          
          <input hidden (change)="onFileSelected($event)" #fileInput type="file" [accept]="fileType">
          <!-- <mat-hint>Suggest how pdf upload works!</mat-hint> -->
        </mat-form-field>
        
        @if (!selectedFile) {
          <button [ngClass]="fullpage ? 'fullpage': ''" type="button" mat-fab (click)="fileInput.click()">
            <mat-icon>folder_open</mat-icon>
          </button>
        } @else {
          <button [ngClass]="fullpage ? 'fullpage': ''" type="button" mat-fab [extended]="fullpage" (click)="onUpload()">
            <mat-icon>upload</mat-icon> <span *ngIf="fullpage">UPLOAD</span>
          </button>
        }
        </div>
      </form>
  `,
  styles: [`
    div {
      padding: 20px;
    }

    button {
      margin-left: 20px;
    }

    .fullpage {
      position: fixed;
      bottom: 20px;
      right: 20px;
      z-index: 1000;
    }
  `]
})

export class UploadFileComponent {
  @Input() fullpage: boolean = false;
  @Input() inputLabel: string = 'Choose a file to upload';
  @Input() fileType: 'application/pdf' | 'image/*' = 'image/*';
  @Output() uploadedFile = new EventEmitter<UploadedFile | null>();
  @ViewChild('fileInput') fileInput!: ElementRef;

  selectedFile: File | null = null;

  onClear(): void {
    this.selectedFile = null;
    this.fileInput.nativeElement.value = '';
    this.uploadedFile.emit(null);
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.selectedFile = input.files[0];
    }
  }

  onUpload(): void {
    if (this.selectedFile) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const arrayBuffer = event.target?.result as ArrayBuffer;

        const uploadedFile = {
          name: this.selectedFile!.name,
          data: new Uint8Array(arrayBuffer),
        } as UploadedFile;

        this.uploadedFile.emit(uploadedFile);
      };
      reader.readAsArrayBuffer(this.selectedFile);
    } else {
      // console.log('No file selected.');
    }
  }
}