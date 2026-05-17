/**
 * AGNI Main Application
 * Military-grade women's safety system with AI threat detection
 */

import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, useNavigate, useLocation } from 'react-router-dom'
import { Shield, Home, Eye, Phone } from 'lucide-react'
import HomeScreen from './components/HomeScreen'
import ThreatScreen from './components/ThreatScreen'
import SOSScreen from './components/SOSScreen'
import BobAI from './components/BobAI'
import { getThreatAnalysis, startThreatMonitoring } from './utils/mockAI'
import audioSystem from './utils/audioSystem'
import speechSystem from './utils/speechSystem'
import cameraSystem from './utils/cameraSystem'

function App() {
  const [threatData, setThreatData] = useState(null)
  const [isMonitoring, setIsMonitoring] = useState(true)
  const [lastUpdate, setLastUpdate] = useState(new Date())
  const [demoMode, setDemoMode] = useState(false)

  // Initialize camera on app start
  useEffect(() => {
    const initCamera = async () => {
      try {
        await cameraSystem.init()
        console.log('Camera initialized successfully')
      } catch (error) {
        console.error('Camera initialization failed:', error)
      }
    }
    
    initCamera()

    return () => {
      cameraSystem.stop()
    }
  }, [])

  // Initialize threat monitoring
  useEffect(() => {
    // Get initial threat analysis
    const initialData = getThreatAnalysis(0)
    setThreatData(initialData)

    // Start continuous monitoring
    if (isMonitoring && !demoMode) {
      const cleanup = startThreatMonitoring((data) => {
        setThreatData(data)
        setLastUpdate(new Date())
        
        // Play siren for high threats
        if (data.threatLevel >= 2) {
          audioSystem.playSiren(data.threatLevel)
        } else {
          audioSystem.stopSiren()
        }
        
        // Show browser notification for high threats
        if (data.threatLevel >= 2 && 'Notification' in window) {
          if (Notification.permission === 'granted') {
            new Notification('⚠️ AGNI Alert', {
              body: data.description,
              requireInteraction: data.threatLevel >= 3
            })
          }
        }
      }, 8000)

      return cleanup
    }
  }, [isMonitoring, demoMode])

  // Request notification permission on mount
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission()
    }
  }, [])

  // Demo button handlers for hackathon
  const setDemoThreatLevel = (level) => {
    setDemoMode(true)
    audioSystem.setDemoMode(true) // Set demo mode for 5-second alarm
    
    const demoData = getThreatAnalysis(level)
    setThreatData(demoData)
    setLastUpdate(new Date())
    
    // Play appropriate siren
    if (level >= 2) {
      audioSystem.playSiren(level)
    } else {
      audioSystem.stopSiren()
    }

    // Speak threat level
    speechSystem.speakThreatLevel(level)

    // Vibrate for high threats
    if (level >= 2 && 'vibrate' in navigator) {
      navigator.vibrate([200, 100, 200])
    }
  }

  const clearDemo = () => {
    setDemoMode(false)
    audioSystem.setDemoMode(false)
    audioSystem.stopSiren()
    speechSystem.stop()
    const clearData = getThreatAnalysis(0)
    setThreatData(clearData)
  }

  const stopAlarm = () => {
    audioSystem.stopSiren()
  }

  return (
    <Router>
      <div className="min-h-screen bg-black text-white">
        <AppContent
          threatData={threatData}
          lastUpdate={lastUpdate}
          isMonitoring={isMonitoring}
          setIsMonitoring={setIsMonitoring}
          setDemoThreatLevel={setDemoThreatLevel}
          clearDemo={clearDemo}
          stopAlarm={stopAlarm}
          demoMode={demoMode}
        />
      </div>
    </Router>
  )
}

function AppContent({ threatData, lastUpdate, isMonitoring, setIsMonitoring, setDemoThreatLevel, clearDemo, stopAlarm, demoMode }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [isAlarmPlaying, setIsAlarmPlaying] = useState(false)

  // Check alarm status periodically
  useEffect(() => {
    const checkAlarm = setInterval(() => {
      setIsAlarmPlaying(audioSystem.isSirenPlaying())
    }, 500)
    return () => clearInterval(checkAlarm)
  }, [])

  // Quick SOS handler
  const handleQuickSOS = () => {
    navigate('/sos')
  }

  return (
    <div className="flex flex-col h-screen">
      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <Routes>
          <Route 
            path="/" 
            element={
              <HomeScreen 
                threatData={threatData} 
                lastUpdate={lastUpdate}
                isMonitoring={isMonitoring}
                setIsMonitoring={setIsMonitoring}
              />
            } 
          />
          <Route 
            path="/threat" 
            element={<ThreatScreen threatData={threatData} />} 
          />
          <Route 
            path="/sos" 
            element={<SOSScreen threatData={threatData} />} 
          />
        </Routes>
      </main>

      {/* Bob AI Floating Chat - Visible on all screens */}
      <BobAI 
        threatLevel={threatData?.threatLevel || 0} 
        isVisible={true}
      />

      {/* Bottom Navigation */}
      <nav className="bg-black border-t-2 border-blue-500 px-4 py-3 flex items-center justify-around"
           style={{ boxShadow: '0 -5px 30px rgba(0, 212, 255, 0.2)' }}>
        <button
          onClick={() => navigate('/')}
          className={`flex flex-col items-center space-y-1 px-5 py-2 rounded-xl transition-all ${
            location.pathname === '/'
              ? 'bg-blue-900 bg-opacity-50 border-2 border-blue-500'
              : 'text-gray-400 hover:text-blue-400'
          }`}
          style={location.pathname === '/' ? { boxShadow: '0 0 15px rgba(0, 212, 255, 0.3)' } : {}}
        >
          <Home className="w-6 h-6" />
          <span className="text-xs font-bold" style={{ fontFamily: 'Orbitron' }}>HOME</span>
        </button>

        <button
          onClick={() => navigate('/threat')}
          className={`flex flex-col items-center space-y-1 px-5 py-2 rounded-xl transition-all ${
            location.pathname === '/threat'
              ? 'bg-orange-900 bg-opacity-50 border-2 border-orange-500'
              : 'text-gray-400 hover:text-orange-400'
          }`}
          style={location.pathname === '/threat' ? { boxShadow: '0 0 15px rgba(255, 102, 0, 0.3)' } : {}}
        >
          <Eye className="w-6 h-6" />
          <span className="text-xs font-bold" style={{ fontFamily: 'Orbitron' }}>THREAT</span>
        </button>

        <button
          onClick={handleQuickSOS}
          className="flex flex-col items-center space-y-1 px-8 py-3 bg-gradient-to-br from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 rounded-2xl transition-all sos-pulse"
          style={{ boxShadow: '0 0 30px rgba(255, 0, 0, 0.5)' }}
        >
          <Phone className="w-8 h-8 text-white" />
          <span className="text-sm font-bold text-white" style={{ fontFamily: 'Orbitron' }}>SOS</span>
        </button>
      </nav>

      {/* STOP ALARM Button - Visible when alarm is playing */}
      {isAlarmPlaying && (
        <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 fade-in">
          <button
            onClick={stopAlarm}
            className="bg-gradient-to-br from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white px-8 py-4 rounded-xl font-black text-lg transition-all sos-pulse border-2 border-red-400"
            style={{
              fontFamily: 'Orbitron',
              boxShadow: '0 0 40px rgba(255, 0, 0, 0.6)'
            }}
          >
            🔇 STOP ALARM
          </button>
        </div>
      )}

      {/* Demo Buttons for Hackathon - Hidden at bottom */}
      <div className="bg-black border-t border-gray-800 px-4 py-2">
        <div className="flex items-center justify-center space-x-2">
          <span className="text-xs text-gray-600 mr-2" style={{ fontFamily: 'Orbitron' }}>DEMO:</span>
          <button
            onClick={clearDemo}
            className="demo-btn rounded"
          >
            CLEAR
          </button>
          <button
            onClick={() => setDemoThreatLevel(1)}
            className="demo-btn rounded"
          >
            SUSPICIOUS
          </button>
          <button
            onClick={() => setDemoThreatLevel(2)}
            className="demo-btn rounded"
          >
            DANGER
          </button>
          <button
            onClick={() => setDemoThreatLevel(3)}
            className="demo-btn rounded"
          >
            CRITICAL
          </button>
        </div>
        {demoMode && (
          <p className="text-center text-xs text-yellow-500 mt-1" style={{ fontFamily: 'Courier New' }}>
            ⚠️ DEMO MODE ACTIVE (Alarm: 5s)
          </p>
        )}
      </div>

      {/* Critical Alert Overlay - Full Screen Flash for Level 3 */}
      {threatData && threatData.threatLevel === 3 && (
        <div className="fixed inset-0 bg-red-900 bg-opacity-95 flex items-center justify-center z-50 screen-flash backdrop-blur-sm pointer-events-none">
          <div className="text-center pointer-events-auto max-w-md mx-4 fade-in">
            <div className="bg-black border-4 border-red-500 rounded-3xl p-8"
                 style={{ boxShadow: '0 0 60px rgba(255, 0, 0, 0.8)' }}>
              <div className="w-32 h-32 bg-red-500 rounded-full mx-auto mb-6 flex items-center justify-center glitch">
                <Shield className="w-20 h-20 text-white" />
              </div>
              <h2 className="text-6xl font-black text-white mb-4 glitch" style={{ fontFamily: 'Orbitron' }}>
                ⚠️ CRITICAL ⚠️
              </h2>
              <p className="text-3xl text-red-300 mb-3 font-bold">ATTACK IMMINENT</p>
              <p className="text-lg text-red-200 mb-8">Immediate action required for your safety</p>
              <button
                onClick={handleQuickSOS}
                className="w-full bg-white text-red-900 px-10 py-6 rounded-2xl text-2xl font-black hover:bg-gray-100 transition-all sos-pulse"
                style={{ fontFamily: 'Orbitron', boxShadow: '0 0 40px rgba(255, 255, 255, 0.5)' }}
              >
                🚨 ACTIVATE SOS NOW
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App

// Made with Bob
