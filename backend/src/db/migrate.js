require('dotenv').config();
const db = require('./database');
console.log('✅ Veritabanı hazır:', db.get('galleries').value().length, 'galeri kayıtlı');
