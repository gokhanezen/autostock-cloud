import { useEffect, useState } from 'react';
import { Key, Plus, X, Check, AlertTriangle, Car } from 'lucide-react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import EmptyState from '../components/EmptyState';

const STATUS_LABELS = { active: 'Aktif', returned: 'İade Edildi', cancelled: 'İptal' };
const STATUS_COLORS = {
  active: 'bg-green-100 text-green-700',
  returned: 'bg-gray-100 text-gray-500',
  cancelled: 'bg-red-100 text-red-600'
};

export default function Rentals() {
  const [rentals, setRentals] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [stats, setStats] = useState(null);
  const [modal, setModal] = useState(null); // 'new' | rental object (iade)
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    vehicle_id: '', customer_id: '', start_date: '', end_date: '',
    daily_price: '', deposit: '', pickup_km: '', notes: ''
  });

  const fetchAll = async () => {
    try {
      const [r, v, c, s] = await Promise.all([
        api.get('/rentals', { params: filter ? { status: filter } : {} }),
        api.get('/vehicles'),
        api.get('/customers'),
        api.get('/rentals/stats/summary')
      ]);
      setRentals(r.data);
      setVehicles(v.data);
      setCustomers(c.data);
      setStats(s.data);
    } catch { toast.error('Veriler yüklenemedi'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchAll(); }, [filter]);

  // Araç seçilince günlük fiyatı otomatik doldur
  const handleVehicleSelect = (vehicleId) => {
    const v = vehicles.find(v => v.id === vehicleId);
    setForm(p => ({ ...p, vehicle_id: vehicleId, daily_price: v?.daily_price || '' }));
  };

  const days = form.start_date && form.end_date
    ? Math.max(0, Math.ceil((new Date(form.end_date) - new Date(form.start_date)) / 86400000))
    : 0;
  const estimatedTotal = days * (parseFloat(form.daily_price) || 0);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/rentals', form);
      toast.success('Kiralama oluşturuldu');
      setModal(null);
      setForm({ vehicle_id: '', customer_id: '', start_date: '', end_date: '', daily_price: '', deposit: '', pickup_km: '', notes: '' });
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.error || 'İşlem başarısız');
    }
  };

  const handleReturn = async (rental) => {
    const return_km = prompt(`İade KM (Teslim KM: ${rental.pickup_km})`);
    if (return_km === null) return;
    const damage_note = prompt('Hasar notu (yoksa boş bırak)');
    try {
      await api.put(`/rentals/${rental.id}`, { status: 'returned', return_km, damage_note });
      toast.success('Araç iade alındı');
      fetchAll();
    } catch { toast.error('İşlem başarısız'); }
  };

  const handleCancel = async (id) => {
    if (!confirm('Kiralama iptal edilsin mi?')) return;
    try {
      await api.delete(`/rentals/${id}`);
      toast.success('İptal edildi');
      fetchAll();
    } catch { toast.error('İşlem başarısız'); }
  };

  const availableVehicles = vehicles.filter(v => v.status === 'available' || v.status === 'rented');

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Kiralamalar</h2>
        <button onClick={() => setModal('new')}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
          <Plus size={18} /> Yeni Kiralama
        </button>
      </div>

      {/* İstatistikler */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Aktif Kiralama', value: stats.active_rentals, color: 'text-green-600' },
            { label: 'Toplam Kiralama', value: stats.total_rentals, color: 'text-gray-900' },
            { label: 'Toplam Gelir', value: `₺${Number(stats.total_revenue).toLocaleString('tr-TR')}`, color: 'text-blue-600' },
            { label: 'Bekleyen Depozito', value: `₺${Number(stats.pending_deposit).toLocaleString('tr-TR')}`, color: 'text-orange-600' }
          ].map(({ label, value, color }) => (
            <div key={label} className="bg-white rounded-2xl border border-gray-200 p-4">
              <p className="text-xs text-gray-400 mb-1">{label}</p>
              <p className={`text-xl font-bold ${color}`}>{value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Filtre */}
      <div className="flex gap-2 mb-6">
        {[['', 'Tümü'], ['active', 'Aktif'], ['returned', 'İade'], ['cancelled', 'İptal']].map(([val, label]) => (
          <button key={val} onClick={() => setFilter(val)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
              filter === val ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}>
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-400">Yükleniyor...</div>
      ) : rentals.length === 0 ? (
        <EmptyState
          icon="🔑"
          title="Henüz kiralama kaydı yok"
          description="Araç kiraladığında buraya kaydet, takibi otomatik yapılır."
          action={
            <button onClick={() => setModal('new')} className="inline-flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-xl hover:bg-blue-700 transition-colors text-sm font-medium btn-press">
              <Plus size={16} /> Yeni Kiralama
            </button>
          }
        />
      ) : (
        <div className="space-y-3">
          {rentals.map(r => (
            <div key={r.id} className="bg-white rounded-2xl border border-gray-200 p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex gap-4 flex-1 min-w-0">
                  {/* Araç fotoğrafı */}
                  <div className="w-16 h-16 rounded-xl bg-gray-100 flex-shrink-0 overflow-hidden">
                    {r.vehicle?.photos?.[0]
                      ? <img src={r.vehicle.photos[0]} className="w-full h-full object-cover" />
                      : <div className="w-full h-full flex items-center justify-center text-gray-300"><Car size={24} /></div>
                    }
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-gray-900">
                        {r.vehicle ? `${r.vehicle.brand} ${r.vehicle.model} ${r.vehicle.year}` : 'Araç'}
                      </h3>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[r.status]}`}>
                        {STATUS_LABELS[r.status]}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 mt-0.5">
                      👤 {r.customer?.name || 'Müşteri belirtilmedi'}
                      {r.customer?.phone && ` • ${r.customer.phone}`}
                    </p>
                    <p className="text-sm text-blue-600 mt-1">
                      📅 {new Date(r.start_date).toLocaleDateString('tr-TR')} → {new Date(r.end_date).toLocaleDateString('tr-TR')}
                      <span className="text-gray-400 ml-2">({r.days} gün)</span>
                    </p>
                    <div className="flex gap-4 mt-1 text-sm">
                      <span className="text-gray-500">₺{Number(r.daily_price).toLocaleString('tr-TR')}/gün</span>
                      <span className="font-semibold text-gray-900">Toplam: ₺{Number(r.total_price).toLocaleString('tr-TR')}</span>
                      {r.deposit > 0 && <span className="text-orange-600">Depozito: ₺{Number(r.deposit).toLocaleString('tr-TR')}</span>}
                    </div>
                    {r.damage_note && (
                      <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                        <AlertTriangle size={12} /> {r.damage_note}
                      </p>
                    )}
                    {r.notes && <p className="text-xs text-gray-400 mt-1 italic">{r.notes}</p>}
                  </div>
                </div>

                {/* Aksiyonlar */}
                {r.status === 'active' && (
                  <div className="flex gap-2 flex-shrink-0">
                    <button onClick={() => handleReturn(r)}
                      className="flex items-center gap-1.5 bg-green-500 text-white px-3 py-1.5 rounded-lg hover:bg-green-600 text-sm">
                      <Check size={14} /> İade Al
                    </button>
                    <button onClick={() => handleCancel(r.id)}
                      className="flex items-center gap-1.5 bg-red-50 text-red-600 px-3 py-1.5 rounded-lg hover:bg-red-100 text-sm">
                      <X size={14} /> İptal
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Yeni Kiralama Modal */}
      {modal === 'new' && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg shadow-xl my-4">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-semibold text-gray-900">Yeni Kiralama</h3>
              <button onClick={() => setModal(null)}><X size={20} className="text-gray-400" /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Araç *</label>
                <select required value={form.vehicle_id} onChange={e => handleVehicleSelect(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">Araç seçin</option>
                  {availableVehicles.map(v => (
                    <option key={v.id} value={v.id} disabled={v.status === 'rented'}>
                      {v.brand} {v.model} {v.year} {v.plate ? `(${v.plate})` : ''} {v.status === 'rented' ? '— Kiralandı' : ''}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Müşteri</label>
                <select value={form.customer_id} onChange={e => setForm(p => ({ ...p, customer_id: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">Seçin (opsiyonel)</option>
                  {customers.map(c => <option key={c.id} value={c.id}>{c.name} {c.phone ? `• ${c.phone}` : ''}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Başlangıç *</label>
                  <input required type="date" value={form.start_date}
                    onChange={e => setForm(p => ({ ...p, start_date: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Bitiş *</label>
                  <input required type="date" value={form.end_date}
                    onChange={e => setForm(p => ({ ...p, end_date: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Günlük Fiyat (₺) *</label>
                  <input required type="number" value={form.daily_price}
                    onChange={e => setForm(p => ({ ...p, daily_price: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Depozito (₺)</label>
                  <input type="number" value={form.deposit}
                    onChange={e => setForm(p => ({ ...p, deposit: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Teslim KM</label>
                <input type="number" value={form.pickup_km}
                  onChange={e => setForm(p => ({ ...p, pickup_km: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Not</label>
                <textarea value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} rows={2}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
              </div>

              {/* Özet */}
              {days > 0 && (
                <div className="bg-blue-50 rounded-xl p-4 text-sm">
                  <div className="flex justify-between text-gray-600">
                    <span>{days} gün × ₺{Number(form.daily_price || 0).toLocaleString('tr-TR')}</span>
                    <span className="font-bold text-blue-700">₺{estimatedTotal.toLocaleString('tr-TR')}</span>
                  </div>
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setModal(null)}
                  className="flex-1 border border-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-50">İptal</button>
                <button type="submit"
                  className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700">Oluştur</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
