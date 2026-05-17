# AGNI Setup Guide

Quick start guide to get AGNI running on your local machine.

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v16 or higher) - [Download](https://nodejs.org/)
- **npm** (comes with Node.js) or **yarn**
- **Modern web browser** (Chrome, Firefox, Safari, or Edge)
- **Git** (optional, for cloning)

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

This will install all required packages:
- React 18.2
- React Router 6.20
- Lucide React (icons)
- Vite 5.0 (build tool)
- And all development dependencies

### 2. Start Development Server

```bash
npm run dev
```

The application will start at `http://localhost:3000` and automatically open in your browser.

### 3. Explore the Application

The app has three main screens:

1. **Home Screen** (`/`)
   - Real-time threat monitoring
   - System status dashboard
   - Safety recommendations
   - Recent activity log

2. **Threat Screen** (`/threat`)
   - Detailed threat analysis
   - AI-powered insights
   - Behavioral indicators
   - Safety recommendations

3. **SOS Screen** (`/sos`)
   - Emergency alert activation
   - Quick contact access
   - Location sharing
   - Safety instructions

## 🎮 Using the Application

### Testing Different Threat Levels

The mock AI service automatically cycles through different threat levels every 8 seconds. You'll see:

- **Level 0 (Green)**: Safe environment
- **Level 1 (Yellow)**: Suspicious activity
- **Level 2 (Orange)**: High threat
- **Level 3 (Red)**: Critical - attack imminent

### Activating SOS

1. Navigate to SOS screen (bottom navigation)
2. Press "ACTIVATE SOS" button
3. Confirm with 3-second countdown
4. Emergency contacts will be notified (simulated)

### Navigation

- Use the bottom navigation bar to switch between screens
- Red SOS button is always accessible
- Back buttons return to home screen

## 🛠️ Development

### Project Structure

```
AGNI/
├── index.html              # Entry point
├── package.json            # Dependencies
├── vite.config.js          # Build configuration
├── src/
│   ├── main.jsx           # React entry
│   ├── App.jsx            # Main app component
│   ├── components/
│   │   ├── HomeScreen.jsx    # Dashboard
│   │   ├── ThreatScreen.jsx  # Threat details
│   │   └── SOSScreen.jsx     # Emergency
│   └── utils/
│       └── mockAI.js      # Mock AI service
├── README.md              # Documentation
├── WATSONX_INTEGRATION.md # IBM watsonx guide
└── SETUP_GUIDE.md         # This file
```

### Available Scripts

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run linter
npm run lint
```

### Making Changes

1. **Edit Components**: Modify files in `src/components/`
2. **Update Styles**: Edit inline Tailwind classes or `index.html` styles
3. **Change AI Logic**: Modify `src/utils/mockAI.js`
4. **Hot Reload**: Changes appear instantly in browser

## 🎨 Customization

### Changing Threat Detection Intervals

Edit `src/App.jsx`:

```javascript
// Change from 8000ms (8 seconds) to your preferred interval
const cleanup = startThreatMonitoring((data) => {
  // ...
}, 8000) // <-- Change this value
```

### Modifying Threat Scenarios

Edit `src/utils/mockAI.js`:

```javascript
const threatScenarios = [
  {
    level: 0,
    name: "Clear",
    description: "Your custom description",
    // ... customize other fields
  },
  // ... add more scenarios
]
```

### Updating Emergency Contacts

Edit `src/components/SOSScreen.jsx`:

```javascript
// Update phone numbers and contact names
<a href="tel:+91XXXXXXXXXX">
  {/* Your contact details */}
</a>
```

## 🔧 Troubleshooting

### Port Already in Use

If port 3000 is busy:

```bash
# Edit vite.config.js and change port
server: {
  port: 3001, // Change to any available port
}
```

### Dependencies Not Installing

```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Build Errors

```bash
# Ensure you're using Node.js 16+
node --version

# Update npm
npm install -g npm@latest

# Reinstall dependencies
npm install
```

### Browser Notifications Not Working

1. Check browser permissions
2. Allow notifications for localhost
3. Refresh the page

## 📱 Mobile Testing

### Local Network Access

1. Find your local IP address:
   ```bash
   # Windows
   ipconfig
   
   # Mac/Linux
   ifconfig
   ```

2. Update `vite.config.js`:
   ```javascript
   server: {
     host: '0.0.0.0',
     port: 3000
   }
   ```

3. Access from mobile: `http://YOUR_IP:3000`

### PWA Installation

1. Open app in mobile browser
2. Look for "Add to Home Screen" option
3. Install as standalone app

## 🚀 Production Build

### Build the Application

```bash
npm run build
```

Output will be in `dist/` directory.

### Preview Production Build

```bash
npm run preview
```

### Deploy to Hosting

#### Vercel
```bash
npm install -g vercel
vercel
```

#### Netlify
```bash
npm install -g netlify-cli
netlify deploy
```

#### GitHub Pages
```bash
npm run build
# Push dist/ folder to gh-pages branch
```

## 🔐 Security Notes

### Before Production

1. **Remove Mock Data**: Replace with real watsonx integration
2. **Secure API Keys**: Use environment variables
3. **Enable HTTPS**: Required for geolocation and notifications
4. **Add Authentication**: Protect user data
5. **Implement Rate Limiting**: Prevent abuse

### Environment Variables

Create `.env` file (not committed to git):

```env
VITE_WATSONX_API_KEY=your_key_here
VITE_WATSONX_ENDPOINT=your_endpoint
VITE_WATSONX_PROJECT_ID=your_project_id
```

## 📚 Additional Resources

- [React Documentation](https://react.dev)
- [Vite Documentation](https://vitejs.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [IBM watsonx](https://www.ibm.com/watsonx)
- [AGNI README](./README.md)
- [watsonx Integration Guide](./WATSONX_INTEGRATION.md)

## 🆘 Getting Help

### Common Questions

**Q: How do I change the threat detection logic?**
A: Edit `src/utils/mockAI.js` - the `getThreatAnalysis()` function.

**Q: Can I use this in production?**
A: Yes, but replace mock AI with real watsonx integration first.

**Q: How do I add more languages?**
A: Implement i18n using react-i18next library.

**Q: Is this mobile-responsive?**
A: Yes, fully responsive and mobile-first design.

### Support Channels

- GitHub Issues: Report bugs and request features
- Email: support@agni-safety.org
- Documentation: Check README.md and guides

## ✅ Verification Checklist

After setup, verify:

- [ ] App runs at http://localhost:3000
- [ ] All three screens are accessible
- [ ] Threat levels change automatically
- [ ] SOS button works
- [ ] Navigation functions properly
- [ ] Browser notifications appear (if permitted)
- [ ] Mobile responsive design works
- [ ] No console errors

## 🎯 Next Steps

1. ✅ Complete local setup
2. ✅ Explore all features
3. ✅ Test on mobile device
4. ✅ Read watsonx integration guide
5. ✅ Customize for your needs
6. ✅ Deploy to production

---

**Happy Coding! Stay Safe! 🛡️**

*AGNI - Protecting Women's Safety Through Technology*