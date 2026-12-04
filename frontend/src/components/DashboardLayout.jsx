import { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Menu, Sun, Moon, Type, ChevronRight, UserCircle, Shield } from 'lucide-react';
import Sidebar from './Sidebar';
import Footer from './Footer';
import { cn } from '../utils/cn';

export default function DashboardLayout({
  user,
  logout,
  theme,
  toggleTheme,
  simpleMode,
  toggleSimpleMode,
  children
}) {
  const [collapsed, setCollapsed] = useState(() => {
    return localStorage.getItem('guardx_sidebar_collapsed') === 'true';
  });
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    localStorage.setItem('guardx_sidebar_collapsed', collapsed.toString());
  }, [collapsed]);

  // Derive human-readable page name for breadcrumb
  const getPageInfo = () => {
    const path = location.pathname;
    if (path === '/profile') return { title: 'My Profile', category: 'Account Security' };
    if (path === '/') return { title: user?.role === 'merchant' ? 'Merchant Dashboard' : 'Dashboard', category: 'Overview' };
    if (path === '/analytics') return { title: 'Merchant Insights', category: 'Analytics' };
    if (path === '/merchant/qr') return { title: 'Merchant QR Protocol', category: 'Payments' };
    if (path === '/security') return { title: 'Security Center', category: 'Defense' };
    if (path === '/fraud') return { title: 'Fraud Protection Center', category: 'Threat Detection' };
    if (path === '/user/dashboard') return { title: 'Safety Dashboard', category: 'User Protection' };
    if (path === '/user') return { title: 'Public Safety Hub', category: 'Safety Center' };
    if (path === '/guardian/dashboard') return { title: 'Guardian Command Center', category: 'Family Security' };
    if (path === '/guardian/alerts') return { title: 'Security Alerts', category: 'Active Threats' };
    if (path === '/guardian/protected-users') return { title: 'Protected Users', category: 'Guardian Network' };
    if (path === '/help') return { title: 'Help & Support Center', category: 'Support' };
    if (path === '/blog') return { title: 'GuardX Intelligence', category: 'Resources' };
    return { title: 'Dashboard', category: 'GuardX' };
  };

  const pageInfo = getPageInfo();

  return (
    <div className="min-h-screen bg-[#F2F1F0] dark:bg-[#111] text-[#2b3033] dark:text-white flex flex-col font-sans transition-colors duration-300">
      {/* Sidebar (Desktop Collapsible & Mobile Slide-out Drawer) */}
      <Sidebar
        user={user}
        logout={logout}
        theme={theme}
        toggleTheme={toggleTheme}
        simpleMode={simpleMode}
        toggleSimpleMode={toggleSimpleMode}
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      {/* Mobile Top Navigation Header */}
      <header className="md:hidden fixed top-0 inset-x-0 h-16 bg-[#F2F1F0]/95 dark:bg-[#151719]/95 backdrop-blur-xl border-b border-slate-300 dark:border-white/10 flex items-center justify-between px-4 z-30">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileOpen(true)}
            className="p-2 -ml-1 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10 rounded-xl transition-colors"
            aria-label="Open Navigation Menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <NavLink to="/" className="flex items-center gap-2">
            <img src="/guardx-icon.svg" alt="GuardX Logo" className="w-7 h-7 rounded-lg" />
            <span className="text-sm font-extrabold uppercase tracking-widest text-[#2b3033] dark:text-white">
              GUARDX<span className="text-[#15BCDF]">.</span>
            </span>
          </NavLink>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleTheme}
            className="p-2 text-slate-500 dark:text-slate-400 hover:text-[#15BCDF] rounded-lg transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>

          <NavLink
            to="/profile"
            className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#15BCDF] to-cyan-600 text-white font-bold text-xs flex items-center justify-center shadow-sm"
            title="My Profile"
          >
            {user?.name ? user.name.slice(0, 2).toUpperCase() : 'GX'}
          </NavLink>
        </div>
      </header>

      {/* Main Content Area offset by Sidebar */}
      <div
        className={cn(
          'flex-1 flex flex-col transition-all duration-300',
          collapsed ? 'md:pl-20' : 'md:pl-64',
          'pt-16 md:pt-0'
        )}
      >
        {/* Top Desktop Breadcrumbs & Status Bar */}
        <div className="hidden md:flex h-16 items-center justify-between px-8 border-b border-slate-300/70 dark:border-white/10 bg-[#F2F1F0]/60 dark:bg-[#121416]/60 backdrop-blur-md sticky top-0 z-20">
          {/* Breadcrumb Navigation */}
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <NavLink to="/" className="hover:text-[#15BCDF] transition-colors flex items-center gap-1">
              <Shield className="w-3.5 h-3.5 text-[#15BCDF]" />
              <span>GuardX</span>
            </NavLink>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-400">{pageInfo.category}</span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-[#2b3033] dark:text-white font-extrabold">{pageInfo.title}</span>
          </div>

          {/* Quick Header Right Actions */}
          <div className="flex items-center gap-3">
            {user?.merchantId && (
              <span className="px-2.5 py-1 rounded-md bg-[#15BCDF]/10 border border-[#15BCDF]/30 text-[#15BCDF] font-mono text-xs font-bold">
                MERCHANT: {user.merchantId}
              </span>
            )}

            <NavLink
              to="/profile"
              className={cn(
                'flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all',
                location.pathname === '/profile'
                  ? 'bg-[#15BCDF] text-white shadow-md shadow-[#15BCDF]/20'
                  : 'bg-white/80 dark:bg-white/5 border border-slate-300 dark:border-white/10 hover:border-[#15BCDF] text-[#2b3033] dark:text-slate-200'
              )}
            >
              <UserCircle className="w-4 h-4" />
              <span>My Profile</span>
            </NavLink>
          </div>
        </div>

        {/* Dynamic Route Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto w-full">
            {children}
          </div>
        </main>

        {/* Footer */}
        <Footer />
      </div>
    </div>
  );
}
