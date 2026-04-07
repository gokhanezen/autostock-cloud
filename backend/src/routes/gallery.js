const router = require('express').Router();
const db = require('../db/database');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');

// Galeri profili getir
router.get('/profile', auth, (req, res) => {
  const gallery = db.get('galleries').find({ id: req.gallery.id }).value();
  if (!gallery) return res.status(404).json({ error: 'Galeri bulunamadı' });
  const { password, ...safe } = gallery;
  res.json(safe);
});

// Galeri profili güncelle
router.put('/profile', auth, (req, res) => {
  const { name, phone, address, website, instagram, facebook, whatsapp, description, slug } = req.body;
  const gallery = db.get('galleries').find({ id: req.gallery.id }).value();
  if (!gallery) return res.status(404).json({ error: 'Galeri bulunamadı' });

  // Slug benzersizlik kontrolü
  if (slug && slug !== gallery.slug) {
    const exists = db.get('galleries').find(g => g.slug === slug && g.id !== req.gallery.id).value();
    if (exists) return res.status(409).json({ error: 'Bu slug zaten kullanımda' });
  }

  const updated = {
    ...gallery,
    name: name || gallery.name,
    phone: phone || gallery.phone,
    address: address || gallery.address,
    website: website || null,
    instagram: instagram || null,
    facebook: facebook || null,
    whatsapp: whatsapp || null,
    description: description || null,
    slug: slug || gallery.slug || null,
    updated_at: new Date().toISOString()
  };
  db.get('galleries').find({ id: req.gallery.id }).assign(updated).write();
  const { password, ...safe } = updated;
  res.json(safe);
});

// Logo yükle
router.post('/logo', auth, upload.single('logo'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Dosya gerekli' });
  const url = `/uploads/${req.file.filename}`;
  db.get('galleries').find({ id: req.gallery.id }).assign({ logo: url }).write();
  res.json({ logo: url });
});

// Kapak fotoğrafı yükle
router.post('/cover', auth, upload.single('cover'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Dosya gerekli' });
  const url = `/uploads/${req.file.filename}`;
  db.get('galleries').find({ id: req.gallery.id }).assign({ cover: url }).write();
  res.json({ cover: url });
});

module.exports = router;
