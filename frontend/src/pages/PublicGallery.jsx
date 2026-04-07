import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapPin, Phone, Globe, Instagram, Facebook, Car } from 'lucide-react';
import axios from 'axios';
import { AutoStockLogo } from './LogoPreview';

function VehicleCard({ vehicle: v }) {
  const [showInquiry, setShowInquiry] = useState(false);
  return (
    <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
      <Link to={`/listing/${v.id}`} className="block h-44 bg-gray-100 relative">
        {v.photos?.[0]
          ? <img src={v.photos[0]} alt={`${v.brand} ${v.model}`} className="w-full h-full object-cover" />
          : <div className="flex items-center justify-center h-full text-gray-300"><Car size={48} /></div>
        }
        <span className="absolute top-3 right-3 text-xs font-medium px-2 py-1 rounded-full bg-green-100 text-green-700">Satılık</span>
      </Link>
      <div className="p-4">
        <Link to={`/listing/${v.id}`}>
          <h3 className="font-semibold text-gray-900">{v.brand} {v.model}</h3>
          <p className="text-sm text-gray-500">{v.year} • {Number(v.mileage).toLocaleString('tr-TR')} km</p>
          <p className="text-lg font-bold text-blue-600 mt-2">{Number(v.price).toLocaleString('tr-TR')} {v.currency}</p>
          {v.fuel_type && <p className="text-xs text-gray-400 mt-1">{v.fuel_type} • {v.transmission}</p>}
        </Link>
        {!showInquiry ? (
          <button onClick={() => setShowInquiry(true)}
            className="mt-3 w-full bg-blue-50 text-blue-700 text-xs font-medium py-2 rounded-xl hover:bg-blue-100 transition-colors">
            Bilgi Al
          </button>
        ) : (
          <QuickInquiry vehicleId={v.id} onClose={() => setShowInquiry(false)} />
        )}
      </div>
    </div>
  );
}

// Mini talep formu araç kartı için
function QuickInquiry({ vehicleId, onClose }) {
  const [form, setForm] = useState({ name: '', phone: '' });
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`/api/listing/${vehicleId}/inquiry`, form);
      setSent(true);
      setTimeout(onClose, 2000);
    } catch { alert('Hata oluştu'); }
  };

  if (sent) return <p className="text-green-600 text-sm text-center py-2">Talebiniz iletildi ✓</p>;

  return (
    <form onSubmit={handleSubmit} className="space-y-2 mt-3 pt-3 border-t border-gray-100">
      <input required value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
        placeholder="Adınız *" className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500" />
      <input required type="tel" value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))}
        placeholder="Telefon *" className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500" />
      <div className="flex gap-2">
        <button type="submit" className="flex-1 bg-blue-600 text-white py-1.5 rounded-lg text-xs font-medium hover:bg-blue-700">Gönder</button>
        <button type="button" onClick={onClose} className="px-3 py-1.5 border border-gray-300 rounded-lg text-xs text-gray-500 hover:bg-gray-50">İptal</button>
      </div>
    </form>
  );
}

const STATUS_COLORS = { available: 'bg-green-100 text-green-700' };

export default function PublicGallery() {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    axios.get(`/api/public/gallery/${slug}`)
      .then(r => setData(r.data))
      .catch(() => setNotFound(true));
  }, [slug]);

  if (notFound) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <p className="text-4xl mb-4">🏢</p>
        <h1 className="text-xl font-semibold text-gray-700">Galeri bulunamadı</h1>
      </div>
    </div>
  );

  if (!data) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-gray-400">Yükleniyor...</div>
    </div>
  );

  const { gallery: g, vehicles } = data;
  const filtered = vehicles.filter(v =>
    !search || `${v.brand} ${v.model} ${v.year}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Kapak */}
      <div className="relative h-48 sm:h-64 bg-gradient-to-r from-blue-800 to-blue-600 overflow-hidden">
        {g.cover && <img src={g.cover} className="w-full h-full object-cover opacity-60" alt="Kapak" />}
      </div>

      {/* Profil */}
      <div className="max-w-5xl mx-auto px-4">
        <div className="relative -mt-12 mb-6 flex items-end gap-4">
          <div className="w-24 h-24 rounded-2xl border-4 border-white shadow-lg overflow-hidden bg-blue-100 flex-shrink-0">
            {g.logo
              ? <img src={g.logo} className="w-full h-full object-cover" alt="Logo" />
              : <div className="w-full h-full flex items-center justify-center text-blue-600 font-bold text-3xl">{g.name?.[0]}</div>
            }
          </div>
          <div className="pb-2">
            <h1 className="text-2xl font-bold text-gray-900">{g.name}</h1>
            {g.address && <p className="text-sm text-gray-500 flex items-center gap-1 mt-0.5"><MapPin size={13} />{g.address}</p>}
          </div>
        </div>

        {/* İletişim & sosyal */}
        <div className="flex flex-wrap gap-3 mb-6">
          {g.phone && (
            <a href={`tel:${g.phone}`} className="flex items-center gap-2 bg-white border border-gray-200 px-4 py-2 rounded-xl text-sm text-gray-700 hover:bg-gray-50">
              <Phone size={15} /> {g.phone}
            </a>
          )}
          {g.whatsapp && (
            <a href={`https://wa.me/${g.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noreferrer"
              className="flex items-center gap-2 bg-green-500 text-white px-4 py-2 rounded-xl text-sm hover:bg-green-600">
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
              WhatsApp
            </a>
          )}
          {g.instagram && (
            <a href={`https://instagram.com/${g.instagram}`} target="_blank" rel="noreferrer"
              className="flex items-center gap-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-2 rounded-xl text-sm">
              <Instagram size={15} /> @{g.instagram}
            </a>
          )}
          {g.facebook && (
            <a href={`https://facebook.com/${g.facebook}`} target="_blank" rel="noreferrer"
              className="flex items-center gap-2 bg-[#1877F2] text-white px-4 py-2 rounded-xl text-sm">
              <Facebook size={15} /> Facebook
            </a>
          )}
          {g.website && (
            <a href={g.website} target="_blank" rel="noreferrer"
              className="flex items-center gap-2 bg-white border border-gray-200 px-4 py-2 rounded-xl text-sm text-gray-700 hover:bg-gray-50">
              <Globe size={15} /> Website
            </a>
          )}
        </div>

        {g.description && (
          <p className="text-gray-600 text-sm mb-6 bg-white rounded-2xl border border-gray-200 p-4">{g.description}</p>
        )}

        {/* Araç listesi */}
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900">Satılık Araçlar <span className="text-gray-400 font-normal text-sm">({filtered.length})</span></h2>
          <input type="text" placeholder="Ara..." value={search} onChange={e => setSearch(e.target.value)}
            className="border border-gray-300 rounded-xl px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-40" />
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-16">
            <Car size={48} className="mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500">Şu an satılık araç yok</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pb-12">
            {filtered.map(v => (
              <VehicleCard key={v.id} vehicle={v} />
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="border-t border-gray-200 py-6 flex items-center justify-center gap-2 opacity-40">
        <AutoStockLogo size={16} />
        <span className="text-xs text-gray-500">AutoStock Cloud ile yönetiliyor</span>
      </div>
    </div>
  );
}
