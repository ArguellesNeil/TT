const pool = require('./db');

pool.execute('DESCRIBE orders')
    .then(([rows]) => {
        console.log('Orders table columns:');
        rows.forEach(r => console.log(`- ${r.Field} (${r.Type})`));
        process.exit(0);
    })
    .catch(err => {
        console.error('Error:', err.message);
        process.exit(1);
    });