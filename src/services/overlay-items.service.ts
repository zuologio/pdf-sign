import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { OverlayItem } from '../models/overlay-item.model';

@Injectable({providedIn: 'root'})
export class OverlayItemsService {
 
    get overlayItems() {
        return this.#overlayItems.asObservable();
    }
    
    add(overlayItem: OverlayItem) {   
        const items = this.#overlayItems.value;
        items.push(overlayItem);
        this.#overlayItems.next(items);
    }

    remove(id: string) {
        const items = this.#overlayItems.value;
        const index = items.findIndex(item => item.id === id);
        items.splice(index, 1);
        this.#overlayItems.next(items);
    }

    update(overlayItem: OverlayItem) {
        const items = this.#overlayItems.value;
        const index = items.findIndex(item => item.id === overlayItem.id);
        items[index] = overlayItem;
        this.#overlayItems.next(items);
    }

    reset() {
        this.#overlayItems.next([]);
    }
    
    #overlayItems = new BehaviorSubject<OverlayItem[]>([]);
}