# 🚗 AutoStock Cloud

Galeriler için araç stok ve ilan yönetimi SaaS platformu.

## Hızlı Başlangıç (Docker)

```bash
cd autostock-cloud
docker-compose up -d
# Veritabanı migration
docker-compose exec backend node src/db/migrate.js
```

Uygulama: http://localhost:3000

---

## Manuel Kurulum

### Backend

```bash
cd backend
cp .env.example .env
# .env dosyasını düzenle (DATABASE_URL, JWT_SECRET)
npm install
node src/db/migrate.js
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

---

## API Endpoints

| Method | Endpoint | Açıklama |
|--------|----------|----------|
| POST | /api/auth/register | Galeri kaydı |
| POST | /api/auth/login | Giriş |
| GET | /api/dashboard | İstatistikler |
| GET | /api/vehicles | Araç listesi |
| POST | /api/vehicles | Araç ekle |
| PUT | /api/vehicles/:id | Araç güncelle |
| DELETE | /api/vehicles/:id | Araç sil |
| GET | /api/vehicles/:id/share | WhatsApp paylaşım linki |
| GET | /api/customers | Müşteri listesi |
| POST | /api/customers | Müşteri ekle |
| PUT | /api/customers/:id | Müşteri güncelle |
| DELETE | /api/customers/:id | Müşteri sil |

## V1 Özellikler
- ✅ Galeri kaydı ve JWT auth
- ✅ Araç ekleme/düzenleme/silme (fotoğraf destekli)
- ✅ Stok listesi (filtre + arama)
- ✅ WhatsApp paylaşım butonu
- ✅ Müşteri CRM (basit)
- ✅ Dashboard istatistikleri
