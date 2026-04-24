require('dotenv').config();
const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);
const mongoose = require('mongoose');
const User = require('./models/usermodel');

const uri = process.env.MONGO_URI;

async function check() {
  try {
    await mongoose.connect(uri);
    // Find test1 user
    const user = await User.findOne({ username: 'test1' });
    if (!user) { console.log("User not found"); return; }
    
    // Test query near test1
    const [longitude, latitude] = user.location.coordinates;
    console.log(`Querying near [${longitude}, ${latitude}]...`);
    
    const nearbyUsers = await User.find({
      _id: { $ne: user._id },
      userType: 'player',
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(longitude), parseFloat(latitude)]
          },
          $maxDistance: 10000
        }
      }
    }).select('username location userType');
    
    console.log("Results:");
    console.log(JSON.stringify(nearbyUsers, null, 2));
  } catch (err) {
    console.error(err);
  } finally {
    mongoose.disconnect();
  }
}

check();
