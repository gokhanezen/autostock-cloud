import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Car, Users, TrendingUp, PauseCircle, PlayCircle, Trash2, MessageSquare } from 'lucide-react';
import { adminApi } from './AdminAuthContext';
import toast from 'react-hot-toast';

export default function AdminGalleryDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [noteModal, setNoteModal] = useState(false);
  const [note, setNote] = useState('');

  const fetchData = async () => {
    try {
      const { data: d } = await adminApi.get('/galleries/' + id);
      setData(d);
      setNote(d.gallery.admin_note || '');
    } catch {
      toast.error('Veri yuklenemedi');
      navigate('/admin/galleries');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [id]);

  const handleStatus = async () => {
    const g = data.gallery;
    const newStatus = g.status === 'suspended' ? 'active' : 'suspended';
    if (!confirm(newStatus === 'suspended' ? 'Galeri dondurulsun mu?' : 'Galeri aktif edilsin mi?')) return;
    try {
      await adminApi.put('/galleries/' + id + '/status', { status: newStatus });
      toast.success(newStatus === 'suspended' ? 'Donduruldu' : 'Aktif edildi');
      fetchData();
    } catch { toast.error('Islem basarisiz'); }
  };

  const handleDelete = async () => {
    if (!confirm('Bu galeriyi ve TUM verilerini silmek istediginize emin misiniz?')) return;
    try {
      await adminApi.delete('/galleries/' + id);
      toast.success('Galeri silindi');
      navigate('/admin/galleries');
    } catch { toast.error('Silme basarisiz'); }
  };

  const handleNote = async (e) => {
    e.preventDefault();
    try {
      await adminApi.post('/galleries/' + id + '/note', { note });
      toast.success('Not kaydedildi');
      setNoteModal(false);
      fetchData();
    } catch { toast.error('Kaydedilemedi'); }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-full">
      <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );
  if (!data) return null;

  const { gallery: g, stats, recent_vehicles, recent_sales } = data;

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/admin/galleries')} className="text-gray-500 hover:text-white">
            <ArrowLeft size={20} />
          </button>
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl font-bold text-white">{g.name}</h1>
              <span className={'text-xs px-2 py-1 rounded-full font-medium ' + (g.business_type === 'rentacar' ? 'bg-purple-500/10 text-purple-400' : 'bg-blue-500/10 text-blue-400')}>
                {g.business_type === 'rentacar' ? 'Rent a Car' : 'Galeri'}
              </span>
              <span className={'text-xs px-2 py-1 rounded-full font-medium ' + (g.status === 'suspended' ? 'bg-red-500/10 text-red-400' : 'bg-green-500/10 text-green-400')}>
                {g.status === 'suspended' ? 'Donduruldu' : 'Aktif'}
              </span>
            </div>
            <p className="text-gray-500 text-sm mt-0.5">{g.email}</p>
          </div>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => setNoteModal(true)} className="flex items-center gap-2 bg-gray-800 text-gray-300 px-4 py-2 rounded-xl hover:bg-gray-700 text-sm">
            <MessageSquare size={15} /> Not
          </button>
          <button onClick={async () => {
            const newPlan = g.plan === 'premium' ? 'free' : 'premium';
            if (!confirm(`Plan ${newPlan} olarak değiştirilsin mi?`)) return;
            try {
              await adminApi.put(`/galleries/${id}/plan`, { plan: newPlan });
              toast.success(`Plan ${newPlan} yapıldı`);
              fetchData();
            } catch { toast.error('Güncellenemedi'); }
          }} className={'flex items-center gap-2 px-4 py-2 rounded-xl text-sm ' + (g.plan === 'premium' ? 'bg-yellow-500/10 text-yellow-400 hover:bg-yellow-500/20' : 'bg-green-500/10 text-green-400 hover:bg-green-500/20')}>
            {g.plan === 'premium' ? '⬇ Free Yap' : '⬆ Premium Yap'}
          </button>
          <button onClick={handleStatus} className={'flex items-center gap-2 px-4 py-2 rounded-xl text-sm ' + (g.status === 'suspended' ? 'bg-green-500/10 text-green-400 hover:bg-green-500/20' : 'bg-yellow-500/10 text-yellow-400 hover:bg-yellow-500/20')}>
            {g.status === 'suspended' ? <><PlayCircle size={15} /> Aktif Et</> : <><PauseCircle size={15} /> Dondur</>}
          </button>
          <button onClick={handleDelete} className="flex items-center gap-2 bg-red-500/10 text-red-400 px-4 py-2 rounded-xl hover:bg-red-500/20 text-sm">
            <Trash2 size={15} /> Sil
          </button>
        </div>
      </div>

      {g.admin_note && (
        <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl px-4 py-3 mb-6">
          <p className="text-yellow-300 text-sm">Not: {g.admin_note}</p>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { l: 'Toplam Arac', v: stats.vehicles, icon: Car, c: 'bg-blue-500/10 text-blue-400' },
          { l: 'Satilan Arac', v: stats.sold_vehicles, icon: TrendingUp, c: 'bg-green-500/10 text-green-400' },
          { l: 'Musteri', v: stats.customers, icon: Users, c: 'bg-purple-500/10 text-purple-400' },
          { l: 'Toplam Gelir', v: 'TL' + Number(stats.total_revenue).toLocaleString('tr-TR'), icon: TrendingUp, c: 'bg-orange-500/10 text-orange-400' },
        ].map(({ l, v, icon: Icon, c }) => (
          <div key={l} className="bg-gray-900 rounded-2xl border border-white/5 p-5">
            <div className={'inline-flex p-2.5 rounded-xl mb-4 ' + c}><Icon size={18} /></div>
            <p className="text-xl font-bold text-white">{v}</p>
            <p className="text-sm text-gray-500 mt-1">{l}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-gray-900 rounded-2xl border border-white/5 p-5">
          <h3 className="font-semibold text-white mb-4">Isletme Bilgileri</h3>
          <div className="space-y-3">
            {[
              { l: 'Email', v: g.email },
              { l: 'Telefon', v: g.phone },
              { l: 'Adres', v: g.address },
              { l: 'WhatsApp', v: g.whatsapp },
              { l: 'Kayit Tarihi', v: new Date(g.created_at).toLocaleDateString('tr-TR') },
            ].filter(i => i.v).map(({ l, v }) => (
              <div key={l} className="flex justify-between py-2 border-b border-white/5 last:border-0">
                <span className="text-sm text-gray-500">{l}</span>
                <span className="text-sm text-gray-300">{v}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-gray-900 rounded-2xl border border-white/5 p-5">
          <h3 className="font-semibold text-white mb-4">Son Araclar</h3>
          {recent_vehicles.length === 0 ? (
            <p className="text-gray-500 text-sm">Henuz arac eklenmemis</p>
          ) : (
            <div className="space-y-3">
              {recent_vehicles.map(v => (
                <div key={v.id} className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-gray-800 overflow-hidden flex-shrink-0 flex items-center justify-center text-gray-600">
                    {v.photos && v.photos[0] ? <img src={v.photos[0]} className="w-full h-full object-cover" alt="" /> : '🚗'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{v.brand} {v.model} {v.year}</p>
                    <p className="text-xs text-gray-500">{Number(v.price).toLocaleString('tr-TR')} {v.currency}</p>
                  </div>
                  <span className={'text-xs px-2 py-0.5 rounded-full ' + (v.status === 'available' ? 'bg-green-500/10 text-green-400' : 'bg-gray-500/10 text-gray-400')}>
                    {v.status === 'available' ? 'Satilik' : 'Satildi'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {recent_sales && recent_sales.length > 0 && (
        <div className="bg-gray-900 rounded-2xl border border-white/5">
          <div className="px-5 py-4 border-b border-white/5">
            <h3 className="font-semibold text-white">Son Satislar</h3>
          </div>
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/5">
                {['Arac', 'Musteri', 'Satis Fiyati', 'Tarih'].map(h => (
                  <th key={h} className="text-left text-xs font-medium text-gray-500 uppercase px-5 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {recent_sales.map(s => (
                <tr key={s.id} className="hover:bg-white/5">
                  <td className="px-5 py-3 text-sm text-white">{s.vehicle ? s.vehicle.brand + ' ' + s.vehicle.model : '-'}</td>
                  <td className="px-5 py-3 text-sm text-gray-400">{s.customer ? s.customer.name : 'Bilinmiyor'}</td>
                  <td className="px-5 py-3 text-sm font-medium text-green-400">TL{Number(s.sale_price).toLocaleString('tr-TR')}</td>
                  <td className="px-5 py-3 text-sm text-gray-500">{new Date(s.sold_at).toLocaleDateString('tr-TR')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {noteModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 border border-white/10 rounded-2xl p-6 w-full max-w-md">
            <h3 className="font-semibold text-white mb-4">Admin Notu</h3>
            <form onSubmit={handleNote} className="space-y-4">
              <textarea value={note} onChange={e => setNote(e.target.value)} rows={4}
                placeholder="Bu galeri hakk
inda not..."
                className="w-full bg-gray-800 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
              <div className="flex gap-3">
                <button type="button" onClick={() => setNoteModal(false)} className="flex-1 border border-white/10 text-gray-400 py-2 rounded-xl hover:bg-white/5 text-sm">Iptal</button>
                <button type="submit" className="flex-1 bg-blue-600 text-white py-2 rounded-xl hover:bg-blue-700 text-sm font-medium">Kaydet</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
