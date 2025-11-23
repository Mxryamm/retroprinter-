export interface DraggableEmoji {
  id: string;
  char: string;
  x: number;
  y: number;
  scale: number;
  rotation: number;
}

export interface DrawingPoint {
  x: number;
  y: number;
}

export type BrushColor = '#000000' | '#FF0000' | '#0000FF' | '#008000' | '#FFD700' | 'eraser';

export type ToolType = 'none' | 'pen' | 'emoji';

export type ImageMode = 'color' | 'retro' | 'thermal';

export interface CaptionData {
  title: string;
  description: string;
  date: string;
}
