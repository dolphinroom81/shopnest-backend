const User = require('../models/User');
const jwt = require('jsonwebtoken');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

// Generate a guaranteed unique 6-digit invitation code
const generateUniqueCode = async () => {
  let code;
  let exists = true;
  while (exists) {
    code = Math.floor(100000 + Math.random() * 900000).toString();
    const user = await User.findOne({ invitationCode: code });
    if (!user) exists = false;
  }
  return code;
};

// @desc    Register new user with Referral Tracking
// @route   POST /api/auth/signup
exports.registerUser = async (req, res) => {
  try {
    const { username, phone, password, referralCode } = req.body;

    // 1. Check if user already exists
    const userExists = await User.findOne({ $or: [{ username }, { phone }] });
    if (userExists) {
      return res.status(400).json({ message: 'Username or Phone number already exists' });
    }

    // 2. Validate referral code if provided
    let referrer = null;
    if (referralCode && String(referralCode).trim() !== '') {
      referrer = await User.findOne({ invitationCode: String(referralCode).trim() });
      if (!referrer) {
        return res.status(400).json({ message: 'Invalid Referral Code' });
      }
    }

    // 3. Generate a UNIQUE code for THIS new user
    const newUserCode = await generateUniqueCode();

    // 4. Create new user
    const user = await User.create({
      username,
      phone,
      password,
      invitationCode: newUserCode,
      referredBy: referrer ? referrer._id : null,
      isAdmin: false, // Default new signups to false
    });

    // 5. Add new user's ID to referrer's array
    if (referrer) {
      await User.findByIdAndUpdate(
        referrer._id,
        { $addToSet: { referrals: user._id } },
        { new: true }
      );
    }

    if (user) {
      res.status(201).json({
        _id: user._id,
        username: user.username,
        phone: user.phone,
        invitationCode: user.invitationCode,
        balance: user.balance,
        isAdmin: user.isAdmin, // <-- Added here
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
exports.loginUser = async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username });

    if (user && (await user.matchPassword(password))) {
      let code = user.invitationCode;

      // Safe update without triggering password re-hash
      if (!code) {
        code = await generateUniqueCode();
        await User.findByIdAndUpdate(user._id, { invitationCode: code });
      }

      res.json({
        _id: user._id,
        username: user.username,
        phone: user.phone,
        invitationCode: code,
        balance: user.balance,
        isAdmin: user.isAdmin || false, // <-- Added here
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ message: 'Invalid username or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user's referral list & statistics
// @route   GET /api/auth/referrals
exports.getReferralStats = async (req, res) => {
  try {
    let user = await User.findById(req.user.id).populate({
      path: 'referrals',
      select: 'username phone createdAt',
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    let code = user.invitationCode;

    // Safe update without triggering password re-hash
    if (!code) {
      code = await generateUniqueCode();
      await User.findByIdAndUpdate(user._id, { invitationCode: code });
    }

    const referralsList = user.referrals || [];

    res.json({
      username: user.username,
      invitationCode: code,
      totalReferred: referralsList.length,
      referralList: referralsList,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};