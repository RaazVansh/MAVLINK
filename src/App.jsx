import React, { useState, useEffect } from 'react'
import { io } from 'socket.io-client'
import TelemetryDashboard from './components/TelemetryDashboard'
import ConnectionStatus from './components/ConnectionStatus'
import './App.css'

function App() {
  const [telemetry, setTelemetry] = useState({
    heartbeat: null,
    altitude: null,
    speed: null,
    flight_mode: 'UNKNOWN',
    battery: null,
    gps: null,
    attitude: null,
    system_status: null
  })
  const [connected, setConnected] = useState(false)
  const [socket, setSocket] = useState(null)

  useEffect(() => {
    // Connect to Socket.IO server
    const newSocket = io('http://localhost:5000', {
      transports: ['websocket', 'polling']
    })

    newSocket.on('connect', () => {
      console.log('Connected to GCS server')
      setConnected(true)
    })

    newSocket.on('disconnect', () => {
      console.log('Disconnected from GCS server')
      setConnected(false)
    })

    newSocket.on('telemetry', (data) => {
      setTelemetry(data)
    })

    setSocket(newSocket)

    // Cleanup on unmount
    return () => {
      newSocket.close()
    }
  }, [])

  return (
    <div className="App">
      <header className="App-header">
        <h1>MAVLink Ground Control System</h1>
        <ConnectionStatus connected={connected} />
      </header>
      <main className="App-main">
        <TelemetryDashboard telemetry={telemetry} />
      </main>
    </div>
  )
}

export default App

