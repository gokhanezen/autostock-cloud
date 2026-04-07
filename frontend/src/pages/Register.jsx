import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { AutoStockLogo } from './LogoPreview';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', address: '', business_type: 'gallery' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(form);
      navigate('/');
      toast.success('Hoş geldiniz!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Kayıt başarısız');
    } finally {
      setLoading(false);
    }
  };

  const field = (key, label, type = 'text', placeholder = '', required = false) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}{required && ' *'}</label>
      <input
        type={type}
        required={required}
        value={form[key]}
        onChange={e => setForm({ ...form, [key]: e.target.value })}
        placeholder={placeholder}
        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
    </div>
  );

  return (
    <div className="min-h-screen flex" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 50%, #0f172a 100%)' }}>
      <div className="hidden lg:flex flex-col items-center justify-center flex-1 p-12 gap-8">
        <AutoStockLogo size={120} />
        <div className="text-center">
          <h1 className="text-4xl font-extrabold text-white tracking-tight">AutoStock Cloud</h1>
          <p className="text-blue-300 mt-3 text-lg">Galerini dijitale taşı.</p>
          <p className="text-blue-400/60 mt-2 text-sm">2 dakikada kayıt ol, hemen kullanmaya başla.</p>
        </div>
      </div>

      <div className="flex flex-col items-center justify-center w-full lg:w-[460px] bg-white p-10 overflow-y-auto">
        <div className="w-full max-w-sm">
          <div className="flex justify-center mb-6 lg:hidden">
            <AutoStockLogo size={56} />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-1">Galeri Kaydı</h2>
          <p className="text-gray-400 text-sm mb-8">Ücretsiz hesap oluşturun</p>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* İşletme tipi seçimi */}
            <div className="grid grid-cols-2 gap-3 mb-2">
              {[
                { value: 'gallery', label: '🚗 Galeri', desc: 'Araç alım satım' },
                { value: 'rentacar', label: '🔑 Rent a Car', desc: 'Araç kiralama' }
              ].map(({ value, label, desc }) => (
                <button key={value} type="button"
                  onClick={() => setForm(p => ({ ...p, business_type: value }))}
                  className={`p-3 rounded-xl border-2 text-left transition-all ${
                    form.business_type === value
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}>
                  <p className="font-semibold text-sm text-gray-900">{label}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{desc}</p>
                </button>
              ))}
            </div>
            {field('name', form.business_type === 'rentacar' ? 'Şirket Adı' : 'Galeri Adı', 'text', 'Örn: Yılmaz Otomotiv', true)}
            {field('email', 'Email', 'email', 'info@email.com', true)}
            {field('password', 'Şifre', 'password', '', true)}
            {field('phone', 'Telefon', 'tel', '+90 555 000 00 00')}
            {field('address', 'Adres', 'text', 'İşletme adresi')}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-2.5 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              {loading ? 'Kaydediliyor...' : 'Kayıt Ol'}
            </button>
          </form>
          <p className="text-center text-sm text-gray-500 mt-6">
            Zaten hesabınız var mı?{' '}
            <Link to="/login" className="text-blue-600 hover:underline font-medium">Giriş Yap</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
