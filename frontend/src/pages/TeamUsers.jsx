import { useEffect, useState } from 'react';
import { Users, Plus, X, Trash2, Shield, User } from 'lucide-react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import EmptyState from '../components/EmptyState';

const ROLE_LABELS = { admin: 'Yönetici', staff: 'Personel' };
const ROLE_COLORS = { admin: 'bg-purple-100 text-purple-700', staff: 'bg-blue-100 text-blue-700' };

export default function TeamUsers() {
  const [users, setUsers] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'staff' });

  const fetchUsers = async () => {
    try {
      const { data } = await api.get('/users');
      setUsers(data);
    } catch { toast.error('Kullanıcılar yüklenemedi'); }
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await api.post('/users', form);
      toast.success('Kullanıcı eklendi');
      setModal(false);
      setForm({ name: '', email: '', password: '', role: 'staff' });
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Eklenemedi');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Bu kullanıcıyı silmek istediğinize emin misiniz?')) return;
    try {
      await api.delete(`/users/${id}`);
      toast.success('Kullanıcı silindi');
      fetchUsers();
    } catch { toast.error('Silinemedi'); }
  };

  const handleRoleChange = async (user, role) => {
    try {
      await api.put(`/users/${user.id}`, { ...user, role });
      toast.success('Rol güncellendi');
      fetchUsers();
    } catch { toast.error('Güncellenemedi'); }
  };

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Ekip Yönetimi</h2>
          <p className="text-gray-500 mt-1">Galeriye personel ekle ve yetkileri yönet</p>
        </div>
        <button onClick={() => setModal(true)}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
          <Plus size={18} /> Personel Ekle
        </button>
      </div>

      {/* Rol açıklamaları */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        {[
          { role: 'admin', icon: Shield, desc: 'Tüm işlemleri yapabilir, kullanıcı ekleyebilir' },
          { role: 'staff', icon: User, desc: 'Araç ve müşteri ekleyebilir, silme yetkisi yok' }
        ].map(({ role, icon: Icon, desc }) => (
          <div key={role} className="bg-white rounded-xl border border-gray-200 p-4 flex gap-3">
            <div className={`p-2 rounded-lg ${ROLE_COLORS[role]}`}><Icon size={18} /></div>
            <div>
              <p className="font-medium text-gray-900">{ROLE_LABELS[role]}</p>
              <p className="text-xs text-gray-500 mt-0.5">{desc}</p>
            </div>
          </div>
        ))}
      </div>

      {users.length === 0 ? (
        <EmptyState
          icon="👤"
          title="Henüz personel eklenmemiş"
          description="Ekip üyelerini ekleyerek yetki yönetimini kullan."
          action={
            <button onClick={() => setModal(true)} className="inline-flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-xl hover:bg-blue-700 transition-colors text-sm font-medium btn-press">
              <Plus size={16} /> Personel Ekle
            </button>
          }
        />
      ) : (
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {['Ad', 'Email', 'Rol', ''].map(h => (
                  <th key={h} className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {users.map(u => (
                <tr key={u.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">{u.name}</td>
                  <td className="px-4 py-3 text-gray-600">{u.email}</td>
                  <td className="px-4 py-3">
                    <select value={u.role} onChange={e => handleRoleChange(u, e.target.value)}
                      className={`text-xs font-medium px-2 py-1 rounded-full border-0 cursor-pointer ${ROLE_COLORS[u.role]}`}>
                      <option value="admin">Yönetici</option>
                      <option value="staff">Personel</option>
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => handleDelete(u.id)} className="text-gray-400 hover:text-red-500">
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-semibold text-gray-900">Personel Ekle</h3>
              <button onClick={() => setModal(false)}><X size={20} className="text-gray-400" /></button>
            </div>
            <form onSubmit={handleAdd} className="space-y-4">
              {[
                { key: 'name', label: 'Ad Soyad *', required: true },
                { key: 'email', label: 'Email *', type: 'email', required: true },
                { key: 'password', label: 'Şifre *', type: 'password', required: true }
              ].map(({ key, label, type = 'text', required }) => (
                <div key={key}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                  <input type={type} required={required} value={form[key]} onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              ))}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Rol</label>
                <select value={form.role} onChange={e => setForm(p => ({ ...p, role: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="staff">Personel</option>
                  <option value="admin">Yönetici</option>
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setModal(false)}
                  className="flex-1 border border-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-50">İptal</button>
                <button type="submit"
                  className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700">Ekle</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
