const mongoose = require('mongoose');
const User = require('../models/User');
const config = require('../config/config');

const adminData = {
  name: 'Super Admin',
  email: 'admin@gmail.com',
  password: '123456',
  role: 'admin'
};

async function createAdmin() {
  try {
    await mongoose.connect(config.MONGODB_URI);
    console.log('Connected to MongoDB');

    let admin = await User.findOne({ email: adminData.email });
    if (admin) {
      admin.name = adminData.name;
      admin.password = adminData.password;
      admin.role = 'admin';
      await admin.save();
      console.log('Admin user updated');
    } else {
      admin = new User(adminData);
      await admin.save();
      console.log('Admin user created');
    }

    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  } catch (err) {
    console.error('Create admin error:', err);
    process.exit(1);
  }
}

createAdmin();
