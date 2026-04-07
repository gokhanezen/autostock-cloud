import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ArrowUpRight, Trash2, PauseCircle, PlayCircle } from 'lucide-react';
import { adminApi } from './AdminAuthContext';
import toast from 'react-hot-toast';

export default function AdminGalleries() {
  const [galleries, setGalleries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [type, setType] = useState('');
  const [sort, setSort] = useState('newest');

  const fetchGalleries = async () => {
    try {
      const params = {};
      if (search) params.search = search;
      if (type) params.type = type;
      if (sort) params.sort = sort;
      const { data } = await adminApi.get('/galleries', { params });
      setGalleries(data);
    } catch { toast.error('Veriler yüklenemedi'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchGalleries(); }, [search, type, sort]);

  const handleStatus = async (id, currentStatus) => {
    const newStatus = currentStatus === 'suspended' ? 'active' : 'suspended';
    const msg = newStatus === 'suspended' ? 'Galeri dondurulsun mu?' : 'Galeri aktif edilsin mi?';
    if (!confirm(msg)) return;
    try {
      await adminApi.put(`/galleries/${id}/status`, { status: newStatus });
      toast.success(newStatus === 'suspended' ? 'Donduruldu' : 'Aktif edildi');
      fetchGalleries();
    } catch { toast.error('İşlem başarısız'); }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`"${name}" galerisini ve TÜM verilerini silmek istediğinize emin misiniz? Bu işlem geri alınamaz!`)) return;
    try {
      await adminApi.delete(`/galleries/${id}`);
      toast.success('Galeri silindi');
      fetchGalleries();
    } catch { toast.error('Silme başarısız'); }
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Galeriler</h1>
          <p className="text-gray-500 mt-1 text-sm">{galleries.length} kayıt</p>
        </div>
      </div>

      {/* Filtreler */}
      <div className="flex gap-3 mb-6 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input type="text" placeholder="Galeri adı veya email ara..." value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-gray-900 border border-white/10 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <select value={type} onChange={e => setType(e.target.value)}
          className="bg-gray-900 border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500">
          <option value="">Tüm Tipler</option>
          <option value="gallery">Galeri</option>
          <option value="rentacar">Rent a Car</option>
        </select>
        <select value={sort} onChange={e => setSort(e.target.value)}
          className="bg-gray-900 border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500">
          <option value="newest">En Yeni</option>
          <option value="oldest">En Eski</option>
          <option value="vehicles">Araç Sayısı</option>
          <option value="revenue">Gelir</option>
        </select>
      </div>

      {/* Tablo */}
      <div className="bg-gray-900 rounded-2xl border border-white/5 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/5">
              {['Galeri', 'Tip', 'Araç', 'Müşteri', 'Satış', 'Gelir', 'Durum', 'Kayıt', ''].map(h => (
                <th key={h} className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i}>
                  {Array.from({ length: 9 }).map((_, j) => (
                    <td key={j} className="px-4 py-4">
                      <div className="h-4 bg-gray-800 rounded animate-pulse" />
                    </td>
                  ))}
                </tr>
              ))
            ) : galleries.map(g => (
              <tr key={g.id} className="hover:bg-white/5 transition-colors group">
                <td className="px-4 py-4">
                  <div>
                    <p className="font-medium text-white text-sm">{g.name}</p>
                    <p className="text-xs text-gray-500">{g.email}</p>
                    {g.admin_note && <p className="text-xs text-yellow-500 mt-0.5">📝 {g.admin_note}</p>}
                  </div>
                </td>
                <td className="px-4 py-4">
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${g.business_type === 'rentacar' ? 'bg-purple-500/10 text-purple-400' : 'bg-blue-500/10 text-blue-400'}`}>
                    {g.business_type === 'rentacar' ? 'Rent a Car' : 'Galeri'}
                  </span>
                </td>
                <td className="px-4 py-4 text-gray-400 text-sm">{g.vehicle_count}</td>
                <td className="px-4 py-4 text-gray-400 text-sm">{g.customer_count}</td>
                <td className="px-4 py-4 text-gray-400 text-sm">{g.sales_count}</td>
                <td className="px-4 py-4 text-gray-400 text-sm">
                  {g.total_revenue > 0 ? `₺${Number(g.total_revenue).toLocaleString('tr-TR')}` : '—'}
                </td>
                <td className="px-4 py-4">
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${g.status === 'suspended' ? 'bg-red-500/10 text-red-400' : 'bg-green-500/10 text-green-400'}`}>
                    {g.status === 'suspended' ? 'Donduruldu' : 'Aktif'}
                  </span>
                </td>
                <td className="px-4 py-4 text-gray-500 text-xs">
                  {new Date(g.created_at).toLocaleDateString('tr-TR')}
                </td>
                <td className="px-4 py-4">
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Link to={`/admin/galleries/${g.id}`}
                      className="p-1.5 text-gray-500 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors">
                      <ArrowUpRight size={15} />
                    </Link>
                    <button onClick={() => handleStatus(g.id, g.status)}
                      className="p-1.5 text-gray-500 hover:text-yellow-400 hover:bg-yellow-500/10 rounded-lg transition-colors">
                      {g.status === 'suspended' ? <PlayCircle size={15} /> : <PauseCircle size={15} />}
                    </button>
                    <button onClick={() => handleDelete(g.id, g.name)}
                      className="p-1.5 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && galleries.length === 0 && (
          <div className="text-center py-16 text-gray-500">Galeri bulunamadı</div>
        )}
      </div>
    </div>
  );
}
