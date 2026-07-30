'use client';

import React from 'react';
import Image from 'next/image';
import { useInventory } from '@/lib/inventory-context';
import { StatusBadge } from '@/components/ui/Badge';
import {
  Package,
  DollarSign,
  AlertTriangle,
  TrendingUp,
  Boxes,
  ArrowUpRight,
  QrCode,
  Scan,
  Sparkles,
  RefreshCw,
  Zap,
  Activity,
  Layers,
  ShieldCheck,
  Building2,
  ArrowRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

export function DashboardOverview() {
  const {
    products,
    sales,
    auditLogs,
    companySettings,
    setCurrentView,
    resetToDefaults,
  } = useInventory();

  // Metrics Calculations
  const totalProducts = products.length;
  const totalInventoryValue = products.reduce((sum, p) => sum + p.purchasePrice * p.quantity, 0);
  const totalRetailValue = products.reduce((sum, p) => sum + p.sellingPrice * p.quantity, 0);
  const lowStockProducts = products.filter(p => p.stockStatus === 'LOW_STOCK' || p.stockStatus === 'OUT_OF_STOCK');
  
  // Today's sales
  const todayStr = new Date().toISOString().split('T')[0];
  const todaySales = sales.filter(s => s.saleDate === todayStr);
  const todayRevenue = todaySales.reduce((sum, s) => sum + s.totalAmount, 0);

  // Monthly revenue
  const monthlyRevenue = sales.reduce((sum, s) => sum + s.totalAmount, 0);
  const totalProductsSold = sales.reduce((sum, s) => sum + s.items.reduce((iSum, item) => iSum + item.quantity, 0), 0);

  // Chart Data: Stock distribution by category
  const categoryCounts: Record<string, number> = {};
  products.forEach(p => {
    categoryCounts[p.category] = (categoryCounts[p.category] || 0) + p.quantity;
  });
  const pieData = Object.keys(categoryCounts).map(cat => ({
    name: cat,
    value: categoryCounts[cat],
  }));

  const COLORS = ['#6366F1', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#06B6D4'];

  // Revenue Trend Data
  const revenueTrendData = [
    { day: 'Mon', revenue: 1200, profit: 540 },
    { day: 'Tue', revenue: 1850, profit: 820 },
    { day: 'Wed', revenue: 1400, profit: 610 },
    { day: 'Thu', revenue: 2200, profit: 980 },
    { day: 'Fri', revenue: 2900, profit: 1350 },
    { day: 'Sat', revenue: 3400, profit: 1600 },
    { day: 'Sun', revenue: todayRevenue + 2100, profit: (todayRevenue + 2100) * 0.45 },
  ];

  return (
    <div className="space-y-6 pb-12 font-sans">
      {/* Top Telemetry Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-zinc-900 border border-zinc-800 p-6 sm:p-8 text-white shadow-2xl">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 text-xs font-mono font-semibold">
              <Zap className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
              <span>Autonomous Supply Control Engine</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              StockPulse <span className="text-indigo-400 font-mono font-semibold">OS</span> Telemetry
            </h2>
            <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed">
              Monitoring <span className="text-white font-semibold">{companySettings.companyName}</span> matrix. {lowStockProducts.length > 0 ? (
                <span className="text-amber-400 font-semibold">{lowStockProducts.length} items trigger reorder threshold.</span>
              ) : (
                <span className="text-emerald-400 font-semibold">All SKU inventory optimal.</span>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setCurrentView('barcode-scanner')}
              className="px-4 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-white font-medium text-xs rounded-xl border border-zinc-700 transition flex items-center gap-2 shadow-sm"
            >
              <Scan className="w-4 h-4 text-emerald-400" />
              <span>Laser Scanner</span>
            </button>
            <button
              onClick={() => setCurrentView('barcode-generator')}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-indigo-600/30 transition flex items-center gap-2 border border-indigo-400/30"
            >
              <QrCode className="w-4 h-4" />
              <span>Barcode Studio</span>
            </button>
            <button
              onClick={resetToDefaults}
              title="Reset Demo Data"
              className="p-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white rounded-xl transition border border-zinc-700"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Ambient glow accent */}
        <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* KPI Metric Cards Matrix */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {/* Total Products SKU count */}
        <div className="p-5 bg-zinc-900/90 rounded-2xl border border-zinc-800/80 shadow-md hover:border-zinc-700 transition">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-mono font-bold text-zinc-400 uppercase tracking-wider">
              SKU Catalog Matrix
            </span>
            <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-xl border border-indigo-500/20">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-mono font-bold text-white">
              {totalProducts}
            </span>
            <span className="inline-flex items-center text-[10px] font-mono font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
              <ArrowUpRight className="w-3 h-3 mr-0.5" /> +12.4%
            </span>
          </div>
          <p className="text-[11px] text-zinc-400 mt-2 font-mono">
            Retail Val: <span className="font-semibold text-white">{companySettings.currencySymbol}{totalRetailValue.toLocaleString()}</span>
          </p>
        </div>

        {/* Capital Valuation */}
        <div className="p-5 bg-zinc-900/90 rounded-2xl border border-zinc-800/80 shadow-md hover:border-zinc-700 transition">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-mono font-bold text-zinc-400 uppercase tracking-wider">
              Asset Valuation
            </span>
            <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-xl border border-emerald-500/20">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-mono font-bold text-white">
              {companySettings.currencySymbol}
              {totalInventoryValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </span>
            <span className="inline-flex items-center text-[10px] font-mono font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
              <ArrowUpRight className="w-3 h-3 mr-0.5" /> +8.4%
            </span>
          </div>
          <p className="text-[11px] text-zinc-400 mt-2 font-mono">
            Unrealized Yield: <span className="font-semibold text-emerald-400">+{((totalRetailValue - totalInventoryValue) / (totalInventoryValue || 1) * 100).toFixed(1)}%</span>
          </p>
        </div>

        {/* Low Stock Reorder Alerts */}
        <div className="p-5 bg-zinc-900/90 rounded-2xl border border-zinc-800/80 shadow-md hover:border-zinc-700 transition">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-mono font-bold text-zinc-400 uppercase tracking-wider">
              Reorder Alerts
            </span>
            <div className="p-2 bg-amber-500/10 text-amber-400 rounded-xl border border-amber-500/20">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-mono font-bold text-white">
              {lowStockProducts.length}
            </span>
            <button
              onClick={() => setCurrentView('orders')}
              className="text-xs font-semibold text-indigo-400 hover:underline font-mono"
            >
              Generate PO
            </button>
          </div>
          <p className="text-[11px] text-zinc-400 mt-2 font-mono">
            {lowStockProducts.length === 0 ? 'Stock levels healthy' : 'Immediate supplier purchase needed'}
          </p>
        </div>

        {/* Revenue Velocity */}
        <div className="p-5 bg-zinc-900/90 rounded-2xl border border-zinc-800/80 shadow-md hover:border-zinc-700 transition">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-mono font-bold text-zinc-400 uppercase tracking-wider">
              Monthly Revenue
            </span>
            <div className="p-2 bg-purple-500/10 text-purple-400 rounded-xl border border-purple-500/20">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-mono font-bold text-white">
              {companySettings.currencySymbol}
              {monthlyRevenue.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </span>
            <span className="inline-flex items-center text-[10px] font-mono font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
              <ArrowUpRight className="w-3 h-3 mr-0.5" /> +18%
            </span>
          </div>
          <p className="text-[11px] text-zinc-400 mt-2 font-mono">
            {totalProductsSold} units fulfilled
          </p>
        </div>
      </div>

      {/* Analytics Visualizers */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Trajectory */}
        <div className="lg:col-span-2 p-6 bg-zinc-900/90 rounded-2xl border border-zinc-800/80 shadow-md space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">Revenue & Gross Margin Flow</h3>
              <p className="text-xs text-zinc-400">Weekly sales telemetry & net profit projection</p>
            </div>
            <button
              onClick={() => setCurrentView('analytics')}
              className="text-xs font-semibold text-indigo-400 hover:underline font-mono"
            >
              Full Analytics →
            </button>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueTrendData}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366F1" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#6366F1" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorProf" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" stroke="#71717a" fontSize={11} tickLine={false} />
                <YAxis stroke="#71717a" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#18181b',
                    borderColor: '#27272a',
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#6366F1" strokeWidth={2} fillOpacity={1} fill="url(#colorRev)" name="Revenue ($)" />
                <Area type="monotone" dataKey="profit" stroke="#10B981" strokeWidth={2} fillOpacity={1} fill="url(#colorProf)" name="Net Profit ($)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="p-6 bg-zinc-900/90 rounded-2xl border border-zinc-800/80 shadow-md space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">Stock Category Matrix</h3>
          <p className="text-xs text-zinc-400">Proportional unit density</p>

          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#18181b',
                    borderColor: '#27272a',
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="flex flex-wrap justify-center gap-2.5 pt-1 text-xs">
            {pieData.map((e, idx) => (
              <div key={e.name} className="flex items-center gap-1.5 font-mono text-[11px]">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                <span className="text-zinc-300">{e.name} ({e.value})</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Reorder Alerts & Recent Movement Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Reorder Alerts */}
        <div className="p-6 bg-zinc-900/90 rounded-2xl border border-zinc-800/80 shadow-md space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">Critical Reorder Queue</h3>
            </div>
            <button
              onClick={() => setCurrentView('orders')}
              className="text-xs font-semibold text-indigo-400 hover:underline font-mono"
            >
              Issue Purchase Order
            </button>
          </div>

          <div className="space-y-2.5">
            {lowStockProducts.length === 0 ? (
              <p className="text-xs text-zinc-500 py-6 text-center font-mono">All inventory levels optimal.</p>
            ) : (
              lowStockProducts.map(prod => (
                <div
                  key={prod.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-zinc-950/60 border border-zinc-800/80"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative w-10 h-10 rounded-lg overflow-hidden shrink-0 border border-zinc-800">
                      <Image
                        src={prod.imageUrl}
                        alt={prod.name}
                        fill
                        sizes="40px"
                        referrerPolicy="no-referrer"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-white truncate">{prod.name}</p>
                      <p className="text-[11px] text-zinc-400 font-mono">
                        Qty: <span className="font-bold text-amber-400">{prod.quantity} {prod.unit}</span> (Min: {prod.minReorderLevel})
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <StatusBadge status={prod.stockStatus} />
                    <button
                      onClick={() => setCurrentView('orders')}
                      className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-semibold rounded-lg transition"
                    >
                      Reorder
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Audit Movement Feed */}
        <div className="p-6 bg-zinc-900/90 rounded-2xl border border-zinc-800/80 shadow-md space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Boxes className="w-4 h-4 text-indigo-400" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">Live Audit Movement Stream</h3>
            </div>
            <button
              onClick={() => setCurrentView('reports')}
              className="text-xs font-semibold text-indigo-400 hover:underline font-mono"
            >
              Full Log
            </button>
          </div>

          <div className="space-y-3 divide-y divide-zinc-800/60">
            {auditLogs.slice(0, 4).map(log => (
              <div key={log.id} className="pt-3 first:pt-0 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-white">{log.productName}</p>
                  <p className="text-[11px] text-zinc-400 font-mono">{log.reason} • {log.timestamp}</p>
                </div>
                <div className="text-right">
                  <span
                    className={`text-xs font-mono font-bold ${
                      log.quantityChange > 0 ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {log.quantityChange > 0 ? `+${log.quantityChange}` : log.quantityChange}
                  </span>
                  <span className="text-[10px] text-zinc-500 block font-mono">{log.performedBy}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
