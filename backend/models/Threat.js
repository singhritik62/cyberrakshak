const mongoose = require('mongoose');

const threatSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['phishing', 'malware', 'ransomware', 'ddos', 'data-breach', 'scam'],
    required: true
  },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    required: true
  },
  title: { type: String, required: true },
  description: String,
  location: {
    country: { type: String, default: 'India' },
    state: String,
    city: String,
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  affectedUsers: { type: Number, default: 0 },
  financialImpact: {
    amount: Number,
    currency: { type: String, default: 'INR' }
  },
  source: {
    type: String,
    enum: ['user-report', 'ai-detection', 'government-data', 'external-feed'],
    required: true
  },
  indicators: {
    urls: [String],
    domains: [String],
    ips: [String],
    hashes: [String]
  },
  status: {
    type: String,
    enum: ['active', 'mitigated', 'resolved'],
    default: 'active'
  },
  aiConfidence: { type: Number, min: 0, max: 1 },
  createdAt: { type: Date, default: Date.now },
  lastSeen: { type: Date, default: Date.now }
});

// Indexes
threatSchema.index({ 'location.coordinates': '2dsphere' });
threatSchema.index({ type: 1, status: 1 });
threatSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Threat', threatSchema);