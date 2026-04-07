import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdminAuth } from './AdminAuthContext';
import { AutoStockLogo } from '../pages/LogoPreview';

export default function AdminLogin() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAdminAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(form.email, form.password);
      navigate('/admin');
    } catch (err) {
      setError(err.response?.data?.error || 'Giriş başarısız');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 50%, #0f172a 100%)' }}>
      {/* Sol panel */}
      <div className="hidden lg:flex flex-col items-center justify-center flex-1 p-12 gap-8">
        <AutoStockLogo size={100} />
        <div className="text-center">
          <h1 className="text-4xl font-extrabold text-white tracking-tight">AutoStock Cloud</h1>
          <p className="text-blue-300 mt-3 text-lg">Admin Paneli</p>
          <p className="text-blue-400/60 mt-2 text-sm">Sistem yönetimi ve analitik</p>
        </div>
        <div className="grid grid-cols-2 gap-4 mt-4 w-full max-w-xs">
          {[
            { label: 'Galeriler', icon: '🏢' },
            { label: 'Araçlar', icon: '🚗' },
            { label: 'Müşteriler', icon: '👥' },
            { label: 'Gelir', icon: '💰' },
          ].map(({ label, icon }) => (
            <div key={label} className="bg-white/10 rounded-xl p-4 text-center">
              <div className="text-2xl mb-1">{icon}</div>
              <p className="text-white/70 text-xs">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Sağ panel */}
      <div className="flex flex-col items-center justify-center w-full lg:w-[420px] bg-white p-10">
        <div className="w-full max-w-sm">
          <div className="flex justify-center mb-8 lg:hidden">
            <AutoStockLogo size={56} />
          </div>
          <div className="mb-8">
            <span className="inline-flex items-center gap-2 bg-red-50 text-red-600 text-xs font-semibold px-3 py-1.5 rounded-full mb-4">
              🔐 Admin Erişimi
            </span>
            <h2 className="text-2xl font-bold text-gray-900">Admin Girişi</h2>
            <p className="text-gray-400 text-sm mt-1">Yetkili personel girişi</p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl mb-4 flex items-center gap-2">
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input type="email" required value={form.email}
                onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                placeholder="admin@autostock.app"
                className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Şifre</label>
              <input type="password" required value={form.password}
                onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
            </div>
            <button type="submit" disabled={loading}
              className="w-full bg-gray-900 text-white py-3 rounded-xl font-medium hover:bg-gray-800 disabled:opacity-50 transition-colors text-sm">
              {loading ? 'Giriş yapılıyor...' : 'Admin Girişi'}
            </button>
          </form>

          <p className="text-center text-xs text-gray-400 mt-6">
            Bu sayfa sadece yetkili personele açıktır.
          </p>
        </div>
      </div>
    </div>
  );
}
