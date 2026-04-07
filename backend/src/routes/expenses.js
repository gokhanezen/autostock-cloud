// Araç masraf takibi (alış fiyatı + ekstra masraflar)
const router = require('express').Router();
const { v4: uuidv4 } = require('uuid');
const db = require('../db/database');
const auth = require('../middleware/auth');

// Araç masraflarını getir
router.get('/vehicle/:vehicleId', auth, (req, res) => {
  const vehicle = db.get('vehicles').find({ id: req.params.vehicleId, gallery_id: req.gallery.id }).value();
  if (!vehicle) return res.status(404).json({ error: 'Araç bulunamadı' });

  const expenses = db.get('expenses').filter({ vehicle_id: req.params.vehicleId }).value();
  const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
  const purchasePrice = vehicle.purchase_price || 0;
  const totalCost = purchasePrice + totalExpenses;
  const profit = vehicle.status === 'sold'
    ? (vehicle.sale_price || vehicle.price) - totalCost
    : vehicle.price - totalCost;

  res.json({ vehicle, expenses, purchasePrice, totalExpenses, totalCost, profit });
});

// Alış fiyatını güncelle
router.put('/vehicle/:vehicleId/purchase', auth, (req, res) => {
  const { purchase_price } = req.body;
  const vehicle = db.get('vehicles').find({ id: req.params.vehicleId, gallery_id: req.gallery.id }).value();
  if (!vehicle) return res.status(404).json({ error: 'Araç bulunamadı' });
  db.get('vehicles').find({ id: req.params.vehicleId }).assign({ purchase_price: parseFloat(purchase_price) || 0 }).write();
  res.json({ success: true });
});

// Masraf ekle
router.post('/vehicle/:vehicleId', auth, (req, res) => {
  const { label, amount, date } = req.body;
  if (!label || !amount) return res.status(400).json({ error: 'Açıklama ve tutar zorunlu' });
  const vehicle = db.get('vehicles').find({ id: req.params.vehicleId, gallery_id: req.gallery.id }).value();
  if (!vehicle) return res.status(404).json({ error: 'Araç bulunamadı' });

  const expense = {
    id: uuidv4(),
    vehicle_id: req.params.vehicleId,
    gallery_id: req.gallery.id,
    label,
    amount: parseFloat(amount),
    date: date || new Date().toISOString().split('T')[0],
    created_at: new Date().toISOString()
  };
  db.get('expenses').push(expense).write();
  res.status(201).json(expense);
});

// Masraf sil
router.delete('/:id', auth, (req, res) => {
  const e = db.get('expenses').find({ id: req.params.id, gallery_id: req.gallery.id }).value();
  if (!e) return res.status(404).json({ error: 'Masraf bulunamadı' });
  db.get('expenses').remove({ id: req.params.id }).write();
  res.json({ message: 'Masraf silindi' });
});

module.exports = router;
