import React from 'react'
import FlowLab from '../components/FlowLab.jsx'

export default function LabPage({ cfg, onCfgChange }) {
  return <FlowLab cfg={cfg} onCfgChange={onCfgChange} />
}
