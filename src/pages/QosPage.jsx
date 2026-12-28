import React from 'react'
import QosCompare from '../components/QosCompare.jsx'
import RetransmitDemo from '../components/RetransmitDemo.jsx'

export default function QosPage({ qos, onPickQos }) {
  return (
    <>
      <QosCompare qos={qos} onPickQos={onPickQos} />
      <RetransmitDemo />
    </>
  )
}
