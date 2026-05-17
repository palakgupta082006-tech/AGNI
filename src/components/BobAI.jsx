/**
 * Bob AI - Floating Chat Assistant
 * Provides real-time voice guidance based on threat levels
 */

import { useState, useEffect } from 'react'
import { Bot, Volume2, VolumeX } from 'lucide-react'
import speechSystem from '../utils/speechSystem'

function BobAI({ threatLevel = 0, isVisible = true }) {
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [message, setMessage] = useState('')
  const [isMuted, setIsMuted] = useState(false)

  // Bob's messages based on threat level
  const bobMessages = {
    0: "All clear. Monitoring your surroundings.",
    1: "Stay alert. Unusual activity nearby.",
    2: "High threat. Prepare to move.",
    3: "DANGER. Move NOW. Help is coming."
  }

  // Update message when threat level changes
  useEffect(() => {
    const newMessage = bobMessages[threatLevel] || bobMessages[0]
    setMessage(newMessage)
    
    // Speak the threat level message
    if (!isMuted) {
      speechSystem.speakThreatLevel(threatLevel)
    }
    
    // Trigger speaking animation
    setIsSpeaking(true)
    const timer = setTimeout(() => setIsSpeaking(false), 3000)
    
    return () => clearTimeout(timer)
  }, [threatLevel])

  // Update mute state in speech system
  useEffect(() => {
    speechSystem.setMuted(isMuted)
  }, [isMuted])

  // Get color based on threat level
  const getColor = () => {
    const colors = {
      0: 'from-green-600 to-green-700',
      1: 'from-yellow-600 to-yellow-700',
      2: 'from-orange-600 to-orange-700',
      3: 'from-red-600 to-red-700'
    }
    return colors[threatLevel] || colors[0]
  }

  // Get border color
  const getBorderColor = () => {
    const colors = {
      0: 'border-green-500',
      1: 'border-yellow-500',
      2: 'border-orange-500',
      3: 'border-red-500'
    }
    return colors[threatLevel] || colors[0]
  }

  if (!isVisible) return null

  return (
    <div className="fixed bottom-24 right-4 z-50 fade-in">
      {/* Message Bubble */}
      {message && (
        <div className={`mb-3 bg-black border-2 ${getBorderColor()} rounded-2xl p-4 max-w-xs shadow-2xl`}
             style={{
               boxShadow: threatLevel >= 2 
                 ? '0 0 30px rgba(255, 0, 0, 0.5)' 
                 : '0 0 20px rgba(0, 212, 255, 0.3)'
             }}>
          <div className="flex items-start space-x-2">
            <div className={`flex-shrink-0 w-2 h-2 rounded-full mt-2 ${
              threatLevel === 0 ? 'bg-green-500' :
              threatLevel === 1 ? 'bg-yellow-500' :
              threatLevel === 2 ? 'bg-orange-500' :
              'bg-red-500 animate-pulse'
            }`}></div>
            <p className={`text-sm font-semibold ${
              threatLevel === 0 ? 'text-green-400' :
              threatLevel === 1 ? 'text-yellow-400' :
              threatLevel === 2 ? 'text-orange-400' :
              'text-red-400'
            }`} style={{ fontFamily: 'Orbitron, monospace' }}>
              {message}
            </p>
          </div>
          
          {/* Message pointer */}
          <div className={`absolute bottom-0 right-8 transform translate-y-1/2 w-0 h-0 border-l-8 border-r-8 border-t-8 border-transparent ${
            threatLevel === 0 ? 'border-t-green-500' :
            threatLevel === 1 ? 'border-t-yellow-500' :
            threatLevel === 2 ? 'border-t-orange-500' :
            'border-t-red-500'
          }`}></div>
        </div>
      )}

      {/* Bob Avatar */}
      <div className="flex items-center justify-end space-x-2">
        {/* Mute Button */}
        <button
          onClick={() => setIsMuted(!isMuted)}
          className="bg-black border-2 border-blue-500 rounded-full p-2 hover:bg-gray-900 transition-all"
          style={{ boxShadow: '0 0 15px rgba(0, 212, 255, 0.3)' }}
        >
          {isMuted ? (
            <VolumeX className="w-4 h-4 text-gray-500" />
          ) : (
            <Volume2 className="w-4 h-4 text-blue-400" />
          )}
        </button>

        {/* Bob Icon */}
        <div 
          className={`bg-gradient-to-br ${getColor()} rounded-full p-4 border-4 ${getBorderColor()} shadow-2xl cursor-pointer hover:scale-110 transition-transform ${
            isSpeaking ? 'bob-speak' : ''
          }`}
          style={{
            boxShadow: threatLevel >= 2 
              ? '0 0 40px rgba(255, 0, 0, 0.6), 0 0 80px rgba(255, 0, 0, 0.3)' 
              : '0 0 30px rgba(0, 212, 255, 0.5)'
          }}
        >
          <Bot className="w-8 h-8 text-white" />
        </div>
      </div>

      {/* Bob Label */}
      <div className="text-center mt-2">
        <p className="text-xs font-bold text-blue-400" style={{ fontFamily: 'Orbitron, monospace' }}>
          BOB AI
        </p>
        <div className="flex items-center justify-center space-x-1 mt-1">
          <div className={`w-1.5 h-1.5 rounded-full ${
            isSpeaking ? 'bg-green-500 animate-pulse' : 'bg-gray-600'
          }`}></div>
          <p className="text-xs text-gray-500">
            {isSpeaking ? 'Speaking' : 'Monitoring'}
          </p>
        </div>
      </div>

      {/* Pulse rings for high threat */}
      {threatLevel >= 2 && (
        <>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-24 h-24 border-2 border-red-500 rounded-full opacity-0 radar-pulse pointer-events-none"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-24 h-24 border-2 border-red-500 rounded-full opacity-0 radar-pulse pointer-events-none" 
               style={{ animationDelay: '1s' }}></div>
        </>
      )}
    </div>
  )
}

export default BobAI

// Made with Bob