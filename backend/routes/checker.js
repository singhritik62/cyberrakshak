const express = require('express');
const axios = require('axios');
const { scamCheckLimiter } = require('../middleware/rateLimit');
const Scam = require('../models/Scam');

const router = express.Router();

// Scam checking endpoint
router.post('/', scamCheckLimiter, async (req, res) => {
  try {
    const { input, type = 'auto' } = req.body;

    if (!input) {
      return res.status(400).json({ error: 'Input is required' });
    }

    // Basic validation
    let result = { risk: 'low', message: 'Appears safe', confidence: 0.1 };

    // URL checking
    if (type === 'url' || type === 'auto') {
      if (isValidUrl(input)) {
        result = await checkUrl(input);
      }
    }

    // Phone number checking
    if (type === 'phone' || type === 'auto') {
      if (isValidPhone(input)) {
        result = await checkPhone(input);
      }
    }

    // Email checking
    if (type === 'email' || type === 'auto') {
      if (isValidEmail(input)) {
        result = await checkEmail(input);
      }
    }

    // Send to AI service for advanced analysis
    try {
      const aiResponse = await axios.post('http://localhost:8000/analyze', {
        text: input,
        type: type
      }, { timeout: 5000 });

      if (aiResponse.data.risk === 'high') {
        result = {
          risk: 'high',
          message: aiResponse.data.message || 'Potential threat detected by AI',
          confidence: aiResponse.data.confidence || 0.8,
          aiAnalysis: aiResponse.data
        };
      }
    } catch (aiError) {
      console.log('AI service unavailable, using basic checks');
    }

    res.json(result);
  } catch (error) {
    console.error('Scam check error:', error);
    res.status(500).json({ error: 'Server error during scam check' });
  }
});

// URL validation and checking
async function checkUrl(url) {
  const suspiciousPatterns = [
    /scam/i, /fraud/i, /phishing/i, /malware/i,
    /bitcoin/i, /crypto/i, /lottery/i, /prize/i,
    /\.xyz$/, /\.top$/, /\.club$/, /\.online$/
  ];

  const isSuspicious = suspiciousPatterns.some(pattern => pattern.test(url));

  if (isSuspicious) {
    return {
      risk: 'high',
      message: 'URL contains suspicious patterns',
      confidence: 0.7
    };
  }

  // Check against known malicious domains (mock)
  const knownBadDomains = ['badscam.com', 'phishingsite.net'];
  const domain = new URL(url).hostname;

  if (knownBadDomains.includes(domain)) {
    return {
      risk: 'high',
      message: 'Known malicious domain',
      confidence: 0.9
    };
  }

  return {
    risk: 'low',
    message: 'URL appears safe',
    confidence: 0.3
  };
}

// Phone number checking
async function checkPhone(phone) {
  try {
    // Search in scam database
    const scamRecord = await Scam.findOne({ phone: phone });
    
    if (scamRecord) {
      return {
        risk: 'high',
        message: `Known scam contact: ${scamRecord.organization} from ${scamRecord.country}`,
        confidence: 0.9,
        reportedOrganization: scamRecord.organization,
        country: scamRecord.country
      };
    }
  } catch (err) {
    console.error('Phone check error:', err);
  }

  return {
    risk: 'low',
    message: 'Phone number appears safe',
    confidence: 0.2
  };
}

// Email checking
async function checkEmail(email) {
  const suspiciousDomains = ['tempmail.com', '10minutemail.com'];

  const domain = email.split('@')[1];
  if (suspiciousDomains.includes(domain)) {
    return {
      risk: 'medium',
      message: 'Temporary email service detected',
      confidence: 0.6
    };
  }

  return {
    risk: 'low',
    message: 'Email appears legitimate',
    confidence: 0.2
  };
}

// Search scam database by country or organization
router.get('/search/:query', async (req, res) => {
  try {
    const { query } = req.params;
    
    const results = await Scam.find({
      $or: [
        { country: { $regex: query, $options: 'i' } },
        { organization: { $regex: query, $options: 'i' } },
        { category: { $regex: query, $options: 'i' } }
      ]
    }).limit(20);

    res.json({
      found: results.length > 0,
      count: results.length,
      results: results
    });
  } catch (err) {
    console.error('Search error:', err);
    res.status(500).json({ error: 'Search failed' });
  }
});

// Validation helpers
function isValidUrl(string) {
  try {
    new URL(string);
    return true;
  } catch (_) {
    return false;
  }
}

function isValidPhone(string) {
  const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
  return phoneRegex.test(string.replace(/[\s\-\(\)]/g, ''));
}

function isValidEmail(string) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(string);
}

module.exports = router;