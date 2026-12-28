import React from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext.jsx'

export default function NotFoundPage() {
  const { t } = useApp()
  return (
    <section className="section">
      <div className="panel empty-state notfound">
        <span className="notfound-code mono">404</span>
        <h2>{t.page.notFoundTitle}</h2>
        <p>{t.page.notFoundDesc}</p>
        <Link className="btn btn-primary" to="/">{t.page.backHome}</Link>
      </div>
    </section>
  )
}
