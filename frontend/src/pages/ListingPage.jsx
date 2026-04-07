import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Phone, MapPin, Globe, Instagram, Facebook, ChevronLeft, ChevronRight } from 'lucide-react';
import axios from 'axios';
import { AutoStockLogo } from './LogoPreview';

function InquiryForm({ vehicleId, galleryPhone, galleryWhatsapp }) {
  const [form, setForm] = useState({ name: '', phone: '', message: '' });
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post(`/api/listing/${vehicleId}/inquiry`, form);
      setSent(true);
    } catch {
      alert('Bir hata oluştu, lütfen tekrar deneyin.');
    } finally {
      setLoading(false);
    }
  };

  if (sent) return (
    <div className="bg-green-50 border border-green-200 rounded-2xl p-6 text-center">
      <div className="text-3xl mb-3">✅</div>
      <h3 className="font-semibold text-green-800 mb-1">Talebiniz İletildi</h3>
      <p className="text-green-600 text-sm">Galeri en kısa sürede sizinle iletişime geçecek.</p>
    </div>
  );

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6">
      <h3 className="font-semibold text-gray-900 mb-4">Bilgi Al</h3>
      <form onSubmit={handleSubmit} className="space-y-3">
        <input required value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
          placeholder="Adınız Soyadınız *"
          className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        <input required type="tel" value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))}
          placeholder="Telefon Numaranız *"
          className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        <textarea value={form.message} onChange={e => setForm(p => ({ ...p, message: e.target.value }))}
          placeholder="Mesajınız (opsiyonel)" rows={2}
          className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
        <button type="submit" disabled={loading}
          className="w-full bg-blue-600 text-white py-2.5 rounded-xl hover:bg-blue-700 disabled:opacity-50 font-medium text-sm transition-colors">
          {loading ? 'Gönderiliyor...' : 'Bilgi Talep Et'}
        </button>
      </form>
    </div>
  );
}

export default function ListingPage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [photoIdx, setPhotoIdx] = useState(0);

  useEffect(() => {
    axios.get(`/api/listing/${id}`)
      .then(r => setData(r.data))
      .catch(() => setNotFound(true));
  }, [id]);

  if (notFound) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <p className="text-4xl mb-4">🚗</p>
        <h1 className="text-xl font-semibold text-gray-700">İlan bulunamadı</h1>
        <p className="text-gray-400 mt-2">Bu ilan kaldırılmış veya satılmış olabilir.</p>
      </div>
    </div>
  );

  if (!data) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-gray-400">Yükleniyor...</div>
    </div>
  );

  const { vehicle: v, gallery: g } = data;
  const photos = v.photos || [];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Galeri header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center gap-4">
          {g?.logo ? (
            <img src={g.logo} alt={g.name} className="w-12 h-12 rounded-full object-cover border border-gray-200" />
          ) : (
            <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-lg">
              {g?.name?.[0] || 'G'}
            </div>
          )}
          <div>
            <h2 className="font-semibold text-gray-900">{g?.name}</h2>
            {g?.address && <p className="text-sm text-gray-500 flex items-center gap-1"><MapPin size={12} />{g.address}</p>}
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-6">
        {/* Fotoğraf galerisi */}
        {photos.length > 0 ? (
          <div className="relative bg-black rounded-2xl overflow-hidden mb-6" style={{ aspectRatio: '16/9' }}>
            <img src={photos[photoIdx]} alt={`${v.brand} ${v.model}`} className="w-full h-full object-contain" />
            {photos.length > 1 && (
              <>
                <button onClick={() => setPhotoIdx(i => (i - 1 + photos.length) % photos.length)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/50 text-white rounded-full p-2 hover:bg-black/70">
                  <ChevronLeft size={20} />
                </button>
                <button onClick={() => setPhotoIdx(i => (i + 1) % photos.length)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/50 text-white rounded-full p-2 hover:bg-black/70">
                  <ChevronRight size={20} />
                </button>
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                  {photos.map((_, i) => (
                    <button key={i} onClick={() => setPhotoIdx(i)}
                      className={`w-2 h-2 rounded-full transition-colors ${i === photoIdx ? 'bg-white' : 'bg-white/40'}`} />
                  ))}
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="bg-gray-200 rounded-2xl h-64 flex items-center justify-center mb-6 text-gray-400 text-5xl">🚗</div>
        )}

        {/* Küçük thumbnail'lar */}
        {photos.length > 1 && (
          <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
            {photos.map((src, i) => (
              <button key={i} onClick={() => setPhotoIdx(i)}
                className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors ${i === photoIdx ? 'border-blue-500' : 'border-transparent'}`}>
                <img src={src} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}

        {/* Araç bilgileri */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-4">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{v.brand} {v.model}</h1>
              <p className="text-gray-500">{v.year}</p>
            </div>
            <p className="text-2xl font-bold text-blue-600">
              {Number(v.price).toLocaleString('tr-TR')} {v.currency}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'KM', value: `${Number(v.mileage).toLocaleString('tr-TR')} km` },
              { label: 'Yakıt', value: v.fuel_type },
              { label: 'Vites', value: v.transmission },
              { label: 'Renk', value: v.color },
              { label: 'Plaka', value: v.plate },
            ].filter(i => i.value).map(({ label, value }) => (
              <div key={label} className="bg-gray-50 rounded-xl px-4 py-3">
                <p className="text-xs text-gray-400 mb-0.5">{label}</p>
                <p className="font-medium text-gray-800">{value}</p>
              </div>
            ))}
          </div>

          {v.description && (
            <div className="mt-4 pt-4 border-t border-gray-100">
              <p className="text-sm text-gray-600 leading-relaxed">{v.description}</p>
            </div>
          )}
        </div>

        {/* Talep Formu */}
        <InquiryForm vehicleId={v.id} galleryPhone={g?.phone} galleryWhatsapp={g?.whatsapp} />

        {/* İletişim & Paylaşım */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h3 className="font-semibold text-gray-900 mb-4">İletişim & Paylaş</h3>
          <div className="flex flex-wrap gap-3">
            {/* WhatsApp */}
            {g?.whatsapp && (
              <a href={`https://wa.me/${g.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(`Merhaba, ${v.brand} ${v.model} ${v.year} aracı hakkında bilgi almak istiyorum.`)}`}
                target="_blank" rel="noreferrer"
                className="flex items-center gap-2 bg-green-500 text-white px-4 py-2.5 rounded-xl hover:bg-green-600 transition-colors font-medium text-sm">
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                WhatsApp
              </a>
            )}

            {/* Telefon */}
            {g?.phone && (
              <a href={`tel:${g.phone}`}
                className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-xl hover:bg-blue-700 transition-colors font-medium text-sm">
                <Phone size={16} />
                Ara
              </a>
            )}

            {/* Facebook */}
            <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`}
              target="_blank" rel="noreferrer"
              className="flex items-center gap-2 bg-[#1877F2] text-white px-4 py-2.5 rounded-xl hover:bg-[#166fe5] transition-colors font-medium text-sm">
              <Facebook size={16} />
              Facebook
            </a>

            {/* Instagram kopyala */}
            <button
              onClick={() => {
                const text = `🚗 ${v.brand} ${v.model} ${v.year}\n💰 ${Number(v.price).toLocaleString('tr-TR')} ${v.currency}\n📍 ${Number(v.mileage).toLocaleString('tr-TR')} km\n\n${window.location.href}`;
                navigator.clipboard.writeText(text);
                alert('Instagram için metin kopyalandı! Yeni gönderi oluştururken yapıştır.');
              }}
              className="flex items-center gap-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-2.5 rounded-xl hover:opacity-90 transition-opacity font-medium text-sm">
              <Instagram size={16} />
              Instagram
            </button>

            {/* Link kopyala */}
            <button
              onClick={() => { navigator.clipboard.writeText(window.location.href); alert('Link kopyalandı!'); }}
              className="flex items-center gap-2 bg-gray-100 text-gray-700 px-4 py-2.5 rounded-xl hover:bg-gray-200 transition-colors font-medium text-sm">
              🔗 Linki Kopyala
            </button>
          </div>
        </div>

        {/* Powered by footer */}
        <div className="flex items-center justify-center gap-2 py-6 opacity-40">
          <AutoStockLogo size={18} />
          <span className="text-xs text-gray-500">AutoStock Cloud ile yönetiliyor</span>
        </div>
      </div>
    </div>
  );
}
