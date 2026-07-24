const User = require('../models/User');
const Transaction = require('../models/Transaction');

// WEBSITE WALLET ADDRESS (Store your receiver wallet here)
const WEBSITE_CRYPTO_WALLET = process.env.ADMIN_CRYPTO_WALLET || '0x1234567890abcdef1234567890abcdef12345678';

// @desc    Get website wallet info & user balance
// @route   GET /api/wallet/info
exports.getWalletInfo = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('balance username');
    res.json({
      balance: user.balance || 0,
      websiteWallet: WEBSITE_CRYPTO_WALLET,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Submit Crypto Deposit Request
// @route   POST /api/wallet/deposit
exports.depositCrypto = async (req, res) => {
  try {
    const { amount, txHash, senderWallet } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ message: 'Invalid deposit amount' });
    }

    const transaction = await Transaction.create({
      user: req.user.id,
      type: 'DEPOSIT',
      amount: Number(amount),
      walletAddress: senderWallet || 'N/A',
      txHash: txHash || '',
      status: 'COMPLETED', // Auto-credited (or set to 'PENDING' for manual admin review)
    });

    // Credit user's balance
    await User.findByIdAndUpdate(req.user.id, {
      $inc: { balance: Number(amount) },
    });

    res.status(201).json({ message: 'Deposit successful!', transaction });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Submit Crypto Withdrawal Request
// @route   POST /api/wallet/withdraw
exports.withdrawCrypto = async (req, res) => {
  try {
    const { amount, recipientWallet } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ message: 'Invalid withdrawal amount' });
    }

    if (!recipientWallet) {
      return res.status(400).json({ message: 'Recipient wallet address is required' });
    }

    const user = await User.findById(req.user.id);
    if (user.balance < amount) {
      return res.status(400).json({ message: 'Insufficient balance' });
    }

    // Deduct user balance
    user.balance -= Number(amount);
    await user.save();

    // Create withdrawal log
    const transaction = await Transaction.create({
      user: req.user.id,
      type: 'WITHDRAWAL',
      amount: Number(amount),
      walletAddress: recipientWallet,
      status: 'PENDING', // Pending admin approval to release funds from website wallet
    });

    res.status(201).json({ message: 'Withdrawal request submitted!', transaction, newBalance: user.balance });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};