// Excel / CSV export
const router = require('express').Router();
const db = require('../db/database');
const auth = require('../middleware/auth');

// CSV export (Excel'de açılır)
router.get('/vehicles/csv', auth, (req, res) => {
  const vehicles = db.get('vehicles').filter({ gallery_id: req.gallery.id }).value();

  const headers = ['Marka', 'Model', 'Yıl', 'KM', 'Fiyat', 'Para Birimi', 'Yakıt', 'Vites', 'Renk', 'Plaka', 'Durum', 'Alış Fiyatı', 'Eklenme Tarihi'];
  const rows = vehicles.map(v => [
    v.brand, v.model, v.year, v.mileage, v.price, v.currency,
    v.fuel_type || '', v.transmission || '', v.color || '', v.plate || '',
    v.status === 'available' ? 'Satılık' : v.status === 'sold' ? 'Satıldı' : 'Rezerve',
    v.purchase_price || '',
    new Date(v.created_at).toLocaleDateString('tr-TR')
  ]);

  const csv = [headers, ...rows]
    .map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\n');

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="arac-stoku.csv"');
  res.send('\uFEFF' + csv); // BOM for Turkish chars in Excel
});

// Satış geçmişi CSV
router.get('/sales/csv', auth, (req, res) => {
  const sales = db.get('sales').filter({ gallery_id: req.gallery.id }).value();

  const headers = ['Marka', 'Model', 'Yıl', 'Satış Fiyatı', 'Müşteri', 'Satış Tarihi', 'Not'];
  const rows = sales.map(s => {
    const v = db.get('vehicles').find({ id: s.vehicle_id }).value();
    const c = s.customer_id ? db.get('customers').find({ id: s.customer_id }).value() : null;
    return [
      v?.brand || '', v?.model || '', v?.year || '',
      s.sale_price, c?.name || 'Bilinmiyor',
      new Date(s.sold_at).toLocaleDateString('tr-TR'),
      s.note || ''
    ];
  });

  const csv = [headers, ...rows]
    .map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\n');

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="satis-gecmisi.csv"');
  res.send('\uFEFF' + csv);
});

module.exports = router;
