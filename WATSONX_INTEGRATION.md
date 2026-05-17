# IBM watsonx Integration Guide for AGNI

This document provides detailed instructions for integrating IBM watsonx AI services into the AGNI safety system.

## Table of Contents
1. [Overview](#overview)
2. [Prerequisites](#prerequisites)
3. [Setup Instructions](#setup-instructions)
4. [API Integration](#api-integration)
5. [Model Configuration](#model-configuration)
6. [Testing](#testing)
7. [Deployment](#deployment)

## Overview

AGNI currently uses a mock AI service (`src/utils/mockAI.js`) that simulates threat detection. This guide will help you replace it with real IBM watsonx AI capabilities.

### watsonx Services to Use

1. **watsonx.ai** - Core threat detection and behavioral analysis
2. **watsonx Assistant** - Conversational AI for user guidance
3. **watsonx Discovery** - Historical threat pattern analysis
4. **watsonx Governance** - Model monitoring and compliance

## Prerequisites

### 1. IBM Cloud Account
- Sign up at [IBM Cloud](https://cloud.ibm.com)
- Verify your email and complete account setup

### 2. watsonx.ai Instance
```bash
# Create a watsonx.ai instance
ibmcloud resource service-instance-create agni-watsonx \
  watsonx-ai standard us-south
```

### 3. API Credentials
- Navigate to IBM Cloud Dashboard
- Select your watsonx.ai instance
- Go to "Service Credentials"
- Create new credentials and save:
  - API Key
  - Endpoint URL
  - Project ID

## Setup Instructions

### Step 1: Install Dependencies

```bash
npm install @ibm-cloud/watsonx-ai axios dotenv
```

Update `package.json`:
```json
{
  "dependencies": {
    "@ibm-cloud/watsonx-ai": "^1.0.0",
    "axios": "^1.6.0",
    "dotenv": "^16.3.1"
  }
}
```

### Step 2: Environment Configuration

Create `.env` file in project root:
```env
# IBM watsonx Configuration
VITE_WATSONX_API_KEY=your_api_key_here
VITE_WATSONX_ENDPOINT=https://us-south.ml.cloud.ibm.com
VITE_WATSONX_PROJECT_ID=your_project_id_here
VITE_WATSONX_MODEL_ID=threat-detection-model-v1

# Optional: Fallback to mock data
VITE_USE_MOCK_AI=false
```

### Step 3: Create watsonx Service

Create `src/services/watsonxService.js`:

```javascript
import axios from 'axios';

const WATSONX_CONFIG = {
  apiKey: import.meta.env.VITE_WATSONX_API_KEY,
  endpoint: import.meta.env.VITE_WATSONX_ENDPOINT,
  projectId: import.meta.env.VITE_WATSONX_PROJECT_ID,
  modelId: import.meta.env.VITE_WATSONX_MODEL_ID
};

// Get authentication token
async function getAuthToken() {
  try {
    const response = await axios.post(
      'https://iam.cloud.ibm.com/identity/token',
      new URLSearchParams({
        grant_type: 'urn:ibm:params:oauth:grant-type:apikey',
        apikey: WATSONX_CONFIG.apiKey
      }),
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      }
    );
    return response.data.access_token;
  } catch (error) {
    console.error('Authentication error:', error);
    throw error;
  }
}

// Analyze threat using watsonx
export async function analyzeThreat(inputData) {
  try {
    const token = await getAuthToken();
    
    const response = await axios.post(
      `${WATSONX_CONFIG.endpoint}/ml/v4/deployments/${WATSONX_CONFIG.modelId}/predictions`,
      {
        input_data: [{
          fields: ['behavior', 'proximity', 'context'],
          values: [[
            inputData.behavior,
            inputData.proximity,
            inputData.context
          ]]
        }],
        project_id: WATSONX_CONFIG.projectId
      },
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      }
    );

    return parseThreatResponse(response.data);
  } catch (error) {
    console.error('watsonx API error:', error);
    throw error;
  }
}

// Parse watsonx response to AGNI format
function parseThreatResponse(watsonxData) {
  const prediction = watsonxData.predictions[0];
  
  return {
    threatLevel: prediction.values[0][0], // 0-3
    confidence: prediction.values[0][1],
    threatName: getThreatName(prediction.values[0][0]),
    description: prediction.values[0][2],
    detectedBehaviors: prediction.values[0][3] || [],
    recommendations: prediction.values[0][4] || [],
    timestamp: new Date().toISOString(),
    aiModel: 'IBM watsonx.ai',
    analysisTime: prediction.metadata?.execution_time || 0
  };
}

function getThreatName(level) {
  const names = {
    0: 'Clear',
    1: 'Suspicious',
    2: 'High Threat',
    3: 'CRITICAL'
  };
  return names[level] || 'Unknown';
}

export default {
  analyzeThreat,
  getAuthToken
};
```

### Step 4: Update Mock AI Service

Modify `src/utils/mockAI.js`:

```javascript
import watsonxService from '../services/watsonxService';

const USE_MOCK = import.meta.env.VITE_USE_MOCK_AI === 'true';

export const getThreatAnalysis = async (forcedLevel = null) => {
  if (USE_MOCK || !import.meta.env.VITE_WATSONX_API_KEY) {
    // Use existing mock implementation
    return getMockThreatAnalysis(forcedLevel);
  }

  try {
    // Use real watsonx AI
    const inputData = {
      behavior: 'current_behavior_data',
      proximity: 'proximity_sensor_data',
      context: 'environmental_context'
    };
    
    const analysis = await watsonxService.analyzeThreat(inputData);
    return analysis;
  } catch (error) {
    console.error('watsonx error, falling back to mock:', error);
    return getMockThreatAnalysis(forcedLevel);
  }
};

// Keep existing mock implementation as fallback
function getMockThreatAnalysis(forcedLevel) {
  // ... existing mock code ...
}
```

## API Integration

### Threat Detection Endpoint

```javascript
POST /ml/v4/deployments/{model_id}/predictions
Content-Type: application/json
Authorization: Bearer {token}

{
  "input_data": [{
    "fields": ["behavior", "proximity", "context"],
    "values": [[
      "rapid_movement",
      "5_meters",
      "isolated_area"
    ]]
  }],
  "project_id": "your_project_id"
}
```

### Response Format

```json
{
  "predictions": [{
    "fields": ["threat_level", "confidence", "description", "behaviors", "recommendations"],
    "values": [[
      3,
      0.96,
      "CRITICAL: Attack imminent",
      ["rapid_movement", "raised_container", "aggressive_posture"],
      ["ACTIVATE SOS", "RUN to safe location", "SCREAM for help"]
    ]]
  }],
  "metadata": {
    "execution_time": 0.234
  }
}
```

## Model Configuration

### Training Data Format

Create training dataset in CSV format:

```csv
behavior,proximity,context,threat_level,confidence
loitering,20_meters,public_area,1,0.72
rapid_movement,8_meters,isolated,2,0.88
aggressive_posture,3_meters,dark_area,3,0.96
normal_walking,50_meters,crowded,0,0.95
```

### Model Training

1. **Upload Training Data**
   ```bash
   ibmcloud watsonx data upload \
     --file training_data.csv \
     --project-id your_project_id
   ```

2. **Create Model**
   ```bash
   ibmcloud watsonx model create \
     --name threat-detection-model \
     --type classification \
     --project-id your_project_id
   ```

3. **Train Model**
   ```bash
   ibmcloud watsonx model train \
     --model-id your_model_id \
     --data-id your_data_id
   ```

4. **Deploy Model**
   ```bash
   ibmcloud watsonx deployment create \
     --model-id your_model_id \
     --name agni-threat-detector
   ```

## Testing

### Unit Tests

Create `src/services/__tests__/watsonxService.test.js`:

```javascript
import { analyzeThreat } from '../watsonxService';

describe('watsonx Service', () => {
  test('should analyze threat correctly', async () => {
    const input = {
      behavior: 'rapid_movement',
      proximity: '5_meters',
      context: 'isolated_area'
    };

    const result = await analyzeThreat(input);

    expect(result.threatLevel).toBeGreaterThanOrEqual(0);
    expect(result.threatLevel).toBeLessThanOrEqual(3);
    expect(result.confidence).toBeGreaterThan(0);
    expect(result.confidence).toBeLessThanOrEqual(1);
  });

  test('should handle API errors gracefully', async () => {
    // Test error handling
  });
});
```

### Integration Testing

```bash
# Test with mock data
VITE_USE_MOCK_AI=true npm run dev

# Test with watsonx
VITE_USE_MOCK_AI=false npm run dev
```

## Deployment

### Production Checklist

- [ ] Environment variables configured
- [ ] API keys secured (not in code)
- [ ] Error handling implemented
- [ ] Fallback to mock data working
- [ ] Rate limiting configured
- [ ] Monitoring enabled
- [ ] Logging configured
- [ ] Performance optimized

### Environment Variables (Production)

```env
VITE_WATSONX_API_KEY=prod_api_key
VITE_WATSONX_ENDPOINT=https://us-south.ml.cloud.ibm.com
VITE_WATSONX_PROJECT_ID=prod_project_id
VITE_WATSONX_MODEL_ID=threat-detection-model-v1
VITE_USE_MOCK_AI=false
```

### Build for Production

```bash
npm run build
```

### Deploy to IBM Cloud

```bash
# Install IBM Cloud CLI
curl -fsSL https://clis.cloud.ibm.com/install/linux | sh

# Login
ibmcloud login

# Deploy
ibmcloud cf push agni-app
```

## Monitoring & Optimization

### Performance Metrics

Monitor these metrics:
- API response time
- Prediction accuracy
- Error rate
- Token usage
- Cost per prediction

### Optimization Tips

1. **Caching**: Cache recent predictions
2. **Batch Processing**: Group multiple requests
3. **Model Versioning**: A/B test different models
4. **Rate Limiting**: Implement request throttling
5. **Error Recovery**: Graceful degradation to mock data

## Support & Resources

- [IBM watsonx Documentation](https://www.ibm.com/docs/en/watsonx)
- [watsonx.ai API Reference](https://cloud.ibm.com/apidocs/watsonx-ai)
- [IBM Cloud Support](https://cloud.ibm.com/unifiedsupport/supportcenter)
- [AGNI GitHub Issues](https://github.com/agni/issues)

## Cost Estimation

### watsonx.ai Pricing (Approximate)

- **Lite Plan**: Free tier with limited requests
- **Standard Plan**: $0.50 per 1000 predictions
- **Enterprise Plan**: Custom pricing

### Monthly Cost Estimate

For 10,000 active users with 100 predictions/day:
- Predictions: 10,000 × 100 × 30 = 30M/month
- Cost: 30,000 × $0.50 = $15,000/month

Optimize with:
- Caching (reduce by 50%): $7,500/month
- Batch processing (reduce by 30%): $5,250/month

## Security Best Practices

1. **Never commit API keys** to version control
2. **Use environment variables** for all credentials
3. **Implement rate limiting** to prevent abuse
4. **Encrypt data** in transit and at rest
5. **Regular security audits** of API usage
6. **Monitor for anomalies** in API calls
7. **Implement API key rotation** policy

## Troubleshooting

### Common Issues

**Issue**: Authentication failed
```
Solution: Verify API key and endpoint URL
Check: IBM Cloud console for credential status
```

**Issue**: Model not found
```
Solution: Ensure model is deployed
Check: Model deployment status in watsonx dashboard
```

**Issue**: Slow response times
```
Solution: Implement caching and batch processing
Check: Network latency and API rate limits
```

## Next Steps

1. ✅ Complete watsonx account setup
2. ✅ Configure environment variables
3. ✅ Implement watsonx service
4. ✅ Test with sample data
5. ✅ Deploy to staging
6. ✅ Monitor performance
7. ✅ Deploy to production

---

**Last Updated**: 2026-05-17
**Version**: 1.0.0
**Maintainer**: AGNI Development Team