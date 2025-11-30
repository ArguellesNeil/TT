// Test location save endpoint
require('dotenv').config();
const axios = require('axios');

async function testLocationEndpoint() {
    console.log('\n🧪 Testing /shop/save-location endpoint...\n');

    const testData = {
        lat: '14.599512',
        lng: '120.984222',
        address: 'Test Address, Manila, Philippines'
    };

    console.log('Request data:', testData);
    console.log('Backend URL: http://localhost:3000/shop/save-location\n');

    try {
        const response = await axios.post('http://localhost:3000/shop/save-location', testData);
        console.log('✅ SUCCESS!');
        console.log('Status:', response.status);
        console.log('Response:', response.data);
    } catch (error) {
        console.error('❌ ERROR!');
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Error:', error.response.data);
        } else if (error.request) {
            console.error('No response from server. Is backend running?');
            console.error('Make sure to run: npm start');
        } else {
            console.error('Error:', error.message);
        }
    }
}

testLocationEndpoint();