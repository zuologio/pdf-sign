import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { OverlayItem } from '../models/overlay-item.model';

@Injectable({providedIn: 'root'})
export class OverlayItemsService {
    constructor() { }
 
    get overlayItems() {
        return this.#overlayItems.asObservable();
    }
    
    add(overlayItem: OverlayItem) {   
        const items = this.#overlayItems.value;
        items.push(overlayItem);
        this.#overlayItems.next(items);
    }

    update(overlayItem: OverlayItem) {
        const items = this.#overlayItems.value;
        const index = items.findIndex(item => item.id === overlayItem.id);
        items[index] = overlayItem;
        this.#overlayItems.next(items);
    }
    
    #overlayItems = new BehaviorSubject<OverlayItem[]>([]);
}