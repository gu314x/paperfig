import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Newspaper, Shield, Zap, Download, Lock } from 'lucide-react';

const JOURNAL_PREVIEW = [
  { name: 'Nature', style: 'Clean, minimal sans-serif' },
  { name: 'IEEE', style: 'Serif, compact' },
  { name: 'Cell', style: 'Bold headers' },
  { name: 'Science', style: 'Compact serif caption' },
  { name: 'PNAS', style: 'Science-style variant' },
  { name: 'ACS', style: 'Chemistry standard' },
  { name: 'Lancet', style: 'Medical journal' },
  { name: 'Meme Paper', style: 'Pseudo-academic fun' },
];

export default function Index() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Newspaper className="w-5 h-5" style={{ color: 'var(--primary)' }} />
            <span className="font-bold" style={{ color: 'var(--primary)' }}>PaperFig</span>
          </div>
          <Button onClick={() => navigate('/editor')} size="sm" className="text-xs">
            Open Editor
          </Button>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-3xl mx-auto px-6 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full mb-6"
          style={{ background: 'var(--accent)', color: 'var(--accent-foreground)' }}>
          <Lock className="w-3 h-3" /> Free &middot; Client-side &middot; No uploads
        </div>

        <h1 className="font-bold tracking-tight mb-4" style={{ fontSize: 'var(--font-size-display)', lineHeight: 1.1 }}>
          Turn any photo into a
          <br />
          <span style={{ color: 'var(--primary)' }}>paper figure</span>
        </h1>

        <p className="text-muted-foreground mb-8 max-w-lg mx-auto" style={{ fontSize: 'var(--font-size-body)', lineHeight: 'var(--line-height)' }}>
          Make any photo look like an academic paper figure. Panel labels, captions, citations,
          8 journal styles. All processing happens in your browser — your images never leave your device.
        </p>

        <div className="flex items-center justify-center gap-3">
          <Button onClick={() => navigate('/editor')} size="lg" className="text-sm px-8">
            Start Making Figures
          </Button>
        </div>
      </section>

      {/* Journal Styles */}
      <section className="max-w-4xl mx-auto px-6 pb-16">
        <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider text-center mb-6">
          8 Journal Styles
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {JOURNAL_PREVIEW.map(j => (
            <div key={j.name} className="p-3 rounded-lg border border-border bg-card hover:border-primary/30 transition-colors">
              <p className="font-semibold text-sm">{j.name}</p>
              <p className="text-xs text-muted-foreground">{j.style}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="max-w-4xl mx-auto px-6 pb-20">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="text-center p-6">
            <div className="w-10 h-10 rounded-full mx-auto mb-3 flex items-center justify-center"
              style={{ background: 'var(--accent)' }}>
              <Zap className="w-5 h-5" style={{ color: 'var(--primary)' }} />
            </div>
            <h3 className="font-semibold text-sm mb-1">Instant Conversion</h3>
            <p className="text-xs text-muted-foreground">Upload a photo, pick a journal style, get a publication-ready figure in seconds.</p>
          </div>

          <div className="text-center p-6">
            <div className="w-10 h-10 rounded-full mx-auto mb-3 flex items-center justify-center"
              style={{ background: 'var(--accent)' }}>
              <Shield className="w-5 h-5" style={{ color: 'var(--primary)' }} />
            </div>
            <h3 className="font-semibold text-sm mb-1">Privacy First</h3>
            <p className="text-xs text-muted-foreground">All image processing runs locally in your browser. Nothing is uploaded to any server.</p>
          </div>

          <div className="text-center p-6">
            <div className="w-10 h-10 rounded-full mx-auto mb-3 flex items-center justify-center"
              style={{ background: 'var(--accent)' }}>
              <Download className="w-5 h-5" style={{ color: 'var(--primary)' }} />
            </div>
            <h3 className="font-semibold text-sm mb-1">HD Export</h3>
            <p className="text-xs text-muted-foreground">Export as high-resolution PNG up to 3x scale. Ready for journal submission at 300+ DPI.</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-6 text-center text-xs text-muted-foreground">
        <p>PaperFig — Academic Figure Generator &middot; Built with Canvas &middot; No server required</p>
      </footer>
    </div>
  );
}
