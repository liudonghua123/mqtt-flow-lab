import React, { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext.jsx'
import { GLOSSARY } from '../data/glossary.js'
import { Icon, TermGlyph } from '../components/Icons.jsx'

export default function GlossaryPage() {
  const { t, lang } = useApp()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')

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
    <section className="section">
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
          {items.map((item) => (
            <Link to={`/glossary/${item.id}`} key={item.id} className="panel term-card term-card--link">
              <div className="term-head">
                <span className={`term-icon cat-${item.category}`}><TermGlyph type={item.icon} size={24} /></span>
                <div className="term-titles">
                  <h3>{item.term}</h3>
                  <span className="term-zh">{item.zhName}</span>
                </div>
                <span className="term-toggle"><Icon name="arrow" size={16} /></span>
              </div>
              <p className="term-def is-clamped">{item.def[lang]}</p>
              <div className="related-chips">
                {item.related.slice(0, 3).map((r) => <span key={r} className="related-chip mono">{r}</span>)}
              </div>
              <span className="term-more">{t.glossary.expand} <Icon name="arrow" size={14} /></span>
            </Link>
          ))}
        </div>
      )}
    </section>
  )
}
