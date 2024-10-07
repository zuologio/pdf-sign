export interface OverlayItem {
  //id: string;
  type: 'text' | 'image' | 'shape';
  x: number;
  y: number;
  width: number;
  height: number;
  // rotation: number;
  text?: string;
  imageUrl?: string;
}