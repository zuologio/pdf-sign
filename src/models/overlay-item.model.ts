export interface OverlayItem {
  id: string;
  type: 'text' | 'image' | 'shape';
  mimeType: 'jpeg' | 'png' | 'unknown';
  x: number;
  y: number;
  width: number;
  height: number;
  // rotation: number;
  text?: string;
  base64Image?: string;
}