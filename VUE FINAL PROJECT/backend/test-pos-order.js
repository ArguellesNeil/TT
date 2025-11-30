const axios = require('axios');

const testPayload = {
    items: [{
        product_id: 1,
        product_name: "Test Product",
        quantity: 2,
        price: 500,
        subtotal: 1000
    }],
    customer_id: null,
    customer_name: "Walk-in Customer",
    customer_email: "pos@techtrack.com",
    customer_phone: "",
    subtotal: 1000,
    tax: 120,
    shipping: 0,
    shipping_method: null,
    estimated_delivery: null,
    discount: 0,
    total: 1120,
    payment_method: "cash",
    payment_reference: null,
    payment_response: null,
    payment_status: "paid",
    status: "completed"
};

console.log('Testing POS Order Creation...');
console.log('Payload:', JSON.stringify(testPayload, null, 2));

axios.post('http://localhost:3000/api/orders', testPayload)
    .then(response => {
        console.log('\n✓ SUCCESS!');
        console.log('Response:', response.data);
    })
    .catch(error => {
        console.error('\n✗ ERROR!');
        console.error('Status:', error.response ? .status);
        console.error('Error:', error.response ? .data);
        console.error('Message:', error.message);
    });