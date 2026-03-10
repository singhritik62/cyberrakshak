const express = require('express');
const crypto = require('crypto');
const { auth } = require('../middleware/auth');
const { reportLimiter } = require('../middleware/rateLimit');
const Report = require('../models/Report');

const router = express.Router();

// Get all reports (admin only)
router.get('/', auth, async (req, res) => {
  try {
    const { page = 1, limit = 10, status, type, state } = req.query;
    const query = {};

    if (status) query.status = status;
    if (type) query.type = type;
    if (state) query['location.state'] = state;

    const reports = await Report.find(query)
      .populate('userId', 'username email')
      .populate('assignedTo', 'username')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Report.countDocuments(query);

    res.json({
      reports,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get user's own reports
router.get('/my-reports', auth, async (req, res) => {
  try {
    const reports = await Report.find({ userId: req.user._id })
      .sort({ createdAt: -1 });
    res.json(reports);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Create new report
router.post('/', auth, reportLimiter, async (req, res) => {
  try {
    const reportData = {
      ...req.body,
      userId: req.user._id,
      blockchainHash: crypto.createHash('sha256')
        .update(JSON.stringify(req.body) + Date.now())
        .digest('hex')
    };

    const report = new Report(reportData);
    await report.save();

    // TODO: Send to AI service for analysis
    // TODO: Emit real-time alert via Socket.io

    res.status(201).json({
      message: 'Report submitted successfully',
      report: report._id,
      blockchainHash: report.blockchainHash
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Update report status (admin only)
router.patch('/:id/status', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { status, assignedTo } = req.body;
    const updateData = { status, updatedAt: new Date() };

    if (assignedTo) updateData.assignedTo = assignedTo;

    const report = await Report.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );

    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }

    res.json(report);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;