import { useState, useCallback } from 'react';
import type { EditorState, PanelImage, JournalStyle, LayoutType, FigureStyle, FigureMetadata, Annotation, AnnotationType, FigureExport } from '@/types/figure';
import { DEFAULT_STATE } from '@/lib/canvas-renderer';

let nextId = 1;
function uid(): string {
  return `ann-${nextId++}`;
}

export function useEditorState() {
  const [state, setState] = useState<EditorState>(DEFAULT_STATE);

  const addImage = useCallback((img: PanelImage) => {
    setState(s => {
      const existing = s.images.find(i => i.id === img.id);
      if (existing) return s;
      const newImages = [...s.images, img];
      return { ...s, images: newImages };
    });
  }, []);

  const removeImage = useCallback((id: string) => {
    setState(s => ({
      ...s,
      images: s.images.filter(i => i.id !== id),
    }));
  }, []);

  const setLayout = useCallback((layout: LayoutType) => {
    setState(s => ({ ...s, layout }));
  }, []);

  const setJournalStyle = useCallback((journalStyle: JournalStyle) => {
    setState(s => ({ ...s, journalStyle }));
  }, []);

  const setMetadata = useCallback((patch: Partial<FigureMetadata>) => {
    setState(s => ({ ...s, metadata: { ...s.metadata, ...patch } }));
  }, []);

  const setStyle = useCallback((patch: Partial<FigureStyle>) => {
    setState(s => ({ ...s, style: { ...s.style, ...patch } }));
  }, []);

  const setActiveTool = useCallback((tool: AnnotationType | 'select' | null) => {
    setState(s => ({ ...s, activeTool: tool }));
  }, []);

  const addAnnotation = useCallback((ann: Omit<Annotation, 'id'>) => {
    const newAnn: Annotation = { ...ann, id: uid() };
    setState(s => ({
      ...s,
      annotations: [...s.annotations, newAnn],
      selectedAnnotation: newAnn.id,
    }));
  }, []);

  const updateAnnotation = useCallback((id: string, patch: Partial<Annotation>) => {
    setState(s => ({
      ...s,
      annotations: s.annotations.map(a => a.id === id ? { ...a, ...patch } : a),
    }));
  }, []);

  const removeAnnotation = useCallback((id: string) => {
    setState(s => ({
      ...s,
      annotations: s.annotations.filter(a => a.id !== id),
      selectedAnnotation: s.selectedAnnotation === id ? null : s.selectedAnnotation,
    }));
  }, []);

  const clearAnnotations = useCallback(() => {
    setState(s => ({ ...s, annotations: [], selectedAnnotation: null }));
  }, []);

  const setExportConfig = useCallback((patch: Partial<FigureExport>) => {
    setState(s => ({ ...s, exportConfig: { ...s.exportConfig, ...patch } }));
  }, []);

  return {
    state,
    addImage,
    removeImage,
    setLayout,
    setJournalStyle,
    setMetadata,
    setStyle,
    setActiveTool,
    addAnnotation,
    updateAnnotation,
    removeAnnotation,
    clearAnnotations,
    setExportConfig,
  };
}
