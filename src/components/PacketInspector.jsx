import React, { useEffect, useRef } from 'react'
import { Icon } from './Icons.jsx'

function roleLabel(role, t) {
  if (role === 'pub') return t.lab.producer.split(' ')[0]
  if (role === 'sub') return t.lab.consumer.split(' ')[0]
  return 'Broker'
}

const shortRole = (role) => (role === 'pub' ? 'P' : role === 'sub' ? 'S' : 'B')

function packetTone(packet) {
  if (packet === 'DROP' || packet === 'NOTICE') return 'tone-red'
  if (packet === 'SUBSCRIBE' || packet === 'PINGREQ') return 'tone-green'
  if (packet === 'PUBACK' || packet === 'PUBREC' || packet === 'PUBREL' || packet === 'PUBCOMP' || packet === 'SUBACK' || packet === 'PINGRESP') return 'tone-purple'
  return 'tone-blue'
}

export default function PacketInspector({ steps, currentIndex, onSelect, t, lang }) {
  const logRef = useRef(null)
  const step = steps[currentIndex]

  useEffect(() => {
    const el = logRef.current?.querySelector('.log-item.is-current')
    el?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [currentIndex])

  return (
    <div className="inspector-grid">
      <div className="panel detail-panel">
        <div className="panel-head">
          <span className="panel-title"><Icon name="spark" size={16} /> {t.lab.detail}</span>
          <span className="step-pill mono">{t.lab.stepCounter} {currentIndex + 1} / {steps.length}</span>
        </div>
        {step ? (
          <div className="detail-body">
            <div className="detail-top">
              <span className={`packet-badge ${packetTone(step.packet)}`}>{step.packet}</span>
              <span className="detail-route mono">
                {roleLabel(step.from, t, lang)} <Icon name="arrow" size={14} /> {roleLabel(step.to, t, lang)}
              </span>
              {step.tag === 'retained' && <span className="tag-chip tag-cyan">{t.lab.retainedBadge}</span>}
              {step.tag === 'will' && <span className="tag-chip tag-amber">{t.lab.willBadge}</span>}
            </div>
            <h3 className="detail-title">{step.title[lang]}</h3>
            <p className="detail-desc">{step.detail[lang]}</p>
            {step.fields.length > 0 && (
              <div className="field-table">
                <div className="field-head">{t.lab.fields}</div>
                {step.fields.map((f, i) => (
                  <div className="field-row" key={i}>
                    <span className="field-key mono">{f.k}</span>
                    <span className="field-val mono">{f.v}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <p className="empty-hint">{t.lab.logEmpty}</p>
        )}
      </div>

      <div className="panel log-panel">
        <div className="panel-head">
          <span className="panel-title">{t.lab.log}</span>
          <span className="mono-dim">{steps.length} packets</span>
        </div>
        <div className="log-list" ref={logRef}>
          {steps.map((s, i) => (
            <button
              key={s.id}
              className={`log-item ${i === currentIndex ? 'is-current' : ''} ${i < currentIndex ? 'is-past' : ''}`}
              onClick={() => onSelect(i)}
            >
              <span className="log-idx mono">{String(i + 1).padStart(2, '0')}</span>
              <span className={`log-packet mono ${packetTone(s.packet)}`}>{s.packet}</span>
              <span className="log-title">{s.title[lang]}</span>
              <span className="log-dir mono">{shortRole(s.from)} → {shortRole(s.to)}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
