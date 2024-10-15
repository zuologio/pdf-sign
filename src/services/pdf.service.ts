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

    get scale(): number {
        return this.#scale;
    }

    #pdfFile = new BehaviorSubject<UploadedFile | null>(null);
    #scale = 2; // fixed scale for now
}