import { useRef, useEffect, useCallback, useState } from 'react';
import type { AnnotationType, BackgroundColor, PanelLabelStyle, LabelPosition, ImageFit } from '@/types/figure';
import { renderFigure } from '@/lib/canvas-renderer';
import { journalStyles, getPanelCount } from '@/lib/journal-styles';
import { useEditorState } from '@/hooks/use-editor';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Separator } from '@/components/ui/separator';
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  ArrowUpRight,
  Type,
  Hash,
  Circle,
  Square,
  Ruler,
  ZoomIn,
  Brackets,
  Asterisk,
  MousePointer2,
  Trash2,
  Undo2,
  Redo2,
  Download,
  Copy,
  Image as ImageIcon,
  Newspaper,
  Palette,
  FileText,
  Sparkles,
  X,
} from 'lucide-react';

const LAYOUTS = [
  { value: 'single' as const, label: 'Single', desc: '1 panel' },
  { value: '2-panel' as const, label: '2-Panel', desc: 'side by side' },
  { value: '3-panel' as const, label: '3-Panel', desc: 'horizontal' },
  { value: '2x2-grid' as const, label: '2x2 Grid', desc: '4 panels' },
  { value: '1+2' as const, label: '1+2', desc: '1 large + 2 small' },
];

const JOURNAL_LIST = Object.entries(journalStyles).map(([key, val]) => ({
  value: key as keyof typeof journalStyles,
  label: val.name,
  desc: val.description,
}));

const TOOLS: { type: AnnotationType | 'select'; icon: React.ReactNode; label: string }[] = [
  { type: 'select', icon: <MousePointer2 className="w-4 h-4" />, label: 'Select' },
  { type: 'arrow', icon: <ArrowUpRight className="w-4 h-4" />, label: 'Arrow' },
  { type: 'text', icon: <Type className="w-4 h-4" />, label: 'Text Label' },
  { type: 'pin', icon: <Hash className="w-4 h-4" />, label: 'Numbered Pin' },
  { type: 'circle', icon: <Circle className="w-4 h-4" />, label: 'Circle / ROI' },
  { type: 'rectangle', icon: <Square className="w-4 h-4" />, label: 'Rectangle' },
  { type: 'scale-bar', icon: <Ruler className="w-4 h-4" />, label: 'Scale Bar' },
  { type: 'magnify', icon: <ZoomIn className="w-4 h-4" />, label: 'Magnify Region' },
  { type: 'bracket', icon: <Brackets className="w-4 h-4" />, label: 'Bracket' },
  { type: 'significance', icon: <Asterisk className="w-4 h-4" />, label: 'Significance (*, **, ***)' },
];

const FUNNY_CAPTIONS = [
  'Morphological analysis of domestic feline subjects',
  'Unexpected experimental outcomes that nobody asked for',
  'Evidence that we should have gone into finance',
  'Visual proof that the universe has a sense of humor',
  'Representative images of pure academic chaos',
  'Statistically significant proof of late-night decisions',
];

const FUNNY_DESCRIPTIONS = [
  'Representative images showing the characteristic features observed in our study. Scale bars represent wishful thinking.',
  'Panels depicting the gradual descent into scientific madness. All experiments were conducted under the influence of excessive caffeine.',
  'Visual evidence supporting our controversial hypothesis. Peer reviewers are advised to suspend disbelief.',
];

export default function Editor() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const editor = useEditorState();
  const { state } = editor;
  const [dragOver, setDragOver] = useState(false);
  const [showLanding, setShowLanding] = useState(true);

  // Render canvas on state change
  useEffect(() => {
    if (!canvasRef.current) return;
    renderFigure(canvasRef.current, state, false);
  }, [state]);

  const handleFiles = useCallback((files: FileList | null) => {
    if (!files) return;
    Array.from(files).forEach((file, i) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          editor.addImage({
            id: `img-${Date.now()}-${i}`,
            dataUrl: e.target?.result as string,
            originalWidth: img.naturalWidth,
            originalHeight: img.naturalHeight,
            fileName: file.name,
          });
        };
        img.src = e.target?.result as string;
      };
      reader.readAsDataURL(file);
    });
    setShowLanding(false);
  }, [editor]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    handleFiles(e.dataTransfer.files);
  }, [handleFiles]);

  const handleCanvasClick = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!state.activeTool || state.activeTool === 'select') return;
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Determine which panel was clicked
    const style = journalStyles[state.journalStyle];
    const figW = rect.width;
    const figH = rect.height;
    const gap = style.panelGap;
    const padding = 12;

    let panelIndex = 0;
    // Simple heuristic: divide by columns
    if (state.layout === '2-panel') {
      panelIndex = x < figW / 2 ? 0 : 1;
    } else if (state.layout === '3-panel') {
      panelIndex = Math.min(2, Math.floor(x / (figW / 3)));
    } else if (state.layout === '2x2-grid') {
      const col = x < figW / 2 ? 0 : 1;
      const row = y < figH / 2 ? 0 : 1;
      panelIndex = row * 2 + col;
    } else if (state.layout === '1+2') {
      if (x < figW / 2) panelIndex = 0;
      else panelIndex = y < figH / 2 ? 1 : 2;
    }

    // Convert to panel-relative coordinates
    const panelW = state.layout === 'single' ? figW - padding * 2 : (figW - padding * 2 - gap) / (state.layout === '3-panel' ? 3 : 2);
    const relX = x - padding - (panelIndex % 2 === 1 ? panelW + gap : 0);
    const relY = y - padding - 24;

    editor.addAnnotation({
      type: state.activeTool,
      panelIndex,
      x: Math.max(0, relX),
      y: Math.max(0, relY),
      text: state.activeTool === 'pin' ? `${state.annotations.length + 1}` : state.activeTool === 'significance' ? '*' : '',
      color: '#FF0000',
      fontSize: 12,
      level: 1,
      radius: 20,
      width: 50,
      height: 40,
    });
  }, [state, editor]);

  const handleExport = useCallback(() => {
    if (!canvasRef.current) return;
    const exportCanvas = document.createElement('canvas');
    renderFigure(exportCanvas, state, true);
    const link = document.createElement('a');
    link.download = `figure-${state.metadata.figureNumber}.png`;
    link.href = exportCanvas.toDataURL('image/png');
    link.click();
  }, [state]);

  const handleCopyToClipboard = useCallback(async () => {
    if (!canvasRef.current) return;
    const exportCanvas = document.createElement('canvas');
    renderFigure(exportCanvas, state, true);
    exportCanvas.toBlob(async (blob) => {
      if (blob) {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      }
    }, 'image/png');
  }, [state]);

  const randomCaption = useCallback(() => {
    const isFun = state.metadata.captionMode === 'fun';
    const pool = isFun ? FUNNY_CAPTIONS : FUNNY_DESCRIPTIONS;
    const random = pool[Math.floor(Math.random() * pool.length)];
    editor.setMetadata({ captionTitle: random });
  }, [state.metadata.captionMode, editor]);

  const randomDescription = useCallback(() => {
    const isFun = state.metadata.captionMode === 'fun';
    const pool = isFun ? FUNNY_DESCRIPTIONS : FUNNY_DESCRIPTIONS;
    const random = pool[Math.floor(Math.random() * pool.length)];
    editor.setMetadata({ captionDescription: random });
  }, [state.metadata.captionMode, editor]);

  // Landing page
  if (showLanding) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background">
        <div className="text-center max-w-xl px-6">
          <div className="flex items-center justify-center gap-2 mb-6">
            <Newspaper className="w-8 h-8 text-primary" />
            <h1 className="text-4xl font-bold tracking-tight" style={{ color: 'var(--primary)' }}>PaperFig</h1>
          </div>
          <p className="text-lg text-muted-foreground mb-2" style={{ fontWeight: 500 }}>
            Turn any photo into an academic paper figure
          </p>
          <p className="text-sm text-muted-foreground mb-8">
            Panel labels, captions, citations, 8 journal styles. Free, runs in your browser, no uploads.
          </p>
          <div
            className={`border-2 border-dashed rounded-xl p-12 transition-colors cursor-pointer ${
              dragOver ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
            }`}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <ImageIcon className="w-10 h-10 mx-auto mb-3 text-muted-foreground" />
            <p className="text-sm font-medium text-muted-foreground">Drop images or click to upload</p>
            <p className="text-xs text-muted-foreground/60 mt-1">PNG, JPG, WEBP</p>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
          <Button
            variant="outline"
            className="mt-6"
            onClick={() => setShowLanding(false)}
          >
            Open Editor without images
          </Button>
        </div>
      </div>
    );
  }

  return (
    <TooltipProvider>
      <div className="h-screen flex bg-background overflow-hidden">
        {/* Left Panel */}
        <div className="w-[280px] border-r border-border flex flex-col bg-sidebar sidebar-scroll overflow-y-auto shrink-0">
          {/* Logo */}
          <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
            <Newspaper className="w-5 h-5 text-primary" />
            <span className="font-semibold text-sm" style={{ color: 'var(--primary)' }}>PaperFig</span>
            <span className="text-xs text-muted-foreground ml-auto">Client-side</span>
          </div>

          {/* Images */}
          <section className="px-4 py-3 border-b border-border">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Images</h3>
            <div
              className={`border-2 border-dashed rounded-lg p-4 text-center transition-colors cursor-pointer ${
                dragOver ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/40'
              }`}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <ImageIcon className="w-5 h-5 mx-auto mb-1 text-muted-foreground" />
              <p className="text-xs text-muted-foreground">Drop or click to upload</p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => handleFiles(e.target.files)}
            />
            {state.images.length > 0 && (
              <div className="mt-2 space-y-1">
                {state.images.map((img, i) => (
                  <div key={img.id} className="flex items-center gap-2 text-xs p-1.5 rounded bg-secondary/50">
                    <span className="font-medium">{String.fromCharCode(97 + i)})</span>
                    <span className="truncate flex-1">{img.fileName}</span>
                    <button onClick={() => editor.removeImage(img.id)} className="text-muted-foreground hover:text-destructive">
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Layout */}
          <section className="px-4 py-3 border-b border-border">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Layout</h3>
            <div className="grid grid-cols-3 gap-1.5">
              {LAYOUTS.map(l => (
                <button
                  key={l.value}
                  onClick={() => editor.setLayout(l.value)}
                  className={`text-xs px-2 py-1.5 rounded border transition-colors ${
                    state.layout === l.value
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-secondary/50 border-border hover:border-primary/40 text-foreground'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </section>

          {/* Journal Style */}
          <section className="px-4 py-3 border-b border-border">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Journal Style</h3>
            <div className="space-y-1">
              {JOURNAL_LIST.map(j => (
                <button
                  key={j.value}
                  onClick={() => editor.setJournalStyle(j.value)}
                  className={`w-full text-left text-xs px-3 py-2 rounded border transition-colors ${
                    state.journalStyle === j.value
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-secondary/50 border-border hover:border-primary/40'
                  }`}
                >
                  <span className="font-medium">{j.label}</span>
                  <span className={`ml-1 ${state.journalStyle === j.value ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}>
                    {j.desc}
                  </span>
                </button>
              ))}
            </div>
          </section>

          {/* Metadata */}
          <section className="px-4 py-3 border-b border-border">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Metadata</h3>
            <div className="space-y-2">
              <div>
                <Label className="text-xs">Author</Label>
                <Input
                  className="h-7 text-xs"
                  placeholder="e.g. Wang, H."
                  value={state.metadata.author}
                  onChange={e => editor.setMetadata({ author: e.target.value })}
                />
              </div>
              <div>
                <Label className="text-xs">Institution</Label>
                <Input
                  className="h-7 text-xs"
                  placeholder="e.g. NYU"
                  value={state.metadata.institution}
                  onChange={e => editor.setMetadata({ institution: e.target.value })}
                />
              </div>
              <div>
                <Label className="text-xs">References</Label>
                <Input
                  className="h-7 text-xs"
                  placeholder="e.g. Liu, Y. & Chen, Z."
                  value={state.metadata.references}
                  onChange={e => editor.setMetadata({ references: e.target.value })}
                />
              </div>
              <div className="flex items-center gap-2">
                <Label className="text-xs">Figure No.</Label>
                <Input
                  type="number"
                  className="h-7 text-xs w-16"
                  value={state.metadata.figureNumber}
                  onChange={e => editor.setMetadata({ figureNumber: parseInt(e.target.value) || 1 })}
                />
              </div>
              <div>
                <Label className="text-xs">Caption Mode</Label>
                <div className="flex gap-1 mt-1">
                  <button
                    onClick={() => editor.setMetadata({ captionMode: 'serious' })}
                    className={`text-xs px-3 py-1 rounded border transition-colors ${
                      state.metadata.captionMode === 'serious'
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-secondary/50 border-border'
                    }`}
                  >
                    Serious
                  </button>
                  <button
                    onClick={() => editor.setMetadata({ captionMode: 'fun' })}
                    className={`text-xs px-3 py-1 rounded border transition-colors ${
                      state.metadata.captionMode === 'fun'
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-secondary/50 border-border'
                    }`}
                  >
                    Fun
                  </button>
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between">
                  <Label className="text-xs">Caption Title</Label>
                  <button onClick={randomCaption} className="text-xs text-primary hover:underline flex items-center gap-0.5">
                    <Sparkles className="w-3 h-3" /> Random
                  </button>
                </div>
                <Input
                  className="h-7 text-xs"
                  placeholder="Enter caption title..."
                  value={state.metadata.captionTitle}
                  onChange={e => editor.setMetadata({ captionTitle: e.target.value })}
                />
              </div>
              <div>
                <div className="flex items-center justify-between">
                  <Label className="text-xs">Caption Description</Label>
                  <button onClick={randomDescription} className="text-xs text-primary hover:underline flex items-center gap-0.5">
                    <Sparkles className="w-3 h-3" /> Random
                  </button>
                </div>
                <Input
                  className="h-7 text-xs"
                  placeholder="Enter description..."
                  value={state.metadata.captionDescription}
                  onChange={e => editor.setMetadata({ captionDescription: e.target.value })}
                />
              </div>
            </div>
          </section>
        </div>

        {/* Center: Canvas + Toolbar */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Toolbar */}
          <div className="flex items-center gap-1 px-3 py-2 border-b border-border bg-card shrink-0 overflow-x-auto">
            {TOOLS.map(tool => (
              <Tooltip key={tool.type}>
                <TooltipTrigger asChild>
                  <button
                    onClick={() => editor.setActiveTool(state.activeTool === tool.type ? null : tool.type)}
                    className={`p-1.5 rounded transition-colors ${
                      state.activeTool === tool.type
                        ? 'bg-primary text-primary-foreground'
                        : 'hover:bg-secondary text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {tool.icon}
                  </button>
                </TooltipTrigger>
                <TooltipContent side="bottom" className="text-xs">
                  {tool.label}
                </TooltipContent>
              </Tooltip>
            ))}

            <Separator orientation="vertical" className="h-6 mx-1" />

            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={editor.clearAnnotations}
                  className="p-1.5 rounded hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-xs">Clear all annotations</TooltipContent>
            </Tooltip>

            <div className="flex-1" />

            <Tooltip>
              <TooltipTrigger asChild>
                <button className="p-1.5 rounded hover:bg-secondary text-muted-foreground transition-colors">
                  <Undo2 className="w-4 h-4" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-xs">Undo</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <button className="p-1.5 rounded hover:bg-secondary text-muted-foreground transition-colors">
                  <Redo2 className="w-4 h-4" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-xs">Redo</TooltipContent>
            </Tooltip>
          </div>

          {/* Canvas Area */}
          <div className="flex-1 flex items-center justify-center p-6 bg-secondary/20 overflow-auto">
            <div className="bg-white shadow-lg rounded" style={{ lineHeight: 0 }}>
              <canvas
                ref={canvasRef}
                className="max-w-full cursor-crosshair"
                style={{ width: 680, height: 520 }}
                onClick={handleCanvasClick}
              />
            </div>
          </div>

          {/* Bottom info bar */}
          <div className="flex items-center gap-4 px-4 py-1.5 border-t border-border bg-card text-xs text-muted-foreground shrink-0">
            <span>Style: {journalStyles[state.journalStyle].name}</span>
            <span>Layout: {state.layout}</span>
            <span>Panels: {getPanelCount(state.layout)}</span>
            <span>Annotations: {state.annotations.length}</span>
            <span className="ml-auto">All processing runs locally in your browser</span>
          </div>
        </div>

        {/* Right Panel */}
        <div className="w-[260px] border-l border-border flex flex-col bg-sidebar sidebar-scroll overflow-y-auto shrink-0">
          {/* Style */}
          <section className="px-4 py-3 border-b border-border">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1">
              <Palette className="w-3 h-3" /> Style
            </h3>
            <div className="space-y-3">
              <div>
                <Label className="text-xs">Background</Label>
                <Select
                  value={state.style.backgroundColor}
                  onValueChange={(v) => editor.setStyle({ backgroundColor: v as BackgroundColor })}
                >
                  <SelectTrigger className="h-7 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="white">White</SelectItem>
                    <SelectItem value="light-gray">Light Gray</SelectItem>
                    <SelectItem value="dark">Dark</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-xs">Panel Labels</Label>
                <Select
                  value={state.style.panelLabelStyle}
                  onValueChange={(v) => editor.setStyle({ panelLabelStyle: v as PanelLabelStyle })}
                >
                  <SelectTrigger className="h-7 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="(a), (b), (c)">(a), (b), (c)</SelectItem>
                    <SelectItem value="A, B, C">A, B, C</SelectItem>
                    <SelectItem value="a, b, c">a, b, c</SelectItem>
                    <SelectItem value="1, 2, 3">1, 2, 3</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-xs">Label Position</Label>
                <Select
                  value={state.style.labelPosition}
                  onValueChange={(v) => editor.setStyle({ labelPosition: v as LabelPosition })}
                >
                  <SelectTrigger className="h-7 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="top-left">Top Left</SelectItem>
                    <SelectItem value="top-right">Top Right</SelectItem>
                    <SelectItem value="bottom-left">Bottom Left</SelectItem>
                    <SelectItem value="bottom-right">Bottom Right</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-xs">Image Fit</Label>
                <Select
                  value={state.style.imageFit}
                  onValueChange={(v) => editor.setStyle({ imageFit: v as ImageFit })}
                >
                  <SelectTrigger className="h-7 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="contain">Contain (fit)</SelectItem>
                    <SelectItem value="cover">Cover (fill)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-xs">Border Width: {state.style.borderWidth}px</Label>
                <Slider
                  min={0}
                  max={8}
                  step={0.5}
                  value={[state.style.borderWidth]}
                  onValueChange={([v]) => editor.setStyle({ borderWidth: v })}
                />
              </div>

              <div>
                <Label className="text-xs">Label Font Size: {state.style.labelFontSize}px</Label>
                <Slider
                  min={8}
                  max={24}
                  step={1}
                  value={[state.style.labelFontSize]}
                  onValueChange={([v]) => editor.setStyle({ labelFontSize: v })}
                />
              </div>

              <div>
                <Label className="text-xs">Caption Font Size: {state.style.captionFontSize}px</Label>
                <Slider
                  min={10}
                  max={20}
                  step={1}
                  value={[state.style.captionFontSize]}
                  onValueChange={([v]) => editor.setStyle({ captionFontSize: v })}
                />
              </div>
            </div>
          </section>

          {/* Export */}
          <section className="px-4 py-3 border-b border-border">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1">
              <Download className="w-3 h-3" /> Export
            </h3>
            <div className="space-y-3">
              <div>
                <Label className="text-xs">Width</Label>
                <Select
                  value={String(state.exportConfig.width)}
                  onValueChange={(v) => editor.setExportConfig({ width: parseInt(v) })}
                >
                  <SelectTrigger className="h-7 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="480">480px</SelectItem>
                    <SelectItem value="680">680px</SelectItem>
                    <SelectItem value="900">900px</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-xs">Resolution</Label>
                <Select
                  value={String(state.exportConfig.scale)}
                  onValueChange={(v) => editor.setExportConfig({ scale: parseInt(v) })}
                >
                  <SelectTrigger className="h-7 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1x</SelectItem>
                    <SelectItem value="2">2x (recommended)</SelectItem>
                    <SelectItem value="3">3x (print quality)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-2">
                <Button onClick={handleExport} className="flex-1 h-8 text-xs" size="sm">
                  <Download className="w-3 h-3 mr-1" /> PNG
                </Button>
                <Button onClick={handleCopyToClipboard} variant="outline" className="flex-1 h-8 text-xs" size="sm">
                  <Copy className="w-3 h-3 mr-1" /> Copy
                </Button>
              </div>
            </div>
          </section>

          {/* Social Caption */}
          <section className="px-4 py-3">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1">
              <FileText className="w-3 h-3" /> Post Caption
            </h3>
            <div className="flex gap-1 mb-2">
              <button
                onClick={() => editor.setMetadata({ captionMode: 'serious' })}
                className={`text-xs px-2 py-1 rounded border transition-colors ${
                  state.metadata.captionMode === 'serious'
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-secondary/50 border-border'
                }`}
              >
                Formal
              </button>
              <button
                onClick={() => editor.setMetadata({ captionMode: 'fun' })}
                className={`text-xs px-2 py-1 rounded border transition-colors ${
                  state.metadata.captionMode === 'fun'
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-secondary/50 border-border'
                }`}
              >
                Meme
              </button>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {state.metadata.captionTitle
                ? `"Figure ${state.metadata.figureNumber}. ${state.metadata.captionTitle}${state.metadata.captionDescription ? '. ' + state.metadata.captionDescription : ''}"`
                : 'Add caption title and description to generate a post caption.'
              }
            </p>
          </section>
        </div>
      </div>
    </TooltipProvider>
  );
}
