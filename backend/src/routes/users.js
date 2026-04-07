// Çoklu kullanıcı — galeri personeli
const router = require('express').Router();
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');
const db = require('../db/database');
const auth = require('../middleware/auth');

const ROLES = ['admin', 'staff']; // admin: tam yetki, staff: araç/müşteri ekleyebilir, silemez

// Kullanıcı listesi
router.get('/', auth, (req, res) => {
  const users = db.get('users').filter({ gallery_id: req.gallery.id }).value();
  res.json(users.map(({ password, ...u }) => u));
});

// Kullanıcı ekle
router.post('/', auth, async (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: 'Ad, email ve şifre zorunlu' });
  if (role && !ROLES.includes(role)) return res.status(400).json({ error: 'Geçersiz rol' });

  const exists = db.get('users').find({ email, gallery_id: req.gallery.id }).value();
  if (exists) return res.status(409).json({ error: 'Bu email zaten kayıtlı' });

  const hashed = await bcrypt.hash(password, 10);
  const user = {
    id: uuidv4(),
    gallery_id: req.gallery.id,
    name,
    email,
    password: hashed,
    role: role || 'staff',
    created_at: new Date().toISOString()
  };
  db.get('users').push(user).write();
  const { password: _, ...safe } = user;
  res.status(201).json(safe);
});

// Kullanıcı güncelle (rol değiştir)
router.put('/:id', auth, (req, res) => {
  const { name, role } = req.body;
  const user = db.get('users').find({ id: req.params.id, gallery_id: req.gallery.id }).value();
  if (!user) return res.status(404).json({ error: 'Kullanıcı bulunamadı' });
  db.get('users').find({ id: req.params.id }).assign({ name: name || user.name, role: role || user.role }).write();
  const updated = db.get('users').find({ id: req.params.id }).value();
  const { password, ...safe } = updated;
  res.json(safe);
});

// Kullanıcı sil
router.delete('/:id', auth, (req, res) => {
  const user = db.get('users').find({ id: req.params.id, gallery_id: req.gallery.id }).value();
  if (!user) return res.status(404).json({ error: 'Kullanıcı bulunamadı' });
  db.get('users').remove({ id: req.params.id }).write();
  res.json({ message: 'Kullanıcı silindi' });
});

module.exports = router;
