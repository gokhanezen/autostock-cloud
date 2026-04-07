// WhatsApp bildirim kuyruğu
const router = require('express').Router();
const db = require('../db/database');
const auth = require('../middleware/auth');

// Bekleyen bildirimleri listele
router.get('/', auth, (req, res) => {
  const list = db.get('notifications').filter({ gallery_id: req.gallery.id }).value();
  const enriched = list.map(n => ({
    ...n,
    customer: db.get('customers').find({ id: n.customer_id }).value(),
    vehicle: db.get('vehicles').find({ id: n.vehicle_id }).value()
  }));
  res.json(enriched.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)));
});

// WhatsApp linki oluştur ve gönderildi işaretle
router.post('/:id/send', auth, (req, res) => {
  const n = db.get('notifications').find({ id: req.params.id, gallery_id: req.gallery.id }).value();
  if (!n) return res.status(404).json({ error: 'Bildirim bulunamadı' });

  const customer = db.get('customers').find({ id: n.customer_id }).value();
  const vehicle = db.get('vehicles').find({ id: n.vehicle_id }).value();

  if (!customer?.phone) return res.status(400).json({ error: 'Müşteri telefon numarası yok' });

  const text = `Merhaba ${customer.name}, ilgilendiğiniz ${vehicle?.brand} ${vehicle?.model} ${vehicle?.year} aracı satışa çıktı/güncellendi. Bilgi için bize ulaşın.`;
  const whatsappUrl = `https://wa.me/${customer.phone.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;

  db.get('notifications').find({ id: req.params.id }).assign({ sent: true, sent_at: new Date().toISOString() }).write();
  res.json({ whatsappUrl, text });
});

// Bildirimi sil
router.delete('/:id', auth, (req, res) => {
  db.get('notifications').remove({ id: req.params.id, gallery_id: req.gallery.id }).write();
  res.json({ message: 'Silindi' });
});

module.exports = router;
