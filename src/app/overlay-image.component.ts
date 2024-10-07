import { AfterViewInit, Component, ElementRef, ViewChild } from '@angular/core';
import interact from 'interactjs';

@Component({
  selector: 'app-overlay-image',
  standalone: true,
  template: `
    <img
        id="signatureImg"
        #signatureImg
        src="assets/signature.png"
      />
  `,
  styles: `
    :host {
      position: absolute;
      top: 0px; 
      left: 0px;
      cursor: grab; 

      #signatureImg {
        border: 1px dashed #ccc;
      }

      #signatureImg:active {
        cursor: grabbing;
        opacity: 0.8; 
      }  
    }
  `
})

export class OverlayImageComponent implements AfterViewInit {
  @ViewChild('signatureImg', { static: true }) signatureImg!: ElementRef<HTMLImageElement>;

  signatureImgX = 0;
  signatureImgY = 0;

  constructor(private elementRef: ElementRef) {}

  ngAfterViewInit() {
    interact(this.signatureImg.nativeElement).resizable({
      edges: { left: true, right: true, bottom: true, top: true },
      listeners: {
          move(event) {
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
        }
      }, modifiers: [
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
      listeners: { move: this.dragMoveListener.bind(this) },
      inertia: true,
      modifiers: [
        interact.modifiers.restrictRect({
              restriction: 'parent',
              endOnly: true
            })
          ]
        });
  }

  dragMoveListener(event: any) {
    console.log('dragMoveListener:', event);
    const target = event.target;
    const x = (parseFloat(target.getAttribute('data-x')) || 0) + event.dx;
    const y = (parseFloat(target.getAttribute('data-y')) || 0) + event.dy;

    target.style.transform = `translate(${x}px, ${y}px)`;
    target.setAttribute('data-x', x.toString());
    target.setAttribute('data-y', y.toString());

    console.log('dragging:', x, y);
    this.signatureImgX = x;
    this.signatureImgY = y;
  }
}