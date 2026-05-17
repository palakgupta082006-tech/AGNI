/**
 * Mock AI Service - Simulates IBM watsonx AI responses
 * This service provides realistic threat detection data for development
 * Replace with actual watsonx API integration in production
 */

// Mock threat scenarios with varying levels
const threatScenarios = [
  {
    level: 0,
    name: "Clear",
    description: "Environment is safe. No suspicious activity detected in your vicinity.",
    behaviors: [],
    confidence: 0.95,
    recommendations: [
      "Continue normal activities",
      "Stay aware of your surroundings",
      "Keep AGNI active for continuous monitoring"
    ],
    distance: null,
    color: "#10b981"
  },
  {
    level: 1,
    name: "Suspicious",
    description: "Unusual behavior detected. A person has been loitering in your area for an extended period. Monitoring situation closely.",
    behaviors: [
      "Extended loitering (5+ minutes)",
      "Repeated glances in your direction",
      "Unusual positioning near exit routes"
    ],
    confidence: 0.72,
    recommendations: [
      "Increase awareness of surroundings",
      "Move to a more populated area if possible",
      "Keep phone accessible",
      "Note the person's appearance for reference"
    ],
    distance: "15-20 meters",
    color: "#f59e0b"
  },
  {
    level: 2,
    name: "High Threat",
    description: "DANGER: Individual approaching rapidly with raised container. Aggressive body language detected. Immediate caution advised.",
    behaviors: [
      "Rapid movement toward your position",
      "Bottle/container held in threatening manner",
      "Aggressive posture and body language",
      "Direct eye contact with hostile intent"
    ],
    confidence: 0.88,
    recommendations: [
      "MOVE AWAY IMMEDIATELY to a safe location",
      "Alert nearby people to the threat",
      "Prepare to activate SOS if situation escalates",
      "Seek shelter in a public building or store",
      "Call 112 if threat persists"
    ],
    distance: "8-10 meters",
    color: "#f97316"
  },
  {
    level: 3,
    name: "CRITICAL",
    description: "⚠️ IMMINENT ATTACK DETECTED ⚠️ Individual with container at close range showing clear attack indicators. ACTIVATE EMERGENCY RESPONSE NOW!",
    behaviors: [
      "Extremely close proximity (< 5 meters)",
      "Container raised in attack position",
      "Aggressive charging movement",
      "Clear hostile intent confirmed",
      "Attack imminent within seconds"
    ],
    confidence: 0.96,
    recommendations: [
      "🚨 ACTIVATE SOS IMMEDIATELY",
      "RUN to nearest safe location NOW",
      "SCREAM for help to alert others",
      "Use any available object as shield",
      "Emergency services being contacted",
      "Family contacts being alerted"
    ],
    distance: "< 5 meters",
    color: "#ef4444"
  }
];

// Simulated location data (mock GPS)
const mockLocations = [
  { lat: 28.6139, lng: 77.2090, area: "Connaught Place, New Delhi" },
  { lat: 19.0760, lng: 72.8777, area: "Mumbai Central, Mumbai" },
  { lat: 12.9716, lng: 77.5946, area: "MG Road, Bangalore" },
  { lat: 22.5726, lng: 88.3639, area: "Park Street, Kolkata" },
  { lat: 17.3850, lng: 78.4867, area: "Banjara Hills, Hyderabad" }
];

/**
 * Get current threat analysis
 * Simulates watsonx AI threat detection
 * @param {number} forcedLevel - Optional: Force a specific threat level for testing
 * @returns {Object} Threat analysis data
 */
export const getThreatAnalysis = (forcedLevel = null) => {
  // Use forced level or random for demo
  const level = forcedLevel !== null ? forcedLevel : Math.floor(Math.random() * 4);
  const scenario = threatScenarios[level];
  const location = mockLocations[Math.floor(Math.random() * mockLocations.length)];
  
  return {
    threatLevel: level,
    threatName: scenario.name,
    description: scenario.description,
    detectedBehaviors: scenario.behaviors,
    confidence: scenario.confidence,
    recommendations: scenario.recommendations,
    distance: scenario.distance,
    color: scenario.color,
    timestamp: new Date().toISOString(),
    location: {
      lat: location.lat,
      lng: location.lng,
      area: location.area
    },
    // Simulated AI metadata
    aiModel: "IBM watsonx.ai (Mock)",
    analysisTime: Math.random() * 0.5 + 0.2, // 0.2-0.7 seconds
    dataPoints: Math.floor(Math.random() * 50) + 20
  };
};

/**
 * Simulate continuous threat monitoring
 * Returns a stream of threat updates
 * @param {Function} callback - Called with each threat update
 * @param {number} interval - Update interval in milliseconds
 * @returns {Function} Cleanup function to stop monitoring
 */
export const startThreatMonitoring = (callback, interval = 5000) => {
  let currentLevel = 0;
  
  const intervalId = setInterval(() => {
    // Simulate threat level changes (mostly stays at current level)
    const random = Math.random();
    if (random < 0.7) {
      // 70% chance to stay at current level
      currentLevel = currentLevel;
    } else if (random < 0.85) {
      // 15% chance to increase by 1
      currentLevel = Math.min(3, currentLevel + 1);
    } else {
      // 15% chance to decrease by 1
      currentLevel = Math.max(0, currentLevel - 1);
    }
    
    const analysis = getThreatAnalysis(currentLevel);
    callback(analysis);
  }, interval);
  
  // Return cleanup function
  return () => clearInterval(intervalId);
};

/**
 * Simulate SOS alert sending
 * @param {Object} alertData - Alert information
 * @returns {Promise<Object>} Alert confirmation
 */
export const sendSOSAlert = async (alertData) => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  return {
    success: true,
    alertId: `SOS-${Date.now()}`,
    timestamp: new Date().toISOString(),
    contacts: [
      {
        type: "family",
        name: "Emergency Contact",
        status: "notified",
        phone: "+91-XXXX-XXXX"
      },
      {
        type: "police",
        name: "Police (112)",
        status: "notified",
        phone: "112"
      }
    ],
    location: alertData.location,
    message: "Emergency SOS activated. Location shared with emergency contacts."
  };
};

/**
 * Get threat history (last 24 hours)
 * @returns {Array} Array of historical threat events
 */
export const getThreatHistory = () => {
  const history = [];
  const now = new Date();
  
  // Generate 5-10 historical events
  const eventCount = Math.floor(Math.random() * 6) + 5;
  
  for (let i = 0; i < eventCount; i++) {
    const hoursAgo = Math.random() * 24;
    const timestamp = new Date(now - hoursAgo * 60 * 60 * 1000);
    const level = Math.floor(Math.random() * 4);
    
    history.push({
      timestamp: timestamp.toISOString(),
      threatLevel: level,
      threatName: threatScenarios[level].name,
      duration: Math.floor(Math.random() * 300) + 30, // 30-330 seconds
      resolved: true
    });
  }
  
  return history.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
};

/**
 * Get safety tips based on threat level
 * @param {number} level - Current threat level
 * @returns {Array} Array of safety tips
 */
export const getSafetyTips = (level) => {
  const tips = {
    0: [
      "Stay alert even in safe environments",
      "Keep AGNI running in background",
      "Share your location with trusted contacts",
      "Know emergency exits wherever you go"
    ],
    1: [
      "Trust your instincts if something feels wrong",
      "Move to well-lit, populated areas",
      "Keep your phone charged and accessible",
      "Avoid isolated routes and shortcuts"
    ],
    2: [
      "Do not confront suspicious individuals",
      "Seek immediate help from nearby people",
      "Move quickly to a safe, public location",
      "Prepare to call emergency services"
    ],
    3: [
      "Your safety is the top priority - RUN",
      "Make noise to attract attention",
      "Use any object as a shield if needed",
      "Emergency services have been alerted"
    ]
  };
  
  return tips[level] || tips[0];
};

// Export threat scenarios for reference
export { threatScenarios };

// Made with Bob
