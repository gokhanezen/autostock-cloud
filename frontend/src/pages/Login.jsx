import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { AutoStockLogo, AutoStockLogoHorizontal } from './LogoPreview';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Giriş başarısız');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 50%, #0f172a 100%)' }}>
      {/* Sol panel — marka */}
      <div className="hidden lg:flex flex-col items-center justify-center flex-1 p-12 gap-8">
        <AutoStockLogo size={120} />
        <div className="text-center">
          <h1 className="text-4xl font-extrabold text-white tracking-tight">AutoStock Cloud</h1>
          <p className="text-blue-300 mt-3 text-lg">Galerini dijitale taşı.</p>
          <p className="text-blue-400/60 mt-2 text-sm">Araç stoku · Müşteri yönetimi · Paylaşım</p>
        </div>
      </div>

      {/* Sağ panel — form */}
      <div className="flex flex-col items-center justify-center w-full lg:w-[420px] bg-white p-10">
        <div className="w-full max-w-sm">
          <div className="flex justify-center mb-8 lg:hidden">
            <AutoStockLogo size={64} />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-1">Giriş Yap</h2>
          <p className="text-gray-400 text-sm mb-8">Galeri hesabınıza giriş yapın</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="galeri@email.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Şifre</label>
            <input
              type="password"
              required
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2.5 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {loading ? 'Giriş yapılıyor...' : 'Giriş Yap'}
          </button>
        </form>
        <p className="text-center text-sm text-gray-500 mt-6">
          Hesabınız yok mu?{' '}
          <Link to="/register" className="text-blue-600 hover:underline font-medium">Kayıt Ol</Link>
        </p>
        </div>
      </div>
    </div>
  );
}
