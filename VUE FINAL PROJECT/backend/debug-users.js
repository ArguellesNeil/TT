const pool = require('./db');

async function debugUsers() {
    try {
        const [users] = await pool.execute('SELECT id, name, email FROM users ORDER BY id DESC LIMIT 20');
        console.table(users);
    } catch (error) {
        console.error('Error:', error);
    } finally {
        process.exit(0);
    }
}

debugUsers();