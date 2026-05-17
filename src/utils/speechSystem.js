/**
 * AGNI Speech System - Text-to-Speech for Bob AI
 * Uses browser's built-in SpeechSynthesis API
 */

class SpeechSystem {
  constructor() {
    this.synth = window.speechSynthesis
    this.isSpeaking = false
    this.isMuted = false
  }

  /**
   * Speak text using browser's TTS
   */
  speak(text, options = {}) {
    if (this.isMuted || !this.synth) return

    // Cancel any ongoing speech
    this.synth.cancel()

    const utterance = new SpeechSynthesisUtterance(text)
    
    // Configure voice settings
    utterance.rate = options.rate || 1.0
    utterance.pitch = options.pitch || 1.0
    utterance.volume = options.volume || 1.0
    utterance.lang = 'en-US'

    // Try to use a female voice if available
    const voices = this.synth.getVoices()
    const femaleVoice = voices.find(voice => 
      voice.name.includes('Female') || 
      voice.name.includes('Samantha') ||
      voice.name.includes('Victoria')
    )
    if (femaleVoice) {
      utterance.voice = femaleVoice
    }

    utterance.onstart = () => {
      this.isSpeaking = true
    }

    utterance.onend = () => {
      this.isSpeaking = false
    }

    utterance.onerror = (error) => {
      console.error('Speech error:', error)
      this.isSpeaking = false
    }

    this.synth.speak(utterance)
  }

  /**
   * Speak threat level message
   */
  speakThreatLevel(level) {
    const messages = {
      0: "All clear. Area is safe.",
      1: "Warning. Suspicious activity detected.",
      2: "Danger. High threat nearby. Stay alert.",
      3: "Critical danger. Move away immediately. Help is being called."
    }

    const message = messages[level] || messages[0]
    
    // Use different voice settings based on urgency
    const options = {
      rate: level >= 2 ? 1.2 : 1.0,
      pitch: level >= 3 ? 1.2 : 1.0,
      volume: level >= 2 ? 1.0 : 0.8
    }

    this.speak(message, options)
  }

  /**
   * Speak SOS activation message
   */
  speakSOSActivation() {
    this.speak("SOS activated. Police notified. Help is on the way.", {
      rate: 1.1,
      pitch: 1.0,
      volume: 1.0
    })
  }

  /**
   * Speak custom message
   */
  speakCustom(message, urgent = false) {
    const options = urgent ? {
      rate: 1.2,
      pitch: 1.1,
      volume: 1.0
    } : {
      rate: 1.0,
      pitch: 1.0,
      volume: 0.8
    }

    this.speak(message, options)
  }

  /**
   * Stop speaking
   */
  stop() {
    if (this.synth) {
      this.synth.cancel()
      this.isSpeaking = false
    }
  }

  /**
   * Mute/unmute
   */
  setMuted(muted) {
    this.isMuted = muted
    if (muted) {
      this.stop()
    }
  }

  /**
   * Check if currently speaking
   */
  isCurrentlySpeaking() {
    return this.isSpeaking
  }
}

// Create singleton instance
const speechSystem = new SpeechSystem()

// Load voices when available
if (window.speechSynthesis) {
  window.speechSynthesis.onvoiceschanged = () => {
    window.speechSynthesis.getVoices()
  }
}

export default speechSystem

// Made with Bob