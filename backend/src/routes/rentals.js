const router = require('express').Router();
const { v4: uuidv4 } = require('uuid');
const db = require('../db/database');
const auth = require('../middleware/auth');

// Tarih çakışması kontrolü
function hasConflict(vehicleId, startDate, endDate, excludeId = null) {
  const active = db.get('rentals')
    .filter(r => r.vehicle_id === vehicleId && r.status !== 'cancelled' && r.id !== excludeId)
    .value();
  return active.some(r => startDate < r.end_date && endDate > r.start_date);
}

// Kiralama listesi
router.get('/', auth, (req, res) => {
  const { status, vehicle_id } = req.query;
  let list = db.get('rentals').filter({ gallery_id: req.gallery.id }).value();
  if (status) list = list.filter(r => r.status === status);
  if (vehicle_id) list = list.filter(r => r.vehicle_id === vehicle_id);

  const enriched = list.map(r => ({
    ...r,
    vehicle: db.get('vehicles').find({ id: r.vehicle_id }).value(),
    customer: r.customer_id ? db.get('customers').find({ id: r.customer_id }).value() : null
  }));
  res.json(enriched.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)));
});

// Araç müsaitlik kontrolü
router.get('/availability/:vehicleId', auth, (req, res) => {
  const { start_date, end_date } = req.query;
  if (!start_date || !end_date) return res.status(400).json({ error: 'Tarih aralığı gerekli' });
  const conflict = hasConflict(req.params.vehicleId, start_date, end_date);
  res.json({ available: !conflict });
});

// Araç için tüm rezervasyonları getir (takvim için)
router.get('/calendar/:vehicleId', auth, (req, res) => {
  const rentals = db.get('rentals')
    .filter({ vehicle_id: req.params.vehicleId, gallery_id: req.gallery.id })
    .filter(r => r.status !== 'cancelled')
    .value();
  res.json(rentals);
});

// Kiralama oluştur
router.post('/', auth, (req, res) => {
  const {
    vehicle_id, customer_id, start_date, end_date,
    daily_price, deposit, pickup_km, notes
  } = req.body;

  if (!vehicle_id || !start_date || !end_date || !daily_price)
    return res.status(400).json({ error: 'Araç, tarih aralığı ve günlük fiyat zorunlu' });

  if (start_date >= end_date)
    return res.status(400).json({ error: 'Bitiş tarihi başlangıçtan sonra olmalı' });

  const vehicle = db.get('vehicles').find({ id: vehicle_id, gallery_id: req.gallery.id }).value();
  if (!vehicle) return res.status(404).json({ error: 'Araç bulunamadı' });

  if (hasConflict(vehicle_id, start_date, end_date))
    return res.status(409).json({ error: 'Bu tarih aralığında araç müsait değil' });

  const days = Math.ceil((new Date(end_date) - new Date(start_date)) / (1000 * 60 * 60 * 24));
  const total_price = days * parseFloat(daily_price);

  const rental = {
    id: uuidv4(),
    gallery_id: req.gallery.id,
    vehicle_id,
    customer_id: customer_id || null,
    start_date,
    end_date,
    days,
    daily_price: parseFloat(daily_price),
    total_price,
    deposit: parseFloat(deposit) || 0,
    pickup_km: parseInt(pickup_km) || 0,
    return_km: null,
    status: 'active',
    damage_note: null,
    notes: notes || null,
    created_at: new Date().toISOString()
  };

  db.get('rentals').push(rental).write();

  // Aracı "kiralandı" olarak işaretle
  db.get('vehicles').find({ id: vehicle_id }).assign({ status: 'rented' }).write();

  res.status(201).json({
    ...rental,
    vehicle,
    customer: customer_id ? db.get('customers').find({ id: customer_id }).value() : null
  });
});

// Kiralama güncelle (iade, hasar notu vb.)
router.put('/:id', auth, (req, res) => {
  const rental = db.get('rentals').find({ id: req.params.id, gallery_id: req.gallery.id }).value();
  if (!rental) return res.status(404).json({ error: 'Kiralama bulunamadı' });

  const { return_km, damage_note, status, notes, end_date, daily_price } = req.body;

  const updated = {
    ...rental,
    return_km: return_km !== undefined ? parseInt(return_km) : rental.return_km,
    damage_note: damage_note !== undefined ? damage_note : rental.damage_note,
    status: status || rental.status,
    notes: notes !== undefined ? notes : rental.notes,
    end_date: end_date || rental.end_date,
    updated_at: new Date().toISOString()
  };

  // Fiyatı yeniden hesapla
  if (end_date || daily_price) {
    const d = parseFloat(daily_price || rental.daily_price);
    const days = Math.ceil((new Date(updated.end_date) - new Date(updated.start_date)) / (1000 * 60 * 60 * 24));
    updated.days = days;
    updated.daily_price = d;
    updated.total_price = days * d;
  }

  db.get('rentals').find({ id: req.params.id }).assign(updated).write();

  // İade edildi → aracı müsait yap
  if (status === 'returned') {
    db.get('vehicles').find({ id: rental.vehicle_id }).assign({ status: 'available' }).write();
  }

  res.json(updated);
});

// Kiralama iptal
router.delete('/:id', auth, (req, res) => {
  const rental = db.get('rentals').find({ id: req.params.id, gallery_id: req.gallery.id }).value();
  if (!rental) return res.status(404).json({ error: 'Kiralama bulunamadı' });

  db.get('rentals').find({ id: req.params.id }).assign({ status: 'cancelled' }).write();

  // Aktif başka kiralama yoksa aracı müsait yap
  const activeRentals = db.get('rentals')
    .filter({ vehicle_id: rental.vehicle_id, status: 'active' })
    .value();
  if (activeRentals.length === 0) {
    db.get('vehicles').find({ id: rental.vehicle_id }).assign({ status: 'available' }).write();
  }

  res.json({ message: 'Kiralama iptal edildi' });
});

// Gelir özeti
router.get('/stats/summary', auth, (req, res) => {
  const rentals = db.get('rentals').filter({ gallery_id: req.gallery.id }).value();
  const active = rentals.filter(r => r.status === 'active');
  const returned = rentals.filter(r => r.status === 'returned');
  const totalRevenue = returned.reduce((s, r) => s + r.total_price, 0);
  const totalDeposit = active.reduce((s, r) => s + r.deposit, 0);

  res.json({
    total_rentals: rentals.filter(r => r.status !== 'cancelled').length,
    active_rentals: active.length,
    returned_rentals: returned.length,
    total_revenue: totalRevenue,
    pending_deposit: totalDeposit
  });
});

module.exports = router;
