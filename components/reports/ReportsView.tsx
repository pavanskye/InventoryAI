'use client';

import React, { useState } from 'react';
import { useInventory } from '@/lib/inventory-context';
import { exportToCSV } from '@/lib/barcode-utils';
import { BarChart3, Download, Printer, ShieldCheck, FileText, Filter } from 'lucide-react';

export function ReportsView() {
  const { products, sales, auditLogs, companySettings } = useInventory();
  const [activeTab, setActiveTab] = useState<'audit' | 'valuation' | 'lowstock'>('audit');

  const lowStockProducts = products.filter(p => p.stockStatus === 'LOW_STOCK' || p.stockStatus === 'OUT_OF_STOCK');

  const handleExportAuditCSV = () => {
    exportToCSV('InventoryAI_Audit_Log.csv', auditLogs);
  };

  const handleExportValuationCSV = () => {
    const data = products.map(p => ({
      Name: p.name,
      SKU: p.sku,
      Quantity: p.quantity,
      PurchasePrice: p.purchasePrice,
      SellingPrice: p.sellingPrice,
      TotalCostValuation: p.purchasePrice * p.quantity,
      TotalRetailValuation: p.sellingPrice * p.quantity,
    }));
    exportToCSV('InventoryAI_Valuation_Report.csv', data);
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-blue-600" />
            <span>Reports & Compliance Audit Log</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Generate verifiable stock movement audit logs, inventory valuations, and compliance exports
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => window.print()}
            className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 text-xs font-semibold rounded-xl transition flex items-center gap-1.5"
          >
            <Printer className="w-4 h-4" />
            <span>Print PDF Report</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('audit')}
          className={`px-4 py-2 text-xs font-semibold rounded-xl transition ${
            activeTab === 'audit' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
          }`}
        >
          Audit Movement Log ({auditLogs.length})
        </button>
        <button
          onClick={() => setActiveTab('valuation')}
          className={`px-4 py-2 text-xs font-semibold rounded-xl transition ${
            activeTab === 'valuation' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
          }`}
        >
          Valuation Summary
        </button>
        <button
          onClick={() => setActiveTab('lowstock')}
          className={`px-4 py-2 text-xs font-semibold rounded-xl transition ${
            activeTab === 'lowstock' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
          }`}
        >
          Low Stock Exceptions ({lowStockProducts.length})
        </button>
      </div>

      {/* Content Area */}
      {activeTab === 'audit' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 space-y-4 shadow-xs">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>Cryptographic Stock Movement Audit Trail</span>
            </h3>
            <button
              onClick={handleExportAuditCSV}
              className="px-3 py-1.5 bg-blue-50 text-blue-700 text-xs font-semibold rounded-xl hover:bg-blue-100"
            >
              Export Audit CSV
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800 text-[10px] uppercase font-bold text-slate-500 border-b">
                  <th className="p-3">Timestamp</th>
                  <th className="p-3">Product Name</th>
                  <th className="p-3">Type</th>
                  <th className="p-3">Qty Delta</th>
                  <th className="p-3">Previous → New</th>
                  <th className="p-3">Reason / Context</th>
                  <th className="p-3">Performed By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {auditLogs.map(log => (
                  <tr key={log.id} className="hover:bg-slate-50/50">
                    <td className="p-3 font-mono text-slate-400 text-[11px]">{log.timestamp}</td>
                    <td className="p-3 font-semibold text-slate-900 dark:text-white">{log.productName}</td>
                    <td className="p-3 font-bold text-blue-600">{log.type}</td>
                    <td className="p-3 font-extrabold">
                      <span className={log.quantityChange > 0 ? 'text-emerald-600' : 'text-red-500'}>
                        {log.quantityChange > 0 ? `+${log.quantityChange}` : log.quantityChange}
                      </span>
                    </td>
                    <td className="p-3 text-slate-500">{log.previousQuantity} → {log.newQuantity}</td>
                    <td className="p-3 text-slate-600 dark:text-slate-300">{log.reason}</td>
                    <td className="p-3 font-medium text-slate-500">{log.performedBy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'valuation' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 space-y-4 shadow-xs">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Full Cost & Retail Asset Valuation</h3>
            <button
              onClick={handleExportValuationCSV}
              className="px-3 py-1.5 bg-blue-50 text-blue-700 text-xs font-semibold rounded-xl hover:bg-blue-100"
            >
              Export Valuation CSV
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800 text-[10px] uppercase font-bold text-slate-500 border-b">
                  <th className="p-3">Product Name</th>
                  <th className="p-3">SKU</th>
                  <th className="p-3">On-Hand Qty</th>
                  <th className="p-3">Unit Cost</th>
                  <th className="p-3">Total Cost Value</th>
                  <th className="p-3">Total Retail Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {products.map(prod => (
                  <tr key={prod.id}>
                    <td className="p-3 font-semibold text-slate-900 dark:text-white">{prod.name}</td>
                    <td className="p-3 font-mono text-slate-400">{prod.sku}</td>
                    <td className="p-3 font-bold">{prod.quantity}</td>
                    <td className="p-3">{companySettings.currencySymbol}{prod.purchasePrice.toFixed(2)}</td>
                    <td className="p-3 font-bold text-slate-900 dark:text-white">
                      {companySettings.currencySymbol}{(prod.purchasePrice * prod.quantity).toFixed(2)}
                    </td>
                    <td className="p-3 font-bold text-emerald-600">
                      {companySettings.currencySymbol}{(prod.sellingPrice * prod.quantity).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'lowstock' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 space-y-4 shadow-xs">
          <h3 className="text-sm font-bold text-amber-600">Low Stock & Out of Stock Exception Report</h3>
          <div className="space-y-3">
            {lowStockProducts.map(p => (
              <div key={p.id} className="p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 rounded-xl flex justify-between items-center text-xs">
                <div>
                  <p className="font-bold text-amber-900 dark:text-amber-200">{p.name} ({p.sku})</p>
                  <p className="text-[11px] text-amber-700">Supplier: {p.supplierName}</p>
                </div>
                <div className="text-right">
                  <p className="font-extrabold text-sm text-red-600">{p.quantity} {p.unit}</p>
                  <p className="text-[10px] text-slate-500">Min Threshold: {p.minReorderLevel}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
