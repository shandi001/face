const fs = require('fs');

const filePath = 'C:/Users/s044/Pictures/2.jpg';
const imageData = fs.readFileSync(filePath);
const base64Image = imageData.toString('base64');

console.log(base64Image);
