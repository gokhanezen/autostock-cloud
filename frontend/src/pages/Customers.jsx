import { useEffect, useState } from 'react';
import { Search, Plus, Trash2, Edit, Users } from 'lucide-react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { TableRowSkeleton } from '../components/Skeleton';
import EmptyState from '../components/EmptyState';

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // null | 'add' | customer object
  const [form, setForm] = useState({ name: '', phone: '', email: '', notes: '' });

  const fetchCustomers = async () => {
    try {
      const params = search ? { search } : {};
      const { data } = await api.get('/customers', { params });
      setCustomers(data);
    } catch {
      toast.error('Müşteriler yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCustomers(); }, [search]);

  const openAdd = () => { setForm({ name: '', phone: '', email: '', notes: '' }); setModal('add'); };
  const openEdit = (c) => { setForm({ name: c.name, phone: c.phone || '', email: c.email || '', notes: c.notes || '' }); setModal(c); };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (modal === 'add') {
        await api.post('/customers', form);
        toast.success('Müşteri eklendi');
      } else {
        await api.put(`/customers/${modal.id}`, form);
        toast.success('Müşteri güncellendi');
      }
      setModal(null);
      fetchCustomers();
    } catch (err) {
      toast.error(err.response?.data?.error || 'İşlem başarısız');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Bu müşteriyi silmek istediğinize emin misiniz?')) return;
    try {
      await api.delete(`/customers/${id}`);
      toast.success('Müşteri silindi');
      fetchCustomers();
    } catch {
      toast.error('Silme başarısız');
    }
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Müşteriler</h2>
        <button onClick={openAdd}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
          <Plus size={18} />
          Müşteri Ekle
        </button>
      </div>

      <div className="relative max-w-sm mb-6">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="İsim veya telefon ara..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {loading ? (
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
              <tr>{['İsim','Telefon','Email','Notlar',''].map(h => <th key={h} className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {[1,2,3,4,5].map(i => <TableRowSkeleton key={i} cols={5} />)}
            </tbody>
          </table>
        </div>
      ) : customers.length === 0 ? (
        <EmptyState
          icon="👥"
          title="Henüz müşteri eklenmemiş"
          description="Müşteri ekleyerek CRM'i kullanmaya başla."
          action={
            <button onClick={openAdd} className="inline-flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-xl hover:bg-blue-700 transition-colors text-sm font-medium btn-press">
              <Plus size={16} /> Müşteri Ekle
            </button>
          }
        />
      ) : (
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {['İsim', 'Telefon', 'Email', 'Notlar', ''].map(h => (
                  <th key={h} className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {customers.map(c => (
                <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 font-medium text-gray-900">{c.name}</td>
                  <td className="px-4 py-3 text-gray-600">
                    {c.phone ? (
                      <a href={`tel:${c.phone}`} className="hover:text-blue-600">{c.phone}</a>
                    ) : '-'}
                  </td>
                  <td className="px-4 py-3 text-gray-600">{c.email || '-'}</td>
                  <td className="px-4 py-3 text-gray-500 text-sm max-w-xs truncate">{c.notes || '-'}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2 justify-end">
                      <button onClick={() => openEdit(c)}
                        className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                        <Edit size={15} />
                      </button>
                      <button onClick={() => handleDelete(c.id)}
                        className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h3 className="font-semibold text-gray-900 mb-4">
              {modal === 'add' ? 'Yeni Müşteri' : 'Müşteri Düzenle'}
            </h3>
            <form onSubmit={handleSave} className="space-y-3">
              {[
                { key: 'name', label: 'İsim *', required: true },
                { key: 'phone', label: 'Telefon', type: 'tel' },
                { key: 'email', label: 'Email', type: 'email' }
              ].map(({ key, label, type = 'text', required }) => (
                <div key={key}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                  <input
                    type={type}
                    required={required}
                    value={form[key]}
                    onChange={e => setForm(prev => ({ ...prev, [key]: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              ))}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notlar</label>
                <textarea
                  value={form.notes}
                  onChange={e => setForm(prev => ({ ...prev, notes: e.target.value }))}
                  rows={2}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setModal(null)}
                  className="flex-1 border border-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-50 transition-colors">
                  İptal
                </button>
                <button type="submit"
                  className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors">
                  Kaydet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
