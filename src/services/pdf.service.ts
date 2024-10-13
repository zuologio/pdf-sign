import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { UploadedFile } from '../models/uploaded-file.model';

@Injectable({providedIn: 'root'})
export class PdfService {

    get pdfFile(): Observable<UploadedFile | null> {
        return this.#pdfFile.asObservable();
    }

    set pdfFile(value: UploadedFile | null) {
        this.#pdfFile.next(value);
    }

    #pdfFile = new BehaviorSubject<UploadedFile | null>(null);
}