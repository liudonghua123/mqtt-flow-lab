import React, { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useApp } from '../context/AppContext.jsx'
import { GLOSSARY, getTerm } from '../data/glossary.js'
import { Icon, TermGlyph } from '../components/Icons.jsx'

function CodeBlock({ code, label }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code.text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      setCopied(false)
    }
  }
  return (
    <div className="code-block">
      <div className="code-head">
        <span>{label}</span>
        <span className="code-actions">
          <span className="code-lang mono">{code.lang}</span>
          <button className="icon-btn" onClick={copy} aria-label="copy">{copied ? <Icon name="check" size={15} /> : <Icon name="packet" size={15} />}</button>
        </span>
      </div>
      <pre><code>{code.text}</code></pre>
    </div>
  )
}

export default function TermPage() {
  const { id } = useParams()
  const { t, lang } = useApp()
  const term = getTerm(id)

  if (!term) {
    return (
      <section className="section">
        <div className="panel empty-state notfound">
          <h2>{t.term.notFound}</h2>
          <Link className="btn btn-primary" to="/glossary">{t.term.back}</Link>
        </div>
      </section>
    )
  }

  const index = GLOSSARY.findIndex((g) => g.id === id)
  const prev = GLOSSARY[index - 1]
  const next = GLOSSARY[index + 1]
  const related = (term.seeAlso || []).map(getTerm).filter(Boolean)

  return (
    <article className="section term-page">
      <div className="term-breadcrumb">
        <Link to="/glossary" className="btn btn-ghost btn-sm"><Icon name="prev" size={14} /> {t.term.back}</Link>
        <span className={`cat-badge cat-${term.category}`}>{t.glossary.categories[term.category]}</span>
      </div>

      <header className="term-hero panel">
        <span className={`term-icon term-icon--lg cat-${term.category}`}><TermGlyph type={term.icon} size={36} /></span>
        <div className="term-hero-text">
          <h1>{term.term}</h1>
          <span className="term-hero-zh">{term.zhName}</span>
        </div>
        <div className="related-chips term-hero-chips">
          {term.related.map((r) => <span key={r} className="related-chip mono">{r}</span>)}
        </div>
      </header>

      <div className="term-layout">
        <div className="term-main">
          <section className="panel term-block">
            <h2>{t.term.quickDef}</h2>
            <p className="term-def-full">{term.def[lang]}</p>
            <div className="analogy-box">
              <strong>{t.glossary.analogy}</strong>
              <p>{term.analogy[lang]}</p>
            </div>
          </section>

          <section className="panel term-block">
            <h2>{t.term.deepDive}</h2>
            {term.details[lang].map((d, i) => (
              <div className="deep-section" key={i}>
                <h3>{d.h}</h3>
                <p>{d.p}</p>
              </div>
            ))}
          </section>

          {term.code && (
            <section className="panel term-block">
              <h2>{t.term.code}</h2>
              <CodeBlock code={term.code} label={term.code.label[lang]} />
            </section>
          )}
        </div>

        <aside className="term-aside">
          {term.fields && (
            <section className="panel term-block">
              <h2>{t.term.fields}</h2>
              <div className="term-field-list">
                {term.fields.map((f) => (
                  <div className="term-field" key={f.k}>
                    <div className="term-field-top"><span className="mono">{f.k}</span><strong className="mono">{f.v}</strong></div>
                    <p>{f.note[lang]}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="panel term-block pitfall-block">
            <h2>{t.term.pitfalls}</h2>
            <ul className="pitfall-list">
              {term.pitfalls[lang].map((p, i) => <li key={i}>{p}</li>)}
            </ul>
          </section>

          {related.length > 0 && (
            <section className="panel term-block">
              <h2>{t.term.related}</h2>
              <div className="see-also">
                {related.map((r) => (
                  <Link to={`/glossary/${r.id}`} key={r.id} className="see-also-item">
                    <TermGlyph type={r.icon} size={20} />
                    <span>{r.term}</span>
                    <Icon name="arrow" size={13} />
                  </Link>
                ))}
              </div>
            </section>
          )}
        </aside>
      </div>

      <nav className="term-pager">
        {prev ? (
          <Link to={`/glossary/${prev.id}`} className="panel pager-card">
            <small>{t.term.prev}</small>
            <strong>{prev.term}</strong>
          </Link>
        ) : <span />}
        {next && (
          <Link to={`/glossary/${next.id}`} className="panel pager-card pager-card--next">
            <small>{t.term.next}</small>
            <strong>{next.term}</strong>
          </Link>
        )}
      </nav>
    </article>
  )
}
