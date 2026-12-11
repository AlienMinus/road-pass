const express = require('express');
const { API_URL } = require('../config/env');
const authRoutes = require('./authRoutes');
const userRoutes = require('./userRoutes');
const transitPassRoutes = require('./transitPassRoutes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/transit-pass', transitPassRoutes);

router.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'Server is running',
    timestamp: new Date(),
  });
});

// Expose non-secret runtime configuration for frontend
router.get('/config', (req, res) => {
  const originApiUrl = `${req.protocol}://${req.get('host')}/api/transit-pass`;
  res.json({
    API_URL: API_URL || originApiUrl,
  });
});

router.get('/', (req, res) => {
  res.json({
    message: 'Transit Pass API Server',
    version: '2.0.0',
    endpoints: {
      login: 'POST /api/auth/login',
      me: 'GET /api/auth/me',
      users: 'GET/POST/PATCH/DELETE /api/users',
      create: 'POST /api/transit-pass/create',
      getAll: 'GET /api/transit-pass/all',
      getById: 'GET /api/transit-pass/:id',
      update: 'PUT /api/transit-pass/:id',
      delete: 'DELETE /api/transit-pass/:id',
      health: 'GET /api/health',
      config: 'GET /api/config',
    },
  });
});

module.exports = router;
