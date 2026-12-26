import React from 'react'
import { useApp } from '../context/AppContext.jsx'
import { Icon } from './Icons.jsx'

function CaseGlyph({ kind }) {
  const c = { width: 32, height: 32, viewBox: '0 0 32 32', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }
  if (kind === 'iot') return <svg {...c}><rect x="9" y="9" width="14" height="14" rx="3" /><path d="M13 4v5M19 4v5M13 23v5M19 23v5M4 13h5M4 19h5M23 13h5M23 19h5" /><circle cx="16" cy="16" r="2.5" /></svg>
  if (kind === 'car') return <svg {...c}><path d="M4 20h24v-5l-4-6H8l-4 6z" /><circle cx="9" cy="22" r="2.5" /><circle cx="23" cy="22" r="2.5" /><path d="M8 15h16" strokeOpacity=".5" /><path d="M16 4v3M13 5l3-2 3 2" /></svg>
  if (kind === 'chat') return <svg {...c}><path d="M4 7h24v15H13l-6 5v-5H4z" /><path d="M9 13h14M9 17h9" strokeOpacity=".6" /></svg>
  return <svg {...c}><path d="M4 27h24M7 27V14h7v13M14 27V8h11v19" /><path d="M9 18h3M9 22h3M17 13h5M17 17h5M17 21h5" strokeOpacity=".6" /></svg>
}

export default function UseCases() {
  const { t } = useApp()
  const cases = [
    { kind: 'iot', title: t.usecases.c1Title, desc: t.usecases.c1Desc },
    { kind: 'car', title: t.usecases.c2Title, desc: t.usecases.c2Desc },
    { kind: 'chat', title: t.usecases.c3Title, desc: t.usecases.c3Desc },
    { kind: 'industry', title: t.usecases.c4Title, desc: t.usecases.c4Desc },
  ]
  const security = [t.usecases.s1, t.usecases.s2, t.usecases.s3, t.usecases.s4]

  return (
    <section id="usecases" className="section">
      <div className="section-head">
        <div className="eyebrow">{t.usecases.tag}</div>
        <h2>{t.usecases.title}</h2>
        <p>{t.usecases.subtitle}</p>
      </div>
      <div className="usecase-grid">
        {cases.map((c) => (
          <article key={c.kind} className="panel usecase-card">
            <span className="case-icon"><CaseGlyph kind={c.kind} /></span>
            <h3>{c.title}</h3>
            <p>{c.desc}</p>
          </article>
        ))}
      </div>
      <div className="panel security-panel">
        <div className="security-head"><Icon name="sliders" size={18} /><h3>{t.usecases.securityTitle}</h3></div>
        <div className="security-list">
          {security.map((s, i) => (
            <div key={i} className="security-item">
              <span className="security-num mono">{String(i + 1).padStart(2, '0')}</span>
              <span>{s}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
