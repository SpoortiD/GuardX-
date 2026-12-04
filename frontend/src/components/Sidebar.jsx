import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  ShieldCheck,
  Receipt,
  UserCircle,
  Settings,
  HelpCircle,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon,
  Type,
  X,
  Shield,
  Store,
  Users,
  QrCode,
  BarChart3,
  ShieldAlert
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../utils/cn';

export default function Sidebar({
  user,
  logout,
  theme,
  toggleTheme,
  simpleMode,
  toggleSimpleMode,
  collapsed,
  setCollapsed,
  mobileOpen,
  setMobileOpen
}) {
  const location = useLocation();
  if (!user) return null;

  const role = user.role;
  const isMerchant = role === 'merchant';
  const isGuardian = role === 'guardian';

  // Role-specific primary routes
  const merchantNavItems = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard, exact: true },
    { to: '/merchant/qr', label: 'My QR', icon: QrCode, exact: true },
    { to: '/security', label: 'Security Center', icon: ShieldCheck, exact: false },
    { to: '/fraud', label: 'Fraud Center', icon: ShieldAlert, exact: false },
    { to: '/analytics', label: 'Insights', icon: BarChart3, exact: false },
    { to: '/profile', label: 'My Profile', icon: UserCircle, exact: false },
    { to: '/profile#settings', label: 'Settings', icon: Settings, exact: false },
    { to: '/help', label: 'Help & Support', icon: HelpCircle, exact: false },
  ];

  const userNavItems = [
    { to: '/user/dashboard', label: 'Dashboard', icon: LayoutDashboard, exact: true },
    { to: '/user', label: 'Safety Hub', icon: ShieldCheck, exact: true },
    { to: '/user/guardian', label: 'Guardian Protection', icon: Shield, exact: false },
    { to: '/profile', label: 'My Profile', icon: UserCircle, exact: false },
    { to: '/profile#settings', label: 'Settings', icon: Settings, exact: false },
    { to: '/help', label: 'Help & Support', icon: HelpCircle, exact: false },
  ];

  const guardianNavItems = [
    { to: '/guardian/dashboard', label: 'Dashboard', icon: LayoutDashboard, exact: true },
    { to: '/guardian/protected-users', label: 'Protected Users', icon: Users, exact: false },
    { to: '/guardian/alerts', label: 'Security Alerts', icon: ShieldAlert, exact: false },
    { to: '/profile', label: 'My Profile', icon: UserCircle, exact: false },
    { to: '/profile#settings', label: 'Settings', icon: Settings, exact: false },
    { to: '/help', label: 'Help & Support', icon: HelpCircle, exact: false },
  ];

  const navItems = isMerchant ? merchantNavItems : isGuardian ? guardianNavItems : userNavItems;
  const dashboardPath = isMerchant ? '/' : isGuardian ? '/guardian/dashboard' : '/user/dashboard';

  const roleBadgeColor = isMerchant
    ? 'text-[#15BCDF] bg-[#15BCDF]/15 border-[#15BCDF]/30'
    : isGuardian
    ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/15 border-indigo-500/30'
    : 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/15 border-emerald-500/30';

  const getRoleIcon = () => {
    if (isMerchant) return <Store className="w-3.5 h-3.5" />;
    if (isGuardian) return <Shield className="w-3.5 h-3.5" />;
    return <Users className="w-3.5 h-3.5" />;
  };

  // Nav item renderer
  const renderNavLinks = (onItemClick) => (
    <div className="space-y-1.5 px-3">
      {navItems.map((item) => {
        const isProfileItem = item.to.startsWith('/profile');
        const isActive = isProfileItem
          ? location.pathname === '/profile'
          : item.exact
          ? location.pathname === item.to
          : location.pathname.startsWith(item.to);

        const Icon = item.icon;

        return (
          <NavLink
            key={item.label}
            to={item.to}
            onClick={onItemClick}
            title={collapsed ? item.label : undefined}
            className={cn(
              'group relative flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-200',
              isActive
                ? 'bg-[#15BCDF]/15 text-[#15BCDF] border border-[#15BCDF]/30 shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-white/5 hover:text-[#15BCDF] dark:hover:text-white',
              collapsed && 'justify-center px-2 py-3'
            )}
          >
            <Icon
              className={cn(
                'w-5 h-5 shrink-0 transition-transform duration-200 group-hover:scale-110',
                isActive ? 'text-[#15BCDF]' : 'text-slate-500 dark:text-slate-400 group-hover:text-[#15BCDF]'
              )}
            />

            {!collapsed && (
              <span className="truncate">{item.label}</span>
            )}

            {isActive && !collapsed && (
              <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[#15BCDF] shadow-[0_0_8px_#15BCDF]" />
            )}
          </NavLink>
        );
      })}
    </div>
  );

  return (
    <>
      {/* ── Desktop Collapsible Sidebar ───────────────────────────────────── */}
      <aside
        className={cn(
          'hidden md:flex flex-col fixed top-0 bottom-0 left-0 z-40 bg-[#F2F1F0]/95 dark:bg-[#121416]/95 backdrop-blur-xl border-r border-slate-300 dark:border-white/10 transition-all duration-300 select-none font-sans',
          collapsed ? 'w-20' : 'w-64'
        )}
      >
        {/* Top Header / Logo */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-slate-300/80 dark:border-white/10 shrink-0">
          <NavLink to={dashboardPath} className="flex items-center gap-3 overflow-hidden cursor-pointer group">
            <img
              src="/guardx-icon.svg"
              alt="GuardX Logo"
              className="w-9 h-9 rounded-xl shadow-md object-contain shrink-0 transition-transform group-hover:scale-105"
            />
            {!collapsed && (
              <div className="flex flex-col">
                <span className="text-base font-extrabold tracking-widest uppercase text-[#2b3033] dark:text-white leading-none">
                  GUARDX<span className="text-[#15BCDF]">.</span>
                </span>
                <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mt-0.5">
                  CYBER PROTOCOL
                </span>
              </div>
            )}
          </NavLink>

          {/* Collapse Toggle Button */}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-white/5 transition-colors"
            title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* User Quick Info */}
        <div className="p-3 my-2 border-b border-slate-300/60 dark:border-white/5 shrink-0">
          <NavLink
            to="/profile"
            className={cn(
              'flex items-center gap-3 p-2 rounded-xl transition-all hover:bg-slate-200/60 dark:hover:bg-white/5 group',
              location.pathname === '/profile' && 'bg-[#15BCDF]/10 border border-[#15BCDF]/20'
            )}
            title="View Profile"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#15BCDF] to-cyan-600 text-white font-black text-sm flex items-center justify-center shrink-0 shadow-md">
              {user.name ? user.name.slice(0, 2).toUpperCase() : 'GX'}
            </div>

            {!collapsed && (
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-[#2b3033] dark:text-slate-100 truncate group-hover:text-[#15BCDF] transition-colors">
                  {user.name}
                </p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className={cn('inline-flex items-center gap-1 text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded border', roleBadgeColor)}>
                    {getRoleIcon()}
                    {user.role}
                  </span>
                  {user.merchantId && (
                    <span className="text-[9px] font-mono font-bold text-[#15BCDF]">
                      {user.merchantId}
                    </span>
                  )}
                </div>
              </div>
            )}
          </NavLink>
        </div>

        {/* Navigation Items */}
        <div className="flex-1 py-2 overflow-y-auto overflow-x-hidden">
          {renderNavLinks()}
        </div>

        {/* Bottom Preferences & Logout */}
        <div className="p-3 border-t border-slate-300/80 dark:border-white/10 shrink-0 space-y-2">
          {!collapsed ? (
            <div className="flex items-center justify-between px-2 py-1 bg-slate-200/50 dark:bg-white/5 rounded-xl">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Mode / Theme
              </span>
              <div className="flex items-center gap-1">
                <button
                  onClick={toggleSimpleMode}
                  className={cn(
                    'p-1.5 rounded-lg transition-colors',
                    simpleMode ? 'bg-[#15BCDF]/20 text-[#15BCDF]' : 'text-slate-400 hover:text-slate-600 dark:hover:text-white'
                  )}
                  title="Toggle Simple Mode"
                >
                  <Type className="w-4 h-4" />
                </button>
                <button
                  onClick={toggleTheme}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors"
                  title="Toggle Dark / Light Theme"
                >
                  {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <button
                onClick={toggleTheme}
                className="p-2 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-white/5 transition-colors"
                title="Toggle Theme"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
              </button>
            </div>
          )}

          {/* Logout Button */}
          <button
            onClick={logout}
            className={cn(
              'w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-slate-500 hover:text-red-500 hover:bg-red-500/10 dark:hover:bg-red-500/15 transition-all group',
              collapsed && 'justify-center px-2'
            )}
            title="Logout of GuardX"
          >
            <LogOut className="w-5 h-5 shrink-0 transition-transform group-hover:-translate-x-0.5" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* ── Mobile Responsive Slide-Out Drawer ────────────────────────────── */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="md:hidden fixed inset-0 z-50 flex">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            />

            {/* Sliding Drawer */}
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-72 max-w-[85vw] h-full bg-[#F2F1F0] dark:bg-[#151719] border-r border-slate-300 dark:border-white/10 shadow-2xl flex flex-col font-sans z-10"
            >
              {/* Drawer Header */}
              <div className="h-16 flex items-center justify-between px-4 border-b border-slate-300 dark:border-white/10 shrink-0">
                <div className="flex items-center gap-2.5">
                  <img src="/guardx-icon.svg" alt="GuardX Logo" className="w-8 h-8 rounded-lg shadow-sm" />
                  <span className="text-sm font-extrabold uppercase tracking-widest text-[#2b3033] dark:text-white">
                    GUARDX<span className="text-[#15BCDF]">.</span>
                  </span>
                </div>
                <button
                  onClick={() => setMobileOpen(false)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* User Card */}
              <div className="p-4 border-b border-slate-300/80 dark:border-white/10 shrink-0 bg-white/40 dark:bg-white/5">
                <p className="text-xs font-bold text-[#2b3033] dark:text-white truncate">{user.name}</p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate mb-2">{user.email}</p>
                <div className="flex items-center gap-2">
                  <span className={cn('inline-flex items-center gap-1 text-[9px] font-extrabold uppercase px-2 py-0.5 rounded border', roleBadgeColor)}>
                    {getRoleIcon()}
                    {user.role}
                  </span>
                  {user.merchantId && (
                    <span className="text-[10px] font-mono font-bold text-[#15BCDF] bg-[#15BCDF]/10 px-1.5 py-0.5 rounded">
                      ID: {user.merchantId}
                    </span>
                  )}
                </div>
              </div>

              {/* Nav Links */}
              <div className="flex-1 py-3 overflow-y-auto">
                {renderNavLinks(() => setMobileOpen(false))}
              </div>

              {/* Bottom Actions */}
              <div className="p-4 border-t border-slate-300 dark:border-white/10 shrink-0 space-y-3">
                <div className="flex items-center justify-between p-2 rounded-xl bg-slate-200/50 dark:bg-white/5">
                  <span className="text-xs font-bold text-slate-600 dark:text-slate-300">Theme</span>
                  <button
                    onClick={toggleTheme}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:text-slate-300"
                  >
                    {theme === 'dark' ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5" />}
                  </button>
                </div>

                <button
                  onClick={() => {
                    setMobileOpen(false);
                    logout();
                  }}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 text-xs font-bold uppercase tracking-wider transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
