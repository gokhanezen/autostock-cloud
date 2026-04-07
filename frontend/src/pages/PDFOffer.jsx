// PDF teklif belgesi — tarayıcının print özelliğini kullanır, harici kütüphane gerektirmez
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import api from '../api/axios';
import toast from 'react-hot-toast';

export default function PDFOffer() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [vehicle, setVehicle] = useState(null);
  const [gallery, setGallery] = useState(null);
  const [customerName, setCustomerName] = useState('');
  const [note, setNote] = useState('');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    Promise.all([api.get(`/vehicles/${id}`), api.get('/gallery/profile')])
      .then(([v, g]) => { setVehicle(v.data); setGallery(g.data); })
      .catch(() => { toast.error('Veri yüklenemedi'); navigate('/vehicles'); });
  }, [id]);

  if (!vehicle || !gallery) return <div className="flex items-center justify-center h-screen text-gray-400">Yükleniyor...</div>;

  const listingUrl = `${window.location.origin}/listing/${vehicle.id}`;

  if (ready) {
    return (
      <div className="min-h-screen bg-white p-8 max-w-2xl mx-auto print:p-0">
        {/* Teklif belgesi */}
        <div className="border border-gray-200 rounded-2xl overflow-hidden print:border-0 print:rounded-none">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-800 to-blue-600 p-6 text-white flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">{gallery.name}</h1>
              {gallery.address && <p className="text-blue-200 text-sm mt-1">{gallery.address}</p>}
              {gallery.phone && <p className="text-blue-200 text-sm">{gallery.phone}</p>}
            </div>
            {gallery.logo && <img src={gallery.logo} className="w-16 h-16 rounded-xl object-cover bg-white/20" alt="Logo" />}
          </div>

          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-gray-900">ARAÇ TEKLİF BELGESİ</h2>
                <p className="text-gray-500 text-sm">Tarih: {new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                {customerName && <p className="text-gray-700 text-sm mt-1">Sayın: <strong>{customerName}</strong></p>}
              </div>
              <QRCodeSVG value={listingUrl} size={80} />
            </div>

            {/* Araç fotoğrafı */}
            {vehicle.photos?.[0] && (
              <img src={vehicle.photos[0]} alt="" className="w-full h-48 object-cover rounded-xl mb-6" />
            )}

            {/* Araç bilgileri */}
            <div className="bg-gray-50 rounded-xl p-5 mb-6">
              <h3 className="text-xl font-bold text-gray-900 mb-1">{vehicle.brand} {vehicle.model} {vehicle.year}</h3>
              <p className="text-3xl font-bold text-blue-600 mb-4">{Number(vehicle.price).toLocaleString('tr-TR')} {vehicle.currency}</p>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { l: 'KM', v: `${Number(vehicle.mileage).toLocaleString('tr-TR')} km` },
                  { l: 'Yakıt', v: vehicle.fuel_type },
                  { l: 'Vites', v: vehicle.transmission },
                  { l: 'Renk', v: vehicle.color },
                  { l: 'Plaka', v: vehicle.plate },
                  { l: 'Yıl', v: vehicle.year },
                ].filter(i => i.v).map(({ l, v }) => (
                  <div key={l} className="flex justify-between border-b border-gray-200 pb-2">
                    <span className="text-gray-500 text-sm">{l}</span>
                    <span className="font-medium text-sm">{v}</span>
                  </div>
                ))}
              </div>
            </div>

            {vehicle.description && (
              <div className="mb-6">
                <h4 className="font-semibold text-gray-900 mb-2">Açıklama</h4>
                <p className="text-gray-600 text-sm leading-relaxed">{vehicle.description}</p>
              </div>
            )}

            {note && (
              <div className="bg-blue-50 rounded-xl p-4 mb-6">
                <h4 className="font-semibold text-blue-900 mb-1">Not</h4>
                <p className="text-blue-800 text-sm">{note}</p>
              </div>
            )}

            {/* Footer */}
            <div className="border-t border-gray-200 pt-4 flex items-center justify-between text-sm text-gray-500">
              <div>
                {gallery.phone && <p>📞 {gallery.phone}</p>}
                {gallery.whatsapp && <p>💬 WhatsApp: {gallery.whatsapp}</p>}
              </div>
              <div className="text-right text-xs text-gray-400">
                <p>AutoStock Cloud</p>
                <p>{listingUrl}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-3 mt-6 print:hidden">
          <button onClick={() => window.print()}
            className="flex-1 bg-blue-600 text-white py-3 rounded-xl hover:bg-blue-700 font-medium">
            🖨️ Yazdır / PDF Kaydet
          </button>
          <button onClick={() => setReady(false)}
            className="border border-gray-300 text-gray-700 px-6 py-3 rounded-xl hover:bg-gray-50">
            Düzenle
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-gray-200 p-6 w-full max-w-md shadow-sm">
        <h2 className="text-xl font-bold text-gray-900 mb-1">PDF Teklif Oluştur</h2>
        <p className="text-gray-500 text-sm mb-6">{vehicle.brand} {vehicle.model} {vehicle.year}</p>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Müşteri Adı (opsiyonel)</label>
            <input value={customerName} onChange={e => setCustomerName(e.target.value)}
              placeholder="Ahmet Yılmaz"
              className="w-full border border-gray-300 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Ek Not (opsiyonel)</label>
            <textarea value={note} onChange={e => setNote(e.target.value)} rows={3}
              placeholder="Fiyat pazarlığa açıktır..."
              className="w-full border border-gray-300 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button onClick={() => navigate(-1)}
            className="flex-1 border border-gray-300 text-gray-700 py-2.5 rounded-xl hover:bg-gray-50">
            İptal
          </button>
          <button onClick={() => setReady(true)}
            className="flex-1 bg-blue-600 text-white py-2.5 rounded-xl hover:bg-blue-700 font-medium">
            Teklif Oluştur
          </button>
        </div>
      </div>
    </div>
  );
}
