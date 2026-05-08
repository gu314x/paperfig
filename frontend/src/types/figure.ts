export type JournalStyle = 'nature' | 'ieee' | 'cell' | 'science' | 'pnas' | 'acs' | 'lancet' | 'meme';

export type LayoutType = 'single' | '2-panel' | '3-panel' | '2x2-grid' | '1+2';

export type PanelLabelStyle = '(a), (b), (c)' | 'A, B, C' | 'a, b, c' | '1, 2, 3';
export type LabelPosition = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
export type ImageFit = 'contain' | 'cover';
export type BackgroundColor = 'white' | 'light-gray' | 'dark';
export type CaptionMode = 'serious' | 'fun';

export type AnnotationType = 'arrow' | 'text' | 'scale-bar' | 'significance' | 'circle' | 'rectangle' | 'pin' | 'magnify' | 'bracket';

export interface PanelImage {
  id: string;
  dataUrl: string;
  originalWidth: number;
  originalHeight: number;
  fileName: string;
}

export interface Annotation {
  id: string;
  type: AnnotationType;
  panelIndex: number;
  x: number;
  y: number;
  x2?: number;
  y2?: number;
  text?: string;
  fontSize?: number;
  color?: string;
  level?: number; // for significance: 1=*, 2=**, 3=***
  radius?: number; // for circle
  width?: number; // for rectangle
  height?: number; // for rectangle
  magnifyScale?: number; // for magnify
}

export interface FigureMetadata {
  author: string;
  institution: string;
  references: string;
  figureNumber: number;
  captionTitle: string;
  captionDescription: string;
  notes: string;
  captionMode: CaptionMode;
}

export interface FigureStyle {
  backgroundColor: BackgroundColor;
  panelLabelStyle: PanelLabelStyle;
  labelPosition: LabelPosition;
  imageFit: ImageFit;
  borderWidth: number;
  labelFontSize: number;
  captionFontSize: number;
  captionTitleSize: number;
}

export interface FigureExport {
  width: number;
  scale: number;
  format: 'png' | 'pdf';
}

export interface JournalStyleConfig {
  name: string;
  description: string;
  labelFont: string;
  captionFont: string;
  captionWeight: string;
  labelWeight: string;
  labelFormat: string;
  captionTitleStyle: 'bold' | 'italic-bold' | 'plain';
  captionSeparator: string;
  panelGap: number;
  borderWidth: number;
  borderColor: string;
  labelColor: string;
  captionColor: string;
}

export interface EditorState {
  images: PanelImage[];
  layout: LayoutType;
  journalStyle: JournalStyle;
  metadata: FigureMetadata;
  style: FigureStyle;
  annotations: Annotation[];
  selectedAnnotation: string | null;
  activeTool: AnnotationType | 'select' | null;
  exportConfig: FigureExport;
}
