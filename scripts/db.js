require('dotenv').config();

const fs = require('fs');
const path = require('path');
const pool = require('../src/config/db');

async function runSqlFile(relativePath) {
  const filePath = path.join(__dirname, '..', relativePath);
  const sql = fs.readFileSync(filePath, 'utf8');
  await pool.query(sql);
}

async function main() {
  const command = process.argv[2] || 'seed';

  try {
    if (command === 'schema' || command === 'setup') {
      await runSqlFile('database/schema.sql');
      console.log('Schema applied.');
    }

    if (command === 'seed' || command === 'setup') {
      await runSqlFile('database/seed.sql');
      console.log('Seed data applied.');
    }

    if (!['schema', 'seed', 'setup'].includes(command)) {
      throw new Error(`Unknown command "${command}". Use: schema, seed, or setup`);
    }
  } catch (err) {
    console.error('Database command failed:', err.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

main();
