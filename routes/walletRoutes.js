const express = require('express');
const { getWalletInfo, depositCrypto, withdrawCrypto } = require('../controllers/walletController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/info', protect, getWalletInfo);
router.post('/deposit', protect, depositCrypto);
router.post('/withdraw', protect, withdrawCrypto);

module.exports = router;