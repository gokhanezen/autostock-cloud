import { useEffect, useState } from 'react';
import { TrendingUp, Plus, X } from 'lucide-react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import EmptyState from '../components/EmptyState';

export default function SalesHistory() {
  const [sales, setSales] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ vehicle_id: '', customer_id: '', sale_price: '', note: '' });
  const [loading, setLoading] = useState(true);

  const fetchAll = async () => {
    try {
      const [s, v, c] = await Promise.all([
        api.get('/sales'),
        api.get('/vehicles', { params: { status: 'available' } }),
        api.get('/customers')
      ]);
      setSales(s.data);
      setVehicles(v.data);
      setCustomers(c.data);
    } catch { toast.error('Veriler yüklenemedi'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchAll(); }, []);

  const handleSell = async (e) => {
    e.preventDefault();
    try {
      await api.post('/sales', form);
      toast.success('Araç satıldı olarak işaretlendi');
      setModal(false);
      setForm({ vehicle_id: '', customer_id: '', sale_price: '', note: '' });
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.error || 'İşlem başarısız');
    }
  };

  const totalRevenue = sales.reduce((s, sale) => s + sale.sale_price, 0);
  const totalProfit = sales.reduce((s, sale) => s + (sale.profit || 0), 0);

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Satış Geçmişi</h2>
        <button onClick={() => setModal(true)}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
          <Plus size={18} /> Satış Kaydet
        </button>
      </div>

      {/* Özet kartlar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {[
          { label: 'Toplam Satış', value: sales.length, suffix: 'araç' },
          { label: 'Toplam Ciro', value: `₺${totalRevenue.toLocaleString('tr-TR')}`, suffix: '' },
          { label: 'Net Kâr', value: `₺${totalProfit.toLocaleString('tr-TR')}`, suffix: '', color: totalProfit >= 0 ? 'text-green-600' : 'text-red-600' }
        ].map(({ label, value, suffix, color }) => (
          <div key={label} className="bg-white rounded-2xl border border-gray-200 p-5">
            <p className="text-sm text-gray-500 mb-1">{label}</p>
            <p className={`text-2xl font-bold ${color || 'text-gray-900'}`}>{value} <span className="text-sm font-normal text-gray-400">{suffix}</span></p>
          </div>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-400">Yükleniyor...</div>
      ) : sales.length === 0 ? (
        <EmptyState
          icon="📊"
          title="Henüz satış kaydı yok"
          description="Araç sattığında buraya kaydet, kâr/zarar otomatik hesaplanır."
          action={
            <button onClick={() => setModal(true)} className="inline-flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-xl hover:bg-blue-700 transition-colors text-sm font-medium btn-press">
              <Plus size={16} /> Satış Kaydet
            </button>
          }
        />
      ) : (
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {['Araç', 'Müşteri', 'Satış Fiyatı', 'Maliyet', 'Kâr/Zarar', 'Tarih'].map(h => (
                  <th key={h} className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {sales.map(s => (
                <tr key={s.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">
                    {s.vehicle ? `${s.vehicle.brand} ${s.vehicle.model} ${s.vehicle.year}` : '-'}
                  </td>
                  <td className="px-4 py-3 text-gray-600">{s.customer?.name || 'Bilinmiyor'}</td>
                  <td className="px-4 py-3 font-semibold text-gray-900">₺{Number(s.sale_price).toLocaleString('tr-TR')}</td>
                  <td className="px-4 py-3 text-gray-500">₺{Number(s.totalCost || 0).toLocaleString('tr-TR')}</td>
                  <td className="px-4 py-3">
                    <span className={`font-semibold ${(s.profit || 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {(s.profit || 0) >= 0 ? '+' : ''}₺{Number(s.profit || 0).toLocaleString('tr-TR')}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-sm">
                    {new Date(s.sold_at).toLocaleDateString('tr-TR')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Satış Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-semibold text-gray-900">Satış Kaydet</h3>
              <button onClick={() => setModal(false)}><X size={20} className="text-gray-400" /></button>
            </div>
            <form onSubmit={handleSell} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Araç *</label>
                <select required value={form.vehicle_id} onChange={e => setForm(p => ({ ...p, vehicle_id: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">Araç seçin</option>
                  {vehicles.map(v => <option key={v.id} value={v.id}>{v.brand} {v.model} {v.year}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Müşteri</label>
                <select value={form.customer_id} onChange={e => setForm(p => ({ ...p, customer_id: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">Müşteri seçin (opsiyonel)</option>
                  {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Satış Fiyatı *</label>
                <input required type="number" value={form.sale_price} onChange={e => setForm(p => ({ ...p, sale_price: e.target.value }))}
                  placeholder="0" className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Not</label>
                <textarea value={form.note} onChange={e => setForm(p => ({ ...p, note: e.target.value }))} rows={2}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setModal(false)}
                  className="flex-1 border border-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-50">İptal</button>
                <button type="submit"
                  className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700">Kaydet</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
