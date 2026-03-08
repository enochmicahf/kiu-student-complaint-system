const { db, initDb } = require('./db');
const bcrypt = require('bcrypt');

async function seedAdmin() {
  await initDb();
  const password_hash = await bcrypt.hash('password', 10);
  await db('users').insert({
    username: 'admin',
    email: 'admin@kiu.ac.ug',
    password_hash,
    role: 'admin'
  }).catch(() => console.log('Admin already exists'));
  process.exit(0);
}

seedAdmin();
