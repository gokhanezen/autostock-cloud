import { useEffect, useState, useRef } from 'react';
import { Camera, Save, Building2 } from 'lucide-react';
import api from '../api/axios';
import toast from 'react-hot-toast';

export default function BusinessProfile() {
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const logoRef = useRef();
  const coverRef = useRef();

  useEffect(() => {
    api.get('/gallery/profile').then(r => {
      setProfile(r.data);
      setForm({
        name: r.data.name || '',
        phone: r.data.phone || '',
        address: r.data.address || '',
        whatsapp: r.data.whatsapp || '',
        website: r.data.website || '',
        instagram: r.data.instagram || '',
        facebook: r.data.facebook || '',
        description: r.data.description || '',
        slug: r.data.slug || '',
      });
    }).catch(() => toast.error('Profil yüklenemedi'));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put('/gallery/profile', form);
      setProfile(data);
      toast.success('Profil güncellendi');
    } catch {
      toast.error('Güncelleme başarısız');
    } finally {
      setSaving(false);
    }
  };

  const uploadFile = async (file, type) => {
    const fd = new FormData();
    fd.append(type, file);
    try {
      const { data } = await api.post(`/gallery/${type}`, fd);
      setProfile(prev => ({ ...prev, ...data }));
      toast.success(`${type === 'logo' ? 'Logo' : 'Kapak fotoğrafı'} güncellendi`);
    } catch {
      toast.error('Yükleme başarısız');
    }
  };

  const set = (k) => (e) => setForm(prev => ({ ...prev, [k]: e.target.value }));

  if (!profile) return <div className="p-8 text-gray-400">Yükleniyor...</div>;

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <Building2 size={24} className="text-blue-600" />
        <h2 className="text-2xl font-bold text-gray-900">İşletme Profili</h2>
      </div>

      {/* Kapak + Logo */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden mb-6">
        {/* Kapak fotoğrafı */}
        <div className="relative h-44 bg-gradient-to-r from-blue-500 to-blue-700 group cursor-pointer"
          onClick={() => coverRef.current.click()}>
          {profile.cover ? (
            <img src={profile.cover} className="w-full h-full object-cover" alt="Kapak" />
          ) : (
            <div className="flex items-center justify-center h-full text-white/60 text-sm">
              Kapak fotoğrafı ekle
            </div>
          )}
          <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <Camera size={28} className="text-white" />
          </div>
          <input ref={coverRef} type="file" accept="image/*" className="hidden"
            onChange={e => e.target.files[0] && uploadFile(e.target.files[0], 'cover')} />
        </div>

        {/* Logo */}
        <div className="px-6 pb-6">
          <div className="relative -mt-10 mb-4 inline-block group cursor-pointer"
            onClick={() => logoRef.current.click()}>
            <div className="w-20 h-20 rounded-2xl border-4 border-white shadow-md overflow-hidden bg-blue-100">
              {profile.logo ? (
                <img src={profile.logo} className="w-full h-full object-cover" alt="Logo" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-blue-600 font-bold text-2xl">
                  {profile.name?.[0] || 'G'}
                </div>
              )}
            </div>
            <div className="absolute inset-0 rounded-2xl bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <Camera size={18} className="text-white" />
            </div>
            <input ref={logoRef} type="file" accept="image/*" className="hidden"
              onChange={e => e.target.files[0] && uploadFile(e.target.files[0], 'logo')} />
          </div>
          <p className="text-xs text-gray-400">Logo ve kapak fotoğrafına tıklayarak değiştir</p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSave} className="space-y-6">
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Temel Bilgiler</h3>
          <div className="grid grid-cols-2 gap-4">
            {[
              { key: 'name', label: 'İşletme Adı *', required: true },
              { key: 'phone', label: 'Telefon', type: 'tel' },
              { key: 'whatsapp', label: 'WhatsApp Numarası', type: 'tel', placeholder: '+905551234567' },
              { key: 'address', label: 'Adres' },
              { key: 'website', label: 'Website', placeholder: 'https://...' },
            ].map(({ key, label, type = 'text', placeholder, required }) => (
              <div key={key} className={key === 'address' ? 'col-span-2' : ''}>
                <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                <input type={type} required={required} value={form[key] || ''} onChange={set(key)} placeholder={placeholder}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
            ))}
          </div>
          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">İşletme Hakkında</label>
            <textarea value={form.description || ''} onChange={set('description')} rows={3}
              placeholder="Galerini kısaca tanıt..."
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
          </div>
          {/* Galeri sayfası URL */}
          <div className="mt-4 p-4 bg-blue-50 rounded-xl">
            <label className="block text-sm font-medium text-gray-700 mb-1">Herkese Açık Galeri Sayfası</label>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-400 flex-shrink-0">/galeri/</span>
              <input value={form.slug || ''} onChange={set('slug')} placeholder="galeri-adiniz"
                className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
            </div>
            {form.slug && (
              <a href={`/galeri/${form.slug}`} target="_blank" rel="noreferrer"
                className="text-xs text-blue-600 hover:underline mt-1 inline-block">
                Sayfayı Görüntüle →
              </a>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Sosyal Medya</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Instagram</label>
              <div className="flex">
                <span className="bg-gray-50 border border-r-0 border-gray-300 rounded-l-lg px-3 py-2 text-gray-400 text-sm">@</span>
                <input value={form.instagram || ''} onChange={set('instagram')} placeholder="kullanici_adi"
                  className="flex-1 border border-gray-300 rounded-r-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Facebook</label>
              <div className="flex">
                <span className="bg-gray-50 border border-r-0 border-gray-300 rounded-l-lg px-3 py-2 text-gray-400 text-sm">fb.com/</span>
                <input value={form.facebook || ''} onChange={set('facebook')} placeholder="sayfa_adi"
                  className="flex-1 border border-gray-300 rounded-r-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
            </div>
          </div>
        </div>

        <button type="submit" disabled={saving}
          className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white py-3 rounded-xl hover:bg-blue-700 disabled:opacity-50 transition-colors font-medium">
          <Save size={18} />
          {saving ? 'Kaydediliyor...' : 'Değişiklikleri Kaydet'}
        </button>
      </form>
    </div>
  );
}
