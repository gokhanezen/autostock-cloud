import { useEffect, useState } from 'react';
import { Calendar, Plus, X, Check, Trash2 } from 'lucide-react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import EmptyState from '../components/EmptyState';

export default function Appointments() {
  const [appointments, setAppointments] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ title: '', date: '', time: '', customer_id: '', vehicle_id: '', note: '' });

  const fetchAll = async () => {
    try {
      const [a, c, v] = await Promise.all([api.get('/appointments'), api.get('/customers'), api.get('/vehicles')]);
      setAppointments(a.data);
      setCustomers(c.data);
      setVehicles(v.data);
    } catch { toast.error('Veriler yüklenemedi'); }
  };

  useEffect(() => { fetchAll(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await api.post('/appointments', form);
      toast.success('Randevu eklendi');
      setModal(false);
      setForm({ title: '', date: '', time: '', customer_id: '', vehicle_id: '', note: '' });
      fetchAll();
    } catch { toast.error('Eklenemedi'); }
  };

  const toggleDone = async (appt) => {
    try {
      await api.put(`/appointments/${appt.id}`, { ...appt, done: !appt.done });
      fetchAll();
    } catch { toast.error('Güncellenemedi'); }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/appointments/${id}`);
      toast.success('Silindi');
      fetchAll();
    } catch { toast.error('Silinemedi'); }
  };

  const today = new Date().toISOString().split('T')[0];
  const upcoming = appointments.filter(a => !a.done && a.date >= today);
  const past = appointments.filter(a => a.done || a.date < today);

  const AppointmentCard = ({ a }) => (
    <div className={`bg-white rounded-xl border p-4 flex items-start gap-3 ${a.done ? 'opacity-60 border-gray-100' : 'border-gray-200'}`}>
      <button onClick={() => toggleDone(a)}
        className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${a.done ? 'bg-green-500 border-green-500' : 'border-gray-300 hover:border-green-400'}`}>
        {a.done && <Check size={11} className="text-white" />}
      </button>
      <div className="flex-1 min-w-0">
        <p className={`font-medium ${a.done ? 'line-through text-gray-400' : 'text-gray-900'}`}>{a.title}</p>
        <p className="text-sm text-blue-600 mt-0.5">
          {new Date(a.date).toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' })}
          {a.time && ` • ${a.time}`}
        </p>
        {a.customer && <p className="text-sm text-gray-500 mt-0.5">👤 {a.customer.name} {a.customer.phone && `• ${a.customer.phone}`}</p>}
        {a.vehicle && <p className="text-sm text-gray-500">🚗 {a.vehicle.brand} {a.vehicle.model} {a.vehicle.year}</p>}
        {a.note && <p className="text-sm text-gray-400 mt-1 italic">{a.note}</p>}
      </div>
      <button onClick={() => handleDelete(a.id)} className="text-gray-300 hover:text-red-400 flex-shrink-0">
        <Trash2 size={15} />
      </button>
    </div>
  );

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-2xl font-bold text-gray-900">Randevular</h2>
        <button onClick={() => setModal(true)}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
          <Plus size={18} /> Randevu Ekle
        </button>
      </div>

      {upcoming.length === 0 && past.length === 0 ? (
        <EmptyState
          icon="📅"
          title="Henüz randevu yok"
          description="Müşteri ziyaretlerini ve test sürüşlerini takip et."
          action={
            <button onClick={() => setModal(true)} className="inline-flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-xl hover:bg-blue-700 transition-colors text-sm font-medium btn-press">
              <Plus size={16} /> Randevu Ekle
            </button>
          }
        />
      ) : (
        <>
          {upcoming.length > 0 && (
            <div className="mb-8">
              <h3 className="text-sm font-medium text-gray-500 uppercase mb-3">Yaklaşan ({upcoming.length})</h3>
              <div className="space-y-3">
                {upcoming.map(a => <AppointmentCard key={a.id} a={a} />)}
              </div>
            </div>
          )}
          {past.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-gray-500 uppercase mb-3">Geçmiş</h3>
              <div className="space-y-3">
                {past.slice(0, 10).map(a => <AppointmentCard key={a.id} a={a} />)}
              </div>
            </div>
          )}
        </>
      )}

      {modal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-semibold text-gray-900">Yeni Randevu</h3>
              <button onClick={() => setModal(false)}><X size={20} className="text-gray-400" /></button>
            </div>
            <form onSubmit={handleAdd} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Başlık *</label>
                <input required value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
                  placeholder="Örn: Ahmet Bey test sürüşü"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tarih *</label>
                  <input required type="date" value={form.date} onChange={e => setForm(p => ({ ...p, date: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Saat</label>
                  <input type="time" value={form.time} onChange={e => setForm(p => ({ ...p, time: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Müşteri</label>
                <select value={form.customer_id} onChange={e => setForm(p => ({ ...p, customer_id: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">Seçin (opsiyonel)</option>
                  {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Araç</label>
                <select value={form.vehicle_id} onChange={e => setForm(p => ({ ...p, vehicle_id: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">Seçin (opsiyonel)</option>
                  {vehicles.map(v => <option key={v.id} value={v.id}>{v.brand} {v.model} {v.year}</option>)}
                </select>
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
                  className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700">Ekle</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
