import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { UploadedFile } from '../models/uploaded-file.model';

@Injectable({providedIn: 'root'})
export class PdfService {

    get pdfFile(): Observable<UploadedFile | null> {
        // console.log('GET: ', this.#pdfFile.value)
        return this.#pdfFile.asObservable();
    }

    set pdfFile(value: UploadedFile | null) {
        // console.log('SET: ', value);
        this.#pdfFile.next(value);
    }

    #pdfFile = new BehaviorSubject<UploadedFile | null>(null);
}