const http = require('http');

const userId = '69b389f8d4a1f92f0ec15a7f'; // Test test5 id
const latitude = '22.683078044351365';
const longitude = '72.87660096725764';

http.get(`http://localhost:5000/api/users/nearby?userId=${userId}&latitude=${latitude}&longitude=${longitude}`, (res) => {
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  res.on('end', () => {
    console.log(`Status Base: ${res.statusCode}`);
    console.log(`Response: ${data}`);
  });
}).on('error', (err) => {
  console.log('Error: ' + err.message);
});
