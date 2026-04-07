import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { X, Upload } from 'lucide-react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const FUEL_TYPES = ['Benzin', 'Dizel', 'LPG', 'Hibrit', 'Elektrik'];
const TRANSMISSIONS = ['Manuel', 'Otomatik', 'Yarı Otomatik'];

export default function VehicleForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { gallery } = useAuth();
  const isRentaCar = gallery?.business_type === 'rentacar';
  const isEdit = Boolean(id);

  const [form, setForm] = useState({
    brand: '', model: '', year: new Date().getFullYear(), mileage: '',
    price: '', currency: 'TRY', fuel_type: '', transmission: '',
    color: '', plate: '', description: '', status: 'available',
    daily_price: '', weekly_price: '', monthly_price: '', min_rental_days: 1
  });
  const [existingPhotos, setExistingPhotos] = useState([]);
  const [newFiles, setNewFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isEdit) {
      api.get(`/vehicles/${id}`).then(({ data }) => {
        const { photos, ...rest } = data;
        setForm(rest);
        setExistingPhotos(photos || []);
      }).catch(() => toast.error('Araç bulunamadı'));
    }
  }, [id]);

  const handleFiles = (e) => {
    const files = Array.from(e.target.files);
    setNewFiles(prev => [...prev, ...files]);
    const urls = files.map(f => URL.createObjectURL(f));
    setPreviews(prev => [...prev, ...urls]);
  };

  const removeExisting = (idx) => setExistingPhotos(prev => prev.filter((_, i) => i !== idx));
  const removeNew = (idx) => {
    setNewFiles(prev => prev.filter((_, i) => i !== idx));
    setPreviews(prev => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      fd.append('existing_photos', JSON.stringify(existingPhotos));
      newFiles.forEach(f => fd.append('photos', f));

      if (isEdit) {
        await api.put(`/vehicles/${id}`, fd);
        toast.success('Araç güncellendi');
      } else {
        await api.post('/vehicles', fd);
        toast.success('Araç eklendi');
      }
      navigate('/vehicles');
    } catch (err) {
      if (err.response?.data?.upgrade_required) {
        toast.error('Ücretsiz planda maksimum 10 araç ekleyebilirsiniz. Premium\'a geçin.');
      } else {
        toast.error(err.response?.data?.error || 'İşlem başarısız');
      }
    } finally {
      setLoading(false);
    }
  };

  const set = (k) => (e) => setForm(prev => ({ ...prev, [k]: e.target.value }));

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-900 mb-8">{isEdit ? 'Araç Düzenle' : 'Yeni Araç Ekle'}</h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Temel Bilgiler */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Temel Bilgiler</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Marka *</label>
              <input required value={form.brand} onChange={set('brand')} placeholder="Toyota"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Model *</label>
              <input required value={form.model} onChange={set('model')} placeholder="Corolla"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Yıl *</label>
              <input required type="number" value={form.year} onChange={set('year')} min="1900" max="2030"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">KM</label>
              <input type="number" value={form.mileage} onChange={set('mileage')} placeholder="0"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Fiyat *</label>
              <input required type="number" value={form.price} onChange={set('price')} placeholder="500000"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Para Birimi</label>
              <select value={form.currency} onChange={set('currency')}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="TRY">TRY ₺</option>
                <option value="USD">USD $</option>
                <option value="EUR">EUR €</option>
                <option value="GBP">GBP £</option>
              </select>
            </div>
          </div>
        </div>

        {/* Detaylar */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Detaylar</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Yakıt Tipi</label>
              <select value={form.fuel_type} onChange={set('fuel_type')}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="">Seçin</option>
                {FUEL_TYPES.map(f => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Vites</label>
              <select value={form.transmission} onChange={set('transmission')}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="">Seçin</option>
                {TRANSMISSIONS.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Renk</label>
              <input value={form.color} onChange={set('color')} placeholder="Beyaz"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Plaka</label>
              <input value={form.plate} onChange={set('plate')} placeholder="34 ABC 123"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            {isEdit && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Durum</label>
                <select value={form.status} onChange={set('status')}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="available">Satılık</option>
                  <option value="reserved">Rezerve</option>
                  <option value="sold">Satıldı</option>
                </select>
              </div>
            )}
          </div>
          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">Açıklama</label>
            <textarea value={form.description} onChange={set('description')} rows={3} placeholder="Araç hakkında ek bilgi..."
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
          </div>
        </div>

        {/* Rent a Car Fiyatları */}
        {isRentaCar && (
          <div className="bg-white rounded-2xl border border-gray-200 p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Kiralama Fiyatları</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Günlük Fiyat (₺)</label>
                <input type="number" value={form.daily_price} onChange={set('daily_price')} placeholder="0"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Haftalık Fiyat (₺)</label>
                <input type="number" value={form.weekly_price} onChange={set('weekly_price')} placeholder="0"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Aylık Fiyat (₺)</label>
                <input type="number" value={form.monthly_price} onChange={set('monthly_price')} placeholder="0"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Min. Kiralama (gün)</label>
                <input type="number" value={form.min_rental_days} onChange={set('min_rental_days')} min="1"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
            </div>
          </div>
        )}

        {/* Fotoğraflar */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Fotoğraflar</h3>
          <div className="flex flex-wrap gap-3 mb-4">
            {existingPhotos.map((src, i) => (
              <div key={i} className="relative w-24 h-24">
                <img src={src} className="w-full h-full object-cover rounded-lg" />
                <button type="button" onClick={() => removeExisting(i)}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-0.5 hover:bg-red-600">
                  <X size={12} />
                </button>
              </div>
            ))}
            {previews.map((src, i) => (
              <div key={i} className="relative w-24 h-24">
                <img src={src} className="w-full h-full object-cover rounded-lg" />
                <button type="button" onClick={() => removeNew(i)}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-0.5 hover:bg-red-600">
                  <X size={12} />
                </button>
              </div>
            ))}
            <label className="w-24 h-24 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-blue-400 transition-colors">
              <Upload size={20} className="text-gray-400" />
              <span className="text-xs text-gray-400 mt-1">Ekle</span>
              <input type="file" multiple accept="image/*" onChange={handleFiles} className="hidden" />
            </label>
          </div>
        </div>

        <div className="flex gap-3">
          <button type="button" onClick={() => navigate('/vehicles')}
            className="flex-1 border border-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-50 transition-colors">
            İptal
          </button>
          <button type="submit" disabled={loading}
            className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors">
            {loading ? 'Kaydediliyor...' : isEdit ? 'Güncelle' : 'Araç Ekle'}
          </button>
        </div>
      </form>
    </div>
  );
}
