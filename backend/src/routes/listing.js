const router = require('express').Router();
const db = require('../db/database');

// Public araç detay sayfası için veri
router.get('/:id', (req, res) => {
  const vehicle = db.get('vehicles').find({ id: req.params.id }).value();
  if (!vehicle || vehicle.status === 'sold') {
    return res.status(404).json({ error: 'İlan bulunamadı' });
  }

  const gallery = db.get('galleries').find({ id: vehicle.gallery_id }).value();
  const { password, ...safeGallery } = gallery || {};

  res.json({ vehicle, gallery: safeGallery });
});

// Müşteri talep formu — ilan sayfasından gelen lead
router.post('/:id/inquiry', (req, res) => {
  const { name, phone, message } = req.body;
  if (!name || !phone) return res.status(400).json({ error: 'Ad ve telefon zorunlu' });

  const vehicle = db.get('vehicles').find({ id: req.params.id }).value();
  if (!vehicle) return res.status(404).json({ error: 'İlan bulunamadı' });

  const { v4: uuidv4 } = require('uuid');
  const inquiry = {
    id: uuidv4(),
    vehicle_id: req.params.id,
    gallery_id: vehicle.gallery_id,
    name,
    phone,
    message: message || null,
    created_at: new Date().toISOString(),
    read: false
  };

  // Müşteri olarak kaydet (yoksa)
  const existing = db.get('customers').find({ gallery_id: vehicle.gallery_id, phone }).value();
  if (!existing) {
    db.get('customers').push({
      id: uuidv4(),
      gallery_id: vehicle.gallery_id,
      name,
      phone,
      email: null,
      notes: `İlan talebi: ${vehicle.brand} ${vehicle.model} ${vehicle.year}`,
      created_at: new Date().toISOString()
    }).write();
  }

  // Bildirim oluştur
  if (!db.get('inquiries').value()) db.set('inquiries', []).write();
  db.get('inquiries').push(inquiry).write();

  // Galeri bildirimlerine ekle
  db.get('notifications').push({
    id: uuidv4(),
    gallery_id: vehicle.gallery_id,
    vehicle_id: req.params.id,
    type: 'inquiry',
    message: `${name} (${phone}) aracınızla ilgileniyor: ${vehicle.brand} ${vehicle.model} ${vehicle.year}`,
    sent: false,
    created_at: new Date().toISOString()
  }).write();

  res.status(201).json({ message: 'Talebiniz iletildi' });
});

module.exports = router;
