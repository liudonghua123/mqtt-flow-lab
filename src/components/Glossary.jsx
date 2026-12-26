import React, { useMemo, useState } from 'react'
import { useApp } from '../context/AppContext.jsx'
import { GLOSSARY } from '../data/glossary.js'
import { Icon, TermGlyph } from './Icons.jsx'

export default function Glossary() {
  const { t, lang } = useApp()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const [expanded, setExpanded] = useState(null)

  const categories = useMemo(() => {
    const counts = GLOSSARY.reduce((acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + 1
      return acc
    }, {})
    return [['all', GLOSSARY.length], ...Object.entries(counts)]
  }, [])

  const items = useMemo(() => {
    const q = query.trim().toLowerCase()
    return GLOSSARY.filter((item) => {
      if (category !== 'all' && item.category !== category) return false
      if (!q) return true
      const hay = [
        item.term, item.zhName, item.def.zh, item.def.en,
        item.analogy.zh, item.analogy.en, ...item.related,
      ].join(' ').toLowerCase()
      return hay.includes(q)
    })
  }, [query, category])

  return (
    <section id="glossary" className="section">
      <div className="section-head">
        <div className="eyebrow">{t.glossary.tag}</div>
        <h2>{t.glossary.title}</h2>
        <p>{t.glossary.subtitle}</p>
      </div>

      <div className="glossary-toolbar">
        <div className="search-box">
          <Icon name="search" size={17} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.glossary.search} aria-label={t.glossary.search} />
        </div>
        <div className="category-tabs">
          {categories.map(([key, count]) => (
            <button key={key} className={category === key ? 'is-active' : ''} onClick={() => setCategory(key)}>
              {key === 'all' ? t.glossary.all : t.glossary.categories[key]}
              <span className="cat-count">{count}</span>
            </button>
          ))}
        </div>
      </div>

      {items.length === 0 ? (
        <div className="panel empty-state">{t.glossary.empty}</div>
      ) : (
        <div className="glossary-grid">
          {items.map((item) => {
            const open = expanded === item.id
            return (
              <article key={item.id} className={`panel term-card ${open ? 'is-open' : ''}`}>
                <div className="term-head" onClick={() => setExpanded(open ? null : item.id)} role="button" tabIndex={0}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setExpanded(open ? null : item.id) } }}>
                  <span className={`term-icon cat-${item.category}`}><TermGlyph type={item.icon} size={24} /></span>
                  <div className="term-titles">
                    <h3>{item.term}</h3>
                    <span className="term-zh">{item.zhName}</span>
                  </div>
                  <span className={`term-toggle ${open ? 'is-open' : ''}`}><Icon name="chevron" size={16} /></span>
                </div>
                <p className={`term-def ${open ? '' : 'is-clamped'}`}>{item.def[lang]}</p>
                {open && (
                  <div className="term-extra">
                    <div className="analogy-box">
                      <strong>{t.glossary.analogy}</strong>
                      <p>{item.analogy[lang]}</p>
                    </div>
                    <div className="related-box">
                      <strong>{t.glossary.related}</strong>
                      <div className="related-chips">
                        {item.related.map((r) => <span key={r} className="related-chip mono">{r}</span>)}
                      </div>
                    </div>
                  </div>
                )}
                <button className="term-more" onClick={() => setExpanded(open ? null : item.id)}>
                  {open ? t.glossary.collapse : t.glossary.expand}
                  <Icon name="arrow" size={14} />
                </button>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}
