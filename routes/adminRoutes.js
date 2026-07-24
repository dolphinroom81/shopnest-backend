// backend/routes/adminRoutes.js
const express = require('express');
const { 
  getAllUsers, 
  updateUserBalance, 
  getAllOrders, 
  updateOrderStatus 
} = require('../controllers/adminController');
const { protect, admin } = require('../middleware/authMiddleware');

const router = express.Router();

// Both protect and admin middleware are required
router.get('/users', protect, admin, getAllUsers);
router.post('/update-balance', protect, admin, updateUserBalance);
router.get('/orders', protect, admin, getAllOrders);
router.put('/update-order-status', protect, admin, updateOrderStatus);

module.exports = router;