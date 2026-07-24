// backend/fix_codes.js
const mongoose = require("mongoose");
const dotenv = require("dotenv");
dotenv.config();

const User = require("./models/User");

const fixDuplicateCodes = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to DB...");

    const users = await User.find({});
    console.log(`Checking ${users.length} users...`);

    const usedCodes = new Set();

    for (let user of users) {
      let uniqueCode;
      do {
        uniqueCode = Math.floor(100000 + Math.random() * 900000).toString();
      } while (usedCodes.has(uniqueCode));

      usedCodes.add(uniqueCode);
      user.invitationCode = uniqueCode;
      await user.save();
      console.log(`Assigned new unique code ${uniqueCode} to user ${user.username}`);
    }

    console.log("All existing accounts now have unique invitation codes!");
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

fixDuplicateCodes();