import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Plus, Trash2, ArrowLeft } from 'lucide-react';
import api from '../api/axios';
import toast from 'react-hot-toast';

const EXPENSE_LABELS = ['Alış Masrafı', 'Tamir', 'Boyama', 'Vergi/Harç', 'Sigorta', 'Nakliye', 'Diğer'];

export default function Expenses() {
  const { vehicleId } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [form, setForm] = useState({ label: '', amount: '', date: new Date().toISOString().split('T')[0] });
  const [purchasePrice, setPurchasePrice] = useState('');
  const [editingPurchase, setEditingPurchase] = useState(false);

  const fetchData = async () => {
    try {
      const { data: d } = await api.get(`/expenses/vehicle/${vehicleId}`);
      setData(d);
      setPurchasePrice(d.purchasePrice || '');
    } catch { toast.error('Veriler yüklenemedi'); }
  };

  useEffect(() => { fetchData(); }, [vehicleId]);

  const handleAddExpense = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/expenses/vehicle/${vehicleId}`, form);
      toast.success('Masraf eklendi');
      setForm({ label: '', amount: '', date: new Date().toISOString().split('T')[0] });
      fetchData();
    } catch { toast.error('Eklenemedi'); }
  };

  const handleDeleteExpense = async (id) => {
    try {
      await api.delete(`/expenses/${id}`);
      toast.success('Masraf silindi');
      fetchData();
    } catch { toast.error('Silinemedi'); }
  };

  const handleSavePurchase = async () => {
    try {
      await api.put(`/expenses/vehicle/${vehicleId}/purchase`, { purchase_price: purchasePrice });
      toast.success('Alış fiyatı güncellendi');
      setEditingPurchase(false);
      fetchData();
    } catch { toast.error('Güncellenemedi'); }
  };

  if (!data) return <div className="p-8 text-gray-400">Yükleniyor...</div>;

  const { vehicle: v, expenses, totalExpenses, totalCost, profit } = data;

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <button onClick={() => navigate('/vehicles')} className="flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-6 text-sm">
        <ArrowLeft size={16} /> Araçlara Dön
      </button>

      <h2 className="text-2xl font-bold text-gray-900 mb-1">{v.brand} {v.model} {v.year}</h2>
      <p className="text-gray-500 mb-6">Kâr/Zarar Takibi</p>

      {/* Özet */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Alış Fiyatı', value: `₺${Number(data.purchasePrice).toLocaleString('tr-TR')}` },
          { label: 'Toplam Masraf', value: `₺${Number(totalExpenses).toLocaleString('tr-TR')}` },
          { label: 'Toplam Maliyet', value: `₺${Number(totalCost).toLocaleString('tr-TR')}` },
          { label: v.status === 'sold' ? 'Net Kâr' : 'Tahmini Kâr', value: `₺${Number(profit).toLocaleString('tr-TR')}`, color: profit >= 0 ? 'text-green-600' : 'text-red-600' }
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-white rounded-2xl border border-gray-200 p-4">
            <p className="text-xs text-gray-400 mb-1">{label}</p>
            <p className={`text-lg font-bold ${color || 'text-gray-900'}`}>{value}</p>
          </div>
        ))}
      </div>

      {/* Alış fiyatı */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-gray-900">Alış Fiyatı</h3>
          {!editingPurchase && (
            <button onClick={() => setEditingPurchase(true)} className="text-sm text-blue-600 hover:underline">Düzenle</button>
          )}
        </div>
        {editingPurchase ? (
          <div className="flex gap-3">
            <input type="number" value={purchasePrice} onChange={e => setPurchasePrice(e.target.value)}
              placeholder="0" className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
            <button onClick={handleSavePurchase} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">Kaydet</button>
            <button onClick={() => setEditingPurchase(false)} className="border border-gray-300 px-4 py-2 rounded-lg hover:bg-gray-50">İptal</button>
          </div>
        ) : (
          <p className="text-2xl font-bold text-gray-900">₺{Number(data.purchasePrice).toLocaleString('tr-TR')}</p>
        )}
      </div>

      {/* Masraf ekle */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-6">
        <h3 className="font-semibold text-gray-900 mb-4">Masraf Ekle</h3>
        <form onSubmit={handleAddExpense} className="flex gap-3 flex-wrap">
          <select value={form.label} onChange={e => setForm(p => ({ ...p, label: e.target.value }))} required
            className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option value="">Tür seçin</option>
            {EXPENSE_LABELS.map(l => <option key={l} value={l}>{l}</option>)}
          </select>
          <input type="number" required placeholder="Tutar (₺)" value={form.amount}
            onChange={e => setForm(p => ({ ...p, amount: e.target.value }))}
            className="w-36 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
          <input type="date" value={form.date} onChange={e => setForm(p => ({ ...p, date: e.target.value }))}
            className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
          <button type="submit" className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
            <Plus size={16} /> Ekle
          </button>
        </form>
      </div>

      {/* Masraf listesi */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900">Masraflar</h3>
        </div>
        {expenses.length === 0 ? (
          <p className="text-center text-gray-400 py-8">Henüz masraf eklenmemiş</p>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                {['Tür', 'Tutar', 'Tarih', ''].map(h => (
                  <th key={h} className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {expenses.map(e => (
                <tr key={e.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-gray-900">{e.label}</td>
                  <td className="px-4 py-3 font-medium text-gray-900">₺{Number(e.amount).toLocaleString('tr-TR')}</td>
                  <td className="px-4 py-3 text-gray-500 text-sm">{new Date(e.date).toLocaleDateString('tr-TR')}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => handleDeleteExpense(e.id)} className="text-gray-400 hover:text-red-500">
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
