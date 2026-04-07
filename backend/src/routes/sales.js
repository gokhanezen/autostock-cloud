// Araç satış geçmişi
const router = require('express').Router();
const { v4: uuidv4 } = require('uuid');
const db = require('../db/database');
const auth = require('../middleware/auth');

// Satış geçmişi listesi
router.get('/', auth, (req, res) => {
  const sales = db.get('sales').filter({ gallery_id: req.gallery.id }).value();
  const enriched = sales.map(s => {
    const vehicle = db.get('vehicles').find({ id: s.vehicle_id }).value();
    const customer = s.customer_id ? db.get('customers').find({ id: s.customer_id }).value() : null;
    const expenses = db.get('expenses').filter({ vehicle_id: s.vehicle_id }).value();
    const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
    const purchasePrice = vehicle?.purchase_price || 0;
    const profit = s.sale_price - purchasePrice - totalExpenses;
    return { ...s, vehicle, customer, profit, totalCost: purchasePrice + totalExpenses };
  });
  res.json(enriched.sort((a, b) => new Date(b.sold_at) - new Date(a.sold_at)));
});

// Araç sat
router.post('/', auth, (req, res) => {
  const { vehicle_id, customer_id, sale_price, note } = req.body;
  if (!vehicle_id || !sale_price) return res.status(400).json({ error: 'Araç ve satış fiyatı zorunlu' });

  const vehicle = db.get('vehicles').find({ id: vehicle_id, gallery_id: req.gallery.id }).value();
  if (!vehicle) return res.status(404).json({ error: 'Araç bulunamadı' });

  const sale = {
    id: uuidv4(),
    gallery_id: req.gallery.id,
    vehicle_id,
    customer_id: customer_id || null,
    sale_price: parseFloat(sale_price),
    note: note || null,
    sold_at: new Date().toISOString()
  };
  db.get('sales').push(sale).write();

  // Aracı "satıldı" olarak işaretle
  db.get('vehicles').find({ id: vehicle_id }).assign({
    status: 'sold',
    sale_price: parseFloat(sale_price),
    sold_at: new Date().toISOString()
  }).write();

  // İlgilenen müşterilere bildirim oluştur
  const interests = db.get('customer_interests').filter({ vehicle_id }).value();
  interests.forEach(interest => {
    if (interest.customer_id !== customer_id) {
      const customer = db.get('customers').find({ id: interest.customer_id }).value();
      if (customer?.phone) {
        db.get('notifications').push({
          id: uuidv4(),
          gallery_id: req.gallery.id,
          customer_id: interest.customer_id,
          vehicle_id,
          type: 'sold_interest',
          message: `${vehicle.brand} ${vehicle.model} ${vehicle.year} satıldı.`,
          sent: false,
          created_at: new Date().toISOString()
        }).write();
      }
    }
  });

  res.status(201).json(sale);
});

module.exports = router;
