const express = require('express');
const {
  createPass,
  getAllPasses,
  getPassById,
  updatePass,
  deletePass,
} = require('../controllers/transitPassController');
const { authenticate, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// Authenticated users and admins can create and list passes
router.post('/create', authenticate, authorizeRoles('user', 'admin'), createPass);
router.get('/all', authenticate, authorizeRoles('user', 'admin'), getAllPasses);

// Public read-only verification for QR code scans
router.get('/:id', getPassById);

// Admin-only mutation routes
router.put('/:id', authenticate, authorizeRoles('admin'), updatePass);
router.delete('/:id', authenticate, authorizeRoles('admin'), deletePass);

module.exports = router;
