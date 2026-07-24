const User = require('../models/User');
const Transaction = require('../models/Transaction');

// @desc    Get all users & their balances
// @route   GET /api/admin/users
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find({})
      .select('username phone balance invitationCode isAdmin createdAt')
      .sort({ createdAt: -1 });

    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Credit or Debit User Balance (Atomic & Logged)
// @route   POST /api/admin/update-balance
exports.updateUserBalance = async (req, res) => {
  try {
    const { userId, action, amount } = req.body; // action: 'CREDIT' or 'DEBIT'

    if (!userId || !amount || isNaN(amount) || Number(amount) <= 0) {
      return res.status(400).json({ message: 'Valid User ID and positive Amount required.' });
    }

    const numericAmount = Number(amount);
    const balanceChange = action === 'CREDIT' ? numericAmount : -numericAmount;

    // Filter query ensures DEBIT cannot drop balance below zero
    const query = { _id: userId };
    if (action === 'DEBIT') {
      query.balance = { $gte: numericAmount };
    }

    // Atomic update using $inc
    const updatedUser = await User.findOneAndUpdate(
      query,
      { $inc: { balance: balanceChange } },
      { new: true }
    );

    if (!updatedUser) {
      if (action === 'DEBIT') {
        return res.status(400).json({ message: 'Insufficient user balance for debit operation.' });
      }
      return res.status(404).json({ message: 'User not found.' });
    }

    // Create audit transaction log for admin action
    await Transaction.create({
      user: userId,
      type: action === 'CREDIT' ? 'DEPOSIT' : 'WITHDRAWAL',
      amount: numericAmount,
      walletAddress: 'ADMIN_MANUAL_ADJUSTMENT',
      status: 'COMPLETED',
    });

    res.json({
      message: `Successfully ${action.toLowerCase()}ed $${numericAmount.toFixed(2)} for ${updatedUser.username}`,
      newBalance: updatedUser.balance,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all orders/transactions across the system
// @route   GET /api/admin/orders
exports.getAllOrders = async (req, res) => {
  try {
    const transactions = await Transaction.find({})
      .populate('user', 'username phone')
      .sort({ createdAt: -1 });

    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update order status (COMPLETED, REJECTED, PENDING)
// @route   PUT /api/admin/update-order-status
exports.updateOrderStatus = async (req, res) => {
  try {
    const { transactionId, status } = req.body;

    if (!['COMPLETED', 'REJECTED', 'PENDING'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status provided.' });
    }

    const transaction = await Transaction.findByIdAndUpdate(
      transactionId,
      { status },
      { new: true }
    );

    if (!transaction) {
      return res.status(404).json({ message: 'Order/Transaction not found.' });
    }

    res.json({ message: `Order status updated to ${status}`, transaction });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};