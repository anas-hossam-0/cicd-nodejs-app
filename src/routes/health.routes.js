const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');

// @desc    Liveness probe - is the app running?
router.get('/live', (req, res) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

// @desc    Readiness probe - is the app ready to serve traffic?
router.get('/ready', async (req, res) => {
  try {
    const dbState = mongoose.connection.readyState;
    // 0=disconnected, 1=connected, 2=connecting, 3=disconnecting
    if (dbState === 1) {
      return res.status(200).json({
        status: 'ok',
        database: 'connected',
        timestamp: new Date().toISOString(),
      });
    }
    return res.status(503).json({
      status: 'unavailable',
      database: 'disconnected',
    });
  } catch (error) {
    res.status(503).json({
      status: 'unavailable',
      error: error.message,
    });
  }
});

module.exports = router;