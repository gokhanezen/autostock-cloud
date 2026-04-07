import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Car, Users, TrendingUp, ArrowUpRight } from 'lucide-react';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { adminApi } from './AdminAuthContext';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.get('/stats').then(r => setStats(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-full">
      <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const { totals, monthly_trend, recent_galleries } = stats;

  const statCards = [
    { label: 'Toplam Galeri', value: totals.galleries, sub: `${totals.rentacars} rent a car`, icon: Building2, color: 'blue' },
    { label: 'Toplam Araç', value: totals.vehicles, icon: Car, color: 'purple' },
    { label: 'Toplam Müşteri', value: totals.customers, icon: Users, color: 'green' },
    { label: 'Toplam Gelir', value: `₺${Number(totals.total_revenue).toLocaleString('tr-TR')}`, icon: TrendingUp, color: 'orange' },
  ];

  const colorMap = {
    blue: 'bg-blue-500/10 text-blue-400',
    purple: 'bg-purple-500/10 text-purple-400',
    green: 'bg-green-500/10 text-green-400',
    orange: 'bg-orange-500/10 text-orange-400',
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-gray-500 mt-1 text-sm">Sistem geneli istatistikler</p>
      </div>

      {/* Stat kartları */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map(({ label, value, sub, icon: Icon, color }) => (
          <div key={label} className="bg-gray-900 rounded-2xl border border-white/5 p-5">
            <div className={`inline-flex p-2.5 rounded-xl mb-4 ${colorMap[color]}`}>
              <Icon size={20} />
            </div>
            <p className="text-2xl font-bold text-white">{value}</p>
            <p className="text-sm text-gray-500 mt-1">{label}</p>
            {sub && <p className="text-xs text-gray-600 mt-0.5">{sub}</p>}
          </div>
        ))}
      </div>

      {/* Grafikler */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-gray-900 rounded-2xl border border-white/5 p-5">
          <h3 className="font-semibold text-white mb-4">Aylık Galeri Kaydı</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={monthly_trend}>
              <defs>
                <linearGradient id="adminGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#6b7280' }} />
              <YAxis tick={{ fontSize: 11, fill: '#6b7280' }} allowDecimals={false} />
              <Tooltip contentStyle={{ background: '#111827', border: '1px solid #1f2937', borderRadius: 8, color: '#f9fafb' }} />
              <Area type="monotone" dataKey="galleries" stroke="#3b82f6" strokeWidth={2} fill="url(#adminGrad)" name="Galeri" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-gray-900 rounded-2xl border border-white/5 p-5">
          <h3 className="font-semibold text-white mb-4">Aylık Araç Ekleme</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={monthly_trend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#6b7280' }} />
              <YAxis tick={{ fontSize: 11, fill: '#6b7280' }} allowDecimals={false} />
              <Tooltip contentStyle={{ background: '#111827', border: '1px solid #1f2937', borderRadius: 8, color: '#f9fafb' }} />
              <Bar dataKey="vehicles" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="Araç" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Son kayıtlar */}
      <div className="bg-gray-900 rounded-2xl border border-white/5">
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/5">
          <h3 className="font-semibold text-white">Son Kayıtlar</h3>
          <Link to="/admin/galleries" className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1">
            Tümünü Gör <ArrowUpRight size={12} />
          </Link>
        </div>
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/5">
              {['Galeri', 'Tip', 'Araç', 'Müşteri', 'Kayıt Tarihi'].map(h => (
                <th key={h} className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {recent_galleries.map(g => (
              <tr key={g.id} className="hover:bg-white/5 transition-colors">
                <td className="px-6 py-4">
                  <div>
                    <p className="font-medium text-white text-sm">{g.name}</p>
                    <p className="text-xs text-gray-500">{g.email}</p>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${g.business_type === 'rentacar' ? 'bg-purple-500/10 text-purple-400' : 'bg-blue-500/10 text-blue-400'}`}>
                    {g.business_type === 'rentacar' ? 'Rent a Car' : 'Galeri'}
                  </span>
                </td>
                <td className="px-6 py-4 text-gray-400 text-sm">{g.vehicle_count}</td>
                <td className="px-6 py-4 text-gray-400 text-sm">{g.customer_count}</td>
                <td className="px-6 py-4 text-gray-500 text-sm">
                  {new Date(g.created_at).toLocaleDateString('tr-TR')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
