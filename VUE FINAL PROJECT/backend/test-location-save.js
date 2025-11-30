const axios = require('axios');

async function testLocationSave() {
    try {
        console.log('🧪 Testing location save endpoint...\n');

        const testData = {
            lat: '14.5995',
            lng: '120.9842',
            address: 'Manila, Philippines'
        };

        console.log('📤 Sending POST request to http://localhost:3000/shop/save-location');
        console.log('📦 Payload:', JSON.stringify(testData, null, 2));

        const response = await axios.post('http://localhost:3000/shop/save-location', testData, {
            headers: {
                'Content-Type': 'application/json'
            }
        });

        console.log('\n✅ SUCCESS!');
        console.log('📥 Response:', JSON.stringify(response.data, null, 2));
        console.log('📊 Status:', response.status);

    } catch (error) {
        console.error('\n❌ ERROR!');
        if (error.response) {
            console.error('📥 Response:', error.response.data);
            console.error('📊 Status:', error.response.status);
        } else if (error.request) {
            console.error('📡 No response received from server');
            console.error('Is the backend running on port 3000?');
        } else {
            console.error('Error:', error.message);
        }
    }
}

testLocationSave();