const apiClient = require('axios').default;

async function testProfileSave() {
    try {
        console.log('Testing profile save...\n');

        // Test user ID 8 (BoreNik)
        const userId = 8;

        const testData = {
            full_name: 'Test User',
            phone: '09171234567',
            address: 'Test full address',
            street: '123 Test Street',
            barangay: 'Test Barangay',
            city: 'Test City',
            province: 'Test Province',
            postal_code: '1234',
            latitude: 14.5995,
            longitude: 120.9842
        };

        console.log('Sending PUT request to:', `http://localhost:3000/api/profile/${userId}`);
        console.log('Data:', JSON.stringify(testData, null, 2));

        const response = await apiClient.put(
            `http://localhost:3000/api/profile/${userId}`,
            testData
        );

        console.log('\n✅ SUCCESS!');
        console.log('Response:', JSON.stringify(response.data, null, 2));

        // Verify by loading profile again
        console.log('\nVerifying by loading profile...');
        const getResponse = await apiClient.get(`http://localhost:3000/api/profile/${userId}`);
        console.log('Profile data:', JSON.stringify(getResponse.data.profile, null, 2));

        process.exit(0);
    } catch (error) {
        console.error('\n❌ ERROR:', error.message);
        if (error.response) {
            console.error('Response status:', error.response.status);
            console.error('Response data:', error.response.data);
        }
        process.exit(1);
    }
}

testProfileSave();