import React from 'react'
import { useApp } from '../context/AppContext.jsx'
import { Icon, RoleGlyph } from './Icons.jsx'

export default function Hero({ onNavigate }) {
  const { t } = useApp()
  return (
    <section id="overview" className="hero section">
      <div className="hero-copy">
        <div className="eyebrow"><span className="eyebrow-dot" />{t.hero.badge}</div>
        <h1>
          <span className="hero-line">{t.hero.titleA}</span>
          <span className="hero-line hero-gradient">{t.hero.titleB}</span>
        </h1>
        <p className="hero-sub">{t.hero.subtitle}</p>
        <div className="hero-actions">
          <button className="btn btn-primary" onClick={() => onNavigate('/lab')}>
            {t.hero.ctaPrimary} <Icon name="arrow" size={17} />
          </button>
          <button className="btn btn-ghost" onClick={() => onNavigate('/glossary')}>
            {t.hero.ctaSecondary}
          </button>
        </div>
        <div className="hero-stats">
          <div className="stat"><strong>2 B</strong><span>{t.hero.stat1}</span><small>{t.hero.stat1Sub}</small></div>
          <div className="stat"><strong>0 / 1 / 2</strong><span>{t.hero.stat2}</span><small>{t.hero.stat2Sub}</small></div>
          <div className="stat"><strong>Pub / Sub</strong><span>{t.hero.stat3}</span><small>{t.hero.stat3Sub}</small></div>
        </div>
      </div>

      <div className="hero-visual">
        <div className="hero-card">
          <div className="hero-card-head">
            <span className="live-pill"><span className="live-dot" />{t.hero.miniTitle}</span>
            <span className="mono-dim">MQTT v5</span>
          </div>
          <svg viewBox="0 0 420 230" className="hero-svg" role="img" aria-label={t.hero.miniDesc}>
            <defs>
              <linearGradient id="heroLink" x1="0" x2="1">
                <stop offset="0%" stopColor="#2563eb" stopOpacity=".15" />
                <stop offset="50%" stopColor="#06b6d4" stopOpacity=".7" />
                <stop offset="100%" stopColor="#7c3aed" stopOpacity=".15" />
              </linearGradient>
              <filter id="heroGlow"><feGaussianBlur stdDeviation="3" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
            </defs>
            <path d="M92 118 C170 66, 250 66, 328 118" fill="none" stroke="url(#heroLink)" strokeWidth="2" strokeDasharray="6 8" className="flow-dash" />
            <path d="M328 142 C250 194, 170 194, 92 142" fill="none" stroke="url(#heroLink)" strokeWidth="2" strokeDasharray="6 8" className="flow-dash flow-dash--rev" />
            <circle cx="210" cy="118" r="54" fill="none" stroke="currentColor" strokeOpacity=".08" className="pulse-ring" />
            <circle cx="210" cy="118" r="76" fill="none" stroke="currentColor" strokeOpacity=".05" className="pulse-ring pulse-ring--slow" />
            <g className="hero-node hero-node--pub">
              <circle cx="78" cy="118" r="28" className="node-halo" />
              <circle cx="78" cy="118" r="25" className="node-disc" />
              <foreignObject x="60" y="100" width="36" height="36"><div className="node-glyph"><RoleGlyph role="pub" size={30} /></div></foreignObject>
              <text x="78" y="166" textAnchor="middle" className="svg-label">PUBLISHER</text>
            </g>
            <g className="hero-node hero-node--broker">
              <circle cx="210" cy="118" r="34" className="node-halo node-halo--accent" />
              <circle cx="210" cy="118" r="30" className="node-disc node-disc--accent" />
              <foreignObject x="190" y="98" width="40" height="40"><div className="node-glyph node-glyph--accent"><RoleGlyph role="broker" size={34} /></div></foreignObject>
              <text x="210" y="176" textAnchor="middle" className="svg-label svg-label--strong">BROKER</text>
            </g>
            <g className="hero-node hero-node--sub">
              <circle cx="342" cy="118" r="28" className="node-halo" />
              <circle cx="342" cy="118" r="25" className="node-disc" />
              <foreignObject x="324" y="100" width="36" height="36"><div className="node-glyph"><RoleGlyph role="sub" size={30} /></div></foreignObject>
              <text x="342" y="166" textAnchor="middle" className="svg-label">SUBSCRIBER</text>
            </g>
            <circle r="5" fill="#2563eb" filter="url(#heroGlow)">
              <animateMotion dur="3.2s" repeatCount="indefinite" path="M92 118 C170 66, 250 66, 328 118" />
            </circle>
            <circle r="4" fill="#7c3aed" filter="url(#heroGlow)">
              <animateMotion dur="3.8s" begin="0.9s" repeatCount="indefinite" path="M328 142 C250 194, 170 194, 92 142" />
            </circle>
            <rect x="132" y="32" width="156" height="24" rx="8" className="topic-chip" />
            <text x="210" y="48" textAnchor="middle" className="topic-chip-text">sensors/#</text>
          </svg>
          <div className="hero-card-foot">
            <span><i className="dot dot-blue" /> PUBLISH</span>
            <span><i className="dot dot-cyan" /> CONNACK / SUBACK</span>
            <span><i className="dot dot-purple" /> PUBACK</span>
          </div>
        </div>
      </div>
    </section>
  )
}
