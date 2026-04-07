require('dotenv').config();
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const db = require('./database');

async function createAdmin() {
  const email = process.env.ADMIN_EMAIL || 'admin@autostock.app';
  const password = process.env.ADMIN_PASSWORD || 'Admin123!';

  const exists = db.get('admins').find({ email }).value();
  if (exists) {
    console.log('✅ Admin zaten mevcut:', email);
    process.exit(0);
  }

  // admins koleksiyonu yoksa oluştur
  if (!db.get('admins').value()) {
    db.set('admins', []).write();
  }

  const hashed = await bcrypt.hash(password, 10);
  db.get('admins').push({
    id: uuidv4(),
    email,
    password: hashed,
    role: 'superadmin',
    created_at: new Date().toISOString()
  }).write();

  console.log('✅ Admin hesabı oluşturuldu');
  console.log('   Email:', email);
  console.log('   Şifre:', password);
  console.log('   Giriş: http://localhost:3000/admin/login');
  process.exit(0);
}

createAdmin();
