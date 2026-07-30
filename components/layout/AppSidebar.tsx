'use client';

import React from 'react';
import { useInventory } from '@/lib/inventory-context';
import {
  LayoutDashboard,
  Package,
  QrCode,
  Scan,
  ShoppingBag,
  ShoppingCart,
  Truck,
  Users,
  BarChart3,
  PieChart,
  Settings,
  Sparkles,
  ChevronRight,
  Activity,
  Layers,
  Radio,
  Sliders,
} from 'lucide-react';

interface SidebarProps {
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

export function AppSidebar({ isMobileOpen, onCloseMobile }: SidebarProps) {
  const { currentView, setCurrentView, companySettings, products } = useInventory();

  const lowStockCount = products.filter(p => p.stockStatus === 'LOW_STOCK' || p.stockStatus === 'OUT_OF_STOCK').length;

  const navGroups = [
    {
      title: 'OPERATIONS',
      items: [
        { id: 'dashboard', label: 'Command Center', icon: LayoutDashboard },
        { id: 'inventory', label: 'SKU & Catalog Matrix', icon: Package, badge: lowStockCount > 0 ? lowStockCount : undefined },
      ],
    },
    {
      title: 'HARDWARE & OPTICAL',
      items: [
        { id: 'barcode-scanner', label: 'Laser Matrix Scanner', icon: Scan },
        { id: 'barcode-generator', label: 'Barcode Print Engine', icon: QrCode },
      ],
    },
    {
      title: 'SUPPLY CHAIN & REVENUE',
      items: [
        { id: 'orders', label: 'Purchase Orders', icon: ShoppingBag },
        { id: 'sales', label: 'Sales & Invoices', icon: ShoppingCart },
        { id: 'suppliers', label: 'Supplier Network', icon: Truck },
        { id: 'customers', label: 'Client Accounts', icon: Users },
      ],
    },
    {
      title: 'INTELLIGENCE & SYSTEM',
      items: [
        { id: 'ai-assistant', label: 'Gemini AI Copilot', icon: Sparkles, isAi: true },
        { id: 'analytics', label: 'Demand Velocity', icon: PieChart },
        { id: 'reports', label: 'Audit Telemetry & Export', icon: BarChart3 },
        { id: 'settings', label: 'System Preferences', icon: Settings },
      ],
    },
  ];

  const handleSelect = (id: string) => {
    setCurrentView(id);
    onCloseMobile();
  };

  const SidebarContent = (
    <div className="flex flex-col h-full bg-zinc-950 text-zinc-300 w-64 border-r border-zinc-800/80 shadow-2xl font-sans">
      {/* Brand Header */}
      <div className="p-4 border-b border-zinc-800/80 flex items-center justify-between bg-zinc-900/40">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-cyan-400 flex items-center justify-center text-white shadow-lg shadow-indigo-500/25 ring-1 ring-white/20">
            <Activity className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="text-sm font-bold text-white tracking-tight">StockPulse</h1>
              <span className="text-[10px] font-mono font-semibold px-1.5 py-0.2 bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 rounded">OS</span>
            </div>
            <p className="text-[10px] text-zinc-400 font-mono mt-0.5 truncate max-w-[130px]">
              {companySettings.companyName}
            </p>
          </div>
        </div>
      </div>

      {/* AI Copilot Quick Banner */}
      <div className="p-3 mx-3 my-3 bg-gradient-to-b from-indigo-950/60 to-zinc-900/80 border border-indigo-500/30 rounded-2xl shadow-inner">
        <div className="flex items-center justify-between mb-1.5">
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
            <span className="text-[11px] font-bold text-white tracking-wide">Gemini 3.6 Copilot</span>
          </div>
          <span className="text-[9px] font-mono bg-indigo-500/30 text-indigo-300 px-1.5 py-0.5 rounded">Active</span>
        </div>
        <p className="text-[10.5px] text-zinc-400 mb-2.5 leading-snug">
          Ask stock forecasts, detect overstock, and simulate reorders.
        </p>
        <button
          onClick={() => handleSelect('ai-assistant')}
          className="w-full py-1.5 px-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-[11px] rounded-xl transition flex items-center justify-center gap-1.5 shadow-md shadow-indigo-600/30 border border-indigo-400/30 active:scale-98"
        >
          <span>Ask Gemini Copilot</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Navigation Sections */}
      <div className="flex-1 overflow-y-auto px-3 py-1 space-y-4">
        {navGroups.map((group, groupIdx) => (
          <div key={groupIdx} className="space-y-1">
            <div className="text-[9.5px] font-mono font-semibold text-zinc-500 uppercase tracking-wider px-3 py-1">
              {group.title}
            </div>
            {group.items.map(item => {
              const Icon = item.icon;
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleSelect(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30 font-semibold'
                      : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900/80'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : item.isAi ? 'text-amber-400' : 'text-zinc-400'}`} />
                    <span className="truncate">{item.label}</span>
                  </div>
                  {item.badge !== undefined && (
                    <span className={`px-1.5 py-0.5 text-[10px] font-mono font-bold rounded-md ${
                      isActive ? 'bg-white text-indigo-700' : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {/* Footer Info */}
      <div className="p-3.5 border-t border-zinc-800/80 bg-zinc-950 text-center">
        <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400">
          <span className="flex items-center gap-1 text-zinc-400">
            <Radio className="w-3 h-3 text-indigo-400 animate-pulse" />
            StockPulse v3.0
          </span>
          <span className="text-emerald-400 font-semibold">● 99.9% Telemetry</span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block shrink-0 h-screen sticky top-0 z-20">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full">{SidebarContent}</div>
        </div>
      )}
    </>
  );
}
