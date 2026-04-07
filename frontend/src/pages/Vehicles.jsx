import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Edit, Trash2, Share2, Car, X, Phone, Facebook, Instagram } from 'lucide-react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { VehicleCardSkeleton } from '../components/Skeleton';
import EmptyState from '../components/EmptyState';

const STATUS_LABELS = { available: 'Müsait', sold: 'Satıldı', reserved: 'Rezerve', rented: 'Kiralandı' };
const STATUS_COLORS = {
  available: 'bg-green-100 text-green-700',
  sold: 'bg-gray-100 text-gray-600',
  reserved: 'bg-yellow-100 text-yellow-700',
  rented: 'bg-blue-100 text-blue-700'
};

export default function Vehicles() {
  const [vehicles, setVehicles] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({ minPrice: '', maxPrice: '', minYear: '', maxYear: '', fuel_type: '', transmission: '' });
  const [loading, setLoading] = useState(true);
  const [shareModal, setShareModal] = useState(null);
  const { gallery } = useAuth();
  const isRentaCar = gallery?.business_type === 'rentacar';

  const fetchVehicles = async () => {
    try {
      const params = {};
      if (search) params.search = search;
      if (status) params.status = status;
      const { data } = await api.get('/vehicles', { params });

      // Client-side filtreler
      let filtered = data;
      if (filters.minPrice) filtered = filtered.filter(v => v.price >= parseFloat(filters.minPrice));
      if (filters.maxPrice) filtered = filtered.filter(v => v.price <= parseFloat(filters.maxPrice));
      if (filters.minYear) filtered = filtered.filter(v => v.year >= parseInt(filters.minYear));
      if (filters.maxYear) filtered = filtered.filter(v => v.year <= parseInt(filters.maxYear));
      if (filters.fuel_type) filtered = filtered.filter(v => v.fuel_type === filters.fuel_type);
      if (filters.transmission) filtered = filtered.filter(v => v.transmission === filters.transmission);

      setVehicles(filtered);
    } catch {
      toast.error('Araçlar yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  const activeFilterCount = Object.values(filters).filter(Boolean).length;
  const isAtLimit = !isRentaCar && vehicles.length >= 10;

  useEffect(() => { fetchVehicles(); }, [search, status, filters]);

  const handleDelete = async (id) => {
    if (!confirm('Bu aracı silmek istediğinize emin misiniz?')) return;
    try {
      await api.delete(`/vehicles/${id}`);
      toast.success('Araç silindi');
      fetchVehicles();
    } catch {
      toast.error('Silme başarısız');
    }
  };

  const handleShare = (vehicle) => {
    setShareModal(vehicle);
  };

  return (
    <div className="p-4 sm:p-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">{isRentaCar ? 'Araç Filosu' : 'Araç Stoku'}</h2>
        <div className="flex gap-2">
          <a href="/api/export/vehicles/csv"
            className="flex items-center gap-2 border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors text-sm">
            ⬇ Excel
          </a>
          <Link to="/vehicles/new"
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
            <Plus size={18} />
            {isRentaCar ? 'Araç Ekle' : 'Araç Ekle'}
          </Link>
        </div>
      </div>

      {/* Limit uyarısı */}
      {isAtLimit && (
        <div className="mb-4 bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-2xl px-5 py-4 flex items-center justify-between gap-4">
          <div>
            <p className="font-semibold text-orange-800 dark:text-orange-300 text-sm">Ücretsiz plan limitine ulaştınız</p>
            <p className="text-orange-600 dark:text-orange-400 text-xs mt-0.5">Ücretsiz planda maksimum 10 araç ekleyebilirsiniz. Sınırsız araç için Premium'a geçin.</p>
          </div>
          <span className="flex-shrink-0 bg-orange-500 text-white text-xs font-semibold px-3 py-1.5 rounded-full">
            10/10
          </span>
        </div>
      )}

      {/* Filtreler */}
      <div className="mb-6 space-y-3">
        <div className="flex gap-3 flex-wrap">
          <div className="relative flex-1 min-w-48">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Marka, model veya plaka ara..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border border-gray-300 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-900 dark:text-white"
            />
          </div>
          <select value={status} onChange={e => setStatus(e.target.value)}
            className="border border-gray-300 dark:border-gray-700 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-900 dark:text-white">
            <option value="">Tüm Durumlar</option>
            <option value="available">{isRentaCar ? 'Müsait' : 'Satılık'}</option>
            <option value="reserved">Rezerve</option>
            {isRentaCar ? <option value="rented">Kiralandı</option> : <option value="sold">Satıldı</option>}
          </select>
          <button onClick={() => setShowFilters(f => !f)}
            className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-sm transition-colors ${
              showFilters || activeFilterCount > 0
                ? 'bg-blue-600 text-white border-blue-600'
                : 'border-gray-300 dark:border-gray-700 text-gray-600 dark:text-gray-300 bg-white dark:bg-gray-900 hover:bg-gray-50'
            }`}>
            <Search size={15} />
            Filtrele {activeFilterCount > 0 && `(${activeFilterCount})`}
          </button>
        </div>

        {/* Gelişmiş filtreler */}
        {showFilters && (
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl p-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div>
              <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Min Fiyat</label>
              <input type="number" placeholder="0" value={filters.minPrice}
                onChange={e => setFilters(f => ({ ...f, minPrice: e.target.value }))}
                className="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-2 py-1.5 text-sm bg-white dark:bg-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Max Fiyat</label>
              <input type="number" placeholder="∞" value={filters.maxPrice}
                onChange={e => setFilters(f => ({ ...f, maxPrice: e.target.value }))}
                className="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-2 py-1.5 text-sm bg-white dark:bg-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Min Yıl</label>
              <input type="number" placeholder="2000" value={filters.minYear}
                onChange={e => setFilters(f => ({ ...f, minYear: e.target.value }))}
                className="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-2 py-1.5 text-sm bg-white dark:bg-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Max Yıl</label>
              <input type="number" placeholder={new Date().getFullYear()} value={filters.maxYear}
                onChange={e => setFilters(f => ({ ...f, maxYear: e.target.value }))}
                className="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-2 py-1.5 text-sm bg-white dark:bg-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Yakıt</label>
              <select value={filters.fuel_type} onChange={e => setFilters(f => ({ ...f, fuel_type: e.target.value }))}
                className="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-2 py-1.5 text-sm bg-white dark:bg-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="">Tümü</option>
                {['Benzin', 'Dizel', 'LPG', 'Hibrit', 'Elektrik'].map(f => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Vites</label>
              <select value={filters.transmission} onChange={e => setFilters(f => ({ ...f, transmission: e.target.value }))}
                className="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-2 py-1.5 text-sm bg-white dark:bg-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="">Tümü</option>
                {['Manuel', 'Otomatik', 'Yarı Otomatik'].map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            {activeFilterCount > 0 && (
              <div className="col-span-full">
                <button onClick={() => setFilters({ minPrice: '', maxPrice: '', minYear: '', maxYear: '', fuel_type: '', transmission: '' })}
                  className="text-xs text-red-500 hover:text-red-700">
                  Filtreleri Temizle
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[1,2,3,4,5,6].map(i => <VehicleCardSkeleton key={i} />)}
        </div>
      ) : vehicles.length === 0 ? (
        <EmptyState
          icon="🚗"
          title="Henüz araç eklenmemiş"
          description="İlk aracını ekleyerek stok yönetimine başla."
          action={
            <Link to="/vehicles/new" className="inline-flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-xl hover:bg-blue-700 transition-colors text-sm font-medium btn-press">
              <Plus size={16} /> Araç Ekle
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {vehicles.map(v => (
            <div key={v.id} className="vehicle-card stagger-item bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden">
              {/* Fotoğraf — tıklanabilir */}
              <Link to={`/vehicles/${v.id}`} className="block h-44 bg-gray-100 relative">
                {v.photos?.[0] ? (
                  <img src={v.photos[0]} alt={`${v.brand} ${v.model}`} className="w-full h-full object-cover" />
                ) : (
                  <div className="flex items-center justify-center h-full text-gray-300">
                    <Car size={48} />
                  </div>
                )}
                <span className={`absolute top-3 right-3 text-xs font-medium px-2 py-1 rounded-full ${STATUS_COLORS[v.status]}`}>
                  {STATUS_LABELS[v.status]}
                </span>
              </Link>

              {/* Bilgiler */}
              <div className="p-4">
                <Link to={`/vehicles/${v.id}`} className="block hover:text-blue-600 transition-colors">
                  <h3 className="font-semibold text-gray-900">{v.brand} {v.model}</h3>
                  <p className="text-sm text-gray-500">{v.year} • {Number(v.mileage).toLocaleString('tr-TR')} km</p>
                </Link>
                <p className="text-lg font-bold text-blue-600 mt-2">
                  {isRentaCar && v.daily_price
                    ? `₺${Number(v.daily_price).toLocaleString('tr-TR')}/gün`
                    : `${Number(v.price).toLocaleString('tr-TR')} ${v.currency}`
                  }
                </p>
                {v.fuel_type && <p className="text-xs text-gray-400 mt-1">{v.fuel_type} • {v.transmission}</p>}

                <div className="flex gap-2 mt-4">
                  <button
                    onClick={() => handleShare(v)}
                    className="flex items-center gap-1 text-xs bg-green-50 text-green-700 px-3 py-1.5 rounded-lg hover:bg-green-100 transition-colors"
                  >
                    <Share2 size={13} />
                    Paylaş
                  </button>
                  <Link
                    to={`/vehicles/${v.id}/edit`}
                    className="flex items-center gap-1 text-xs bg-gray-50 text-gray-700 px-3 py-1.5 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <Edit size={13} />
                    Düzenle
                  </Link>
                  <Link
                    to={`/vehicles/${v.id}/expenses`}
                    className="flex items-center gap-1 text-xs bg-orange-50 text-orange-700 px-3 py-1.5 rounded-lg hover:bg-orange-100 transition-colors"
                  >
                    Kâr/Zarar
                  </Link>
                  <button
                    onClick={() => handleDelete(v.id)}
                    className="flex items-center gap-1 text-xs bg-red-50 text-red-600 px-3 py-1.5 rounded-lg hover:bg-red-100 transition-colors ml-auto"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Paylaşım Modalı */}
      {shareModal && (
        <ShareModal vehicle={shareModal} onClose={() => setShareModal(null)} />
      )}
    </div>
  );
}

function ShareModal({ vehicle: v, onClose }) {
  const listingUrl = `${window.location.origin}/listing/${v.id}`;

  const whatsappText = `🚗 *${v.brand} ${v.model} ${v.year}*\n💰 ${Number(v.price).toLocaleString('tr-TR')} ${v.currency}\n📍 ${Number(v.mileage).toLocaleString('tr-TR')} km${v.fuel_type ? `\n⛽ ${v.fuel_type}` : ''}${v.transmission ? ` • ${v.transmission}` : ''}\n\n🔗 ${listingUrl}`;

  const igText = `🚗 ${v.brand} ${v.model} ${v.year}\n💰 ${Number(v.price).toLocaleString('tr-TR')} ${v.currency}\n📍 ${Number(v.mileage).toLocaleString('tr-TR')} km\n\n${listingUrl}`;

  const copyToClipboard = (text, label) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} kopyalandı`);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-semibold text-gray-900">Aracı Paylaş</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
        </div>

        <div className="bg-gray-50 rounded-xl p-3 mb-5 flex items-center gap-2">
          <span className="text-xs text-gray-500 truncate flex-1">{listingUrl}</span>
          <button onClick={() => copyToClipboard(listingUrl, 'Link')}
            className="text-xs bg-white border border-gray-200 px-2 py-1 rounded-lg hover:bg-gray-100 flex-shrink-0">
            Kopyala
          </button>
        </div>

        <div className="space-y-3">
          {/* WhatsApp */}
          <a href={`https://wa.me/?text=${encodeURIComponent(whatsappText)}`}
            target="_blank" rel="noreferrer"
            className="flex items-center gap-3 w-full bg-green-500 text-white px-4 py-3 rounded-xl hover:bg-green-600 transition-colors">
            <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current flex-shrink-0"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
            <div className="text-left">
              <p className="font-medium text-sm">WhatsApp ile Paylaş</p>
              <p className="text-xs text-green-100">Metin + link gönderilir</p>
            </div>
          </a>

          {/* Facebook */}
          <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(listingUrl)}`}
            target="_blank" rel="noreferrer"
            className="flex items-center gap-3 w-full bg-[#1877F2] text-white px-4 py-3 rounded-xl hover:bg-[#166fe5] transition-colors">
            <Facebook size={20} className="flex-shrink-0" />
            <div className="text-left">
              <p className="font-medium text-sm">Facebook'ta Paylaş</p>
              <p className="text-xs text-blue-200">İlan sayfası paylaşılır</p>
            </div>
          </a>

          {/* Instagram */}
          <button onClick={() => copyToClipboard(igText, 'Instagram metni')}
            className="flex items-center gap-3 w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-3 rounded-xl hover:opacity-90 transition-opacity">
            <Instagram size={20} className="flex-shrink-0" />
            <div className="text-left">
              <p className="font-medium text-sm">Instagram için Kopyala</p>
              <p className="text-xs text-pink-100">Metin panoya kopyalanır, yapıştır</p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
