import React from 'react'
import './ConnectionStatus.css'

function ConnectionStatus({ connected }) {
  return (
    <div className="connection-status">
      <div className={`status-indicator ${connected ? 'connected' : 'disconnected'}`}>
        <span className="status-dot"></span>
        <span className="status-text">
          {connected ? 'Connected' : 'Disconnected'}
        </span>
      </div>
    </div>
  )
}

export default ConnectionStatus

