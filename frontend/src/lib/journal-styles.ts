import type { JournalStyle, JournalStyleConfig } from '@/types/figure';

export const journalStyles: Record<JournalStyle, JournalStyleConfig> = {
  nature: {
    name: 'Nature',
    description: 'Clean, minimal sans-serif',
    labelFont: 'Arial, Helvetica, sans-serif',
    captionFont: 'Arial, Helvetica, sans-serif',
    captionWeight: 'normal',
    labelWeight: 'bold',
    labelFormat: 'letter',
    captionTitleStyle: 'bold',
    captionSeparator: ' | ',
    panelGap: 4,
    borderWidth: 0.5,
    borderColor: '#000000',
    labelColor: '#000000',
    captionColor: '#333333',
  },
  ieee: {
    name: 'IEEE',
    description: 'Serif, compact style',
    labelFont: 'Times New Roman, Times, serif',
    captionFont: 'Times New Roman, Times, serif',
    captionWeight: 'normal',
    labelWeight: 'normal',
    labelFormat: 'paren-letter',
    captionTitleStyle: 'plain',
    captionSeparator: '. ',
    panelGap: 2,
    borderWidth: 0.5,
    borderColor: '#000000',
    labelColor: '#000000',
    captionColor: '#333333',
  },
  cell: {
    name: 'Cell',
    description: 'Bold sans-serif headers',
    labelFont: 'Arial, Helvetica, sans-serif',
    captionFont: 'Arial, Helvetica, sans-serif',
    captionWeight: 'bold',
    labelWeight: 'bold',
    labelFormat: 'letter',
    captionTitleStyle: 'bold',
    captionSeparator: '. ',
    panelGap: 4,
    borderWidth: 1,
    borderColor: '#000000',
    labelColor: '#000000',
    captionColor: '#333333',
  },
  science: {
    name: 'Science',
    description: 'Compact serif caption',
    labelFont: 'Helvetica, Arial, sans-serif',
    captionFont: 'Times New Roman, Times, serif',
    captionWeight: 'normal',
    labelWeight: 'bold',
    labelFormat: 'letter',
    captionTitleStyle: 'italic-bold',
    captionSeparator: '. ',
    panelGap: 3,
    borderWidth: 0.5,
    borderColor: '#666666',
    labelColor: '#333333',
    captionColor: '#333333',
  },
  pnas: {
    name: 'PNAS',
    description: 'Similar to Science style',
    labelFont: 'Helvetica, Arial, sans-serif',
    captionFont: 'Times New Roman, Times, serif',
    captionWeight: 'normal',
    labelWeight: 'bold',
    labelFormat: 'letter',
    captionTitleStyle: 'bold',
    captionSeparator: '. ',
    panelGap: 3,
    borderWidth: 0.5,
    borderColor: '#888888',
    labelColor: '#333333',
    captionColor: '#444444',
  },
  acs: {
    name: 'ACS',
    description: 'American Chemical Society',
    labelFont: 'Arial, Helvetica, sans-serif',
    captionFont: 'Arial, Helvetica, sans-serif',
    captionWeight: 'normal',
    labelWeight: 'bold',
    labelFormat: 'paren-letter',
    captionTitleStyle: 'bold',
    captionSeparator: ' ',
    panelGap: 3,
    borderWidth: 0.75,
    borderColor: '#000000',
    labelColor: '#000000',
    captionColor: '#333333',
  },
  lancet: {
    name: 'Lancet',
    description: 'Medical journal style',
    labelFont: 'Arial, Helvetica, sans-serif',
    captionFont: 'Times New Roman, Times, serif',
    captionWeight: 'normal',
    labelWeight: 'bold',
    labelFormat: 'letter',
    captionTitleStyle: 'bold',
    captionSeparator: ': ',
    panelGap: 4,
    borderWidth: 0.5,
    borderColor: '#000000',
    labelColor: '#000000',
    captionColor: '#333333',
  },
  meme: {
    name: 'Meme Paper',
    description: 'Exaggerated pseudo-academic',
    labelFont: 'Comic Sans MS, cursive, sans-serif',
    captionFont: 'Impact, Arial Black, sans-serif',
    captionWeight: 'bold',
    labelWeight: 'bold',
    labelFormat: 'letter',
    captionTitleStyle: 'bold',
    captionSeparator: ' ≡ ',
    panelGap: 6,
    borderWidth: 2,
    borderColor: '#FF6B35',
    labelColor: '#FF6B35',
    captionColor: '#333333',
  },
};

export function getPanelCount(layout: string): number {
  switch (layout) {
    case 'single': return 1;
    case '2-panel': return 2;
    case '3-panel': return 3;
    case '2x2-grid': return 4;
    case '1+2': return 3;
    default: return 1;
  }
}

export function getPanelLabel(style: PanelLabelStyle, index: number): string {
  const letters = 'abcdefghijklmnopqrstuvwxyz';
  switch (style) {
    case '(a), (b), (c)':
      return `(${letters[index]})`;
    case 'A, B, C':
      return letters[index].toUpperCase();
    case 'a, b, c':
      return letters[index];
    case '1, 2, 3':
      return `${index + 1}`;
    default:
      return `(${letters[index]})`;
  }
}

export function getBackgroundCSS(bg: string): string {
  switch (bg) {
    case 'white': return '#FFFFFF';
    case 'light-gray': return '#F5F5F5';
    case 'dark': return '#2A2A2A';
    default: return '#FFFFFF';
  }
}

import type { PanelLabelStyle } from '@/types/figure';
