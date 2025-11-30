const axios = require('axios');

async function test(userId) {
    try {
        const calc = await axios.post(`http://localhost:3000/api/rewards/${userId}/calculate`);
        console.log('calculate response:', calc.data);

        const get = await axios.get(`http://localhost:3000/api/rewards/${userId}`);
        console.log('get response:', get.data);
    } catch (err) {
        if (err.response) {
            console.error('status', err.response.status);
            console.error('data', err.response.data);
        } else {
            console.error(err.message);
        }
    }
}

const userId = process.argv[2];
if (!userId) {
    console.log('Usage: node test-rewards-api.js <userId>');
    process.exit(1);
}

test(userId);