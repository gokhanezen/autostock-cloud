import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Car, Users, TrendingUp, Plus, Key } from 'lucide-react';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { StatCardSkeleton } from '../components/Skeleton';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [chartData, setChartData] = useState([]);
  const { gallery } = useAuth();
  const isRentaCar = gallery?.business_type === 'rentacar';

  useEffect(() => {
    api.get('/dashboard').then(r => {
      setStats(r.data);
      setChartData(r.data.monthly_data || []);
    }).catch(() => {});
  }, []);

  const cards = stats ? (isRentaCar ? [
    { label: 'Müsait Araç', value: stats.available_vehicles, icon: Car, color: 'blue' },
    { label: 'Kirada Araç', value: stats.rented_vehicles, icon: Key, color: 'purple' },
    { label: 'Toplam Müşteri', value: stats.total_customers, icon: Users, color: 'green' },
    { label: 'Kiralama Geliri', value: `₺${Number(stats.rental_revenue || 0).toLocaleString('tr-TR')}`, icon: TrendingUp, color: 'orange' }
  ] : [
    { label: 'Satılık Araç', value: stats.available_vehicles, icon: Car, color: 'blue' },
    { label: 'Toplam Müşteri', value: stats.total_customers, icon: Users, color: 'green' },
    { label: 'Satılan Araç', value: stats.sold_vehicles, icon: TrendingUp, color: 'purple' },
    { label: 'Net Kâr', value: `₺${Number(stats.total_profit || 0).toLocaleString('tr-TR')}`, icon: TrendingUp, color: 'orange' }
  ]) : [];

  const colorMap = {
    blue: 'bg-blue-50 dark:bg-blue-900/30 text-blue-600',
    green: 'bg-green-50 dark:bg-green-900/30 text-green-600',
    purple: 'bg-purple-50 dark:bg-purple-900/30 text-purple-600',
    orange: 'bg-orange-50 dark:bg-orange-900/30 text-orange-600'
  };

  return (
    <div className="p-4 sm:p-8">
      <div className="flex items-center justify-between mb-6 sm:mb-8">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h2>
          <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">Genel durum</p>
        </div>
        <Link to="/vehicles/new"
          className="flex items-center gap-2 bg-blue-600 text-white px-3 py-2 sm:px-4 sm:py-2 rounded-xl hover:bg-blue-700 transition-colors text-sm">
          <Plus size={16} />
          <span className="hidden sm:inline">Araç Ekle</span>
          <span className="sm:hidden">Ekle</span>
        </Link>
      </div>

      {/* Stat kartları */}
      {stats ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 mb-6 sm:mb-8">
          {cards.map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="bg-white dark:bg-gray-900 rounded-2xl p-4 sm:p-6 border border-gray-200 dark:border-gray-800">
              <div className={`inline-flex p-2 sm:p-3 rounded-xl mb-3 sm:mb-4 ${colorMap[color]}`}>
                <Icon size={18} />
              </div>
              <p className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
              <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">{label}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 mb-6 sm:mb-8">
          {[1,2,3,4].map(i => <StatCardSkeleton key={i} />)}
        </div>
      )}

      {/* Chartlar — her zaman göster */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 mb-6 sm:mb-8">
          {/* Gelir trendi */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Aylık Gelir Trendi</h3>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9ca3af' }} />
                <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} tickFormatter={v => `₺${(v/1000).toFixed(0)}k`} />
                <Tooltip formatter={v => [`₺${Number(v).toLocaleString('tr-TR')}`, 'Gelir']} />
                <Area type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={2} fill="url(#colorRevenue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Satış/Kiralama sayısı */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
              {isRentaCar ? 'Aylık Kiralama' : 'Aylık Satış'}
            </h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9ca3af' }} />
                <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} allowDecimals={false} />
                <Tooltip formatter={v => [v, isRentaCar ? 'Kiralama' : 'Satış']} />
                <Bar dataKey="count" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      {/* Hızlı erişim */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link to="/vehicles" className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-gray-200 dark:border-gray-800 hover:border-blue-300 dark:hover:border-blue-700 transition-colors group">
          <div className="flex items-center gap-4">
            <div className="bg-blue-50 dark:bg-blue-900/30 p-4 rounded-xl group-hover:bg-blue-100 dark:group-hover:bg-blue-900/50 transition-colors">
              <Car size={24} className="text-blue-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white">{isRentaCar ? 'Araç Filosu' : 'Araç Stoku'}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Araçları görüntüle ve yönet</p>
            </div>
          </div>
        </Link>
        <Link to="/customers" className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-gray-200 dark:border-gray-800 hover:border-green-300 dark:hover:border-green-700 transition-colors group">
          <div className="flex items-center gap-4">
            <div className="bg-green-50 dark:bg-green-900/30 p-4 rounded-xl group-hover:bg-green-100 dark:group-hover:bg-green-900/50 transition-colors">
              <Users size={24} className="text-green-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white">Müşteri Listesi</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Müşterileri görüntüle ve yönet</p>
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
}
