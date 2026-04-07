import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Edit, Trash2, Share2, ChevronLeft, ChevronRight, Car, TrendingUp, Key, X, Facebook, Instagram } from 'lucide-react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import QRModal from './QRModal';
import { PageLoader } from '../components/Skeleton';

const SL = { available: 'Satılık', sold: 'Satıldı', reserved: 'Rezerve', rented: 'Kiralandı' };
const SC = { available: 'bg-green-100 text-green-700', sold: 'bg-gray-100 text-gray-600', reserved: 'bg-yellow-100 text-yellow-700', rented: 'bg-blue-100 text-blue-700' };

export default function VehicleInfo() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { gallery } = useAuth();
  const isRC = gallery?.business_type === 'rentacar';
  const [v, setV] = useState(null);
  const [exp, setExp] = useState(null);
  const [rentals, setRentals] = useState([]);
  const [photoIdx, setPhotoIdx] = useState(0);
  const [share, setShare] = useState(false);
  const [qr, setQr] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get('/vehicles/' + id);
        setV(data);
        if (!isRC) {
          const { data: e } = await api.get('/expenses/vehicle/' + id);
          setExp(e);
        } else {
          const { data: r } = await api.get('/rentals/calendar/' + id);
          setRentals(r);
        }
      } catch {
        toast.error('Araç bulunamadı');
        navigate('/vehicles');
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const handleDelete = async () => {
    if (!confirm('Silmek istediğinize emin misiniz?')) return;
    try { await api.delete('/vehicles/' + id); toast.success('Silindi'); navigate('/vehicles'); }
    catch { toast.error('Silinemedi'); }
  };

  if (loading) return <PageLoader />;
  if (!v) return null;

  const photos = v.photos || [];
  const listingUrl = window.location.origin + '/listing/' + v.id;
  const waText = v.brand + ' ' + v.model + ' ' + v.year + ' - ' + Number(v.price).toLocaleString('tr-TR') + ' ' + v.currency + ' - ' + listingUrl;

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <button onClick={() => navigate('/vehicles')} className="flex items-center gap-2 text-gray-500 hover:text-gray-800 text-sm">
          <ArrowLeft size={18} /> Araçlara Dön
        </button>
        <div className="flex gap-2">
          <button onClick={() => setShare(true)} className="flex items-center gap-2 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 px-3 py-2 rounded-lg hover:bg-gray-50 text-sm">
            <Share2 size={15} /> Paylaş
          </button>
          <Link to={'/vehicles/' + id + '/edit'} className="flex items-center gap-2 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 px-3 py-2 rounded-lg hover:bg-gray-50 text-sm">
            <Edit size={15} /> Düzenle
          </Link>
          <button onClick={handleDelete} className="flex items-center gap-2 bg-red-50 text-red-600 px-3 py-2 rounded-lg hover:bg-red-100 text-sm">
            <Trash2 size={15} /> Sil
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 space-y-3">
          <div className="relative bg-gray-900 rounded-2xl overflow-hidden" style={{ aspectRatio: '16/9' }}>
            {photos.length > 0
              ? <img src={photos[photoIdx]} alt="" className="w-full h-full object-contain" />
              : <div className="flex items-center justify-center h-full text-gray-600"><Car size={64} /></div>
            }
            <span className={'absolute top-4 left-4 text-xs font-semibold px-3 py-1.5 rounded-full ' + (SC[v.status] || 'bg-gray-100 text-gray-600')}>
              {SL[v.status] || v.status}
            </span>
            {photos.length > 1 && (<>
              <button onClick={() => setPhotoIdx(i => (i - 1 + photos.length) % photos.length)} className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/50 text-white rounded-full p-2"><ChevronLeft size={20} /></button>
              <button onClick={() => setPhotoIdx(i => (i + 1) % photos.length)} className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/50 text-white rounded-full p-2"><ChevronRight size={20} /></button>
              <div className="absolute bottom-3 right-4 bg-black/50 text-white text-xs px-2 py-1 rounded-full">{photoIdx + 1} / {photos.length}</div>
            </>)}
          </div>

          {photos.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {photos.map((src, i) => (
                <button key={i} onClick={() => setPhotoIdx(i)} className={'flex-shrink-0 w-20 h-14 rounded-xl overflow-hidden border-2 ' + (i === photoIdx ? 'border-blue-500' : 'border-transparent opacity-70')}>
                  <img src={src} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

          {v.description && (
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5">
              <h3 className="font-semibold mb-2 text-gray-900 dark:text-white">Açıklama</h3>
              <p className="text-gray-600 dark:text-gray-400 text-sm">{v.description}</p>
            </div>
          )}

          {!isRC && exp && (
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold flex items-center gap-2 text-gray-900 dark:text-white"><TrendingUp size={18} className="text-blue-600" /> Kâr / Zarar</h3>
                <Link to={'/vehicles/' + id + '/expenses'} className="text-xs text-blue-600">Detay</Link>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { l: 'Alış', val: '₺' + Number(exp.purchasePrice || 0).toLocaleString('tr-TR') },
                  { l: 'Masraf', val: '₺' + Number(exp.totalExpenses || 0).toLocaleString('tr-TR') },
                  { l: 'Maliyet', val: '₺' + Number(exp.totalCost || 0).toLocaleString('tr-TR') },
                  { l: v.status === 'sold' ? 'Net Kâr' : 'Tahmini Kâr', val: '₺' + Number(exp.profit || 0).toLocaleString('tr-TR'), c: (exp.profit || 0) >= 0 ? 'text-green-600' : 'text-red-600' }
                ].map(({ l, val, c }) => (
                  <div key={l} className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3">
                    <p className="text-xs text-gray-400 mb-0.5">{l}</p>
                    <p className={'font-bold ' + (c || 'text-gray-900 dark:text-white')}>{val}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {isRC && rentals.length > 0 && (
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold flex items-center gap-2 text-gray-900 dark:text-white"><Key size={18} className="text-blue-600" /> Kiralama Geçmişi</h3>
                <Link to="/rentals" className="text-xs text-blue-600">Tümü</Link>
              </div>
              <div className="space-y-2">
                {rentals.slice(0, 5).map(r => (
                  <div key={r.id} className="flex items-center justify-between text-sm py-2 border-b border-gray-50 dark:border-gray-800 last:border-0">
                    <span className="text-gray-600 dark:text-gray-400">{new Date(r.start_date).toLocaleDateString('tr-TR')} → {new Date(r.end_date).toLocaleDateString('tr-TR')}</span>
                    <span className={'text-xs px-2 py-0.5 rounded-full font-medium ' + (r.status === 'active' ? 'bg-green-100 text-green-700' : r.status === 'returned' ? 'bg-gray-100 text-gray-500' : 'bg-red-100 text-red-600')}>
                      {r.status === 'active' ? 'Aktif' : r.status === 'returned' ? 'İade' : 'İptal'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{v.brand} {v.model}</h1>
            <p className="text-gray-400">{v.year}</p>
            {isRC
              ? <div className="mt-3">{v.daily_price && <p className="text-2xl font-bold text-blue-600">₺{Number(v.daily_price).toLocaleString('tr-TR')}<span className="text-sm font-normal text-gray-400 ml-1">/gün</span></p>}</div>
              : <p className="text-2xl font-bold text-blue-600 mt-3">{Number(v.price).toLocaleString('tr-TR')} {v.currency}</p>
            }
          </div>

          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5">
            <h3 className="font-semibold mb-3 text-gray-900 dark:text-white">Teknik Özellikler</h3>
            <div className="space-y-2">
              {[
                { l: 'Yıl', val: v.year },
                { l: 'KM', val: Number(v.mileage).toLocaleString('tr-TR') + ' km' },
                { l: 'Yakıt', val: v.fuel_type },
                { l: 'Vites', val: v.transmission },
                { l: 'Renk', val: v.color },
                { l: 'Plaka', val: v.plate }
              ].filter(s => s.val).map(({ l, val }) => (
                <div key={l} className="flex justify-between py-1.5 border-b border-gray-50 dark:border-gray-800 last:border-0">
                  <span className="text-sm text-gray-400">{l}</span>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">{val}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5 space-y-2">
            <h3 className="font-semibold mb-3 text-gray-900 dark:text-white">Hızlı İşlemler</h3>
            <Link to={'/vehicles/' + id + '/edit'} className="flex items-center gap-3 w-full bg-blue-600 text-white px-4 py-2.5 rounded-xl hover:bg-blue-700 text-sm font-medium"><Edit size={16} /> Düzenle</Link>
            {!isRC && <Link to={'/vehicles/' + id + '/expenses'} className="flex items-center gap-3 w-full bg-orange-50 text-orange-700 px-4 py-2.5 rounded-xl hover:bg-orange-100 text-sm font-medium"><TrendingUp size={16} /> Kâr/Zarar</Link>}
            {isRC && <Link to="/rentals" className="flex items-center gap-3 w-full bg-green-50 text-green-700 px-4 py-2.5 rounded-xl hover:bg-green-100 text-sm font-medium"><Key size={16} /> Kiralama</Link>}
            <button onClick={() => setShare(true)} className="flex items-center gap-3 w-full bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 px-4 py-2.5 rounded-xl hover:bg-gray-100 text-sm font-medium"><Share2 size={16} /> Paylaş</button>
            <button onClick={() => setQr(true)} className="flex items-center gap-3 w-full bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 px-4 py-2.5 rounded-xl hover:bg-gray-100 text-sm font-medium">🔲 QR Kod</button>
            <Link to={'/vehicles/' + id + '/offer'} className="flex items-center gap-3 w-full bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 px-4 py-2.5 rounded-xl hover:bg-gray-100 text-sm font-medium">📄 PDF Teklif</Link>
            <a href={'/listing/' + v.id} target="_blank" rel="noreferrer" className="flex items-center gap-3 w-full bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 px-4 py-2.5 rounded-xl hover:bg-gray-100 text-sm font-medium">🔗 İlan Sayfası</a>
          </div>
        </div>
      </div>

      {share && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 w-full max-w-md shadow-xl">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-semibold text-gray-900 dark:text-white">Aracı Paylaş</h3>
              <button onClick={() => setShare(false)}><X size={20} className="text-gray-400" /></button>
            </div>
            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3 mb-5 flex items-center gap-2">
              <span className="text-xs text-gray-500 truncate flex-1">{listingUrl}</span>
              <button onClick={() => { navigator.clipboard.writeText(listingUrl); toast.success('Kopyalandı'); }} className="text-xs bg-white border border-gray-200 px-2 py-1 rounded-lg hover:bg-gray-100 flex-shrink-0">Kopyala</button>
            </div>
            <div className="space-y-3">
              <a href={'https://wa.me/?text=' + encodeURIComponent(waText)} target="_blank" rel="noreferrer" className="flex items-center gap-3 w-full bg-green-500 text-white px-4 py-3 rounded-xl hover:bg-green-600 text-sm font-medium">WhatsApp ile Paylaş</a>
              <a href={'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(listingUrl)} target="_blank" rel="noreferrer" className="flex items-center gap-3 w-full bg-blue-600 text-white px-4 py-3 rounded-xl hover:bg-blue-700 text-sm font-medium"><Facebook size={18} /> Facebook</a>
              <button onClick={() => { navigator.clipboard.writeText(v.brand + ' ' + v.model + ' ' + v.year + '\n' + Number(v.price).toLocaleString('tr-TR') + ' ' + v.currency + '\n\n' + listingUrl); toast.success('Kopyalandı'); }} className="flex items-center gap-3 w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-3 rounded-xl hover:opacity-90 text-sm font-medium"><Instagram size={18} /> Instagram için Kopyala</button>
            </div>
          </div>
        </div>
      )}
      {qr && <QRModal vehicle={v} onClose={() => setQr(false)} />}
    </div>
  );
}
