const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db/database');

const ADMIN_SECRET = process.env.ADMIN_JWT_SECRET || 'admin_super_secret_2024';

// Admin auth middleware
function adminAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) return res.status(401).json({ error: 'Yetkisiz' });
  try {
    req.admin = jwt.verify(header.split(' ')[1], ADMIN_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Geçersiz token' });
  }
}

// ── AUTH ──────────────────────────────────────────────

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const admin = db.get('admins').find({ email }).value();
  if (!admin || !(await bcrypt.compare(password, admin.password))) {
    return res.status(401).json({ error: 'Email veya şifre hatalı' });
  }
  const token = jwt.sign({ id: admin.id, email: admin.email }, ADMIN_SECRET, { expiresIn: '24h' });
  const { password: _, ...safe } = admin;
  res.json({ token, admin: safe });
});

router.get('/me', adminAuth, (req, res) => {
  const admin = db.get('admins').find({ id: req.admin.id }).value();
  if (!admin) return res.status(404).json({ error: 'Admin bulunamadı' });
  const { password: _, ...safe } = admin;
  res.json(safe);
});

router.put('/password', adminAuth, async (req, res) => {
  const { current_password, new_password } = req.body;
  const admin = db.get('admins').find({ id: req.admin.id }).value();
  if (!(await bcrypt.compare(current_password, admin.password))) {
    return res.status(400).json({ error: 'Mevcut şifre hatalı' });
  }
  const hashed = await bcrypt.hash(new_password, 10);
  db.get('admins').find({ id: req.admin.id }).assign({ password: hashed }).write();
  res.json({ message: 'Şifre güncellendi' });
});

// ── DASHBOARD ─────────────────────────────────────────

router.get('/stats', adminAuth, (req, res) => {
  const galleries = db.get('galleries').value();
  const vehicles = db.get('vehicles').value();
  const customers = db.get('customers').value();
  const sales = db.get('sales').value();
  const rentals = db.get('rentals').value();

  const galleryCount = galleries.length;
  const rentacarCount = galleries.filter(g => g.business_type === 'rentacar').length;
  const totalVehicles = vehicles.length;
  const totalCustomers = customers.length;
  const totalSalesRevenue = sales.reduce((s, sale) => s + (sale.sale_price || 0), 0);
  const totalRentalRevenue = rentals.filter(r => r.status === 'returned').reduce((s, r) => s + (r.total_price || 0), 0);

  // Son 6 ay kayıt trendi
  const months = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = d.toLocaleDateString('tr-TR', { month: 'short', year: '2-digit' });
    months.push({
      month: label,
      galleries: galleries.filter(g => g.created_at?.startsWith(key)).length,
      vehicles: vehicles.filter(v => v.created_at?.startsWith(key)).length,
    });
  }

  // Son kayıtlar
  const recentGalleries = [...galleries]
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 5)
    .map(({ password, ...g }) => ({
      ...g,
      vehicle_count: vehicles.filter(v => v.gallery_id === g.id).length,
      customer_count: customers.filter(c => c.gallery_id === g.id).length,
    }));

  res.json({
    totals: {
      galleries: galleryCount,
      rentacars: rentacarCount,
      vehicles: totalVehicles,
      customers: totalCustomers,
      sales_revenue: totalSalesRevenue,
      rental_revenue: totalRentalRevenue,
      total_revenue: totalSalesRevenue + totalRentalRevenue,
    },
    monthly_trend: months,
    recent_galleries: recentGalleries,
  });
});

// ── GALERİLER ─────────────────────────────────────────

router.get('/galleries', adminAuth, (req, res) => {
  const { search, type, sort = 'newest' } = req.query;
  const vehicles = db.get('vehicles').value();
  const customers = db.get('customers').value();
  const sales = db.get('sales').value();

  let list = db.get('galleries').value().map(({ password, ...g }) => ({
    ...g,
    vehicle_count: vehicles.filter(v => v.gallery_id === g.id).length,
    customer_count: customers.filter(c => c.gallery_id === g.id).length,
    sales_count: sales.filter(s => s.gallery_id === g.id).length,
    total_revenue: sales.filter(s => s.gallery_id === g.id).reduce((sum, s) => sum + (s.sale_price || 0), 0),
  }));

  if (search) {
    const s = search.toLowerCase();
    list = list.filter(g => g.name?.toLowerCase().includes(s) || g.email?.toLowerCase().includes(s));
  }
  if (type) list = list.filter(g => g.business_type === type);

  if (sort === 'newest') list.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  else if (sort === 'oldest') list.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
  else if (sort === 'vehicles') list.sort((a, b) => b.vehicle_count - a.vehicle_count);
  else if (sort === 'revenue') list.sort((a, b) => b.total_revenue - a.total_revenue);

  res.json(list);
});

router.get('/galleries/:id', adminAuth, (req, res) => {
  const gallery = db.get('galleries').find({ id: req.params.id }).value();
  if (!gallery) return res.status(404).json({ error: 'Galeri bulunamadı' });

  const vehicles = db.get('vehicles').filter({ gallery_id: req.params.id }).value();
  const customers = db.get('customers').filter({ gallery_id: req.params.id }).value();
  const sales = db.get('sales').filter({ gallery_id: req.params.id }).value();
  const rentals = db.get('rentals').filter({ gallery_id: req.params.id }).value();
  const appointments = db.get('appointments').filter({ gallery_id: req.params.id }).value();

  const { password, ...safeGallery } = gallery;
  res.json({
    gallery: safeGallery,
    stats: {
      vehicles: vehicles.length,
      available_vehicles: vehicles.filter(v => v.status === 'available').length,
      sold_vehicles: vehicles.filter(v => v.status === 'sold').length,
      customers: customers.length,
      sales: sales.length,
      total_revenue: sales.reduce((s, sale) => s + (sale.sale_price || 0), 0),
      rentals: rentals.length,
      active_rentals: rentals.filter(r => r.status === 'active').length,
      appointments: appointments.length,
    },
    recent_vehicles: vehicles.slice(0, 5),
    recent_sales: sales.slice(0, 5).map(s => ({
      ...s,
      vehicle: vehicles.find(v => v.id === s.vehicle_id),
      customer: customers.find(c => c.id === s.customer_id),
    })),
  });
});

// Galeri dondur/aktif et
router.put('/galleries/:id/status', adminAuth, (req, res) => {
  const { status } = req.body; // 'active' | 'suspended'
  const gallery = db.get('galleries').find({ id: req.params.id }).value();
  if (!gallery) return res.status(404).json({ error: 'Galeri bulunamadı' });
  db.get('galleries').find({ id: req.params.id }).assign({ status, updated_at: new Date().toISOString() }).write();
  res.json({ message: status === 'suspended' ? 'Galeri donduruldu' : 'Galeri aktif edildi' });
});

// Galeri sil
router.delete('/galleries/:id', adminAuth, (req, res) => {
  const gallery = db.get('galleries').find({ id: req.params.id }).value();
  if (!gallery) return res.status(404).json({ error: 'Galeri bulunamadı' });

  // Cascade delete
  db.get('vehicles').remove({ gallery_id: req.params.id }).write();
  db.get('customers').remove({ gallery_id: req.params.id }).write();
  db.get('sales').remove({ gallery_id: req.params.id }).write();
  db.get('rentals').remove({ gallery_id: req.params.id }).write();
  db.get('appointments').remove({ gallery_id: req.params.id }).write();
  db.get('notifications').remove({ gallery_id: req.params.id }).write();
  db.get('galleries').remove({ id: req.params.id }).write();

  res.json({ message: 'Galeri ve tüm verileri silindi' });
});

// Galeri planını güncelle (admin)
router.put('/galleries/:id/plan', adminAuth, (req, res) => {
  const { plan } = req.body;
  const gallery = db.get('galleries').find({ id: req.params.id }).value();
  if (!gallery) return res.status(404).json({ error: 'Galeri bulunamadı' });
  db.get('galleries').find({ id: req.params.id }).assign({ plan: plan || 'free', plan_updated_at: new Date().toISOString() }).write();
  res.json({ message: `Plan ${plan} olarak güncellendi` });
});

// Admin notu ekle
router.post('/galleries/:id/note', adminAuth, (req, res) => {
  const { note } = req.body;
  db.get('galleries').find({ id: req.params.id }).assign({ admin_note: note }).write();
  res.json({ message: 'Not kaydedildi' });
});

module.exports = { router, adminAuth };
