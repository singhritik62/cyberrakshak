const express = require('express');
const { auth } = require('../middleware/auth');
const Alert = require('../models/Alert');

const router = express.Router();

// Get active alerts
router.get('/', async (req, res) => {
  try {
    const { location } = req.query;
    let query = { isActive: true };

    if (location) {
      query.$or = [
        { targetAudience: 'all' },
        { 'location.state': location },
        { 'location.city': location }
      ];
    }

    const alerts = await Alert.find(query)
      .populate('createdBy', 'username')
      .sort({ createdAt: -1 })
      .limit(50);

    res.json(alerts);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Create alert (admin only)
router.post('/', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const alert = new Alert({
      ...req.body,
      createdBy: req.user._id
    });
    await alert.save();

    // Emit real-time alert
    if (global.io) {
      global.io.emit('new-alert', alert);
    }

    res.status(201).json(alert);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Update alert
router.patch('/:id', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const alert = await Alert.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!alert) {
      return res.status(404).json({ error: 'Alert not found' });
    }

    res.json(alert);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Deactivate alert
router.delete('/:id', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const alert = await Alert.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!alert) {
      return res.status(404).json({ error: 'Alert not found' });
    }

    res.json({ message: 'Alert deactivated' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;