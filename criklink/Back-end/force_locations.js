require('dotenv').config();
const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);
const mongoose = require('mongoose');
const User = require('./models/usermodel');

const uri = process.env.MONGO_URI;

// We will update everyone to be at this coordinate so they all show up as "Nearby"!
const testLongitude = 72.87661747257414;
const testLatitude = 22.682965554271185;

async function forceUpdateAllLocations() {
  try {
    await mongoose.connect(uri);
    
    console.log(`Updating all user locations to [${testLongitude}, ${testLatitude}]...`);
    
    const result = await User.updateMany(
      {},
      { 
        $set: { 
          location: {
            type: 'Point',
            coordinates: [testLongitude, testLatitude]
          }
        }
      }
    );
    
    console.log(`Successfully updated ${result.modifiedCount} users!`);
    
  } catch (err) {
    console.error(err);
  } finally {
    mongoose.disconnect();
  }
}

forceUpdateAllLocations();
