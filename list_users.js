// backend/list_users.js
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '.env') });
const User = require('./models/User');

const listUsers = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/shop_nest';
    await mongoose.connect(mongoUri);
    
    const users = await User.find({}).select('username phone isAdmin');
    console.log('\n--- ALL REGISTERED USERS ---');
    console.table(users.map(u => ({
      Username: u.username,
      Phone: u.phone,
      IsAdmin: u.isAdmin || false
    })));
    
    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

listUsers();