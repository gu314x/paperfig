import type { EditorState, LayoutType, FigureStyle, FigureMetadata, Annotation, FigureExport } from '@/types/figure';
import { journalStyles, getPanelCount, getPanelLabel, getBackgroundCSS } from '@/lib/journal-styles';

const DEFAULT_METADATA: FigureMetadata = {
  author: '',
  institution: '',
  references: '',
  figureNumber: 1,
  captionTitle: '',
  captionDescription: '',
  notes: '',
  captionMode: 'serious',
};

const DEFAULT_STYLE: FigureStyle = {
  backgroundColor: 'white',
  panelLabelStyle: '(a), (b), (c)',
  labelPosition: 'top-left',
  imageFit: 'contain',
  borderWidth: 4,
  labelFontSize: 14,
  captionFontSize: 16,
  captionTitleSize: 12,
};

const DEFAULT_EXPORT: FigureExport = {
  width: 680,
  scale: 2,
  format: 'png',
};

export const DEFAULT_STATE: EditorState = {
  images: [],
  layout: 'single',
  journalStyle: 'nature',
  metadata: DEFAULT_METADATA,
  style: DEFAULT_STYLE,
  annotations: [],
  selectedAnnotation: null,
  activeTool: null,
  exportConfig: DEFAULT_EXPORT,
};

interface PanelRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

function computePanelRects(layout: LayoutType, figW: number, figH: number, gap: number): PanelRect[] {
  const captionH = 80;
  const labelH = 24;
  const padding = 12;
  const availW = figW - padding * 2;
  const availH = figH - captionH - labelH - padding * 2;

  switch (layout) {
    case 'single':
      return [{ x: padding, y: labelH + padding, w: availW, h: availH }];

    case '2-panel': {
      const halfW = (availW - gap) / 2;
      return [
        { x: padding, y: labelH + padding, w: halfW, h: availH },
        { x: padding + halfW + gap, y: labelH + padding, w: halfW, h: availH },
      ];
    }

    case '3-panel': {
      const thirdW = (availW - gap * 2) / 3;
      return [0, 1, 2].map(i => ({
        x: padding + i * (thirdW + gap),
        y: labelH + padding,
        w: thirdW,
        h: availH,
      }));
    }

    case '2x2-grid': {
      const halfW = (availW - gap) / 2;
      const halfH = (availH - gap) / 2;
      return [
        { x: padding, y: labelH + padding, w: halfW, h: halfH },
        { x: padding + halfW + gap, y: labelH + padding, w: halfW, h: halfH },
        { x: padding, y: labelH + padding + halfH + gap, w: halfW, h: halfH },
        { x: padding + halfW + gap, y: labelH + padding + halfH + gap, w: halfW, h: halfH },
      ];
    }

    case '1+2': {
      const halfW = (availW - gap) / 2;
      const leftH = availH;
      const rightH = (availH - gap) / 2;
      return [
        { x: padding, y: labelH + padding, w: halfW, h: leftH },
        { x: padding + halfW + gap, y: labelH + padding, w: halfW, h: rightH },
        { x: padding + halfW + gap, y: labelH + padding + rightH + gap, w: halfW, h: rightH },
      ];
    }

    default:
      return [{ x: padding, y: labelH + padding, w: availW, h: availH }];
  }
}

export function renderFigure(
  canvas: HTMLCanvasElement,
  state: EditorState,
  forExport = false
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const scale = forExport ? state.exportConfig.scale : 1;
  const figW = forExport ? state.exportConfig.width : canvas.clientWidth;
  const figH = forExport ? Math.round(figW * 0.85) : canvas.clientHeight;

  canvas.width = figW * scale;
  canvas.height = figH * scale;
  ctx.scale(scale, scale);

  const style = journalStyles[state.journalStyle];
  const bgColor = getBackgroundCSS(state.style.backgroundColor);

  // Background
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, figW, figH);

  const panels = computePanelRects(state.layout, figW, figH, style.panelGap);
  const panelCount = getPanelCount(state.layout);

  // Draw each panel
  for (let i = 0; i < panelCount; i++) {
    const rect = panels[i];
    const img = state.images[i];

    // Panel background
    if (state.style.backgroundColor === 'dark') {
      ctx.fillStyle = '#1A1A1A';
    } else {
      ctx.fillStyle = '#FFFFFF';
    }
    ctx.fillRect(rect.x, rect.y, rect.w, rect.h);

    // Draw border
    ctx.strokeStyle = style.borderColor;
    ctx.lineWidth = state.style.borderWidth;
    ctx.strokeRect(rect.x, rect.y, rect.w, rect.h);

    // Draw image
    if (img) {
      drawImageInPanel(ctx, img.dataUrl, rect, state.style.imageFit);
    }

    // Draw panel label
    const labelText = getPanelLabel(state.style.panelLabelStyle, i);
    ctx.font = `${style.labelWeight} ${state.style.labelFontSize}px ${style.labelFont}`;
    ctx.fillStyle = state.style.backgroundColor === 'dark' ? '#FFFFFF' : style.labelColor;

    let labelX = rect.x + 8;
    let labelY = rect.y + 20;
    if (state.style.labelPosition.includes('right')) labelX = rect.x + rect.w - ctx.measureText(labelText).width - 8;
    if (state.style.labelPosition.includes('bottom')) labelY = rect.y + rect.h - 8;

    ctx.fillText(labelText, labelX, labelY);
  }

  // Draw annotations
  for (const ann of state.annotations) {
    drawAnnotation(ctx, ann, panels);
  }

  // Draw caption
  const captionY = figH - 60;

  if (state.metadata.captionTitle) {
    const titleFont = style.captionTitleStyle === 'italic-bold'
      ? `bold italic ${state.style.captionTitleSize}px ${style.captionFont}`
      : style.captionTitleStyle === 'bold'
        ? `bold ${state.style.captionTitleSize}px ${style.captionFont}`
        : `${state.style.captionTitleSize}px ${style.captionFont}`;

    ctx.font = titleFont;
    ctx.fillStyle = state.style.backgroundColor === 'dark' ? '#CCCCCC' : style.captionColor;
    ctx.fillText(`Figure ${state.metadata.figureNumber}.`, 12, captionY);
    const numWidth = ctx.measureText(`Figure ${state.metadata.figureNumber}.`).width;
    ctx.font = `${style.captionWeight} ${state.style.captionTitleSize}px ${style.captionFont}`;
    ctx.fillText(`${state.metadata.captionTitle}`, 12 + numWidth + 4, captionY);
  }

  if (state.metadata.captionDescription) {
    ctx.font = `${style.captionWeight} ${state.style.captionFontSize - 2}px ${style.captionFont}`;
    ctx.fillStyle = state.style.backgroundColor === 'dark' ? '#AAAAAA' : style.captionColor;
    wrapText(ctx, state.metadata.captionDescription, 12, captionY + 20, figW - 24, 16);
  }
}

function drawImageInPanel(
  ctx: CanvasRenderingContext2D,
  dataUrl: string,
  rect: PanelRect,
  fit: string
): void {
  const img = new Image();
  img.src = dataUrl;
  if (!img.complete) return;

  let dx = rect.x, dy = rect.y, dw = rect.w, dh = rect.h;
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const rectRatio = rect.w / rect.h;

  if (fit === 'contain') {
    if (imgRatio > rectRatio) {
      dh = dw / imgRatio;
      dy = rect.y + (rect.h - dh) / 2;
    } else {
      dw = dh * imgRatio;
      dx = rect.x + (rect.w - dw) / 2;
    }
  } else {
    if (imgRatio > rectRatio) {
      dw = dh * imgRatio;
      dx = rect.x + (rect.w - dw) / 2;
    } else {
      dh = dw / imgRatio;
      dy = rect.y + (rect.h - dh) / 2;
    }
  }

  ctx.drawImage(img, dx, dy, dw, dh);
}

function drawAnnotation(
  ctx: CanvasRenderingContext2D,
  ann: Annotation,
  panels: PanelRect[]
): void {
  const panel = panels[ann.panelIndex];
  if (!panel) return;

  const ox = panel.x + ann.x;
  const oy = panel.y + ann.y;

  ctx.save();

  switch (ann.type) {
    case 'arrow': {
      const ex = panel.x + (ann.x2 || ann.x + 40);
      const ey = panel.y + (ann.y2 || ann.y - 40);
      ctx.strokeStyle = ann.color || '#FF0000';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      // Arrowhead
      const angle = Math.atan2(ey - oy, ex - ox);
      ctx.beginPath();
      ctx.moveTo(ex, ey);
      ctx.lineTo(ex - 8 * Math.cos(angle - 0.4), ey - 8 * Math.sin(angle - 0.4));
      ctx.lineTo(ex - 8 * Math.cos(angle + 0.4), ey - 8 * Math.sin(angle + 0.4));
      ctx.closePath();
      ctx.fillStyle = ann.color || '#FF0000';
      ctx.fill();
      break;
    }
    case 'text': {
      ctx.font = `bold ${ann.fontSize || 12}px Arial`;
      ctx.fillStyle = ann.color || '#FFFFFF';
      const metrics = ctx.measureText(ann.text || '');
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(ox - 2, oy - (ann.fontSize || 12), metrics.width + 4, (ann.fontSize || 12) + 4);
      ctx.fillStyle = ann.color || '#FFFFFF';
      ctx.fillText(ann.text || '', ox, oy);
      break;
    }
    case 'scale-bar': {
      const barW = ann.width || 50;
      ctx.fillStyle = ann.color || '#FFFFFF';
      ctx.fillRect(ox, oy, barW, 4);
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 0.5;
      ctx.strokeRect(ox, oy, barW, 4);
      if (ann.text) {
        ctx.font = `${ann.fontSize || 10}px Arial`;
        ctx.fillStyle = ann.color || '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.fillText(ann.text, ox + barW / 2, oy - 4);
        ctx.textAlign = 'start';
      }
      break;
    }
    case 'significance': {
      const stars = '*'.repeat(ann.level || 1);
      ctx.font = `bold ${ann.fontSize || 16}px Arial`;
      ctx.fillStyle = ann.color || '#000000';
      ctx.fillText(stars, ox, oy);
      break;
    }
    case 'circle': {
      ctx.strokeStyle = ann.color || '#FF0000';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ox, oy, ann.radius || 20, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case 'rectangle': {
      ctx.strokeStyle = ann.color || '#FF0000';
      ctx.lineWidth = 2;
      ctx.strokeRect(ox, oy, ann.width || 60, ann.height || 40);
      break;
    }
    case 'pin': {
      const num = ann.text || '1';
      ctx.fillStyle = ann.color || '#FF0000';
      ctx.beginPath();
      ctx.arc(ox, oy, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 10px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(num, ox, oy);
      ctx.textAlign = 'start';
      ctx.textBaseline = 'alphabetic';
      break;
    }
    case 'magnify': {
      const size = ann.radius || 50;
      ctx.strokeStyle = ann.color || '#FF0000';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ox + size, oy + size, size, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = ann.color || '#FF0000';
      ctx.beginPath();
      ctx.arc(ox + size, oy + size, 3, 0, Math.PI * 2);
      ctx.fill();
      // Dashed line from center to zoom box
      ctx.setLineDash([3, 3]);
      ctx.strokeRect(ox, oy, size * 0.6, size * 0.6);
      ctx.setLineDash([]);
      break;
    }
    case 'bracket': {
      ctx.strokeStyle = ann.color || '#000000';
      ctx.lineWidth = 1.5;
      const bh = ann.height || 40;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(ox - 5, oy);
      ctx.moveTo(ox, oy);
      ctx.lineTo(ox, oy + bh);
      ctx.moveTo(ox, oy + bh);
      ctx.lineTo(ox - 5, oy + bh);
      ctx.stroke();
      break;
    }
  }

  ctx.restore();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): void {
  const words = text.split(' ');
  let line = '';
  let curY = y;

  for (const word of words) {
    const testLine = line + word + ' ';
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && line !== '') {
      ctx.fillText(line.trim(), x, curY);
      line = word + ' ';
      curY += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line.trim(), x, curY);
}
