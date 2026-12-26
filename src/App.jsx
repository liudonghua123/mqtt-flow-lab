import React, { useEffect, useState } from 'react'
import { AppProvider, useApp } from './context/AppContext.jsx'
import Background from './components/Background.jsx'
import Navbar from './components/Navbar.jsx'
import Hero from './components/Hero.jsx'
import FlowLab from './components/FlowLab.jsx'
import QosCompare from './components/QosCompare.jsx'
import TopicMatcher from './components/TopicMatcher.jsx'
import PacketAnatomy from './components/PacketAnatomy.jsx'
import Glossary from './components/Glossary.jsx'
import UseCases from './components/UseCases.jsx'
import { BrandMark, Icon } from './components/Icons.jsx'

const GITHUB_URL = 'https://github.com/liudonghua123/mqtt-flow-lab'

const DEFAULT_CFG = {
  qos: 1,
  topic: 'sensors/room-01/temperature',
  subFilter: 'sensors/#',
  payload: '{"temp":23.6}',
  retain: false,
  will: false,
  keepalive: false,
  drop: false,
}

function Shell() {
  const { t, navPosition, lang } = useApp()
  const [labConfig, setLabConfig] = useState(DEFAULT_CFG)
  const [active, setActive] = useState('overview')

  const navigate = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    setActive(id)
  }

  useEffect(() => {
    const ids = ['overview', 'lab', 'qos', 'matcher', 'anatomy', 'glossary', 'usecases']
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting)
        if (visible.length) setActive(visible[0].target.id)
      },
      { rootMargin: '-22% 0px -62% 0px', threshold: 0 }
    )
    ids.forEach((id) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [])

  return (
    <div className={`app app--nav-${navPosition}`}>
      <Background />
      <Navbar active={active} onNavigate={navigate} githubUrl={GITHUB_URL} />
      <main className="main-content">
        <Hero onNavigate={navigate} />
        <FlowLab cfg={labConfig} onCfgChange={setLabConfig} />
        <QosCompare
          qos={labConfig.qos}
          onPickQos={(q) => { setLabConfig((c) => ({ ...c, qos: q })); navigate('lab') }}
        />
        <TopicMatcher />
        <PacketAnatomy />
        <Glossary />
        <UseCases />
      </main>
      <footer className="footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <BrandMark size={28} animated={false} />
            <div>
              <strong>MQTT Flow Lab</strong>
              <p>{t.footer.tagline}</p>
            </div>
          </div>
          <div className="footer-right">
            <span className="mono-dim">{t.footer.note}</span>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('overview')}>
              {t.footer.backTop} <Icon name="arrow" size={14} />
            </button>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  )
}
