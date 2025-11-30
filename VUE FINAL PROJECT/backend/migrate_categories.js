// Script to initialize categories table
const fs = require('fs');
const pool = require('./db');

async function runMigration() {
    try {
        console.log('Reading SQL file...');
        const sql = fs.readFileSync('./categories_table.sql', 'utf8');

        // Split by semicolon and execute each statement
        const statements = sql.split(';').filter(s => s.trim().length > 0);

        console.log(`Executing ${statements.length} SQL statements...`);

        for (const statement of statements) {
            if (statement.trim()) {
                await pool.execute(statement);
                console.log('✓ Statement executed');
            }
        }

        console.log('✅ Categories table created successfully!');
        console.log('✅ Default categories inserted!');

        // Verify
        const [rows] = await pool.execute('SELECT * FROM categories ORDER BY name');
        console.log(`\nFound ${rows.length} categories:`);
        rows.forEach(cat => console.log(`  - ${cat.name}`));

        process.exit(0);
    } catch (error) {
        console.error('❌ Migration failed:', error.message);
        process.exit(1);
    }
}

runMigration();