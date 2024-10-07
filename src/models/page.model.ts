import { OverlayItem } from "./overlay-item.model";

export interface Page {
  number: number;
  // pdfData: Uint8Array;
  overlayItems: OverlayItem[];
}