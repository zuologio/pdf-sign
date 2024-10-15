import { Component, Input, OnChanges } from '@angular/core';
import { PdfViewerComponent } from './pdf-viewer.component';
import { degrees, PDFDocument, rgb, StandardFonts } from 'pdf-lib';

@Component({
  selector: 'app-pdf-editor',
  standalone: true,
  imports:[PdfViewerComponent],
  template: `
    @if(editedPdfData) {
      <!-- <app-pdf-viewer [pdfData]="editedPdfData"></app-pdf-viewer>  -->
    }
  `
})

export class PdfEditorComponent implements OnChanges {
  @Input() pdfData!: Uint8Array;
  editedPdfData: Uint8Array | null = null;
  
  constructor() { }

  ngOnChanges() { 
    this.editPdf();
  }

  async editPdf():Promise<void> {
    const pdfDoc = await PDFDocument.load(this.pdfData);

    // Embed the Helvetica font
    const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica)

    // Get the first page of the document
    const pages = pdfDoc.getPages()
    const firstPage = pages[0]

    // Get the width and height of the first page
    const { width, height } = firstPage.getSize()

    // Draw a string of text diagonally across the first page
    firstPage.drawText('This text was added with JavaScript!', {
      x: 5,
      y: height / 2 + 300,
      size: 50,
      font: helveticaFont,
      color: rgb(0.95, 0.1, 0.1),
      rotate: degrees(-45),
    })


    // Serialize the PDFDocument to bytes (a Uint8Array)
    this.editedPdfData = await pdfDoc.save();
  }
}