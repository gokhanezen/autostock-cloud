const router = require('express').Router();
const { v4: uuidv4 } = require('uuid');
const db = require('../db/database');
const auth = require('../middleware/auth');

router.get('/', auth, (req, res) => {
  const { search } = req.query;
  let list = db.get('customers').filter({ gallery_id: req.gallery.id }).value();
  if (search) {
    const s = search.toLowerCase();
    list = list.filter(c => c.name.toLowerCase().includes(s) || (c.phone || '').includes(s));
  }
  res.json(list.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)));
});

router.post('/', auth, (req, res) => {
  const { name, phone, email, notes } = req.body;
  if (!name) return res.status(400).json({ error: 'İsim zorunlu' });
  const customer = { id: uuidv4(), gallery_id: req.gallery.id, name, phone: phone || null, email: email || null, notes: notes || null, created_at: new Date().toISOString() };
  db.get('customers').push(customer).write();
  res.status(201).json(customer);
});

router.put('/:id', auth, (req, res) => {
  const { name, phone, email, notes } = req.body;
  const c = db.get('customers').find({ id: req.params.id, gallery_id: req.gallery.id }).value();
  if (!c) return res.status(404).json({ error: 'Müşteri bulunamadı' });
  const updated = { ...c, name, phone: phone || null, email: email || null, notes: notes || null };
  db.get('customers').find({ id: req.params.id }).assign(updated).write();
  res.json(updated);
});

router.delete('/:id', auth, (req, res) => {
  const c = db.get('customers').find({ id: req.params.id, gallery_id: req.gallery.id }).value();
  if (!c) return res.status(404).json({ error: 'Müşteri bulunamadı' });
  db.get('customers').remove({ id: req.params.id }).write();
  res.json({ message: 'Müşteri silindi' });
});

router.post('/:id/interests', auth, (req, res) => {
  const { vehicle_id, note } = req.body;
  const interest = { id: uuidv4(), customer_id: req.params.id, vehicle_id, note: note || null, created_at: new Date().toISOString() };
  db.get('customer_interests').push(interest).write();
  res.status(201).json(interest);
});

router.get('/:id/interests', auth, (req, res) => {
  const interests = db.get('customer_interests').filter({ customer_id: req.params.id }).value();
  const result = interests.map(i => {
    const v = db.get('vehicles').find({ id: i.vehicle_id }).value();
    return { ...i, brand: v?.brand, model: v?.model, year: v?.year, price: v?.price, currency: v?.currency };
  });
  res.json(result);
});

module.exports = router;
