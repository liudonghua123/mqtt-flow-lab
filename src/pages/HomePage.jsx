import React from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext.jsx'
import Hero from '../components/Hero.jsx'
import { Icon, TermGlyph } from '../components/Icons.jsx'
import { GLOSSARY } from '../data/glossary.js'

const FEATURED = ['broker', 'qos', 'retain', 'will']

export default function HomePage({ onNavigate }) {
  const { t, lang } = useApp()
  const featured = FEATURED.map((id) => GLOSSARY.find((g) => g.id === id)).filter(Boolean)

  return (
    <>
      <Hero onNavigate={onNavigate} />

      <section className="section">
        <div className="section-head">
          <div className="eyebrow">{t.home.pathTag}</div>
          <h2>{t.home.pathTitle}</h2>
          <p>{t.home.pathDesc}</p>
        </div>
        <div className="path-track">
          {t.home.steps.map((s, i) => (
            <Link to={s.to} className="path-step" key={i} style={{ animationDelay: `${i * 70}ms` }}>
              <span className="path-num mono">{String(i + 1).padStart(2, '0')}</span>
              <strong>{s.title}</strong>
              <small>{s.desc}</small>
              <span className="path-arrow"><Icon name="arrow" size={15} /></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <div className="eyebrow">{t.home.exploreTag}</div>
          <h2>{t.home.exploreTitle}</h2>
          <p>{t.home.exploreDesc}</p>
        </div>
        <div className="explore-grid">
          {t.home.cards.map((c, i) => (
            <Link to={c.to} className="panel explore-card" key={c.to} style={{ animationDelay: `${i * 60}ms` }}>
              <span className="explore-icon"><Icon name={c.icon} size={22} /></span>
              <h3>{c.title}</h3>
              <p>{c.desc}</p>
              <span className="explore-cta">{t.home.open} <Icon name="arrow" size={14} /></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-head section-head--row">
          <div>
            <div className="eyebrow">{t.home.featuredTag}</div>
            <h2>{t.home.featuredTitle}</h2>
          </div>
          <Link className="btn btn-ghost btn-sm" to="/glossary">{t.home.viewAll} <Icon name="arrow" size={14} /></Link>
        </div>
        <div className="featured-grid">
          {featured.map((item) => (
            <Link to={`/glossary/${item.id}`} className="panel featured-card" key={item.id}>
              <span className={`term-icon cat-${item.category}`}><TermGlyph type={item.icon} size={22} /></span>
              <div>
                <h3>{item.term}</h3>
                <span className="term-zh">{item.zhName}</span>
              </div>
              <p>{item.def[lang]}</p>
            </Link>
          ))}
        </div>
      </section>
    </>
  )
}
