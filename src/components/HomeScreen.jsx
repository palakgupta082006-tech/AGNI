/**
 * AGNI Home Screen - Military Command Center
 * Features: Rotating radar, pulsing shield, live stats, camera feed, threat log
 */

import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Shield, Activity, MapPin, Users, Radio, Camera, Eye } from 'lucide-react'
import cameraSystem from '../utils/cameraSystem'

function HomeScreen({ threatData, lastUpdate, isMonitoring }) {
  const navigate = useNavigate()
  const [currentTime, setCurrentTime] = useState(new Date())
  const [threatLog, setThreatLog] = useState([])
  const [cameraActive, setCameraActive] = useState(false)
  const videoRef = useRef(null)

  // Update current time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  // Attach camera to video element when component mounts
  useEffect(() => {
    const attachCamera = () => {
      if (cameraSystem.isRunning() && videoRef.current) {
        cameraSystem.attachToVideo(videoRef.current)
        setCameraActive(true)
      } else {
        setCameraActive(false)
      }
    }
    
    // Small delay to ensure camera is initialized and DOM is ready
    const timer = setTimeout(attachCamera, 1000)

    return () => clearTimeout(timer)
  }, [])

  // Add to threat log when threat level changes
  useEffect(() => {
    if (threatData) {
      const logEntry = {
        time: new Date().toLocaleTimeString('en-IN', { 
          hour: '2-digit', 
          minute: '2-digit',
          hour12: false 
        }),
        message: getLogMessage(threatData.threatLevel),
        level: threatData.threatLevel
      }
      
      setThreatLog(prev => [logEntry, ...prev].slice(0, 20))
    }
  }, [threatData?.threatLevel])

  const getLogMessage = (level) => {
    const messages = {
      0: "Perimeter scan complete — All clear",
      1: "Suspicious movement detected — NE sector",
      2: "HIGH ALERT — Threat approaching",
      3: "⚠️ CRITICAL — ATTACK IMMINENT"
    }
    return messages[level] || "Bob monitoring active"
  }

  const formatTime = () => {
    return currentTime.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    })
  }

  if (!threatData) {
    return (
      <div className="flex items-center justify-center h-full bg-black">
        <div className="text-center">
          <Activity className="w-16 h-16 text-blue-500 mx-auto mb-4 spinner" />
          <p className="text-blue-400 font-bold" style={{ fontFamily: 'Orbitron' }}>
            INITIALIZING AGNI SYSTEM...
          </p>
        </div>
      </div>
    )
  }

  const getShieldColor = () => {
    const colors = {
      0: 'from-green-500 to-green-600',
      1: 'from-yellow-500 to-yellow-600',
      2: 'from-orange-500 to-orange-600',
      3: 'from-red-500 to-red-600'
    }
    return colors[threatData.threatLevel] || colors[0]
  }

  return (
    <div className="min-h-full bg-black text-white pb-24 military-grid">
      {/* Header with Live Camera Feed */}
      <div className="relative bg-black border-b-2 border-blue-500 p-4">
        <div className="flex items-center justify-between">
          {/* AGNI Logo */}
          <div>
            <h1 className="text-3xl font-black neon-red" style={{ fontFamily: 'Orbitron' }}>
              AGNI
            </h1>
            <p className="text-xs text-blue-400 tracking-widest">TACTICAL DEFENSE SYSTEM</p>
          </div>

          {/* Live Camera Feed - Top Right */}
          <div className="relative">
            <div className="text-xs text-blue-400 font-bold mb-1 text-center" style={{ fontFamily: 'Orbitron' }}>
              LIVE SURVEILLANCE
            </div>
            <div className="camera-feed rounded-lg overflow-hidden w-40 h-32 bg-black border-2 border-blue-500"
                 style={{ boxShadow: '0 0 20px rgba(0, 212, 255, 0.3)' }}>
              {cameraActive ? (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-gray-900">
                  <Camera className="w-8 h-8 text-gray-600 mb-2" />
                  <span className="text-xs text-gray-500 text-center px-2">Camera Offline</span>
                </div>
              )}
            </div>
            {cameraActive && (
              <div className="absolute top-8 left-1 bg-red-600 text-white text-xs px-2 py-0.5 rounded flex items-center space-x-1">
                <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                <span className="font-bold">LIVE</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* Main Radar Display */}
        <div className="relative bg-black border-2 border-blue-500 rounded-lg p-6 shadow-2xl"
             style={{ boxShadow: '0 0 30px rgba(0, 212, 255, 0.3)' }}>
          
          {/* Radar Container */}
          <div className="flex flex-col items-center">
            <div className="relative w-64 h-64 mb-4">
              {/* Radar circles */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="absolute w-full h-full border-2 border-green-500 opacity-20 rounded-full"></div>
                <div className="absolute w-3/4 h-3/4 border-2 border-green-500 opacity-30 rounded-full"></div>
                <div className="absolute w-1/2 h-1/2 border-2 border-green-500 opacity-40 rounded-full"></div>
                <div className="absolute w-1/4 h-1/4 border-2 border-green-500 opacity-50 rounded-full"></div>
              </div>

              {/* Radar crosshairs */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="absolute w-full h-0.5 bg-green-500 opacity-20"></div>
                <div className="absolute w-0.5 h-full bg-green-500 opacity-20"></div>
              </div>

              {/* Rotating radar sweep line with glow */}
              {isMonitoring && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div 
                    className="absolute w-1 h-32 radar-sweep origin-bottom radar-glow"
                    style={{
                      background: 'linear-gradient(to top, rgba(0, 255, 0, 0.8), transparent)',
                      transformOrigin: 'center 128px',
                      filter: 'blur(2px)'
                    }}
                  ></div>
                </div>
              )}

              {/* Radar pulses */}
              {isMonitoring && (
                <>
                  <div className="absolute inset-0 border-2 border-green-500 rounded-full opacity-0 radar-pulse"></div>
                  <div className="absolute inset-0 border-2 border-green-500 rounded-full opacity-0 radar-pulse" 
                       style={{ animationDelay: '1s' }}></div>
                </>
              )}

              {/* Center Shield - Pulsing and threat-responsive */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div 
                  className={`bg-gradient-to-br ${getShieldColor()} w-20 h-20 rounded-full flex items-center justify-center ${
                    threatData.threatLevel >= 3 ? 'shield-danger' : 
                    threatData.threatLevel >= 2 ? 'shield-pulse' : ''
                  }`}
                  style={{
                    boxShadow: threatData.threatLevel >= 3 
                      ? '0 0 60px var(--neon-red), 0 0 120px var(--neon-red)' 
                      : threatData.threatLevel >= 2
                      ? '0 0 40px var(--danger-orange)'
                      : '0 0 20px rgba(0, 255, 0, 0.5)'
                  }}
                >
                  <Shield className="w-10 h-10 text-white" />
                </div>
              </div>
            </div>

            {/* Threat Level Display */}
            <div className="text-center mb-4">
              <div className={`text-6xl font-black mb-2 ${
                threatData.threatLevel === 0 ? 'neon-green' :
                threatData.threatLevel === 1 ? 'text-yellow-400' :
                threatData.threatLevel === 2 ? 'text-orange-500' :
                'neon-red glitch'
              }`} style={{ fontFamily: 'Orbitron' }}>
                LEVEL {threatData.threatLevel}
              </div>
              <div className={`text-xl font-bold ${
                threatData.threatLevel === 0 ? 'text-green-400' :
                threatData.threatLevel === 1 ? 'text-yellow-400' :
                threatData.threatLevel === 2 ? 'text-orange-400' :
                'text-red-400'
              }`}>
                {threatData.threatName.toUpperCase()}
              </div>
            </div>
          </div>
        </div>

        {/* Live Stats Panel */}
        <div className="bg-black border-2 border-blue-500 rounded-lg p-4"
             style={{ boxShadow: '0 0 20px rgba(0, 212, 255, 0.2)' }}>
          <h3 className="text-lg font-bold neon-blue mb-3 flex items-center" style={{ fontFamily: 'Orbitron' }}>
            <Radio className="w-5 h-5 mr-2" />
            LIVE SYSTEM STATUS
          </h3>
          
          <div className="space-y-2 font-mono text-sm">
            <div className="flex items-center justify-between p-2 bg-gray-900 bg-opacity-50 rounded border border-blue-900">
              <span className="text-blue-400">Bob Status:</span>
              <span className={`font-bold ${isMonitoring ? 'text-green-400' : 'text-red-400'}`}>
                {isMonitoring ? 'ACTIVE SCANNING' : 'STANDBY'}
              </span>
            </div>
            
            <div className="flex items-center justify-between p-2 bg-gray-900 bg-opacity-50 rounded border border-blue-900">
              <span className="text-blue-400">Scan Radius:</span>
              <span className="text-white font-bold">50m</span>
            </div>
            
            <div className="flex items-center justify-between p-2 bg-gray-900 bg-opacity-50 rounded border border-blue-900">
              <span className="text-blue-400">Persons Detected:</span>
              <span className="text-white font-bold">{Math.floor(Math.random() * 5) + 1}</span>
            </div>
            
            <div className="flex items-center justify-between p-2 bg-gray-900 bg-opacity-50 rounded border border-blue-900">
              <span className="text-blue-400">Confidence:</span>
              <span className="text-white font-bold">{(threatData.confidence * 100).toFixed(0)}%</span>
            </div>

            <div className="flex items-center justify-between p-2 bg-gray-900 bg-opacity-50 rounded border border-blue-900">
              <span className="text-blue-400">System Time:</span>
              <span className="text-white font-bold">{formatTime()}</span>
            </div>
          </div>
        </div>

        {/* Scrolling Threat Log Terminal */}
        <div className="bg-black border-2 border-red-500 rounded-lg p-4 h-40 overflow-hidden"
             style={{ boxShadow: '0 0 20px rgba(255, 0, 0, 0.2)' }}>
          <h3 className="text-lg font-bold neon-red mb-2 flex items-center" style={{ fontFamily: 'Orbitron' }}>
            <Activity className="w-5 h-5 mr-2" />
            THREAT LOG
          </h3>
          
          <div className="space-y-1 font-mono text-xs">
            {threatLog.map((entry, index) => (
              <div 
                key={index}
                className={`flex items-start space-x-2 fade-in ${
                  entry.level >= 3 ? 'text-red-400' :
                  entry.level >= 2 ? 'text-orange-400' :
                  entry.level >= 1 ? 'text-yellow-400' :
                  'text-green-400'
                }`}
              >
                <span className="text-gray-500">{entry.time}</span>
                <span>—</span>
                <span>{entry.message}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Action Buttons */}
        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => navigate('/threat')}
            className="bg-black border-2 border-orange-500 hover:bg-orange-900 hover:bg-opacity-20 rounded-lg p-6 transition-all"
            style={{ boxShadow: '0 0 15px rgba(255, 102, 0, 0.3)' }}
          >
            <Eye className="w-10 h-10 text-orange-500 mx-auto mb-2" />
            <p className="text-base font-bold text-white" style={{ fontFamily: 'Orbitron' }}>
              ANALYSIS
            </p>
          </button>

          <button
            onClick={() => navigate('/sos')}
            className="bg-gradient-to-br from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 rounded-lg p-6 transition-all sos-pulse"
          >
            <Shield className="w-10 h-10 text-white mx-auto mb-2" />
            <p className="text-base font-bold text-white" style={{ fontFamily: 'Orbitron' }}>
              SOS
            </p>
          </button>
        </div>

        {/* Location Info */}
        <div className="bg-black border-2 border-purple-500 rounded-lg p-4"
             style={{ boxShadow: '0 0 15px rgba(168, 85, 247, 0.2)' }}>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <MapPin className="w-5 h-5 text-purple-400" />
              <span className="text-sm text-gray-400">Location:</span>
            </div>
            <span className="text-sm text-white font-semibold">{threatData.location.area}</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default HomeScreen

// Made with Bob
