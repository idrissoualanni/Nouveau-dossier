const cloudinary = require('cloudinary').v2;
require('dotenv').config({ path: '../.env.local' });

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

async function testConnection() {
  try {
    const result = await cloudinary.api.usage();
    console.log('--- Cloudinary Connection Successful ---');
    console.log('Cloud Name:', process.env.CLOUDINARY_CLOUD_NAME);
    console.log('Usage details:', JSON.stringify(result, null, 2).substring(0, 200) + '...');
  } catch (error) {
    console.error('--- Cloudinary Connection Failed ---');
    console.error(error);
  }
}

testConnection();
