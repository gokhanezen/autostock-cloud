// Randevu / hatırlatma sistemi
const router = require('express').Router();
const { v4: uuidv4 } = require('uuid');
const db = require('../db/database');
const auth = require('../middleware/auth');

router.get('/', auth, (req, res) => {
  const list = db.get('appointments').filter({ gallery_id: req.gallery.id }).value();
  const enriched = list.map(a => ({
    ...a,
    customer: a.customer_id ? db.get('customers').find({ id: a.customer_id }).value() : null,
    vehicle: a.vehicle_id ? db.get('vehicles').find({ id: a.vehicle_id }).value() : null
  }));
  res.json(enriched.sort((a, b) => new Date(a.date) - new Date(b.date)));
});

router.post('/', auth, (req, res) => {
  const { title, date, time, customer_id, vehicle_id, note } = req.body;
  if (!title || !date) return res.status(400).json({ error: 'Başlık ve tarih zorunlu' });

  const appt = {
    id: uuidv4(),
    gallery_id: req.gallery.id,
    title,
    date,
    time: time || null,
    customer_id: customer_id || null,
    vehicle_id: vehicle_id || null,
    note: note || null,
    done: false,
    created_at: new Date().toISOString()
  };
  db.get('appointments').push(appt).write();
  res.status(201).json(appt);
});

router.put('/:id', auth, (req, res) => {
  const appt = db.get('appointments').find({ id: req.params.id, gallery_id: req.gallery.id }).value();
  if (!appt) return res.status(404).json({ error: 'Randevu bulunamadı' });
  const updated = { ...appt, ...req.body };
  db.get('appointments').find({ id: req.params.id }).assign(updated).write();
  res.json(updated);
});

router.delete('/:id', auth, (req, res) => {
  const appt = db.get('appointments').find({ id: req.params.id, gallery_id: req.gallery.id }).value();
  if (!appt) return res.status(404).json({ error: 'Randevu bulunamadı' });
  db.get('appointments').remove({ id: req.params.id }).write();
  res.json({ message: 'Silindi' });
});

module.exports = router;
