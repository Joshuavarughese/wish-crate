import React, { Suspense, useMemo, useState } from 'react';
import {
  Sparkles,
  ArrowLeft,
  Play,
  SlidersHorizontal,
  Download,
  Copy,
  Check,
  CalendarHeart,
  Layers,
  X,
} from 'lucide-react';
import { CelebrationConfig, TreeLightTheme } from '../shared/types/celebration';
import { EVENT_CATEGORIES, EventCategoryId, THEME_CATALOG, ThemeMeta } from './catalog';

interface ShowcaseHubProps {
  config: CelebrationConfig;
}

export const ShowcaseHub: React.FC<ShowcaseHubProps> = ({ config: initialConfig }) => {
  const [selectedEvent, setSelectedEvent] = useState<EventCategoryId | null>(null);
  const [activeDemoTheme, setActiveDemoTheme] = useState<ThemeMeta | null>(null);
  const [demoConfig, setDemoConfig] = useState<CelebrationConfig>(initialConfig);
  const [configOpen, setConfigOpen] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState(false);

  const LazyTheme = useMemo(() => {
    if (!activeDemoTheme) return null;
    return React.lazy(activeDemoTheme.loader);
  }, [activeDemoTheme]);

  const visibleThemes = useMemo(() => {
    if (!selectedEvent) return THEME_CATALOG;
    return THEME_CATALOG.filter((t) => t.events.includes(selectedEvent));
  }, [selectedEvent]);

  const buildCommand = `VITE_THEME=${activeDemoTheme?.id || 'christmas-kids'} VITE_PRESET=demo-showcase npm run build`;

  const handleCopyCommand = () => {
    navigator.clipboard?.writeText(buildCommand).then(() => {
      setCopiedCmd(true);
      setTimeout(() => setCopiedCmd(false), 2000);
    });
  };

  const handleDownloadPreset = () => {
    const content = `import { CelebrationConfig } from '../../shared/types/celebration';\n\nexport const EVENT_CONFIG: CelebrationConfig = ${JSON.stringify(
      demoConfig,
      null,
      2
    )};\n`;
    const blob = new Blob([content], { type: 'text/typescript' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${demoConfig.kidName.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'custom'}-preset.ts`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // DEMO PREVIEW MODE
  if (activeDemoTheme && LazyTheme) {
    return (
      <div style={{ position: 'relative', minHeight: '100vh' }}>
        <Suspense
          fallback={
            <div
              style={{
                minHeight: '100vh',
                display: 'grid',
                placeItems: 'center',
                color: '#fde68a',
                fontSize: '1.1rem',
              }}
            >
              Loading {activeDemoTheme.name}...
            </div>
          }
        >
          <LazyTheme config={demoConfig} />
        </Suspense>

        {/* Floating Hub Return Pill */}
        <div
          style={{
            position: 'fixed',
            bottom: '18px',
            left: '18px',
            zIndex: 999,
            display: 'flex',
            gap: '8px',
            flexWrap: 'wrap',
          }}
        >
          <button
            type="button"
            className="btn-glass"
            onClick={() => setActiveDemoTheme(null)}
            style={{
              padding: '9px 15px',
              borderRadius: '999px',
              fontSize: '0.84rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <ArrowLeft size={15} /> Back to wishcrate Hub
          </button>

          <button
            type="button"
            className="btn-gold"
            onClick={() => setConfigOpen(true)}
            style={{
              padding: '9px 15px',
              borderRadius: '999px',
              fontSize: '0.84rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <SlidersHorizontal size={15} /> Configure &amp; Build
          </button>
        </div>
      </div>
    );
  }

  // SHOWCASE HUB VIEW
  return (
    <div
      style={{
        minHeight: '100vh',
        padding: '40px 20px 70px',
        maxWidth: '1080px',
        margin: '0 auto',
      }}
    >
      {/* Header */}
      <header
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
          marginBottom: '36px',
        }}
      >
        <div>
          <div className="pill-badge" style={{ marginBottom: '10px' }}>
            <Sparkles size={14} />
            <span>wishcrate &bull; Theme &amp; Event Studio</span>
          </div>
          <h1 className="font-display text-gold-gradient" style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}>
            Choose an Event &amp; Theme
          </h1>
          <p style={{ color: '#cbd5e1', marginTop: '6px', maxWidth: '620px', lineHeight: 1.6 }}>
            Preview available celebration themes with sample data, customize details, or run{' '}
            <code style={{ color: '#ffd970' }}>npm run configure</code> to build a single-theme site.
          </p>
        </div>

        <button
          type="button"
          className="btn-gold"
          onClick={() => setConfigOpen(true)}
          style={{
            padding: '11px 20px',
            borderRadius: '999px',
            fontSize: '0.92rem',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <SlidersHorizontal size={16} /> Configure &amp; Build
        </button>
      </header>

      {/* STEP 1: EVENTS */}
      <section style={{ marginBottom: '40px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
          <h2 className="font-display" style={{ fontSize: '1.35rem', color: '#fff6d1', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CalendarHeart size={18} color="#f472b6" /> 1. Select Event
          </h2>
          {selectedEvent && (
            <button
              type="button"
              className="btn-glass"
              onClick={() => setSelectedEvent(null)}
              style={{ padding: '5px 12px', borderRadius: '999px', fontSize: '0.8rem' }}
            >
              Show All Events
            </button>
          )}
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '14px',
          }}
        >
          {EVENT_CATEGORIES.map((ev) => {
            const active = selectedEvent === ev.id;
            return (
              <button
                key={ev.id}
                type="button"
                onClick={() => setSelectedEvent(active ? null : ev.id)}
                className="glass-festive"
                style={{
                  textAlign: 'left',
                  padding: '20px',
                  borderRadius: '20px',
                  cursor: 'pointer',
                  border: active
                    ? '2px solid #ffd970'
                    : '1px solid rgba(249, 168, 212, 0.25)',
                  transform: active ? 'translateY(-3px)' : 'none',
                  transition: 'all 0.2s ease',
                }}
              >
                <h3 className="font-display" style={{ fontSize: '1.15rem', color: active ? '#ffd970' : '#fff', marginBottom: '6px' }}>
                  {ev.title}
                </h3>
                <p style={{ fontSize: '0.85rem', color: '#cbd5e1', lineHeight: 1.5 }}>
                  {ev.subtitle}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* STEP 2: AVAILABLE THEMES */}
      <section>
        <h2 className="font-display" style={{ fontSize: '1.35rem', color: '#fff6d1', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Layers size={18} color="#ffd970" /> 2. Available Themes ({visibleThemes.length})
        </h2>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
            gap: '18px',
          }}
        >
          {visibleThemes.map((theme) => (
            <div
              key={theme.id}
              className="glass-festive"
              style={{
                borderRadius: '24px',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <div
                style={{
                  height: '110px',
                  background: theme.accent,
                  padding: '18px',
                  display: 'flex',
                  alignItems: 'flex-end',
                  justifyContent: 'space-between',
                }}
              >
                <span
                  style={{
                    background: 'rgba(0,0,0,0.4)',
                    color: '#fff',
                    fontSize: '0.74rem',
                    fontWeight: 700,
                    padding: '4px 10px',
                    borderRadius: '999px',
                  }}
                >
                  {theme.id}
                </span>
                <span
                  style={{
                    background: '#10b981',
                    color: '#fff',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    padding: '4px 10px',
                    borderRadius: '999px',
                  }}
                >
                  Ready
                </span>
              </div>

              <div style={{ padding: '20px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '16px' }}>
                <div>
                  <h3 className="font-display" style={{ fontSize: '1.3rem', color: '#fff6d1', marginBottom: '8px' }}>
                    {theme.name}
                  </h3>
                  <p style={{ fontSize: '0.88rem', color: '#cbd5e1', lineHeight: 1.55 }}>
                    {theme.summary}
                  </p>
                </div>

                <button
                  type="button"
                  className="btn-gold"
                  onClick={() => setActiveDemoTheme(theme)}
                  style={{
                    padding: '11px 18px',
                    borderRadius: '999px',
                    fontSize: '0.9rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '7px',
                  }}
                >
                  <Play size={15} /> Preview Live Demo
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CONFIGURE & BUILD MODAL */}
      {configOpen && (
        <div className="modal-backdrop" onClick={() => setConfigOpen(false)}>
          <div className="modal-card glass-festive" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="font-display" style={{ fontSize: '1.4rem', color: '#fff6d1' }}>
                Configure &amp; Build
              </h2>
              <button className="icon-btn" onClick={() => setConfigOpen(false)} aria-label="Close">
                <X size={18} />
              </button>
            </div>

            <div className="modal-body">
              <div className="form-grid-2">
                <label className="form-field">
                  <span>Recipient Name</span>
                  <input
                    type="text"
                    value={demoConfig.kidName}
                    onChange={(e) =>
                      setDemoConfig({ ...demoConfig, kidName: e.target.value })
                    }
                  />
                </label>
                <label className="form-field">
                  <span>Age</span>
                  <input
                    type="number"
                    min={1}
                    value={demoConfig.age}
                    onChange={(e) =>
                      setDemoConfig({ ...demoConfig, age: Math.max(1, Number(e.target.value) || 1) })
                    }
                  />
                </label>
              </div>

              <label className="form-field">
                <span>Occasion Label</span>
                <input
                  type="text"
                  value={demoConfig.occasionLabel}
                  onChange={(e) =>
                    setDemoConfig({ ...demoConfig, occasionLabel: e.target.value })
                  }
                />
              </label>

              <div className="form-field">
                <span>Tree Light Palette</span>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {(['princess', 'golden', 'candy', 'rainbow'] as TreeLightTheme[]).map((t) => (
                    <button
                      key={t}
                      type="button"
                      className={demoConfig.treeTheme === t ? 'btn-gold' : 'btn-glass'}
                      style={{ padding: '6px 12px', borderRadius: '999px', fontSize: '0.8rem', textTransform: 'capitalize' }}
                      onClick={() => setDemoConfig({ ...demoConfig, treeTheme: t })}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div
                style={{
                  background: 'rgba(5, 11, 26, 0.75)',
                  border: '1px solid rgba(255, 217, 112, 0.3)',
                  borderRadius: '14px',
                  padding: '12px',
                }}
              >
                <p style={{ fontSize: '0.8rem', color: '#fde68a', fontWeight: 600, marginBottom: '6px' }}>
                  Single-Theme Production Build Command:
                </p>
                <code style={{ fontSize: '0.78rem', color: '#e2e8f0', wordBreak: 'break-all' }}>
                  {buildCommand}
                </code>
              </div>
            </div>

            <div className="modal-footer" style={{ flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn-glass"
                onClick={handleDownloadPreset}
                style={{ padding: '9px 14px', borderRadius: '999px', fontSize: '0.84rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                <Download size={14} /> Download Preset .ts
              </button>

              <button
                type="button"
                className="btn-glass"
                onClick={handleCopyCommand}
                style={{ padding: '9px 14px', borderRadius: '999px', fontSize: '0.84rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                {copiedCmd ? <Check size={14} /> : <Copy size={14} />}
                {copiedCmd ? 'Copied!' : 'Copy Build Cmd'}
              </button>

              <button
                type="button"
                className="btn-gold"
                onClick={() => setConfigOpen(false)}
                style={{ padding: '9px 18px', borderRadius: '999px', fontSize: '0.86rem' }}
              >
                Apply to Demo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ShowcaseHub;
