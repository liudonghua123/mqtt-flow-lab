import React, { useEffect, useState } from 'react'
import { HashRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { AppProvider, useApp } from './context/AppContext.jsx'
import Background from './components/Background.jsx'
import Navbar from './components/Navbar.jsx'
import { BrandMark, Icon } from './components/Icons.jsx'
import HomePage from './pages/HomePage.jsx'
import LabPage from './pages/LabPage.jsx'
import JourneyPage from './pages/JourneyPage.jsx'
import QosPage from './pages/QosPage.jsx'
import TopicsPage from './pages/TopicsPage.jsx'
import PacketPage from './pages/PacketPage.jsx'
import GlossaryPage from './pages/GlossaryPage.jsx'
import TermPage from './pages/TermPage.jsx'
import ScenariosPage from './pages/ScenariosPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'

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
  const { t, navPosition } = useApp()
  const [labConfig, setLabConfig] = useState(DEFAULT_CFG)
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [location.pathname])

  const go = (to) => navigate(to)

  return (
    <div className={`app app--nav-${navPosition}`}>
      <Background />
      <Navbar githubUrl={GITHUB_URL} />
      <main className="main-content" key={location.pathname}>
        <Routes>
          <Route path="/" element={<HomePage onNavigate={go} />} />
          <Route path="/lab" element={<LabPage cfg={labConfig} onCfgChange={setLabConfig} />} />
          <Route path="/journey" element={<JourneyPage />} />
          <Route
            path="/qos"
            element={
              <QosPage
                qos={labConfig.qos}
                onPickQos={(q) => { setLabConfig((c) => ({ ...c, qos: q })); go('/lab') }}
              />
            }
          />
          <Route path="/topics" element={<TopicsPage />} />
          <Route path="/packet" element={<PacketPage />} />
          <Route path="/glossary" element={<GlossaryPage />} />
          <Route path="/glossary/:id" element={<TermPage />} />
          <Route path="/scenarios" element={<ScenariosPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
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
            <button className="btn btn-ghost btn-sm" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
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
      <HashRouter>
        <Shell />
      </HashRouter>
    </AppProvider>
  )
}
