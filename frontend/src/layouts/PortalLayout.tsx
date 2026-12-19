import React, { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';
import {
  Bell,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Menu,
  Search,
  Sparkles,
  User as UserIcon,
  X,
} from 'lucide-react';
import { Logo } from '@/components/common/Logo';
import { AssistantChatWorkspace } from '@/components/assistant/AssistantChatWorkspace';
import { useAuth } from '@/hooks/useAuth';
import { useNotifications } from '@/context/NotificationContext';
import { cn } from '@/utils/cn';
import { API_CONFIG, ROLE_LABELS } from '@/utils/constants';
import { formatTimeAgo } from '@/utils/dates';
import { Badge } from '@/components/ui/badge';

export interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  end?: boolean;
}

interface PortalLayoutProps {
  navItems: NavItem[];
  portalTitle: string;
  brandSubtitle?: string;
  themeVariant?: 'default' | 'hospital' | 'insurance';
}

export const PortalLayout: React.FC<PortalLayoutProps> = ({
  navItems,
  portalTitle,
  brandSubtitle,
  themeVariant = 'default',
}) => {
  const isHospital = themeVariant === 'hospital';
  const isInsurance = themeVariant === 'insurance';
  const { user, logout } = useAuth();
  const { notifications, unreadCount, markAllRead, assistantOpen, setAssistantOpen } =
    useNotifications();
  const location = useLocation();
  const navigate = useNavigate();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  if (!user) return null;

  const activeItem = navItems.find((item) =>
    item.end ? location.pathname === item.to : location.pathname.startsWith(item.to),
  );

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleGlobalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim().toLowerCase();
    if (!q) return;
    const match = navItems.find((n) => n.label.toLowerCase().includes(q));
    if (match) navigate(match.to);
    setSearchQuery('');
  };

  const sidebarContent = (isMobile = false) => (
    <div
      className={cn(
        'flex h-full flex-col',
        isHospital
          ? 'bg-gradient-to-b from-[#0A4D68] via-[#0B5C75] to-[#083D52] text-white'
          : isInsurance
            ? 'bg-gradient-to-b from-[#0A1F44] via-[#102C5A] to-[#071631] text-white'
            : 'bg-brand-navy text-white',
      )}
    >
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
        <Link to={`/${user.role}`} onClick={() => setMobileMenuOpen(false)}>
          {isHospital ? (
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-400/20 text-teal-200 border border-teal-300/30 font-extrabold text-sm">
                N+
              </span>
              {(isMobile || !collapsed) && (
                <span className="leading-tight">
                  <span className="block text-sm font-extrabold tracking-tight text-white">
                    NovaCare Hospital
                  </span>
                  <span className="block text-[10px] font-medium text-teal-200">
                    System A • Clinical & TPA
                  </span>
                </span>
              )}
            </div>
          ) : (
            <Logo compact={!isMobile && collapsed} dark />
          )}
        </Link>
        {isMobile ? (
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="rounded-lg p-1 text-blue-200 hover:bg-white/10 hover:text-white"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="hidden rounded-lg p-1 text-blue-200 hover:bg-white/10 hover:text-white lg:inline-flex"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        )}
      </div>

      {(!collapsed || isMobile) && (
        <div
          className={cn(
            'mx-3 mt-3 rounded-lg px-3 py-2 text-[11px]',
            isHospital ? 'bg-teal-400/15 border border-teal-300/20' : 'bg-white/10',
          )}
        >
          <p className="font-bold text-teal-300 uppercase tracking-wider">
            {isHospital ? 'Hospital Staff Workspace' : isInsurance ? 'Insurance Company HQ' : ROLE_LABELS[user.role]}
          </p>
          <p className="truncate text-blue-100 mt-0.5">{brandSubtitle || user.organization || portalTitle}</p>
        </div>
      )}

      <nav className="mt-3 flex-1 space-y-0.5 overflow-y-auto px-2.5 pb-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                cn(
                  'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold transition-all',
                  isActive
                    ? 'bg-white text-brand-navy shadow-sm'
                    : 'text-blue-100 hover:bg-white/10 hover:text-white',
                  !isMobile && collapsed && 'justify-center px-2',
                )
              }
              title={!isMobile && collapsed ? item.label : undefined}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-3">
        <button
          type="button"
          onClick={handleLogout}
          className={cn(
            'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold text-blue-100 transition-colors hover:bg-white/10 hover:text-white',
            !isMobile && collapsed && 'justify-center px-2',
          )}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {(!collapsed || isMobile) && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-brand-surface">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden shrink-0 transition-all duration-200 lg:sticky lg:top-0 lg:block lg:h-screen',
          collapsed ? 'lg:w-[72px]' : 'lg:w-64',
        )}
      >
        {sidebarContent(false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 h-full w-64 shadow-2xl">{sidebarContent(true)}</aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-brand-border bg-white/95 px-4 backdrop-blur-sm sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg p-2 text-brand-text hover:bg-slate-100 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-brand-muted">
                <span>{portalTitle}</span>
                <span>/</span>
                <span className="truncate text-brand-navy font-semibold">
                  {activeItem?.label ?? 'Overview'}
                </span>
              </div>
              <h1 className="truncate text-base font-extrabold tracking-tight text-brand-text">
                {activeItem?.label ?? portalTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <form onSubmit={handleGlobalSearch} className="relative hidden md:block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Jump to page..."
                className="h-9 w-44 rounded-lg border border-brand-border bg-slate-50 pl-8 pr-3 text-xs text-brand-text outline-none transition-all focus:w-56 focus:border-brand-blue focus:bg-white"
              />
            </form>

            <Badge
              variant={API_CONFIG.useMocks ? 'warning' : 'success'}
              className="hidden sm:inline-flex text-[10px] font-bold"
              title={API_CONFIG.useMocks ? 'Simulated data stored locally in this browser' : 'Connected to backend API'}
            >
              {API_CONFIG.useMocks ? 'DEMO MODE' : 'LIVE API'}
            </Badge>

            <button
              type="button"
              onClick={() => setAssistantOpen(!assistantOpen)}
              className={cn(
                'inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold text-white shadow-sm transition-opacity hover:opacity-95',
                isHospital ? 'bg-gradient-to-r from-[#0D9488] to-[#0284C7]' : 'ai-gradient',
              )}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">
                {isHospital ? 'Hospital AI' : isInsurance ? 'Insurance AI' : 'Ask AI'}
              </span>
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((o) => !o);
                  setProfileOpen(false);
                }}
                className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-brand-border bg-white text-brand-text hover:bg-slate-50"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-status-error px-1 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-xl border border-brand-border bg-white p-3 shadow-dropdown z-40">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <span className="text-xs font-bold text-brand-text">Notifications</span>
                    <button
                      type="button"
                      onClick={markAllRead}
                      className="text-[11px] font-semibold text-brand-blue hover:underline"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="mt-2 max-h-72 space-y-1.5 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="py-4 text-center text-xs text-brand-muted">No notifications</p>
                    ) : (
                      notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            setNotifOpen(false);
                            if (n.link) navigate(n.link);
                          }}
                          className={cn(
                            'w-full rounded-lg p-2.5 text-left text-xs transition-colors hover:bg-slate-50',
                            !n.read && 'bg-blue-50/50',
                          )}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-brand-text">{n.title}</span>
                            <span className="text-[10px] text-slate-400">
                              {formatTimeAgo(n.createdAt)}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[11px] text-brand-muted">{n.message}</p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((o) => !o);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2 rounded-lg border border-brand-border bg-white p-1 pr-2.5 hover:bg-slate-50"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-md bg-brand-navy text-[11px] font-bold text-white">
                  {user.avatarInitials}
                </span>
                <span className="hidden text-left sm:block">
                  <span className="block text-[11px] font-bold leading-none text-brand-text">
                    {user.name}
                  </span>
                  <span className="mt-0.5 block text-[10px] leading-none text-brand-muted">
                    {ROLE_LABELS[user.role]}
                  </span>
                </span>
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl border border-brand-border bg-white p-2 shadow-dropdown z-40">
                  <div className="border-b border-slate-100 px-2.5 py-2">
                    <p className="text-xs font-bold text-brand-text">{user.name}</p>
                    <p className="truncate text-[11px] text-brand-muted">{user.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      navigate(
                        user.role === 'customer'
                          ? '/customer/profile'
                          : user.role === 'hospital'
                            ? '/hospital/profile'
                            : user.role === 'admin'
                              ? '/admin/settings'
                              : '/corporate',
                      );
                    }}
                    className="mt-1 flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-brand-text hover:bg-slate-50"
                  >
                    <UserIcon className="h-3.5 w-3.5" />
                    Account & Profile
                  </button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-status-error hover:bg-red-50"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">
          <div className="mx-auto max-w-[1400px] animate-fade-in">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Collapsible AI Assistant Side Drawer */}
      {assistantOpen && (
        <div className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-brand-border bg-white shadow-2xl animate-fade-in">
          <div className="flex items-center justify-between border-b border-brand-border px-4 py-2.5 bg-slate-50">
            <span className="text-xs font-bold text-brand-navy">Quick Assistant Panel</span>
            <button
              type="button"
              onClick={() => setAssistantOpen(false)}
              className="rounded-lg p-1 text-brand-muted hover:bg-slate-200 hover:text-brand-text"
              aria-label="Close AI panel"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="min-h-0 flex-1">
            <AssistantChatWorkspace
              role={user.role}
              compact
              onNavigateDone={() => setAssistantOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
};
