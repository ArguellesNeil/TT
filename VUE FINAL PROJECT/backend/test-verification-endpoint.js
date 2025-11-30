// Test the send-verification-code endpoint
require('dotenv').config();
const axios = require('axios');

async function testEndpoint() {
    console.log('\n🧪 Testing /api/auth/send-verification-code endpoint...\n');

    const testData = {
        email: 'neilarguelles19@gmail.com',
        name: 'Neil Args'
    };

    console.log('Request data:', testData);
    console.log('Backend URL: http://localhost:3000/api/auth/send-verification-code\n');

    try {
        const response = await axios.post('http://localhost:3000/api/auth/send-verification-code', testData);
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

testEndpoint();