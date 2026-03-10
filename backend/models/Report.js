const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  type: {
    type: String,
    enum: ['phishing', 'scam', 'fraud', 'malware', 'cyberbullying', 'other'],
    required: true
  },
  title: { type: String, required: true },
  description: { type: String, required: true },
  location: {
    state: String,
    city: String,
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  evidence: [{
    type: { type: String, enum: ['url', 'image', 'document'] },
    url: String,
    content: String
  }],
  financialLoss: {
    amount: Number,
    currency: { type: String, default: 'INR' }
  },
  status: {
    type: String,
    enum: ['pending', 'investigating', 'resolved', 'rejected'],
    default: 'pending'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium'
  },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  blockchainHash: String,
  aiAnalysis: {
    riskLevel: { type: String, enum: ['low', 'medium', 'high'] },
    patterns: [String],
    similarCases: Number
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Index for geospatial queries
reportSchema.index({ 'location.coordinates': '2dsphere' });

module.exports = mongoose.model('Report', reportSchema);