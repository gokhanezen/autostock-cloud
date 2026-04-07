import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Building2, LogOut, Shield } from 'lucide-react';
import { useAdminAuth } from './AdminAuthContext';
import { AutoStockLogo } from '../pages/LogoPreview';

const navItems = [
  { to: '/admin', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/admin/galleries', icon: Building2, label: 'Galeriler' },
];

export default function AdminLayout() {
  const { admin, logout } = useAdminAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/admin/login'); };

  return (
    <div className="flex h-screen" style={{ background: '#0a0f1e' }}>
      {/* Sidebar */}
      <aside className="w-60 flex flex-col flex-shrink-0 border-r border-white/5" style={{ background: '#0d1424' }}>
        <div className="p-5 border-b border-white/5 flex items-center gap-3">
          <AutoStockLogo size={34} />
          <div>
            <p className="font-bold text-white text-sm">AutoStock</p>
            <p className="text-red-400/80 text-xs font-semibold tracking-widest uppercase" style={{ fontSize: 8 }}>Admin</p>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {navItems.map(({ to, icon: Icon, label, end }) => (
            <NavLink key={to} to={to} end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive ? 'bg-blue-600 text-white' : 'text-gray-500 hover:bg-white/5 hover:text-white'
                }`
              }>
              <Icon size={17} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-white/5">
          <div className="flex items-center gap-3 px-3 py-2 mb-2">
            <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center flex-shrink-0">
              <Shield size={13} className="text-white" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-white truncate">{admin?.email}</p>
              <p className="text-xs text-gray-600">Süper Admin</p>
            </div>
          </div>
          <button onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2 w-full rounded-xl text-sm text-gray-600 hover:bg-white/5 hover:text-white transition-colors">
            <LogOut size={16} />
            Çıkış Yap
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-auto" style={{ background: '#0a0f1e' }}>
        <Outlet />
      </main>
    </div>
  );
}
