import { useEffect, useState } from 'react';
import { Bell, Send, Trash2 } from 'lucide-react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import EmptyState from '../components/EmptyState';

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);

  const fetchNotifications = async () => {
    try {
      const { data } = await api.get('/notifications');
      setNotifications(data);
    } catch { toast.error('Bildirimler yüklenemedi'); }
  };

  useEffect(() => { fetchNotifications(); }, []);

  const handleSend = async (n) => {
    try {
      const { data } = await api.post(`/notifications/${n.id}/send`);
      window.open(data.whatsappUrl, '_blank');
      toast.success('WhatsApp açıldı');
      fetchNotifications();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Gönderilemedi');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/notifications/${id}`);
      fetchNotifications();
    } catch { toast.error('Silinemedi'); }
  };

  const pending = notifications.filter(n => !n.sent);
  const sent = notifications.filter(n => n.sent);

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <Bell size={24} className="text-blue-600" />
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Bildirimler</h2>
          <p className="text-gray-500 mt-0.5">İlgilenen müşterilere WhatsApp bildirimi gönder</p>
        </div>
      </div>

      {pending.length === 0 && sent.length === 0 ? (
        <EmptyState
          icon="🔔"
          title="Bekleyen bildirim yok"
          description="Araç satıldığında ilgilenen müşteriler için otomatik bildirim oluşturulur."
        />
      ) : (
        <>
          {pending.length > 0 && (
            <div className="mb-8">
              <h3 className="text-sm font-medium text-gray-500 uppercase mb-3">Bekleyen ({pending.length})</h3>
              <div className="space-y-3">
                {pending.map(n => (
                  <div key={n.id} className="bg-white rounded-xl border border-orange-200 p-4 flex items-start gap-4">
                    <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0">
                      <Bell size={18} className="text-orange-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900">{n.customer?.name || 'Müşteri'}</p>
                      <p className="text-sm text-gray-500">{n.customer?.phone}</p>
                      <p className="text-sm text-gray-600 mt-1">{n.message}</p>
                      {n.vehicle && (
                        <p className="text-xs text-gray-400 mt-1">🚗 {n.vehicle.brand} {n.vehicle.model} {n.vehicle.year}</p>
                      )}
                    </div>
                    <div className="flex gap-2 flex-shrink-0">
                      <button onClick={() => handleSend(n)}
                        className="flex items-center gap-1.5 bg-green-500 text-white px-3 py-1.5 rounded-lg hover:bg-green-600 text-sm">
                        <Send size={13} /> Gönder
                      </button>
                      <button onClick={() => handleDelete(n.id)} className="text-gray-400 hover:text-red-500 p-1.5">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {sent.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-gray-500 uppercase mb-3">Gönderildi ({sent.length})</h3>
              <div className="space-y-2">
                {sent.map(n => (
                  <div key={n.id} className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-4 opacity-60">
                    <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                      <Send size={14} className="text-green-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-700">{n.customer?.name}</p>
                      <p className="text-xs text-gray-400">{n.message}</p>
                    </div>
                    <button onClick={() => handleDelete(n.id)} className="text-gray-300 hover:text-red-400">
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
