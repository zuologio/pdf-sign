import { AfterViewInit, Component, ElementRef, inject, Input, ViewChild } from '@angular/core';
import interact from 'interactjs';
import { OverlayItem } from '../models/overlay-item.model';
import { OverlayItemsService } from '../services/overlay-items.service';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-overlay-image',
  standalone: true,
  imports: [
    MatButtonModule,
    MatIconModule 
  ],
  template: `
  <div class="overlay-container">
    <img
        id="signatureImg"
        #signatureImg
        [src]="item.base64Image"
    />
    <button mat-mini-fab aria-label="remove" class="remove-button" (click)="remove()">
      <mat-icon>close</mat-icon>
    </button>
  </div>
  `,
  styles: `
    :host {
      pointer-events: auto;
      position: absolute;
      top: 0px; 
      left: 0px;
      z-index: 1000;
      cursor: grab; 

      #signatureImg {
        border: 1px dashed #ccc;
      }

      #signatureImg:active {
        cursor: grabbing;
        opacity: 0.8; 
      }  

      .overlay-container {
        position: relative;
      }

      .remove-button {
        position: absolute;
        top: -20px;
        right: -20px;
        display: none;
      }

      .overlay-container:hover .remove-button {
        display: block;
      }
    }
  `
})

export class OverlayImageComponent implements AfterViewInit {
  @Input() item!: OverlayItem;
  @ViewChild('signatureImg', { static: true }) signatureImg!: ElementRef<HTMLImageElement>;

  overlayItemsService = inject(OverlayItemsService);
  signatureImgX = 0;
  signatureImgY = 0;

  constructor(private elementRef: ElementRef) {}

  ngAfterViewInit() {
    this.setPositionAndSize();

    interact(this.signatureImg.nativeElement).resizable({
      edges: { left: true, right: true, bottom: true, top: true },
      listeners: { move: this.resizeListener.bind(this)}, 
      modifiers: [
        // keep the edges inside the parent
        interact.modifiers.restrictEdges({
          outer: 'parent'
        }),

        // minimum size
        interact.modifiers.restrictSize({
          min: { width: 100, height: 50 }
        })
      ],

      inertia: true
    });

    interact(this.elementRef.nativeElement).draggable({
      listeners: { 
        start(event) {
          event.preventDefault();  // Evita comportamenti predefiniti
          event.stopPropagation(); // Ferma la propagazione verso il canvas
        },
        move: this.dragListener.bind(this) },
      autoScroll: true,
      inertia: true,
      modifiers: [
        interact.modifiers.restrictRect({
              restriction: 'parent',
              endOnly: true
            })
          ]
        });
  }

  setPositionAndSize() {
    const hostElement = this.elementRef.nativeElement;
    hostElement.style.width = `${this.item.width}px`;
    hostElement.style.height = `${this.item.height}px`;
    hostElement.style.transform = `translate(${this.item.x}px, ${this.item.y}px)`;
    hostElement.setAttribute('data-x', this.item.x.toString());
    hostElement.setAttribute('data-y', this.item.y.toString());
  }

  resizeListener(event: any) {
    const { target } = event;
    let x = (parseFloat(target.getAttribute('data-x')) || 0);
    let y = (parseFloat(target.getAttribute('data-y')) || 0);

    // Maintain aspect ratio
    const aspectRatio = target.naturalWidth / target.naturalHeight;
    const newWidth = event.rect.width;
    const newHeight = newWidth / aspectRatio;

    // Update the element's style
    target.style.width = `${newWidth}px`;
    target.style.height = `${newHeight}px`;

    // Translate when resizing from top or left edges
    x += event.deltaRect.left;
    y += event.deltaRect.top;

    target.style.transform = `translate(${x}px, ${y}px)`;

    target.setAttribute('data-x', x.toString());
    target.setAttribute('data-y', y.toString());

    this.item.width = newWidth;
    this.item.height = newHeight;
    this.overlayItemsService.update(this.item);
  }

  dragListener(event: any) {
    // console.log('dragMoveListener:', event);
    
    const target = event.target;
    const x = (parseFloat(target.getAttribute('data-x')) || 0) + event.dx;
    const y = (parseFloat(target.getAttribute('data-y')) || 0) + event.dy;

    target.style.transform = `translate(${x}px, ${y}px)`;
    target.setAttribute('data-x', x.toString());
    target.setAttribute('data-y', y.toString());

    console.log('dragging:', x, y);
    this.signatureImgX = x;
    this.signatureImgY = y;

    this.item.x = x;
    this.item.y = y;
    this.overlayItemsService.update(this.item);
  }

  remove() {
    this.overlayItemsService.remove(this.item.id);
  }
}