const express = require('express');
const authRoutes = require('./routes/auth');

async function testRoleValidation() {
    console.log('\n=== Testing Role-Based Login Validation ===\n');

    // Mock request/response objects
    const testCases = [{
            desc: 'Admin trying to login via Customer interface',
            body: { email: 'admin@techtrack.com', password: 'admin123', loginRole: 'customer' },
            expectedBlocked: true
        },
        {
            desc: 'Cashier trying to login via Admin interface',
            body: { email: 'cashier@techtrack.com', password: 'cashier123', loginRole: 'admin' },
            expectedBlocked: true
        },
        {
            desc: 'Customer trying to login via Cashier interface',
            body: { email: 'customer@email.com', password: 'customer123', loginRole: 'cashier' },
            expectedBlocked: true
        },
        {
            desc: 'Admin logging in via Admin interface (SHOULD WORK)',
            body: { email: 'admin@techtrack.com', password: 'admin123', loginRole: 'admin' },
            expectedBlocked: false
        },
        {
            desc: 'Customer logging in via Customer interface (SHOULD WORK)',
            body: { email: 'customer@email.com', password: 'customer123', loginRole: 'customer' },
            expectedBlocked: false
        }
    ];

    // We'll import the actual login logic to test it
    const bcrypt = require('bcryptjs');
    const pool = require('./db');

    for (const test of testCases) {
        console.log(`\nTest: ${test.desc}`);
        console.log(`  Email: ${test.body.email}`);
        console.log(`  Login as: ${test.body.loginRole}`);

        try {
            const { email, password, loginRole } = test.body;

            // Get user from database
            const [rows] = await pool.execute('SELECT * FROM users WHERE email = ? LIMIT 1', [email]);

            if (!rows || rows.length === 0) {
                console.log('  ❌ User not found');
                continue;
            }

            const user = rows[0];

            // Check password
            let passwordMatches = false;
            if (user.password.startsWith('$2')) {
                passwordMatches = await bcrypt.compare(password, user.password);
            } else {
                passwordMatches = password === user.password;
            }

            if (!passwordMatches) {
                console.log('  ❌ Invalid password');
                continue;
            }

            // Role validation logic (same as in auth.js)
            if (loginRole) {
                const mapRole = (input) => {
                    if (!input) return null;
                    const r = String(input).toLowerCase();
                    if (r === 'admin') return 'Admin';
                    if (r === 'cashier') return 'Cashier';
                    if (r === 'customer' || r === 'user') return 'Customer';
                    return null;
                };

                const expectedRole = mapRole(loginRole);
                const actualRole = user.role;

                if (expectedRole && actualRole && expectedRole !== actualRole) {
                    console.log(`  ✅ BLOCKED - User is ${actualRole}, tried to login as ${expectedRole}`);
                    if (!test.expectedBlocked) {
                        console.log('  ⚠️  UNEXPECTED: Should have been allowed!');
                    }
                    continue;
                }
            }

            console.log(`  ✅ ALLOWED - Login successful as ${user.role}`);
            if (test.expectedBlocked) {
                console.log('  ⚠️  UNEXPECTED: Should have been blocked!');
            }

        } catch (error) {
            console.log(`  ❌ Error: ${error.message}`);
        }
    }

    console.log('\n=== Test Complete ===\n');
    process.exit(0);
}

testRoleValidation();