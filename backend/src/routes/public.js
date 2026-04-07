// Herkese açık galeri sayfası
const router = require('express').Router();
const db = require('../db/database');

// Galeri slug'ına göre profil + araçlar
router.get('/gallery/:slug', (req, res) => {
  const gallery = db.get('galleries').find(g =>
    g.slug === req.params.slug || g.id === req.params.slug
  ).value();

  if (!gallery) return res.status(404).json({ error: 'Galeri bulunamadı' });

  const vehicles = db.get('vehicles')
    .filter({ gallery_id: gallery.id, status: 'available' })
    .value()
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

  const { password, ...safeGallery } = gallery;
  res.json({ gallery: safeGallery, vehicles });
});

module.exports = router;
