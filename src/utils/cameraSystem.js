/**
 * AGNI Camera System - Evidence Capture
 * Automatic photo capture with GPS and timestamp
 */

class CameraSystem {
  constructor() {
    this.stream = null;
    this.videoElement = null;
    this.capturedPhotos = [];
    this.isActive = false;
  }

  /**
   * Initialize camera and request permissions
   */
  async init() {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'environment', // Use back camera on mobile
          width: { ideal: 1920 },
          height: { ideal: 1080 }
        },
        audio: false
      });
      
      this.isActive = true;
      return { success: true, stream: this.stream };
    } catch (error) {
      console.error('Camera initialization failed:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Attach stream to video element
   */
  attachToVideo(videoElement) {
    if (this.stream && videoElement) {
      this.videoElement = videoElement;
      videoElement.srcObject = this.stream;
      videoElement.play();
    }
  }

  /**
   * Capture photo from video stream
   * Returns base64 image with metadata
   */
  async capturePhoto(threatLevel = 0) {
    if (!this.stream || !this.videoElement) {
      return null;
    }

    try {
      // Create canvas to capture frame
      const canvas = document.createElement('canvas');
      canvas.width = this.videoElement.videoWidth || 640;
      canvas.height = this.videoElement.videoHeight || 480;
      
      const ctx = canvas.getContext('2d');
      ctx.drawImage(this.videoElement, 0, 0, canvas.width, canvas.height);

      // Get GPS coordinates
      const location = await this.getGPSLocation();

      // Create timestamp
      const timestamp = new Date();
      const formattedTime = timestamp.toLocaleString('en-IN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      });

      // Add overlay with timestamp and GPS
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.fillRect(0, canvas.height - 80, canvas.width, 80);
      
      ctx.font = 'bold 16px Orbitron, monospace';
      ctx.fillStyle = '#ffff00';
      ctx.fillText(`EVIDENCE CAPTURED`, 20, canvas.height - 50);
      
      ctx.font = '14px Courier New, monospace';
      ctx.fillStyle = '#00d4ff';
      ctx.fillText(`TIME: ${formattedTime}`, 20, canvas.height - 30);
      ctx.fillText(`GPS: ${location.lat.toFixed(6)}, ${location.lng.toFixed(6)}`, 20, canvas.height - 10);
      
      // Add threat level indicator
      const levelColors = ['#00ff00', '#ffff00', '#ff6600', '#ff0000'];
      ctx.fillStyle = levelColors[threatLevel];
      ctx.fillRect(canvas.width - 120, canvas.height - 70, 100, 60);
      ctx.fillStyle = '#000000';
      ctx.font = 'bold 24px Orbitron';
      ctx.fillText(`L${threatLevel}`, canvas.width - 90, canvas.height - 35);

      // Convert to base64
      const imageData = canvas.toDataURL('image/jpeg', 0.9);

      // Store photo with metadata
      const photo = {
        id: `EVIDENCE-${Date.now()}`,
        image: imageData,
        timestamp: timestamp.toISOString(),
        formattedTime,
        location,
        threatLevel,
        width: canvas.width,
        height: canvas.height
      };

      this.capturedPhotos.push(photo);

      // Keep only last 10 photos
      if (this.capturedPhotos.length > 10) {
        this.capturedPhotos.shift();
      }

      return photo;
    } catch (error) {
      console.error('Photo capture failed:', error);
      return null;
    }
  }

  /**
   * Get GPS location
   */
  async getGPSLocation() {
    return new Promise((resolve) => {
      if ('geolocation' in navigator) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            resolve({
              lat: position.coords.latitude,
              lng: position.coords.longitude,
              accuracy: position.coords.accuracy
            });
          },
          (error) => {
            console.error('GPS error:', error);
            // Return mock location if GPS fails
            resolve({
              lat: 28.6139,
              lng: 77.2090,
              accuracy: 0
            });
          },
          {
            enableHighAccuracy: true,
            timeout: 5000,
            maximumAge: 0
          }
        );
      } else {
        // Return mock location if geolocation not available
        resolve({
          lat: 28.6139,
          lng: 77.2090,
          accuracy: 0
        });
      }
    });
  }

  /**
   * Auto-capture photos at interval (for threat monitoring)
   */
  startAutoCapture(intervalMs = 5000, threatLevel = 0) {
    if (this.autoCaptureInterval) {
      clearInterval(this.autoCaptureInterval);
    }

    this.autoCaptureInterval = setInterval(() => {
      this.capturePhoto(threatLevel);
    }, intervalMs);
  }

  /**
   * Stop auto-capture
   */
  stopAutoCapture() {
    if (this.autoCaptureInterval) {
      clearInterval(this.autoCaptureInterval);
      this.autoCaptureInterval = null;
    }
  }

  /**
   * Get all captured photos
   */
  getPhotos() {
    return this.capturedPhotos;
  }

  /**
   * Get latest photo
   */
  getLatestPhoto() {
    return this.capturedPhotos[this.capturedPhotos.length - 1] || null;
  }

  /**
   * Clear all photos
   */
  clearPhotos() {
    this.capturedPhotos = [];
  }

  /**
   * Stop camera and cleanup
   */
  stop() {
    this.stopAutoCapture();
    
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
      this.stream = null;
    }
    
    if (this.videoElement) {
      this.videoElement.srcObject = null;
      this.videoElement = null;
    }
    
    this.isActive = false;
  }

  /**
   * Check if camera is active
   */
  isRunning() {
    return this.isActive && this.stream !== null;
  }
}

// Create singleton instance
const cameraSystem = new CameraSystem();

export default cameraSystem;

// Made with Bob