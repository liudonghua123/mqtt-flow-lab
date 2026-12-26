import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { dict } from '../data/i18n.js'

const AppContext = createContext(null)

function readStored(key, fallback) {
  try {
    const value = localStorage.getItem(key)
    return value === null ? fallback : value
  } catch {
    return fallback
  }
}

function queryParam(key, allowed) {
  const value = new URLSearchParams(window.location.search).get(key)
  return allowed.includes(value) ? value : null
}

export function AppProvider({ children }) {
  const [lang, setLang] = useState(() => queryParam('lang', ['zh', 'en']) || readStored('mqtt-lab:lang', 'zh'))
  const [themePref, setThemePref] = useState(() => queryParam('theme', ['system', 'light', 'dark']) || readStored('mqtt-lab:theme', 'system'))
  const [navPosition, setNavPosition] = useState(() => queryParam('nav', ['top', 'side']) || readStored('mqtt-lab:nav', 'top'))
  const [systemDark, setSystemDark] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches
  )

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = (e) => setSystemDark(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const resolvedTheme = themePref === 'system' ? (systemDark ? 'dark' : 'light') : themePref

  useEffect(() => {
    document.documentElement.dataset.theme = resolvedTheme
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en'
    document.querySelector('meta[name="theme-color"]')?.setAttribute(
      'content',
      resolvedTheme === 'dark' ? '#0b1020' : '#f6f8fc'
    )
  }, [resolvedTheme, lang])

  useEffect(() => {
    try {
      localStorage.setItem('mqtt-lab:lang', lang)
      localStorage.setItem('mqtt-lab:theme', themePref)
      localStorage.setItem('mqtt-lab:nav', navPosition)
    } catch {
      /* storage disabled */
    }
  }, [lang, themePref, navPosition])

  const value = useMemo(() => ({
    lang,
    setLang,
    themePref,
    setThemePref,
    resolvedTheme,
    navPosition,
    setNavPosition,
    t: dict[lang] || dict.zh,
  }), [lang, themePref, resolvedTheme, navPosition])

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}
