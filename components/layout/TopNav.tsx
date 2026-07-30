'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { useInventory } from '@/lib/inventory-context';
import { GlobalSearchModal } from './GlobalSearchModal';
import {
  Search,
  Bell,
  Sparkles,
  Sun,
  Moon,
  LogOut,
  Settings,
  Menu,
  X,
  AlertTriangle,
  Package,
  Command,
  Zap,
} from 'lucide-react';

interface TopNavProps {
  onToggleMobileSidebar?: () => void;
  isMobileSidebarOpen?: boolean;
  onOpenMobileMenu?: () => void;
  onOpenSearch?: () => void;
  onOpenAuth?: () => void;
}

export function TopNav({
  onToggleMobileSidebar,
  isMobileSidebarOpen,
  onOpenMobileMenu,
  onOpenSearch,
}: TopNavProps) {
  const {
    userProfile,
    companySettings,
    notifications,
    markNotificationRead,
    clearAllNotifications,
    setCurrentView,
    logout,
    updateCompanySettings,
  } = useInventory();

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  const toggleTheme = () => {
    const nextTheme = companySettings.themeMode === 'dark' ? 'light' : 'dark';
    updateCompanySettings({ themeMode: nextTheme });
    if (nextTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  return (
    <>
      <header className="sticky top-0 z-30 h-14 bg-zinc-950/80 dark:bg-zinc-950/90 backdrop-blur-md border-b border-zinc-800/80 px-4 sm:px-6 flex items-center justify-between transition-colors">
        {/* Left Side: Mobile Menu Button & Search Trigger */}
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenMobileMenu || onToggleMobileSidebar}
            className="lg:hidden p-2 rounded-xl text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900 transition"
            aria-label="Toggle Navigation"
          >
            {isMobileSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          {/* Command Palette Trigger */}
          <button
            onClick={() => onOpenSearch ? onOpenSearch() : setIsSearchOpen(true)}
            className="flex items-center gap-2.5 px-3 py-1.5 bg-zinc-900/80 hover:bg-zinc-900 border border-zinc-800 hover:border-zinc-700 rounded-xl text-xs text-zinc-400 transition w-44 sm:w-64"
          >
            <Search className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
            <span className="truncate">Quick Command Search...</span>
            <kbd className="hidden sm:inline-flex items-center gap-0.5 ml-auto text-[10px] bg-zinc-950 border border-zinc-800 text-zinc-400 px-1.5 py-0.5 rounded font-mono">
              <Command className="w-2.5 h-2.5" /> K
            </kbd>
          </button>
        </div>

        {/* Right Side: Gemini Copilot Launcher, Notifications, Theme, Profile */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* AI Copilot Quick Button */}
          <button
            onClick={() => setCurrentView('ai-assistant')}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-indigo-600 via-indigo-500 to-indigo-600 hover:from-indigo-500 hover:to-indigo-400 text-white font-semibold text-xs rounded-xl shadow-md shadow-indigo-600/20 transition transform active:scale-95 border border-indigo-400/30"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
            <span className="hidden sm:inline">Gemini AI Copilot</span>
            <span className="sm:hidden font-mono">AI</span>
          </button>

          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
              className="relative p-2 rounded-xl text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900 transition"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-zinc-950 animate-ping" />
              )}
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-zinc-950" />
              )}
            </button>

            {/* Notifications Popover */}
            {isNotificationsOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl z-50 overflow-hidden font-sans">
                <div className="p-3.5 border-b border-zinc-800 flex items-center justify-between bg-zinc-950/60">
                  <div className="flex items-center gap-2">
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono">System Telemetry Alerts</h4>
                    {unreadCount > 0 && (
                      <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-full">
                        {unreadCount} new
                      </span>
                    )}
                  </div>
                  {notifications.length > 0 && (
                    <button
                      onClick={clearAllNotifications}
                      className="text-[11px] text-zinc-400 hover:text-zinc-200 transition font-mono"
                    >
                      Clear all
                    </button>
                  )}
                </div>

                <div className="max-h-80 overflow-y-auto divide-y divide-zinc-800/60">
                  {notifications.length === 0 ? (
                    <div className="py-8 text-center text-xs text-zinc-500 font-mono">No active alerts</div>
                  ) : (
                    notifications.map(n => (
                      <div
                        key={n.id}
                        onClick={() => markNotificationRead(n.id)}
                        className={`p-3 flex gap-3 transition cursor-pointer hover:bg-zinc-800/50 ${
                          !n.read ? 'bg-indigo-950/20' : ''
                        }`}
                      >
                        <div className="mt-0.5 shrink-0">
                          {n.type === 'LOW_STOCK' || n.type === 'OUT_OF_STOCK' ? (
                            <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
                              <AlertTriangle className="w-3.5 h-3.5" />
                            </div>
                          ) : (
                            <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                              <Package className="w-3.5 h-3.5" />
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-white truncate">{n.title}</p>
                          <p className="text-[11px] text-zinc-400 mt-0.5 leading-snug">{n.message}</p>
                          <span className="text-[10px] text-zinc-500 font-mono mt-1 block">{n.timestamp}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900 transition"
            aria-label="Toggle Theme"
          >
            {companySettings.themeMode === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-zinc-300" />}
          </button>

          {/* Profile Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              className="flex items-center gap-2 p-1 rounded-xl hover:bg-zinc-900 transition"
            >
              <Image
                src={userProfile.avatarUrl}
                alt={userProfile.name}
                width={28}
                height={28}
                referrerPolicy="no-referrer"
                className="w-7 h-7 rounded-lg object-cover ring-2 ring-indigo-500/40 shadow-sm"
              />
              <div className="hidden md:block text-left">
                <p className="text-xs font-bold text-white leading-tight">{userProfile.name}</p>
                <p className="text-[10px] text-zinc-400 font-mono">{userProfile.role}</p>
              </div>
            </button>

            {isProfileOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl z-50 py-2 text-xs font-sans">
                <div className="px-4 py-2 border-b border-zinc-800">
                  <p className="font-bold text-white">{userProfile.name}</p>
                  <p className="text-[11px] text-zinc-400 font-mono truncate">{userProfile.email}</p>
                  <span className="inline-block mt-1.5 text-[10px] font-mono font-semibold px-2 py-0.5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-full">
                    {companySettings.companyName}
                  </span>
                </div>

                <div className="py-1">
                  <button
                    onClick={() => {
                      setCurrentView('settings');
                      setIsProfileOpen(false);
                    }}
                    className="w-full text-left px-4 py-2 text-zinc-300 hover:bg-zinc-800 flex items-center gap-2 transition"
                  >
                    <Settings className="w-4 h-4 text-zinc-400" />
                    <span>System Settings</span>
                  </button>
                </div>

                <div className="border-t border-zinc-800 pt-1">
                  <button
                    onClick={() => {
                      logout();
                      setIsProfileOpen(false);
                    }}
                    className="w-full text-left px-4 py-2 text-rose-400 hover:bg-rose-950/30 flex items-center gap-2 transition"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Global Search Modal */}
      <GlobalSearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </>
  );
}
