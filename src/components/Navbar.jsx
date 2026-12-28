import React, { useEffect, useRef, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useApp } from '../context/AppContext.jsx'
import { BrandMark, Icon } from './Icons.jsx'

const ROUTES = [
  { to: '/', key: 'overview', end: true },
  { to: '/lab', key: 'lab' },
  { to: '/journey', key: 'journey' },
  { to: '/qos', key: 'qos' },
  { to: '/topics', key: 'topics' },
  { to: '/packet', key: 'packet' },
  { to: '/glossary', key: 'glossary' },
  { to: '/scenarios', key: 'scenarios' },
]

export default function Navbar({ githubUrl }) {
  const { t, lang, setLang, themePref, setThemePref, navPosition, setNavPosition } = useApp()
  const [menuOpen, setMenuOpen] = useState(false)
  const [prefsOpen, setPrefsOpen] = useState(false)
  const prefsRef = useRef(null)

  useEffect(() => {
    const onDocClick = (e) => {
      if (prefsRef.current && !prefsRef.current.contains(e.target)) setPrefsOpen(false)
    }
    document.addEventListener('pointerdown', onDocClick)
    return () => document.removeEventListener('pointerdown', onDocClick)
  }, [])

  return (
    <header className={`navbar navbar--${navPosition}`}>
      <div className="nav-inner">
        <Link className="brand" to="/" onClick={() => setMenuOpen(false)} aria-label="MQTT Flow Lab">
          <BrandMark size={34} />
          <span className="brand-text">
            <strong>MQTT Flow Lab</strong>
            <small>Interactive Protocol Guide</small>
          </span>
        </Link>

        <nav className={`nav-links ${menuOpen ? 'is-open' : ''}`} aria-label={t.nav.menu}>
          {ROUTES.map((r) => (
            <NavLink
              key={r.to}
              to={r.to}
              end={r.end}
              className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}
              onClick={() => setMenuOpen(false)}
            >
              {t.nav[r.key]}
            </NavLink>
          ))}
        </nav>

        <div className="nav-actions">
          <button
            className="icon-btn lang-btn"
            onClick={() => setLang(lang === 'zh' ? 'en' : 'zh')}
            title={t.nav.language}
            aria-label={t.nav.language}
          >
            <Icon name="globe" size={17} />
            <span>{lang === 'zh' ? 'EN' : 'ZH'}</span>
          </button>

          <div className="theme-switch" role="group" aria-label={t.nav.theme}>
            {[
              { key: 'system', icon: 'system', label: t.nav.system },
              { key: 'light', icon: 'sun', label: t.nav.light },
              { key: 'dark', icon: 'moon', label: t.nav.dark },
            ].map((item) => (
              <button
                key={item.key}
                className={`icon-btn theme-btn ${themePref === item.key ? 'is-active' : ''}`}
                onClick={() => setThemePref(item.key)}
                title={item.label}
                aria-label={item.label}
              >
                <Icon name={item.icon} size={16} />
              </button>
            ))}
          </div>

          <div className="prefs-wrap" ref={prefsRef}>
            <button
              className={`icon-btn ${prefsOpen ? 'is-active' : ''}`}
              onClick={() => setPrefsOpen((v) => !v)}
              title={t.nav.settings}
              aria-label={t.nav.settings}
              aria-expanded={prefsOpen}
            >
              <Icon name="sliders" size={17} />
            </button>
            {prefsOpen && (
              <div className="prefs-popover">
                <div className="prefs-title"><Icon name="sliders" size={15} /> {t.nav.settings}</div>
                <div className="pref-row">
                  <span>{t.nav.navPosition}</span>
                  <div className="segmented">
                    <button className={navPosition === 'top' ? 'is-active' : ''} onClick={() => setNavPosition('top')}>{t.nav.top}</button>
                    <button className={navPosition === 'side' ? 'is-active' : ''} onClick={() => setNavPosition('side')}>{t.nav.side}</button>
                  </div>
                </div>
                <div className="pref-row">
                  <span>{t.nav.language}</span>
                  <div className="segmented">
                    <button className={lang === 'zh' ? 'is-active' : ''} onClick={() => setLang('zh')}>中文</button>
                    <button className={lang === 'en' ? 'is-active' : ''} onClick={() => setLang('en')}>EN</button>
                  </div>
                </div>
                <div className="pref-row">
                  <span>{t.nav.theme}</span>
                  <div className="segmented">
                    <button className={themePref === 'system' ? 'is-active' : ''} onClick={() => setThemePref('system')}>{t.nav.system}</button>
                    <button className={themePref === 'light' ? 'is-active' : ''} onClick={() => setThemePref('light')}>{t.nav.light}</button>
                    <button className={themePref === 'dark' ? 'is-active' : ''} onClick={() => setThemePref('dark')}>{t.nav.dark}</button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {githubUrl && (
            <a className="icon-btn github-btn" href={githubUrl} target="_blank" rel="noreferrer" title={t.nav.github} aria-label={t.nav.github}>
              <Icon name="github" size={17} />
            </a>
          )}

          <button className="icon-btn menu-toggle" onClick={() => setMenuOpen((v) => !v)} aria-label={t.nav.menu} aria-expanded={menuOpen}>
            <Icon name={menuOpen ? 'close' : 'menu'} size={19} />
          </button>
        </div>
      </div>
    </header>
  )
}
