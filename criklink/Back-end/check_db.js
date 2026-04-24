require('dotenv').config();
const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);
const mongoose = require('mongoose');
const User = require('./models/usermodel');

const uri = process.env.MONGO_URI;

async function check() {
  try {
    await mongoose.connect(uri);
    const users = await User.find({}).select('username email location userType');
    console.log("Users in DB:");
    users.forEach(u => {
      console.log(`- ${u.username} (${u.userType}):`, JSON.stringify(u.location));
    });
  } catch (err) {
    console.error(err);
  } finally {
    mongoose.disconnect();
  }
}

check();
