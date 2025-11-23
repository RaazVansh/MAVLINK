import React, { useState, useEffect } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import './TelemetryDashboard.css'

function TelemetryDashboard({ telemetry }) {
  const [chartData, setChartData] = useState([])
  const [timeCounter, setTimeCounter] = useState(0)

  useEffect(() => {
    if (telemetry.altitude || telemetry.speed) {
      const newDataPoint = {
        time: timeCounter,
        altitude: telemetry.altitude?.relative || 0,
        speed: telemetry.speed?.ground_speed || 0,
        climbRate: telemetry.speed?.vertical_speed || 0
      }
      setChartData(prev => {
        const updated = [...prev, newDataPoint]
        // Keep only last 50 data points for performance
        return updated.slice(-50)
      })
      setTimeCounter(prev => prev + 1)
    }
  }, [telemetry, timeCounter])

  const formatValue = (value, unit = '', decimals = 2) => {
    if (value === null || value === undefined) return 'N/A'
    return `${value.toFixed(decimals)} ${unit}`.trim()
  }

  const getSystemStatusText = (status) => {
    const statusMap = {
      0: 'UNINIT',
      1: 'BOOT',
      2: 'CALIBRATING',
      3: 'STANDBY',
      4: 'ACTIVE',
      5: 'CRITICAL',
      6: 'EMERGENCY',
      7: 'POWEROFF'
    }
    return statusMap[status] || 'UNKNOWN'
  }

  return (
    <div className="telemetry-dashboard">
      <div className="dashboard-grid">
        {/* Flight Mode Card */}
        <div className="telemetry-card flight-mode-card">
          <div className="card-header">
            <h3>Flight Mode</h3>
            <div className="card-icon">✈️</div>
          </div>
          <div className="card-content">
            <div className="flight-mode-value">
              {telemetry.flight_mode || 'UNKNOWN'}
            </div>
            <div className="system-status">
              Status: {telemetry.system_status !== null 
                ? getSystemStatusText(telemetry.system_status) 
                : 'N/A'}
            </div>
          </div>
        </div>

        {/* Altitude Card */}
        <div className="telemetry-card">
          <div className="card-header">
            <h3>Altitude</h3>
            <div className="card-icon">📊</div>
          </div>
          <div className="card-content">
            <div className="metric-value">
              {formatValue(telemetry.altitude?.relative, 'm')}
            </div>
            <div className="metric-label">Relative Altitude</div>
            {telemetry.altitude?.absolute !== undefined && (
              <div className="metric-subvalue">
                Absolute: {formatValue(telemetry.altitude.absolute, 'm')}
              </div>
            )}
          </div>
        </div>

        {/* Speed Card */}
        <div className="telemetry-card">
          <div className="card-header">
            <h3>Speed</h3>
            <div className="card-icon">⚡</div>
          </div>
          <div className="card-content">
            <div className="metric-value">
              {formatValue(telemetry.speed?.ground_speed, 'm/s')}
            </div>
            <div className="metric-label">Ground Speed</div>
            {telemetry.speed?.air_speed !== undefined && (
              <div className="metric-subvalue">
                Air: {formatValue(telemetry.speed.air_speed, 'm/s')}
              </div>
            )}
            {telemetry.speed?.vertical_speed !== undefined && (
              <div className="metric-subvalue">
                Climb: {formatValue(telemetry.speed.vertical_speed, 'm/s')}
              </div>
            )}
          </div>
        </div>

        {/* Heartbeat Card */}
        <div className="telemetry-card">
          <div className="card-header">
            <h3>Heartbeat</h3>
            <div className="card-icon">💓</div>
          </div>
          <div className="card-content">
            {telemetry.heartbeat ? (
              <>
                <div className="metric-value heartbeat-active">
                  <span className="pulse-icon">●</span> Active
                </div>
                <div className="metric-label">
                  System: {telemetry.heartbeat.system_status || 'N/A'}
                </div>
                {telemetry.heartbeat.timestamp && (
                  <div className="metric-subvalue">
                    Timestamp: {telemetry.heartbeat.timestamp}ms
                  </div>
                )}
              </>
            ) : (
              <div className="metric-value">No Data</div>
            )}
          </div>
        </div>

        {/* Battery Card */}
        {telemetry.battery && (
          <div className="telemetry-card">
            <div className="card-header">
              <h3>Battery</h3>
              <div className="card-icon">🔋</div>
            </div>
            <div className="card-content">
              {telemetry.battery.remaining !== null && (
                <>
                  <div className="metric-value">
                    {formatValue(telemetry.battery.remaining, '%', 0)}
                  </div>
                  <div className="battery-bar">
                    <div 
                      className="battery-fill" 
                      style={{ width: `${telemetry.battery.remaining}%` }}
                    ></div>
                  </div>
                </>
              )}
              {telemetry.battery.voltage && (
                <div className="metric-subvalue">
                  Voltage: {formatValue(telemetry.battery.voltage, 'V')}
                </div>
              )}
              {telemetry.battery.current && (
                <div className="metric-subvalue">
                  Current: {formatValue(telemetry.battery.current, 'A')}
                </div>
              )}
            </div>
          </div>
        )}

        {/* GPS Card */}
        {telemetry.gps && (
          <div className="telemetry-card">
            <div className="card-header">
              <h3>GPS</h3>
              <div className="card-icon">📍</div>
            </div>
            <div className="card-content">
              <div className="gps-coords">
                <div className="gps-item">
                  <span className="gps-label">Lat:</span>
                  <span className="gps-value">{formatValue(telemetry.gps.lat, '°', 6)}</span>
                </div>
                <div className="gps-item">
                  <span className="gps-label">Lon:</span>
                  <span className="gps-value">{formatValue(telemetry.gps.lon, '°', 6)}</span>
                </div>
                <div className="gps-item">
                  <span className="gps-label">Alt:</span>
                  <span className="gps-value">{formatValue(telemetry.gps.alt, 'm')}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Attitude Card */}
        {telemetry.attitude && (
          <div className="telemetry-card">
            <div className="card-header">
              <h3>Attitude</h3>
              <div className="card-icon">🎯</div>
            </div>
            <div className="card-content">
              <div className="attitude-values">
                <div className="attitude-item">
                  <span className="attitude-label">Roll:</span>
                  <span className="attitude-value">
                    {formatValue(telemetry.attitude.roll * 180 / Math.PI, '°')}
                  </span>
                </div>
                <div className="attitude-item">
                  <span className="attitude-label">Pitch:</span>
                  <span className="attitude-value">
                    {formatValue(telemetry.attitude.pitch * 180 / Math.PI, '°')}
                  </span>
                </div>
                <div className="attitude-item">
                  <span className="attitude-label">Yaw:</span>
                  <span className="attitude-value">
                    {formatValue(telemetry.attitude.yaw * 180 / Math.PI, '°')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Real-time Chart */}
      {chartData.length > 0 && (
        <div className="chart-container">
          <div className="telemetry-card chart-card">
            <div className="card-header">
              <h3>Real-time Telemetry</h3>
              <div className="card-icon">📈</div>
            </div>
            <div className="card-content chart-content">
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                  <XAxis 
                    dataKey="time" 
                    stroke="rgba(255,255,255,0.7)"
                    label={{ value: 'Time', position: 'insideBottom', offset: -5, fill: 'rgba(255,255,255,0.7)' }}
                  />
                  <YAxis 
                    yAxisId="left"
                    stroke="rgba(255,255,255,0.7)"
                    label={{ value: 'Altitude (m)', angle: -90, position: 'insideLeft', fill: 'rgba(255,255,255,0.7)' }}
                  />
                  <YAxis 
                    yAxisId="right" 
                    orientation="right"
                    stroke="rgba(255,255,255,0.7)"
                    label={{ value: 'Speed (m/s)', angle: 90, position: 'insideRight', fill: 'rgba(255,255,255,0.7)' }}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(0,0,0,0.8)', 
                      border: '1px solid rgba(255,255,255,0.2)',
                      borderRadius: '8px',
                      color: '#fff'
                    }}
                  />
                  <Legend 
                    wrapperStyle={{ color: 'rgba(255,255,255,0.9)' }}
                  />
                  <Line 
                    yAxisId="left"
                    type="monotone" 
                    dataKey="altitude" 
                    stroke="#4ade80" 
                    strokeWidth={2}
                    dot={false}
                    name="Altitude (m)"
                  />
                  <Line 
                    yAxisId="right"
                    type="monotone" 
                    dataKey="speed" 
                    stroke="#3b82f6" 
                    strokeWidth={2}
                    dot={false}
                    name="Speed (m/s)"
                  />
                  <Line 
                    yAxisId="right"
                    type="monotone" 
                    dataKey="climbRate" 
                    stroke="#f59e0b" 
                    strokeWidth={2}
                    dot={false}
                    name="Climb Rate (m/s)"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default TelemetryDashboard

