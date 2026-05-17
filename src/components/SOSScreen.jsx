/**
 * AGNI SOS Emergency Screen
 * Features: Giant pulsing button, hold-to-activate, fake call UI, evidence gallery
 */

import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  Phone, 
  MapPin, 
  Shield,
  Camera,
  ArrowLeft,
  Users,
  Clock,
  Navigation
} from 'lucide-react'
import cameraSystem from '../utils/cameraSystem'
import audioSystem from '../utils/audioSystem'
import speechSystem from '../utils/speechSystem'

function SOSScreen({ threatData }) {
  const navigate = useNavigate()
  const [sosActivated, setSosActivated] = useState(false)
  const [isHolding, setIsHolding] = useState(false)
  const [holdProgress, setHoldProgress] = useState(0)
  const [currentTime, setCurrentTime] = useState(new Date())
  const [countdown, setCountdown] = useState(null)
  const [evidencePhotos, setEvidencePhotos] = useState([])
  const holdTimerRef = useRef(null)
  const holdStartRef = useRef(null)

  // Update current time
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  // Countdown for fake call
  useEffect(() => {
    if (countdown !== null && countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000)
      return () => clearTimeout(timer)
    }
  }, [countdown])

  // Capture evidence photos when SOS activated
  useEffect(() => {
    if (sosActivated) {
      const captureEvidence = async () => {
        const photos = []
        for (let i = 0; i < 3; i++) {
          await new Promise(resolve => setTimeout(resolve, 500))
          const photo = await cameraSystem.capturePhoto(threatData?.threatLevel || 3)
          if (photo) photos.push(photo)
        }
        setEvidencePhotos(photos)
      }
      captureEvidence()
    }
  }, [sosActivated])

  const handleHoldStart = () => {
    setIsHolding(true)
    setHoldProgress(0)
    holdStartRef.current = Date.now()
    
    holdTimerRef.current = setInterval(() => {
      const elapsed = Date.now() - holdStartRef.current
      const progress = Math.min((elapsed / 2000) * 100, 100)
      setHoldProgress(progress)
      
      if (progress >= 100) {
        handleHoldComplete()
      }
    }, 50)
  }

  const handleHoldEnd = () => {
    setIsHolding(false)
    setHoldProgress(0)
    if (holdTimerRef.current) {
      clearInterval(holdTimerRef.current)
      holdTimerRef.current = null
    }
  }

  const handleHoldComplete = () => {
    handleHoldEnd()
    activateSOS()
  }

  const activateSOS = () => {
    setSosActivated(true)
    setCountdown(360) // 6 minutes countdown
    audioSystem.playSOSActivation()
    
    // Speak SOS activation message
    speechSystem.speakSOSActivation()
    
    // Vibrate
    if ('vibrate' in navigator) {
      navigator.vibrate([200, 100, 200, 100, 200, 100, 200])
    }

    // Browser notification
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('🚨 SOS ACTIVATED', {
        body: 'Emergency contacts notified. Police ETA: 6 minutes.',
        requireInteraction: true
      })
    }
  }

  const formatTime = () => {
    return currentTime.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    })
  }

  const formatCountdown = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  if (!threatData) {
    return (
      <div className="flex items-center justify-center h-full bg-black">
        <div className="text-center">
          <Shield className="w-16 h-16 text-red-500 mx-auto mb-4 spinner" />
          <p className="text-red-400 font-bold" style={{ fontFamily: 'Orbitron' }}>
            LOADING EMERGENCY SYSTEM...
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-full bg-black text-white pb-24">
      {/* Header */}
      <div className="bg-black border-b-2 border-red-500 p-4">
        <button
          onClick={() => navigate('/')}
          className="flex items-center space-x-2 text-blue-400 hover:text-blue-300 mb-3 transition-colors"
          disabled={sosActivated}
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="text-sm font-bold" style={{ fontFamily: 'Orbitron' }}>BACK</span>
        </button>

        <div className="text-center">
          <Shield className="w-16 h-16 text-red-500 mx-auto mb-3" />
          <h1 className="text-4xl font-black neon-red mb-2" style={{ fontFamily: 'Orbitron' }}>
            EMERGENCY SOS
          </h1>
          <p className="text-gray-400">
            {sosActivated ? '✓ ALERT ACTIVATED' : 'RAPID RESPONSE SYSTEM'}
          </p>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {sosActivated ? (
          <>
            {/* Fake Call UI */}
            <div className="bg-gradient-to-br from-green-900 to-green-800 border-2 border-green-500 rounded-lg p-6"
                 style={{ boxShadow: '0 0 30px rgba(0, 255, 0, 0.3)' }}>
              <div className="text-center mb-6">
                <div className="w-24 h-24 bg-green-500 rounded-full mx-auto mb-4 flex items-center justify-center">
                  <Phone className="w-12 h-12 text-white animate-pulse" />
                </div>
                <h2 className="text-3xl font-black text-green-300 mb-2" style={{ fontFamily: 'Orbitron' }}>
                  CALLING AMMA...
                </h2>
                <p className="text-green-200 text-lg">Emergency contact notified</p>
              </div>

              <div className="space-y-3 font-mono text-sm">
                <div className="bg-black bg-opacity-50 rounded-lg p-4 border border-green-500">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-green-400">Status:</span>
                    <span className="text-white font-bold">CONNECTED</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-green-400">Duration:</span>
                    <span className="text-white font-bold">{formatCountdown(countdown || 0)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Police Response */}
            <div className="bg-gradient-to-br from-red-900 to-red-800 border-2 border-red-500 rounded-lg p-6"
                 style={{ boxShadow: '0 0 30px rgba(255, 0, 0, 0.3)' }}>
              <div className="text-center mb-4">
                <Shield className="w-16 h-16 text-red-400 mx-auto mb-3" />
                <h2 className="text-2xl font-black text-red-300 mb-2" style={{ fontFamily: 'Orbitron' }}>
                  POLICE NOTIFIED
                </h2>
                <p className="text-red-200 text-lg mb-4">Emergency Response Unit Dispatched</p>
                
                <div className="bg-black bg-opacity-50 rounded-lg p-4 border border-red-500">
                  <div className="text-4xl font-black text-red-400 mb-2 countdown-scale">
                    ETA: 6 MIN
                  </div>
                  <p className="text-sm text-red-300">Unit #PCR-2847 en route</p>
                </div>
              </div>
            </div>

            {/* Location Shared */}
            <div className="bg-black border-2 border-purple-500 rounded-lg p-4"
                 style={{ boxShadow: '0 0 20px rgba(168, 85, 247, 0.3)' }}>
              <h3 className="text-lg font-bold text-purple-400 mb-3 flex items-center" style={{ fontFamily: 'Orbitron' }}>
                <Navigation className="w-5 h-5 mr-2" />
                LOCATION SHARED
              </h3>
              
              <div className="space-y-2 font-mono text-sm">
                <div className="flex items-center justify-between p-2 bg-gray-900 rounded">
                  <span className="text-gray-400">GPS:</span>
                  <span className="text-white">
                    {threatData.location.lat.toFixed(6)}°N {threatData.location.lng.toFixed(6)}°E
                  </span>
                </div>
                <div className="flex items-center justify-between p-2 bg-gray-900 rounded">
                  <span className="text-gray-400">Area:</span>
                  <span className="text-white">{threatData.location.area}</span>
                </div>
                <div className="flex items-center justify-between p-2 bg-gray-900 rounded">
                  <span className="text-gray-400">Time:</span>
                  <span className="text-white">{formatTime()}</span>
                </div>
              </div>
            </div>

            {/* Recording Indicator */}
            <div className="bg-black border-2 border-red-500 rounded-lg p-4 flex items-center justify-center space-x-3"
                 style={{ boxShadow: '0 0 20px rgba(255, 0, 0, 0.3)' }}>
              <div className="w-4 h-4 bg-red-500 rounded-full animate-pulse"></div>
              <span className="text-red-400 font-bold text-lg" style={{ fontFamily: 'Orbitron' }}>
                RECORDING IN PROGRESS
              </span>
            </div>

            {/* Evidence Gallery */}
            {evidencePhotos.length > 0 && (
              <div className="bg-black border-2 border-yellow-500 rounded-lg p-4"
                   style={{ boxShadow: '0 0 20px rgba(255, 255, 0, 0.3)' }}>
                <h3 className="text-lg font-bold text-yellow-400 mb-3 flex items-center" style={{ fontFamily: 'Orbitron' }}>
                  <Camera className="w-5 h-5 mr-2" />
                  AUTO-CAPTURED EVIDENCE ({evidencePhotos.length})
                </h3>
                
                <div className="grid grid-cols-3 gap-2">
                  {evidencePhotos.map((photo, index) => (
                    <div key={index} className="relative rounded border-2 border-yellow-500 overflow-hidden">
                      <img src={photo.image} alt={`Evidence ${index + 1}`} className="w-full h-auto" />
                      <div className="absolute top-1 left-1 bg-black bg-opacity-70 text-yellow-400 text-xs px-2 py-1 rounded">
                        #{index + 1}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          <>
            {/* Giant SOS Button */}
            <div className="flex items-center justify-center py-8">
              <div className="relative">
                {/* Progress Ring */}
                {isHolding && (
                  <svg className="absolute inset-0 w-full h-full -rotate-90" style={{ width: '100%', height: '100%' }}>
                    <circle
                      cx="50%"
                      cy="50%"
                      r="45%"
                      fill="none"
                      stroke="#00ff00"
                      strokeWidth="8"
                      strokeDasharray="283"
                      strokeDashoffset={283 - (283 * holdProgress / 100)}
                      className="transition-all duration-100"
                      style={{ filter: 'drop-shadow(0 0 10px #00ff00)' }}
                    />
                  </svg>
                )}

                {/* Button */}
                <button
                  onMouseDown={handleHoldStart}
                  onMouseUp={handleHoldEnd}
                  onMouseLeave={handleHoldEnd}
                  onTouchStart={handleHoldStart}
                  onTouchEnd={handleHoldEnd}
                  className="relative w-80 h-80 bg-gradient-to-br from-red-600 to-red-700 rounded-full flex flex-col items-center justify-center transition-all sos-pulse"
                  style={{
                    boxShadow: '0 0 60px rgba(255, 0, 0, 0.6), 0 0 120px rgba(255, 0, 0, 0.3)',
                    transform: isHolding ? 'scale(0.95)' : 'scale(1)'
                  }}
                >
                  <Phone className="w-24 h-24 text-white mb-4" />
                  <span className="text-5xl font-black text-white" style={{ fontFamily: 'Orbitron' }}>
                    SOS
                  </span>
                  <span className="text-sm text-red-200 mt-2">
                    {isHolding ? 'HOLD...' : 'HOLD 2 SEC'}
                  </span>
                </button>
              </div>
            </div>

            <p className="text-center text-gray-400 text-sm">
              Hold button for 2 seconds to activate emergency response
            </p>
          </>
        )}

        {/* Emergency Contacts */}
        <div className="bg-black border-2 border-blue-500 rounded-lg p-4"
             style={{ boxShadow: '0 0 20px rgba(0, 212, 255, 0.2)' }}>
          <h3 className="text-lg font-bold neon-blue mb-3 flex items-center" style={{ fontFamily: 'Orbitron' }}>
            <Phone className="w-5 h-5 mr-2" />
            EMERGENCY CONTACTS
          </h3>
          
          <div className="space-y-2">
            <a
              href="tel:+91XXXXXXXXXX"
              className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-900 to-blue-800 hover:from-blue-800 hover:to-blue-700 rounded-lg transition-all border border-blue-700"
            >
              <div className="flex items-center space-x-3">
                <Users className="w-6 h-6 text-blue-400" />
                <div>
                  <p className="font-bold text-white">Family Contact</p>
                  <p className="text-xs text-blue-300">Primary emergency</p>
                </div>
              </div>
              <Phone className="w-5 h-5 text-blue-400" />
            </a>

            <a
              href="tel:112"
              className="flex items-center justify-between p-4 bg-gradient-to-r from-red-900 to-red-800 hover:from-red-800 hover:to-red-700 rounded-lg transition-all border border-red-700"
            >
              <div className="flex items-center space-x-3">
                <Shield className="w-6 h-6 text-red-400" />
                <div>
                  <p className="font-bold text-white">Police Emergency</p>
                  <p className="text-xs text-red-300">Call 112</p>
                </div>
              </div>
              <Phone className="w-5 h-5 text-red-400" />
            </a>
          </div>
        </div>

        {/* Current Threat Level */}
        <div className={`rounded-lg p-4 border-2 ${
          threatData.threatLevel === 0 ? 'bg-gradient-to-br from-green-900 to-green-800 border-green-500' :
          threatData.threatLevel === 1 ? 'bg-gradient-to-br from-yellow-900 to-yellow-800 border-yellow-500' :
          threatData.threatLevel === 2 ? 'bg-gradient-to-br from-orange-900 to-orange-800 border-orange-500' :
          'bg-gradient-to-br from-red-900 to-red-800 border-red-500'
        }`}>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-lg font-bold text-white" style={{ fontFamily: 'Orbitron' }}>
              CURRENT THREAT
            </h3>
            <span className="text-3xl font-black text-white">L{threatData.threatLevel}</span>
          </div>
          <p className="text-gray-200">{threatData.description}</p>
        </div>
      </div>
    </div>
  )
}

export default SOSScreen

// Made with Bob
