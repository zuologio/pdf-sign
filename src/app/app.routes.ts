import { Routes } from '@angular/router';
import { PdfViewerComponent } from './pdf-viewer.component';
import { UploadPdfComponent } from './upload/upload-pdf.component';

export const routes: Routes = [
    { path: '', component: UploadPdfComponent },
    { path: 'pdf', component: PdfViewerComponent},
    { path: '**', redirectTo: '' }
];
