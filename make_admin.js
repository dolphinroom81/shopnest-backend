// backend/make_admin.js
const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const User = require('./models/User');

const makeUserAdmin = async (targetUsername) => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    const user = await User.findOneAndUpdate(
      { username: targetUsername },
      { isAdmin: true },
      { new: true }
    );

    if (user) {
      console.log(`Success! User "${user.username}" is now an Admin.`);
    } else {
      console.log(`User "${targetUsername}" not found.`);
    }
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

// Replace 'your_username' with your actual username
makeUserAdmin('sarmad');