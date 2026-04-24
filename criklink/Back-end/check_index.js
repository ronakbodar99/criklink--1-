require('dotenv').config();
const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);
const mongoose = require('mongoose');
const User = require('./models/usermodel');

const uri = process.env.MONGO_URI;

async function check() {
  try {
    await mongoose.connect(uri);
    // Get indexes
    const indexes = await User.collection.indexes();
    console.log("Indexes on users collection:");
    console.log(JSON.stringify(indexes, null, 2));
  } catch (err) {
    console.error(err);
  } finally {
    mongoose.disconnect();
  }
}

check();
