# 🔥 AGNI - Military-Grade Women's Safety System

**A**cid Attack **G**uard **N**etwork **I**ntelligence

A professional, military-themed safety application designed for women's protection with real-time AI threat detection, emergency response, and evidence capture capabilities.

---

## 🎯 Overview

AGNI is a cutting-edge safety system that combines military-grade design with advanced AI technology to provide comprehensive protection for women. Built for hackathon demonstration with production-ready features.

### 🌟 Key Features

#### 🎨 **Military/Tactical Design**
- **Pure Black (#000000)** background for maximum contrast
- **Neon Red (#ff0000)** and **Electric Blue (#00d4ff)** accent colors
- **Orbitron & Rajdhani** military-style fonts
- Scanline effects and grid overlays for authentic tactical feel
- Professional government safety system aesthetic

#### 🎯 **Home Screen - Command Center**
- **Full Rotating Radar** with green sweep line and glow effect
- **Pulsing Shield** in center that glows red on threat detection
- **Live Stats Panel** showing:
  - Bob Status: ACTIVE SCANNING
  - Scan Radius: 50m
  - Persons Detected: Real-time count
  - Confidence: AI accuracy percentage
  - System Time: Live clock
- **Scrolling Threat Log** (terminal-style) with timestamped events
- **Live Camera Feed** in top-right corner showing real-time view

#### ⚠️ **Threat Detection Screen**
- **Animated Threat Level Bars** (0-3) that rise with smooth animations
- **Auto-Capture Evidence** photos on Level 2+ threats
- **Screen Flash** - entire screen flashes red on Level 3
- **Evidence Display** with timestamp and GPS coordinates
- **Web Audio API Siren**:
  - Level 1: Soft warning beep
  - Level 2: 800Hz-400Hz sweep siren
  - Level 3: Rapid 1000Hz-300Hz emergency siren with vibration
- AI confidence scores and detected behaviors
- Location tracking with GPS coordinates

#### 🚨 **SOS Emergency Screen**
- **Giant Pulsing Red Button** (takes 60% of screen)
- **Hold-to-Activate** (2 seconds) with animated progress ring
- **Fake Call UI** when activated:
  - "Calling Amma..." with phone animation
  - "Police notified — ETA 6 min"
  - Live countdown timer
  - Location shared with GPS coordinates
- **Recording Indicator** with pulsing red dot
- **Auto-Captured Evidence Gallery** (3 photos)
- Emergency contact quick-dial buttons

#### 🤖 **Bob AI Assistant**
- **Floating Chat Bubble** visible on all screens (bottom-right)
- **Context-Aware Messages**:
  - Level 0: "All clear. Monitoring your surroundings."
  - Level 1: "Stay alert. Unusual activity nearby."
  - Level 2: "High threat. Prepare to move."
  - Level 3: "DANGER. Move NOW. Help is coming."
- **Speaking Animation** when Bob talks
- **Robot Avatar** with threat-level color coding
- Mute/unmute toggle

#### 📸 **Camera & Evidence System**
- Automatic camera initialization on app start
- Continuous live feed in small window (top-right)
- Auto-capture on threat Level 2+
- Photos include:
  - Timestamp overlay
  - GPS coordinates
  - Threat level indicator
  - Evidence ID
- Evidence gallery on SOS screen

#### 🔊 **Audio System**
- Web Audio API oscillator-based sirens
- Different tones for each threat level
- Screen vibration on high threats
- Confirmation beeps for actions
- SOS activation sound (ascending tones)

#### 🎮 **Demo Buttons (Hackathon)**
- Hidden panel at bottom of screen
- Small, unobtrusive design
- Buttons: **Clear | Suspicious | Danger | CRITICAL**
- Each triggers full experience:
  - Animations
  - Sound effects
  - Camera capture
  - Screen flash
  - Vibration
  - Bob AI messages

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- Modern web browser with camera/microphone permissions
- HTTPS for production (required for camera access)

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd AGNI

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

### First Run

1. **Grant Permissions**: Allow camera and notification access when prompted
2. **Test Demo Buttons**: Use the demo panel at bottom to test all threat levels
3. **Try SOS**: Hold the red button for 2 seconds to see emergency response
4. **Check Bob AI**: Watch Bob's messages change with threat levels

---

## 📱 Features Breakdown

### Threat Levels

| Level | Name | Color | Description | Actions |
|-------|------|-------|-------------|---------|
| 0 | Clear | Green | Safe environment | Normal monitoring |
| 1 | Suspicious | Yellow | Unusual activity | Soft beep, increased alertness |
| 2 | High Threat | Orange | Danger approaching | Warning siren, auto-capture, vibration |
| 3 | CRITICAL | Red | Attack imminent | Emergency siren, screen flash, full alert |

### Animations

- **Radar Sweep**: 4-second rotation with green glow
- **Shield Pulse**: Breathing effect on center shield
- **Screen Flash**: Red overlay flashing on Level 3
- **Level Rise**: Bars animate upward smoothly
- **Terminal Scroll**: Threat log scrolls like real terminal
- **SOS Pulse**: Button pulses with red glow
- **Bob Speak**: Avatar scales when speaking
- **Glitch Effect**: Text distortion on critical alerts

### Audio Specifications

- **Sample Rate**: 44.1kHz (Web Audio API default)
- **Waveforms**: Sine, Sawtooth, Square
- **Frequency Ranges**:
  - Level 1: 600Hz
  - Level 2: 800-400Hz sweep
  - Level 3: 1000-300Hz rapid sweep
- **Volume Levels**: 0.1 to 0.5 (safe for ears)

### Camera Specifications

- **Resolution**: 1920x1080 (ideal)
- **Facing Mode**: Environment (back camera on mobile)
- **Frame Rate**: 30fps
- **Format**: JPEG (90% quality)
- **Overlay**: Timestamp, GPS, threat level

---

## 🎨 Design System

### Colors

```css
--pure-black: #000000      /* Background */
--neon-red: #ff0000        /* Danger/SOS */
--electric-blue: #00d4ff   /* Primary accent */
--radar-green: #00ff00     /* Radar/Safe */
--warning-yellow: #ffff00  /* Caution */
--danger-orange: #ff6600   /* High threat */
```

### Typography

- **Headers**: Orbitron (700-900 weight)
- **Body**: Rajdhani (400-700 weight)
- **Monospace**: Courier New (for data/logs)
- **Letter Spacing**: 2px for headers
- **Text Transform**: UPPERCASE for emphasis

### Spacing

- **Grid**: 20px military grid overlay
- **Padding**: 4px, 8px, 16px, 24px
- **Borders**: 2px solid for all panels
- **Border Radius**: 8px, 12px, 16px, 24px

---

## 🔧 Technical Stack

- **Framework**: React 18.2.0
- **Routing**: React Router DOM 6.20.0
- **Icons**: Lucide React 0.294.0
- **Styling**: Tailwind CSS 3.3.6 + Custom CSS
- **Build Tool**: Vite 5.0.8
- **Fonts**: Google Fonts (Orbitron, Rajdhani)

### Browser APIs Used

- **MediaDevices API**: Camera access
- **Geolocation API**: GPS coordinates
- **Web Audio API**: Siren generation
- **Vibration API**: Haptic feedback
- **Notifications API**: Browser alerts
- **Canvas API**: Photo capture and overlay

---

## 📂 Project Structure

```
AGNI/
├── index.html                 # Main HTML with military theme CSS
├── package.json              # Dependencies
├── vite.config.js           # Vite configuration
├── src/
│   ├── main.jsx             # React entry point
│   ├── App.jsx              # Main app with routing & demo buttons
│   ├── components/
│   │   ├── HomeScreen.jsx   # Radar, shield, stats, camera
│   │   ├── ThreatScreen.jsx # Threat analysis & evidence
│   │   ├── SOSScreen.jsx    # Emergency response
│   │   └── BobAI.jsx        # Floating AI assistant
│   └── utils/
│       ├── mockAI.js        # Threat detection simulation
│       ├── audioSystem.js   # Web Audio API siren
│       └── cameraSystem.js  # Camera & evidence capture
└── README.md                # This file
```

---

## 🎯 Hackathon Demo Guide

### Demo Flow (5 minutes)

1. **Introduction (30s)**
   - Show home screen with rotating radar
   - Point out live camera feed
   - Explain Bob AI assistant

2. **Threat Progression (2m)**
   - Click "SUSPICIOUS" demo button
   - Show threat log updating
   - Bob AI message changes
   - Click "DANGER" - hear siren, see auto-capture
   - Click "CRITICAL" - full screen flash, emergency mode

3. **SOS Activation (1m)**
   - Navigate to SOS screen
   - Hold giant red button for 2 seconds
   - Show fake call UI
   - Display evidence gallery
   - Show GPS location sharing

4. **Technical Features (1m)**
   - Explain Web Audio API siren
   - Show camera evidence with timestamps
   - Demonstrate vibration feedback
   - Highlight military design theme

5. **Q&A (30s)**
   - Answer questions
   - Show code structure if asked

### Key Talking Points

- ✅ **Real-time AI threat detection** (simulated with IBM watsonx)
- ✅ **Military-grade professional design**
- ✅ **Automatic evidence capture** with GPS
- ✅ **Multi-level alert system** (0-3)
- ✅ **Emergency response integration**
- ✅ **Bob AI assistant** for guidance
- ✅ **Production-ready architecture**

---

## 🔐 Security & Privacy

- Camera access only when app is active
- No data sent to external servers (demo mode)
- GPS coordinates stored locally only
- Evidence photos kept in memory (not persistent)
- All processing happens client-side

---

## 🚀 Future Enhancements

- [ ] Real IBM watsonx.ai integration
- [ ] Backend API for emergency contacts
- [ ] Cloud storage for evidence
- [ ] Machine learning model training
- [ ] Multi-language support
- [ ] Wearable device integration
- [ ] Community safety network
- [ ] Real-time police dispatch integration

---

## 👥 Team

Built with ❤️ by the AGNI Development Team

**Special Thanks**: Bob (AI Assistant) for guidance throughout development

---

## 📄 License

MIT License - See LICENSE file for details

---

## 🆘 Support

For hackathon judges: All features are fully functional in demo mode. Use the demo buttons at the bottom to test different threat scenarios.

**Emergency Contacts**:
- Police: 112
- Women Helpline: 1091

---

## 🎉 Acknowledgments

- IBM watsonx.ai for AI inspiration
- Women's safety organizations for requirements
- Military UI/UX design principles
- Open source community

---

**Made with Bob** 🤖

*"Protecting lives through technology"*