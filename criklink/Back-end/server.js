const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);
require('dotenv').config();
const http = require('http');
const connectDB = require('./config/db');
const app = require('./app');

const server = http.createServer(app);
const PORT = process.env.PORT || 5000;

connectDB().then(async () => {
  try {
    const mongoose = require('mongoose');
    await mongoose.connection.collection('bookings').dropIndex('bookingId_1');
    console.log('Legacy bookingId_1 index conditionally dropped');
  } catch (e) {
    if (e.codeName !== 'IndexNotFound' && e.code !== 27) {
      console.log('Notice: booking index skip:', e.message);
    }
  }

  server.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
});
