const router = require('express').Router();
const { v4: uuidv4 } = require('uuid');
const db = require('../db/database');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/', auth, (req, res) => {
  const { status, search } = req.query;
  let list = db.get('vehicles').filter({ gallery_id: req.gallery.id }).value();
  if (status) list = list.filter(v => v.status === status);
  if (search) {
    const s = search.toLowerCase();
    list = list.filter(v =>
      v.brand.toLowerCase().includes(s) ||
      v.model.toLowerCase().includes(s) ||
      (v.plate || '').toLowerCase().includes(s)
    );
  }
  res.json(list.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)));
});

router.get('/:id', auth, (req, res) => {
  const v = db.get('vehicles').find({ id: req.params.id, gallery_id: req.gallery.id }).value();
  if (!v) return res.status(404).json({ error: 'Araç bulunamadı' });
  res.json(v);
});

router.post('/', auth, upload.array('photos', 10), (req, res) => {
  const { brand, model, year, mileage, price, currency, fuel_type, transmission, color, plate, description } = req.body;
  if (!brand || !model || !year || !price)
    return res.status(400).json({ error: 'Marka, model, yıl ve fiyat zorunlu' });

  // Plan kontrolü — ücretsiz planda max 10 araç
  const gallery = db.get('galleries').find({ id: req.gallery.id }).value();
  if (gallery?.plan !== 'premium') {
    const count = db.get('vehicles').filter({ gallery_id: req.gallery.id }).value().length;
    if (count >= 10) {
      return res.status(403).json({
        error: 'Ücretsiz planda maksimum 10 araç ekleyebilirsiniz.',
        upgrade_required: true
      });
    }
  }

  const photos = (req.files || []).map(f => `/uploads/${f.filename}`);
  const vehicle = {
    id: uuidv4(), gallery_id: req.gallery.id,
    brand, model, year: parseInt(year), mileage: parseInt(mileage) || 0,
    price: parseFloat(price), currency: currency || 'TRY',
    fuel_type: fuel_type || null, transmission: transmission || null,
    color: color || null, plate: plate || null, description: description || null,
    status: 'available', photos,
    created_at: new Date().toISOString(), updated_at: new Date().toISOString()
  };
  db.get('vehicles').push(vehicle).write();
  res.status(201).json(vehicle);
});

router.put('/:id', auth, upload.array('photos', 10), (req, res) => {
  const vehicle = db.get('vehicles').find({ id: req.params.id, gallery_id: req.gallery.id }).value();
  if (!vehicle) return res.status(404).json({ error: 'Araç bulunamadı' });

  const { brand, model, year, mileage, price, currency, fuel_type, transmission, color, plate, description, status, existing_photos } = req.body;
  const newPhotos = (req.files || []).map(f => `/uploads/${f.filename}`);
  const kept = existing_photos ? JSON.parse(existing_photos) : vehicle.photos;
  const photos = [...kept, ...newPhotos];

  const updated = {
    ...vehicle, brand, model, year: parseInt(year), mileage: parseInt(mileage) || 0,
    price: parseFloat(price), currency: currency || 'TRY',
    fuel_type: fuel_type || null, transmission: transmission || null,
    color: color || null, plate: plate || null, description: description || null,
    status: status || 'available', photos,
    updated_at: new Date().toISOString()
  };
  db.get('vehicles').find({ id: req.params.id }).assign(updated).write();
  res.json(updated);
});

router.delete('/:id', auth, (req, res) => {
  const v = db.get('vehicles').find({ id: req.params.id, gallery_id: req.gallery.id }).value();
  if (!v) return res.status(404).json({ error: 'Araç bulunamadı' });
  db.get('vehicles').remove({ id: req.params.id }).write();
  res.json({ message: 'Araç silindi' });
});

router.get('/:id/share', auth, (req, res) => {
  const v = db.get('vehicles').find({ id: req.params.id, gallery_id: req.gallery.id }).value();
  if (!v) return res.status(404).json({ error: 'Araç bulunamadı' });

  const text =
    `🚗 *${v.brand} ${v.model} ${v.year}*\n` +
    `💰 Fiyat: ${Number(v.price).toLocaleString('tr-TR')} ${v.currency}\n` +
    `📍 KM: ${Number(v.mileage).toLocaleString('tr-TR')}\n` +
    (v.fuel_type ? `⛽ Yakıt: ${v.fuel_type}\n` : '') +
    (v.transmission ? `⚙️ Vites: ${v.transmission}\n` : '') +
    (v.color ? `🎨 Renk: ${v.color}\n` : '') +
    (v.description ? `\n${v.description}\n` : '') +
    `\nBilgi için iletişime geçin.`;

  res.json({ text, whatsappUrl: `https://wa.me/?text=${encodeURIComponent(text)}` });
});

module.exports = router;
