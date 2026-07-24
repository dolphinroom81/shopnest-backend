const express = require('express');
const { registerUser, loginUser, getReferralStats } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware'); // Destructured properly

const router = express.Router();

router.post('/signup', registerUser);
router.post('/login', loginUser);
router.get('/referrals', protect, getReferralStats);

// CRITICAL: Ensure router is exported!
module.exports = router;