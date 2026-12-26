import React, { useMemo, useState } from 'react'
import { useApp } from '../context/AppContext.jsx'
import { matchTopic } from '../data/packets.js'
import { Icon } from './Icons.jsx'

const EXAMPLES = [
  { filter: 'sensors/#', topic: 'sensors/room-01/temperature' },
  { filter: 'sensors/+/temperature', topic: 'sensors/room-01/temperature' },
  { filter: 'sensors/+/temperature', topic: 'sensors/room-01/humidity' },
  { filter: 'device/+/status', topic: 'device/pub-01/status' },
  { filter: '#', topic: '$SYS/broker/clients/connected' },
]

export default function TopicMatcher() {
  const { t, lang } = useApp()
  const [filter, setFilter] = useState('sensors/+/temperature')
  const [topic, setTopic] = useState('sensors/room-01/temperature')
  const result = useMemo(() => matchTopic(filter.trim(), topic.trim()), [filter, topic])

  return (
    <section id="matcher" className="section">
      <div className="section-head">
        <div className="eyebrow">{t.matcher.tag}</div>
        <h2>{t.matcher.title}</h2>
        <p>{t.matcher.subtitle}</p>
      </div>

      <div className="panel matcher-panel">
        <div className="matcher-inputs">
          <div className="field-group">
            <label htmlFor="m-filter">{t.matcher.filterLabel}</label>
            <input id="m-filter" className="text-input mono" value={filter} onChange={(e) => setFilter(e.target.value)} spellCheck="false" />
          </div>
          <div className="field-group">
            <label htmlFor="m-topic">{t.matcher.topicLabel}</label>
            <input id="m-topic" className="text-input mono" value={topic} onChange={(e) => setTopic(e.target.value)} spellCheck="false" />
          </div>
        </div>

        <div className={`matcher-result ${result.matched ? 'is-match' : 'is-miss'}`}>
          <div className="result-icon"><Icon name={result.matched ? 'check' : 'cross'} size={22} /></div>
          <div>
            <strong>{result.matched ? t.matcher.match : t.matcher.mismatch}</strong>
            <p>{result.reason[lang]}</p>
          </div>
        </div>

        {result.segments.length > 0 && (
          <div className="level-track">
            {result.segments.map((seg, i) => (
              <div key={i} className={`level-pair ${seg.ok ? 'is-ok' : 'is-bad'}`}>
                <span className="level-idx mono">L{i + 1}</span>
                <code>{seg.filter}</code>
                <span className="level-vs">vs</span>
                <code>{seg.topic}</code>
                <Icon name={seg.ok ? 'check' : 'cross'} size={14} />
              </div>
            ))}
          </div>
        )}

        <div className="matcher-footer">
          <div className="rules-list">
            <span><code>+</code> {t.matcher.rulePlus}</span>
            <span><code>#</code> {t.matcher.ruleHash}</span>
            <span><code>$SYS/</code> {t.matcher.ruleSys}</span>
          </div>
          <div className="examples">
            <span>{t.matcher.example}:</span>
            {EXAMPLES.map((ex, i) => (
              <button key={i} className="example-btn mono" onClick={() => { setFilter(ex.filter); setTopic(ex.topic) }}>
                {ex.filter}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
