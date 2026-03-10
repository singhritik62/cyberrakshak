const express = require('express');
const { auth } = require('../middleware/auth');
const Threat = require('../models/Threat');

const router = express.Router();

// Get all threats
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 20, type, severity, status = 'active' } = req.query;
    const query = { status };

    if (type) query.type = type;
    if (severity) query.severity = severity;

    const threats = await Threat.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Threat.countDocuments(query);

    res.json({
      threats,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get threat by ID
router.get('/:id', async (req, res) => {
  try {
    const threat = await Threat.findById(req.params.id);
    if (!threat) {
      return res.status(404).json({ error: 'Threat not found' });
    }
    res.json(threat);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Create new threat (admin only)
router.post('/', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const threat = new Threat(req.body);
    await threat.save();

    // Emit real-time alert
    if (global.io) {
      global.io.emit('new-threat', threat);
    }

    res.status(201).json(threat);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Update threat
router.patch('/:id', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const threat = await Threat.findByIdAndUpdate(
      req.params.id,
      { ...req.body, lastSeen: new Date() },
      { new: true }
    );

    if (!threat) {
      return res.status(404).json({ error: 'Threat not found' });
    }

    res.json(threat);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;