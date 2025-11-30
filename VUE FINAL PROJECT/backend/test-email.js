// Test email sending
require('dotenv').config();
const { sendVerificationEmail, generateVerificationCode } = require('./services/emailService');

async function testEmail() {
    console.log('\n📧 Testing Email Configuration...\n');
    console.log('Email Service:', process.env.EMAIL_SERVICE);
    console.log('Email User:', process.env.EMAIL_USER);
    console.log('Email Pass:', process.env.EMAIL_PASS ? '***configured***' : 'NOT SET');

    const testEmail = process.env.EMAIL_USER; // Send to same email for testing
    const testCode = generateVerificationCode();

    console.log('\n🔄 Sending test email...');
    console.log('To:', testEmail);
    console.log('Code:', testCode);

    try {
        const result = await sendVerificationEmail(testEmail, testCode, 'Test User');
        console.log('\n✅ SUCCESS! Email sent successfully!');
        console.log('Message ID:', result.messageId);
        console.log('\nCheck your email:', testEmail);
    } catch (error) {
        console.error('\n❌ ERROR sending email:');
        console.error('Error:', error.message);

        if (error.code === 'EAUTH') {
            console.error('\n💡 Fix: Check your Gmail App Password');
            console.error('   1. Go to: https://myaccount.google.com/apppasswords');
            console.error('   2. Generate new App Password');
            console.error('   3. Update EMAIL_PASS in .env (remove spaces!)');
        } else if (error.code === 'ESOCKET') {
            console.error('\n💡 Fix: Check your internet connection');
        } else {
            console.error('\nFull error:', error);
        }
    }
}

testEmail();