import { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Car, Users, LayoutDashboard, LogOut, Building2, TrendingUp, Calendar, Bell, UserCog, Key, Menu, X, Sun, Moon, GitCompare } from 'lucide-react';
import { AutoStockLogo } from '../pages/LogoPreview';

const galleryNav = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/vehicles', icon: Car, label: 'Araçlar' },
  { to: '/sales', icon: TrendingUp, label: 'Satış Geçmişi' },
  { to: '/compare', icon: GitCompare, label: 'Karşılaştır' },
  { to: '/customers', icon: Users, label: 'Müşteriler' },
  { to: '/appointments', icon: Calendar, label: 'Randevular' },
  { to: '/notifications', icon: Bell, label: 'Bildirimler' },
  { to: '/team', icon: UserCog, label: 'Ekip' },
  { to: '/business', icon: Building2, label: 'İşletme Profili' }
];

const rentacarNav = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/vehicles', icon: Car, label: 'Araç Filosu' },
  { to: '/rentals', icon: Key, label: 'Kiralamalar' },
  { to: '/compare', icon: GitCompare, label: 'Karşılaştır' },
  { to: '/customers', icon: Users, label: 'Müşteriler' },
  { to: '/appointments', icon: Calendar, label: 'Randevular' },
  { to: '/notifications', icon: Bell, label: 'Bildirimler' },
  { to: '/team', icon: UserCog, label: 'Ekip' },
  { to: '/business', icon: Building2, label: 'İşletme Profili' }
];

export default function Layout() {
  const { gallery, logout } = useAuth();
  const { dark, toggle } = useTheme();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const isRentaCar = gallery?.business_type === 'rentacar';
  const navItems = isRentaCar ? rentacarNav : galleryNav;

  const handleLogout = () => { logout(); navigate('/login'); };

  const SidebarContent = () => (
    <>
      <div className="p-5 border-b flex items-center justify-between" style={{ borderColor: 'rgba(255,255,255,0.07)' }}>
        <div className="flex items-center gap-3">
          <AutoStockLogo size={36} />
          <div>
            <p className="font-bold text-white text-sm leading-tight">AutoStock</p>
            <p className="tracking-widest uppercase text-blue-400/60" style={{ fontSize: 8 }}>Cloud</p>
          </div>
        </div>
        <button onClick={() => setMobileOpen(false)} className="lg:hidden text-white/40 hover:text-white">
          <X size={20} />
        </button>
      </div>

      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        <p className="text-xs px-3 mb-3 truncate" style={{ color: 'rgba(255,255,255,0.3)' }}>{gallery?.name}</p>
        {navItems.map(({ to, icon: Icon, label, end }) => (
          <NavLink key={to} to={to} end={end} onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                isActive ? 'bg-blue-600 text-white' : 'text-blue-100/60 hover:bg-white/10 hover:text-white'
              }`
            }>
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 space-y-1" style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}>
        <button onClick={toggle}
          className="flex items-center gap-3 px-3 py-2 w-full rounded-xl text-sm transition-colors text-blue-100/60 hover:bg-white/10 hover:text-white">
          {dark ? <Sun size={18} /> : <Moon size={18} />}
          {dark ? 'Açık Mod' : 'Koyu Mod'}
        </button>
        <button onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2 w-full rounded-xl text-sm transition-colors text-blue-100/40 hover:bg-white/10 hover:text-white">
          <LogOut size={18} />
          Çıkış Yap
        </button>
      </div>
    </>
  );

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-950">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 flex-col flex-shrink-0"
        style={{ background: 'linear-gradient(180deg, #0f172a 0%, #1e293b 100%)', borderRight: '1px solid rgba(255,255,255,0.06)' }}>
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-72 flex flex-col"
            style={{ background: 'linear-gradient(180deg, #0f172a 0%, #1e293b 100%)' }}>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile top bar */}
        <div className="lg:hidden flex items-center justify-between px-4 py-3 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
          <button onClick={() => setMobileOpen(true)} className="text-gray-600 dark:text-gray-300">
            <Menu size={22} />
          </button>
          <div className="flex items-center gap-2">
            <AutoStockLogo size={28} />
            <span className="font-bold text-gray-900 dark:text-white text-sm">AutoStock</span>
          </div>
          <button onClick={toggle} className="text-gray-600 dark:text-gray-300">
            {dark ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>

        <main className="flex-1 overflow-auto bg-gray-50 dark:bg-gray-950">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
