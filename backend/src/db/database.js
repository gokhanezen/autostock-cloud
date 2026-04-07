const low = require('lowdb');
const FileSync = require('lowdb/adapters/FileSync');
const path = require('path');
const fs = require('fs');

const dataDir = path.resolve(process.env.DB_PATH || './data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const adapter = new FileSync(path.join(dataDir, 'autostock.json'));
const db = low(adapter);

// Varsayılan yapı
db.defaults({
  galleries: [],
  vehicles: [],
  customers: [],
  customer_interests: [],
  expenses: [],
  sales: [],
  appointments: [],
  users: [],
  notifications: [],
  rentals: [],
  admins: [],
  inquiries: []
}).write();

// Varsayılan admin hesabı oluştur
const bcrypt = require('bcryptjs');
if (db.get('admins').value().length === 0) {
  db.get('admins').push({
    id: 'admin-1',
    email: 'admin@autostock.app',
    password: bcrypt.hashSync('admin123', 10),
    name: 'Super Admin',
    created_at: new Date().toISOString()
  }).write();
  console.log('✅ Varsayılan admin oluşturuldu: admin@autostock.app / admin123');
}

module.exports = db;
