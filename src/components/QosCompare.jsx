import React from 'react'
import { useApp } from '../context/AppContext.jsx'
import { Icon } from './Icons.jsx'

const X = { P: 38, B: 150, S: 262 }

function Arrow({ from, to, y, label, tone = 'blue', delay = 0, dashed = false }) {
  const x1 = X[from]
  const x2 = X[to]
  const dir = x2 > x1 ? 1 : -1
  const end = x2 - dir * 6
  return (
    <g className="seq-arrow" style={{ animationDelay: `${delay}ms` }}>
      <line
        x1={x1 + dir * 5} y1={y} x2={end} y2={y}
        className={`seq-line seq-line--${tone}`}
        strokeDasharray={dashed ? '4 4' : undefined}
      />
      <path d={`M${end} ${y} l${-dir * 6} -3.5 v7 z`} className={`seq-head seq-head--${tone}`} />
      <text x={(x1 + x2) / 2} y={y - 7} textAnchor="middle" className="seq-label mono">{label}</text>
    </g>
  )
}

function SequenceSvg({ qos }) {
  return (
    <svg viewBox="0 0 300 205" className="qos-svg" role="img" aria-label={`QoS ${qos} sequence`}>
      <defs>
        <marker id="seqArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0l10 5-10 5z" fill="currentColor" />
        </marker>
      </defs>
      {Object.entries(X).map(([k, x]) => (
        <g key={k}>
          <line x1={x} y1="22" x2={x} y2="190" className="seq-lifeline" />
          <text x={x} y="14" textAnchor="middle" className="seq-actor mono">{k}</text>
          <circle cx={x} cy="22" r="2.5" className="seq-actor-dot" />
        </g>
      ))}
      {qos === 0 && (
        <>
          <Arrow from="P" to="B" y={62} label="PUBLISH" tone="blue" delay={0} />
          <Arrow from="B" to="S" y={128} label="PUBLISH" tone="purple" delay={450} />
          <text x="150" y="178" textAnchor="middle" className="seq-note mono">NO ACK</text>
        </>
      )}
      {qos === 1 && (
        <>
          <Arrow from="P" to="B" y={50} label="PUBLISH" tone="blue" delay={0} />
          <Arrow from="B" to="P" y={84} label="PUBACK" tone="cyan" delay={300} />
          <Arrow from="B" to="S" y={126} label="PUBLISH" tone="purple" delay={600} />
          <Arrow from="S" to="B" y={164} label="PUBACK" tone="green" delay={900} />
        </>
      )}
      {qos === 2 && (
        <>
          <Arrow from="P" to="B" y={43} label="PUBLISH" tone="blue" delay={0} />
          <Arrow from="B" to="P" y={73} label="PUBREC" tone="cyan" delay={220} />
          <Arrow from="P" to="B" y={103} label="PUBREL" tone="blue" delay={440} />
          <Arrow from="B" to="P" y={133} label="PUBCOMP" tone="cyan" delay={660} />
          <Arrow from="B" to="S" y={172} label="PUBLISH (4-step on delivery)" tone="purple" delay={880} dashed />
        </>
      )}
    </svg>
  )
}

export default function QosCompare({ qos, onPickQos }) {
  const { t, lang } = useApp()
  const cards = [
    { q: 0, title: t.qos.q0, desc: t.qos.q0Desc, badge: '≤ 1', tone: 'blue' },
    { q: 1, title: t.qos.q1, desc: t.qos.q1Desc, badge: '≥ 1', tone: 'cyan' },
    { q: 2, title: t.qos.q2, desc: t.qos.q2Desc, badge: '= 1', tone: 'purple' },
  ]
  return (
    <section id="qos" className="section">
      <div className="section-head">
        <div className="eyebrow">{t.qos.tag}</div>
        <h2>{t.qos.title}</h2>
        <p>{t.qos.subtitle}</p>
      </div>
      <div className="qos-grid">
        {cards.map((c) => (
          <article key={c.q} className={`panel qos-card ${qos === c.q ? 'is-selected' : ''}`}>
            <div className="qos-card-head">
              <span className={`qos-badge qos-badge--${c.tone}`}>{c.badge}</span>
              <h3>{c.title}</h3>
            </div>
            <SequenceSvg qos={c.q} />
            <p className="qos-desc">{c.desc}</p>
            <button className="btn btn-ghost btn-sm qos-try" onClick={() => onPickQos(c.q)}>
              {t.qos.tryIt} <Icon name="arrow" size={15} />
            </button>
          </article>
        ))}
      </div>
    </section>
  )
}
