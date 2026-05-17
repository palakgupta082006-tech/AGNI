/**
 * AGNI Audio System - Web Audio API Siren
 * Military-grade alarm system for threat detection
 */

class AudioSystem {
  constructor() {
    this.audioContext = null;
    this.oscillator = null;
    this.gainNode = null;
    this.isPlaying = false;
    this.currentLevel = 0;
    this.autoStopTimer = null;
    this.isDemoMode = false;
  }

  /**
   * Initialize Audio Context
   */
  init() {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
  }

  /**
   * Set demo mode
   */
  setDemoMode(isDemo) {
    this.isDemoMode = isDemo;
  }

  /**
   * Play siren based on threat level
   * Level 0: Silent
   * Level 1: Soft beep
   * Level 2: Warning siren (800Hz-400Hz sweep)
   * Level 3: Emergency siren (rapid 1000Hz-300Hz sweep with vibration)
   */
  playSiren(level) {
    this.init();
    this.stopSiren(); // Stop any existing siren
    
    if (level === 0) return; // No sound for safe level

    this.currentLevel = level;
    this.isPlaying = true;

    // Create oscillator and gain node
    this.oscillator = this.audioContext.createOscillator();
    this.gainNode = this.audioContext.createGain();

    // Connect nodes
    this.oscillator.connect(this.gainNode);
    this.gainNode.connect(this.audioContext.destination);

    // Set auto-stop timer (5 seconds for demo, 10 seconds for normal)
    const autoStopDuration = this.isDemoMode ? 5000 : 10000;
    this.autoStopTimer = setTimeout(() => {
      this.stopSiren();
    }, autoStopDuration);

    // Configure based on threat level
    if (level === 1) {
      // Level 1: Soft warning beep
      this.oscillator.frequency.value = 600;
      this.gainNode.gain.value = 0.1;
      this.oscillator.type = 'sine';
      
      // Beep pattern
      this.oscillator.start();
      setTimeout(() => {
        if (this.isPlaying && this.currentLevel === 1) {
          this.stopSiren();
          setTimeout(() => {
            if (this.currentLevel === 1) this.playSiren(1);
          }, 1000);
        }
      }, 200);

    } else if (level === 2) {
      // Level 2: Warning siren sweep - REDUCED VOLUME TO 0.3
      this.oscillator.type = 'sawtooth';
      this.gainNode.gain.value = 0.3;
      
      const now = this.audioContext.currentTime;
      this.oscillator.frequency.setValueAtTime(800, now);
      this.oscillator.frequency.exponentialRampToValueAtTime(400, now + 0.5);
      this.oscillator.frequency.setValueAtTime(800, now + 1);
      
      this.oscillator.start();
      
      // Loop the siren
      setTimeout(() => {
        if (this.isPlaying && this.currentLevel === 2) {
          this.playSiren(2);
        }
      }, 1000);

    } else if (level === 3) {
      // Level 3: CRITICAL emergency siren - REDUCED VOLUME TO 0.3
      this.oscillator.type = 'square';
      this.gainNode.gain.value = 0.3;
      
      const now = this.audioContext.currentTime;
      this.oscillator.frequency.setValueAtTime(1000, now);
      this.oscillator.frequency.exponentialRampToValueAtTime(300, now + 0.3);
      this.oscillator.frequency.setValueAtTime(1000, now + 0.6);
      
      this.oscillator.start();
      
      // Vibrate device
      if ('vibrate' in navigator) {
        navigator.vibrate([200, 100, 200, 100, 200]);
      }
      
      // Loop the siren rapidly
      setTimeout(() => {
        if (this.isPlaying && this.currentLevel === 3) {
          this.playSiren(3);
        }
      }, 600);
    }
  }

  /**
   * Stop all sirens
   */
  stopSiren() {
    // Clear auto-stop timer
    if (this.autoStopTimer) {
      clearTimeout(this.autoStopTimer);
      this.autoStopTimer = null;
    }

    if (this.oscillator) {
      try {
        this.oscillator.stop();
        this.oscillator.disconnect();
      } catch (e) {
        // Oscillator already stopped
      }
      this.oscillator = null;
    }
    
    if (this.gainNode) {
      this.gainNode.disconnect();
      this.gainNode = null;
    }
    
    this.isPlaying = false;
    this.currentLevel = 0;

    // Stop vibration
    if ('vibrate' in navigator) {
      navigator.vibrate(0);
    }
  }

  /**
   * Check if siren is currently playing
   */
  isSirenPlaying() {
    return this.isPlaying;
  }

  /**
   * Play confirmation beep
   */
  playConfirmation() {
    this.init();
    
    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);
    
    oscillator.frequency.value = 800;
    gainNode.gain.value = 0.2;
    oscillator.type = 'sine';
    
    oscillator.start();
    oscillator.stop(this.audioContext.currentTime + 0.1);
  }

  /**
   * Play error sound
   */
  playError() {
    this.init();
    
    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);
    
    oscillator.frequency.value = 200;
    gainNode.gain.value = 0.3;
    oscillator.type = 'sawtooth';
    
    oscillator.start();
    oscillator.stop(this.audioContext.currentTime + 0.3);
  }

  /**
   * Play SOS activation sound
   */
  playSOSActivation() {
    this.init();
    
    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);
    
    oscillator.type = 'sine';
    gainNode.gain.value = 0.4;
    
    const now = this.audioContext.currentTime;
    
    // Three ascending tones
    oscillator.frequency.setValueAtTime(400, now);
    oscillator.frequency.setValueAtTime(600, now + 0.2);
    oscillator.frequency.setValueAtTime(800, now + 0.4);
    
    oscillator.start();
    oscillator.stop(now + 0.6);

    // Vibrate
    if ('vibrate' in navigator) {
      navigator.vibrate([100, 50, 100, 50, 100]);
    }
  }

  /**
   * Cleanup
   */
  destroy() {
    this.stopSiren();
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }
  }
}

// Create singleton instance
const audioSystem = new AudioSystem();

export default audioSystem;

// Made with Bob