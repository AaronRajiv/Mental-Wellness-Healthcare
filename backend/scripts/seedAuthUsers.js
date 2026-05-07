const mongoose = require('mongoose');
const User = require('../models/User');
const config = require('../config/config');

const accounts = [
  {
    name: 'Super Admin',
    email: 'admin@gmail.com',
    password: '123456',
    role: 'admin'
  },
  {
    name: 'Demo User',
    email: 'user@gmail.com',
    password: '123456',
    role: 'user'
  }
];

async function seedAuthUsers() {
  try {
    await mongoose.connect(config.MONGODB_URI);
    console.log('Connected to MongoDB');

    for (const account of accounts) {
      let existing = await User.findOne({ email: account.email });
      if (existing) {
        existing.name = account.name;
        existing.password = account.password;
        existing.role = account.role;
        await existing.save();
        console.log(`Updated account: ${account.email}`);
      } else {
        const user = new User(account);
        await user.save();
        console.log(`Created account: ${account.email}`);
      }
    }

    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  } catch (err) {
    console.error('Seeding error:', err);
    process.exit(1);
  }
}

seedAuthUsers();
