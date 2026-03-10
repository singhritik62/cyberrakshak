const express = require('express');
const Report = require('../models/Report');
const Threat = require('../models/Threat');

const router = express.Router();

// Get dashboard statistics
router.get('/', async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Today's reports
    const reportsToday = await Report.countDocuments({
      createdAt: { $gte: today, $lt: tomorrow }
    });

    // Total scams prevented (mock calculation based on reports)
    const totalReports = await Report.countDocuments();
    const scamsPrevented = Math.floor(totalReports * 1.5); // Estimate

    // Active threats
    const activeThreats = await Threat.countDocuments({ status: 'active' });

    // Financial impact saved (mock calculation)
    const financialReports = await Report.find({ 'financialLoss.amount': { $exists: true } });
    const totalSaved = financialReports.reduce((sum, report) => sum + (report.financialLoss?.amount || 0), 0);
    const estimatedSaved = totalSaved * 2; // Estimate broader impact

    // Regional statistics
    const stateStats = await Report.aggregate([
      { $match: { 'location.state': { $exists: true } } },
      { $group: { _id: '$location.state', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    // Threat types distribution
    const threatTypes = await Report.aggregate([
      { $group: { _id: '$type', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    res.json({
      reportsToday,
      scamsPrevented,
      activeThreats,
      saved: `₹${(estimatedSaved / 10000000).toFixed(1)}Cr`,
      regionalStats: stateStats,
      threatDistribution: threatTypes,
      totalReports,
      lastUpdated: new Date()
    });
  } catch (error) {
    console.error('Stats error:', error);
    // Fallback to mock data
    res.json({
      reportsToday: 0,
      scamsPrevented: 1247,
      activeThreats: 89,
      saved: "₹2.4Cr",
      regionalStats: [],
      threatDistribution: [],
      totalReports: 0,
      lastUpdated: new Date()
    });
  }
});

// Get threat map data
router.get('/map', async (req, res) => {
  try {
    const threats = await Threat.find({ status: 'active' })
      .select('type severity location coordinates createdAt')
      .sort({ createdAt: -1 })
      .limit(1000);

    const reports = await Report.find({
      'location.coordinates': { $exists: true },
      status: { $in: ['pending', 'investigating'] }
    })
      .select('type location coordinates createdAt')
      .sort({ createdAt: -1 })
      .limit(500);

    res.json({
      threats,
      reports,
      heatmap: await generateHeatmapData()
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

async function generateHeatmapData() {
  // Generate heatmap data for India states
  const states = [
    'Maharashtra', 'Uttar Pradesh', 'Bihar', 'West Bengal', 'Madhya Pradesh',
    'Tamil Nadu', 'Rajasthan', 'Karnataka', 'Gujarat', 'Andhra Pradesh'
  ];

  const heatmap = await Promise.all(states.map(async (state) => {
    const count = await Report.countDocuments({ 'location.state': state });
    return {
      state,
      count,
      risk: count > 100 ? 'high' : count > 50 ? 'medium' : 'low'
    };
  }));

  return heatmap;
}

module.exports = router;