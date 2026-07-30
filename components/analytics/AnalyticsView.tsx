'use client';

import React from 'react';
import { useInventory } from '@/lib/inventory-context';
import {
  PieChart as PieChartIcon,
  TrendingUp,
  AlertOctagon,
  BarChart3,
  DollarSign,
  Package,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
  LineChart,
  Line,
} from 'recharts';

export function AnalyticsView() {
  const { products, sales, companySettings } = useInventory();

  // Top profitable products
  const productProfitability = products
    .map(p => ({
      name: p.name.length > 15 ? p.name.slice(0, 15) + '...' : p.name,
      margin: p.sellingPrice - p.purchasePrice,
      marginPercent: parseFloat((((p.sellingPrice - p.purchasePrice) / (p.purchasePrice || 1)) * 100).toFixed(1)),
      revenue: p.sellingPrice * p.quantity,
    }))
    .sort((a, b) => b.marginPercent - a.marginPercent);

  // Dead Stock Identification (quantity > 0 but low movement)
  const deadStockItems = products.filter(p => p.quantity > 30 && p.stockStatus === 'OVERSTOCKED');

  // Stock Turnover Rate Mock
  const totalInventoryCost = products.reduce((sum, p) => sum + p.purchasePrice * p.quantity, 0);
  const totalCostOfGoodsSold = sales.reduce((sum, s) => sum + (s.totalAmount - s.profit), 0) + 12000;
  const turnoverRatio = (totalCostOfGoodsSold / (totalInventoryCost || 1)).toFixed(2);

  const forecastData = [
    { month: 'May', actual: 120, forecast: 115 },
    { month: 'Jun', actual: 145, forecast: 140 },
    { month: 'Jul', actual: 180, forecast: 175 },
    { month: 'Aug (Est)', forecast: 210 },
    { month: 'Sep (Est)', forecast: 240 },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Title Header */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <PieChartIcon className="w-6 h-6 text-blue-600" />
            <span>SMB Inventory Analytics & Demand Insights</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Analyze profit margins per SKU, stock turnover velocity, and dead stock risk
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase">Annual Stock Turnover Rate</span>
          <p className="text-3xl font-extrabold text-slate-900 dark:text-white mt-2">{turnoverRatio}x</p>
          <p className="text-xs text-emerald-600 mt-1 font-semibold">Healthy SMB Benchmark (&gt; 4.0x)</p>
        </div>

        <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase">Dead Stock Capital Tied Up</span>
          <p className="text-3xl font-extrabold text-amber-600 mt-2">
            {companySettings.currencySymbol}
            {deadStockItems.reduce((sum, p) => sum + p.purchasePrice * p.quantity, 0).toLocaleString()}
          </p>
          <p className="text-xs text-slate-500 mt-1">{deadStockItems.length} overstocked items detected</p>
        </div>

        <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase">Average Gross Profit Margin</span>
          <p className="text-3xl font-extrabold text-blue-600 mt-2">
            {(productProfitability.reduce((sum, p) => sum + p.marginPercent, 0) / (productProfitability.length || 1)).toFixed(1)}%
          </p>
          <p className="text-xs text-slate-500 mt-1">Calculated across catalog</p>
        </div>
      </div>

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Margin per SKU Chart */}
        <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">Profit Margin % by Product</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={productProfitability}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.2} />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} />
                <YAxis stroke="#94a3b8" fontSize={10} unit="%" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#1e293b',
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="marginPercent" fill="#2563EB" radius={[8, 8, 0, 0]} name="Profit Margin (%)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* AI Demand Forecast Chart */}
        <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">AI Demand Forecasting (Monthly Units)</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={forecastData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.2} />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#1e293b',
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Line type="monotone" dataKey="actual" stroke="#2563EB" strokeWidth={3} name="Actual Units Sold" />
                <Line type="monotone" dataKey="forecast" stroke="#10B981" strokeWidth={3} strokeDasharray="5 5" name="AI Predicted Demand" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
