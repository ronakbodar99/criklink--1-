require('dotenv').config();
const mongoose = require('mongoose');
const Booking = require('./models/Booking');

async function test() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected to MongoDB.");
  
  try {
    const indexes = await Booking.collection.indexes();
    console.log("Booking Indexes:", indexes);
  } catch (err) {
    console.error("Error fetching indexes:", err);
  }
  
  process.exit(0);
}

test();
