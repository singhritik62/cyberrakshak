const mongoose = require('mongoose');

const ScamSchema = new mongoose.Schema({
  country: {
    type: String,
    required: true,
    index: true
  },
  organization: {
    type: String,
    required: true,
    index: true
  },
  category: {
    type: String,
    enum: ['Cybercrime', 'Scams', 'Frauds', 'Phishing', 'Internet Crime', 'Crimes'],
    index: true
  },
  contactMethod: String,
  link: String,
  email: String,
  phone: String,
  keywords: [String],
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  }
});

module.exports = mongoose.model('Scam', ScamSchema);
