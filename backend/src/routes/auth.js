const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const db = require('../db/database');

router.post('/register', async (req, res) => {
  const { name, email, password, phone, address } = req.body;
  if (!name || !email || !password)
    return res.status(400).json({ error: 'Ad, email ve şifre zorunlu' });

  const exists = db.get('galleries').find({ email }).value();
  if (exists) return res.status(409).json({ error: 'Bu email zaten kayıtlı' });

  try {
    const hashed = await bcrypt.hash(password, 10);
    const gallery = {
      id: uuidv4(), name, email, password: hashed,
      phone: phone || null, address: address || null,
      business_type: req.body.business_type || 'gallery',
      created_at: new Date().toISOString()
    };
    db.get('galleries').push(gallery).write();

    const token = jwt.sign({ id: gallery.id, email: gallery.email }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
    const { password: _, ...safe } = gallery;
    res.status(201).json({ token, gallery: safe });
  } catch {
    res.status(500).json({ error: 'Sunucu hatası' });
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email ve şifre zorunlu' });

  const gallery = db.get('galleries').find({ email }).value();
  if (!gallery || !(await bcrypt.compare(password, gallery.password)))
    return res.status(401).json({ error: 'Email veya şifre hatalı' });

  const token = jwt.sign({ id: gallery.id, email: gallery.email }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
  const { password: _, ...safe } = gallery;
  res.json({ token, gallery: safe });
});

module.exports = router;
