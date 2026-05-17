/**
 * AGNI Threat Detection Screen
 * Features: Animated threat bars, auto-capture evidence, screen flash
 */

import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  AlertTriangle, 
  Camera,
  MapPin, 
  Clock, 
  Target, 
  Shield,
  ArrowLeft,
  Zap
} from 'lucide-react'
import cameraSystem from '../utils/cameraSystem'
import audioSystem from '../utils/audioSystem'

function ThreatScreen({ threatData }) {
  const navigate = useNavigate()
  const [animatedLevel, setAnimatedLevel] = useState(0)
  const [capturedPhoto, setCapturedPhoto] = useState(null)
  const [isFlashing, setIsFlashing] = useState(false)
  const [showCaptureFlash, setShowCaptureFlash] = useState(false)

  // Animate threat level bars rising
  useEffect(() => {
    if (threatData) {
      let current = 0
      const target = threatData.threatLevel
      const interval = setInterval(() => {
        if (current <= target) {
          setAnimatedLevel(current)
          current++
        } else {
          clearInterval(interval)
        }
      }, 300)
      return () => clearInterval(interval)
    }
  }, [threatData?.threatLevel])

  // Auto-capture photo on Level 2+
  useEffect(() => {
    if (threatData && threatData.threatLevel >= 2) {
      const captureEvidence = async () => {
        // Flash effect
        setShowCaptureFlash(true)
        setTimeout(() => setShowCaptureFlash(false), 300)

        // Capture photo
        const photo = await cameraSystem.capturePhoto(threatData.threatLevel)
        if (photo) {
          setCapturedPhoto(photo)
        }
      }

      captureEvidence()
    }
  }, [threatData?.threatLevel])

  // Screen flash for Level 3
  useEffect(() => {
    if (threatData && threatData.threatLevel === 3) {
      setIsFlashing(true)
      audioSystem.playSiren(3)
    } else {
      setIsFlashing(false)
      if (threatData && threatData.threatLevel >= 2) {
        audioSystem.playSiren(threatData.threatLevel)
      } else {
        audioSystem.stopSiren()
      }
    }

    return () => {
      audioSystem.stopSiren()
    }
  }, [threatData?.threatLevel])

  if (!threatData) {
    return (
      <div className="flex items-center justify-center h-full bg-black">
        <div className="text-center">
          <Zap className="w-16 h-16 text-blue-500 mx-auto mb-4 spinner" />
          <p className="text-blue-400 font-bold" style={{ fontFamily: 'Orbitron' }}>
            LOADING THREAT ANALYSIS...
          </p>
        </div>
      </div>
    )
  }

  const getLevelColor = (level) => {
    const colors = {
      0: 'bg-green-500',
      1: 'bg-yellow-500',
      2: 'bg-orange-500',
      3: 'bg-red-500'
    }
    return colors[level] || 'bg-gray-600'
  }

  const getBorderColor = () => {
    const colors = {
      0: 'border-green-500',
      1: 'border-yellow-500',
      2: 'border-orange-500',
      3: 'border-red-500'
    }
    return colors[threatData.threatLevel] || 'border-gray-500'
  }

  return (
    <div className={`min-h-full bg-black text-white pb-24 ${isFlashing ? 'screen-flash' : ''}`}>
      {/* Capture Flash Overlay */}
      {showCaptureFlash && (
        <div className="fixed inset-0 bg-white z-50 capture-flash pointer-events-none"></div>
      )}

      {/* Header */}
      <div className={`bg-black border-b-2 ${getBorderColor()} p-4`}>
        <button
          onClick={() => navigate('/')}
          className="flex items-center space-x-2 text-blue-400 hover:text-blue-300 mb-3 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="text-sm font-bold" style={{ fontFamily: 'Orbitron' }}>BACK</span>
        </button>

        <div className="text-center">
          <h1 className={`text-4xl font-black mb-2 ${
            threatData.threatLevel === 0 ? 'neon-green' :
            threatData.threatLevel === 1 ? 'text-yellow-400' :
            threatData.threatLevel === 2 ? 'text-orange-500' :
            'neon-red glitch'
          }`} style={{ fontFamily: 'Orbitron' }}>
            THREAT LEVEL {threatData.threatLevel}
          </h1>
          <p className="text-xl text-gray-400">{threatData.threatName.toUpperCase()}</p>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* Animated Threat Level Bars */}
        <div className="bg-black border-2 border-blue-500 rounded-lg p-6"
             style={{ boxShadow: '0 0 20px rgba(0, 212, 255, 0.3)' }}>
          <h2 className="text-lg font-bold neon-blue mb-4" style={{ fontFamily: 'Orbitron' }}>
            THREAT PROGRESSION
          </h2>
          
          <div className="flex items-end justify-around h-48 space-x-2">
            {[0, 1, 2, 3].map((level) => (
              <div key={level} className="flex-1 flex flex-col items-center">
                <div className="w-full bg-gray-800 rounded-t-lg overflow-hidden relative h-full">
                  {animatedLevel >= level && (
                    <div 
                      className={`absolute bottom-0 w-full ${getLevelColor(level)} level-rise`}
                      style={{
                        boxShadow: level === threatData.threatLevel 
                          ? `0 0 20px ${level === 0 ? '#00ff00' : level === 1 ? '#ffff00' : level === 2 ? '#ff6600' : '#ff0000'}`
                          : 'none'
                      }}
                    ></div>
                  )}
                </div>
                <div className={`mt-2 text-center ${
                  animatedLevel >= level ? 'text-white' : 'text-gray-600'
                }`}>
                  <p className="text-2xl font-black" style={{ fontFamily: 'Orbitron' }}>
                    {level}
                  </p>
                  <p className="text-xs">
                    {level === 0 ? 'SAFE' : level === 1 ? 'ALERT' : level === 2 ? 'DANGER' : 'CRITICAL'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Evidence Captured */}
        {capturedPhoto && (
          <div className="bg-black border-2 border-yellow-500 rounded-lg p-4"
               style={{ boxShadow: '0 0 20px rgba(255, 255, 0, 0.3)' }}>
            <h2 className="text-lg font-bold text-yellow-400 mb-3 flex items-center" style={{ fontFamily: 'Orbitron' }}>
              <Camera className="w-5 h-5 mr-2" />
              EVIDENCE CAPTURED
            </h2>
            
            <div className="relative rounded-lg overflow-hidden border-2 border-yellow-500">
              <img 
                src={capturedPhoto.image} 
                alt="Evidence" 
                className="w-full h-auto"
              />
            </div>
            
            <div className="mt-3 space-y-2 font-mono text-xs">
              <div className="flex items-center justify-between p-2 bg-gray-900 rounded">
                <span className="text-gray-400">Evidence ID:</span>
                <span className="text-yellow-400 font-bold">{capturedPhoto.id}</span>
              </div>
              <div className="flex items-center justify-between p-2 bg-gray-900 rounded">
                <span className="text-gray-400">Timestamp:</span>
                <span className="text-white">{capturedPhoto.formattedTime}</span>
              </div>
              <div className="flex items-center justify-between p-2 bg-gray-900 rounded">
                <span className="text-gray-400">GPS:</span>
                <span className="text-white">
                  {capturedPhoto.location.lat.toFixed(6)}, {capturedPhoto.location.lng.toFixed(6)}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* AI Analysis */}
        <div className="bg-black border-2 border-blue-500 rounded-lg p-4"
             style={{ boxShadow: '0 0 20px rgba(0, 212, 255, 0.2)' }}>
          <h2 className="text-lg font-bold neon-blue mb-3 flex items-center" style={{ fontFamily: 'Orbitron' }}>
            <Zap className="w-5 h-5 mr-2" />
            AI ANALYSIS
          </h2>
          
          <p className="text-gray-300 leading-relaxed mb-4">
            {threatData.description}
          </p>

          <div className="flex items-center justify-between p-3 bg-gray-900 rounded">
            <span className="text-sm text-gray-400">Confidence Score</span>
            <div className="flex items-center space-x-3">
              <div className="w-32 bg-gray-700 rounded-full h-2 overflow-hidden">
                <div
                  className={`h-2 rounded-full transition-all duration-1000 ${
                    threatData.confidence >= 0.8 ? 'bg-green-500' :
                    threatData.confidence >= 0.6 ? 'bg-yellow-500' :
                    'bg-orange-500'
                  }`}
                  style={{ width: `${threatData.confidence * 100}%` }}
                ></div>
              </div>
              <span className="text-white font-bold min-w-[3rem] text-right">
                {(threatData.confidence * 100).toFixed(0)}%
              </span>
            </div>
          </div>
        </div>

        {/* Detected Behaviors */}
        {threatData.detectedBehaviors.length > 0 && (
          <div className="bg-black border-2 border-orange-500 rounded-lg p-4"
               style={{ boxShadow: '0 0 20px rgba(255, 102, 0, 0.2)' }}>
            <h2 className="text-lg font-bold text-orange-400 mb-3 flex items-center" style={{ fontFamily: 'Orbitron' }}>
              <Target className="w-5 h-5 mr-2" />
              DETECTED BEHAVIORS
            </h2>
            
            <ul className="space-y-2">
              {threatData.detectedBehaviors.map((behavior, index) => (
                <li 
                  key={index} 
                  className="flex items-start space-x-3 p-3 bg-gray-900 rounded fade-in"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${
                    threatData.threatLevel >= 2 ? 'bg-red-500' : 'bg-yellow-500'
                  }`}>
                    <span className="text-white text-xs font-bold">{index + 1}</span>
                  </div>
                  <span className="text-gray-300 text-sm">{behavior}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Location Info */}
        <div className="bg-black border-2 border-purple-500 rounded-lg p-4"
             style={{ boxShadow: '0 0 20px rgba(168, 85, 247, 0.2)' }}>
          <h2 className="text-lg font-bold text-purple-400 mb-3 flex items-center" style={{ fontFamily: 'Orbitron' }}>
            <MapPin className="w-5 h-5 mr-2" />
            LOCATION DATA
          </h2>
          
          <div className="space-y-2 font-mono text-sm">
            <div className="flex items-center justify-between p-2 bg-gray-900 rounded">
              <span className="text-gray-400">Area:</span>
              <span className="text-white">{threatData.location.area}</span>
            </div>
            <div className="flex items-center justify-between p-2 bg-gray-900 rounded">
              <span className="text-gray-400">Coordinates:</span>
              <span className="text-white">
                {threatData.location.lat.toFixed(4)}, {threatData.location.lng.toFixed(4)}
              </span>
            </div>
            {threatData.distance && (
              <div className="flex items-center justify-between p-2 bg-gray-900 rounded">
                <span className="text-gray-400">Threat Distance:</span>
                <span className={`font-bold ${
                  threatData.threatLevel >= 2 ? 'text-red-500' : 'text-yellow-500'
                }`}>
                  {threatData.distance}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Recommendations */}
        <div className="bg-black border-2 border-green-500 rounded-lg p-4"
             style={{ boxShadow: '0 0 20px rgba(0, 255, 0, 0.2)' }}>
          <h2 className="text-lg font-bold text-green-400 mb-3 flex items-center" style={{ fontFamily: 'Orbitron' }}>
            <Shield className="w-5 h-5 mr-2" />
            SAFETY RECOMMENDATIONS
          </h2>
          
          <div className="space-y-2">
            {threatData.recommendations.map((rec, index) => (
              <div
                key={index}
                className={`flex items-start space-x-3 p-3 rounded fade-in ${
                  threatData.threatLevel >= 2 
                    ? 'bg-red-900 bg-opacity-30 border border-red-700' 
                    : 'bg-gray-900'
                }`}
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <span className="text-green-500 mt-1 font-bold">•</span>
                <span className="text-gray-300 text-sm">{rec}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Emergency Action for High Threats */}
        {threatData.threatLevel >= 2 && (
          <button
            onClick={() => navigate('/sos')}
            className="w-full bg-gradient-to-br from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 rounded-lg p-6 transition-all sos-pulse"
          >
            <AlertTriangle className="w-12 h-12 text-white mx-auto mb-2" />
            <p className="text-2xl font-black text-white" style={{ fontFamily: 'Orbitron' }}>
              {threatData.threatLevel === 3 ? '🚨 ACTIVATE SOS NOW' : '⚠️ EMERGENCY RESPONSE'}
            </p>
          </button>
        )}
      </div>
    </div>
  )
}

export default ThreatScreen

// Made with Bob
