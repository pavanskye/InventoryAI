'use client';

import React, { useState } from 'react';
import { useInventory } from '@/lib/inventory-context';
import { Sale } from '@/lib/types';
import { StatusBadge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { ShoppingCart, Plus, DollarSign, TrendingUp, User, CreditCard } from 'lucide-react';

export function SalesView() {
  const { sales, customers, products, companySettings, recordSale } = useInventory();

  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState(customers[0]?.id || '');
  const [paymentMethod, setPaymentMethod] = useState<'CREDIT_CARD' | 'CASH' | 'BANK_TRANSFER' | 'STRIPE'>('STRIPE');

  const [saleItems, setSaleItems] = useState<Array<{ productId: string; quantity: number }>>([
    { productId: products[0]?.id || '', quantity: 2 },
  ]);

  const addSaleLine = () => {
    setSaleItems(prev => [...prev, { productId: products[0]?.id || '', quantity: 1 }]);
  };

  const removeSaleLine = (index: number) => {
    setSaleItems(prev => prev.filter((_, i) => i !== index));
  };

  const updateSaleLine = (index: number, field: string, value: any) => {
    setSaleItems(prev =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  };

  const handleRecordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cust = customers.find(c => c.id === selectedCustomerId);
    if (!cust) return;

    const formattedItems = saleItems.map(item => {
      const prod = products.find(p => p.id === item.productId);
      return {
        productId: item.productId,
        productName: prod ? prod.name : 'Product',
        sku: prod ? prod.sku : 'SKU',
        quantity: item.quantity,
        unitPrice: prod ? prod.sellingPrice : 20,
        totalPrice: (prod ? prod.sellingPrice : 20) * item.quantity,
      };
    });

    recordSale({
      customerId: cust.id,
      customerName: cust.name,
      items: formattedItems,
      paymentStatus: 'PAID',
      paymentMethod,
    });

    setIsRecordModalOpen(false);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Bar */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <ShoppingCart className="w-6 h-6 text-blue-600" />
            <span>Sales & Invoices</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Log point-of-sale transactions, issue invoices, and track net profit margins
          </p>
        </div>

        <button
          onClick={() => setIsRecordModalOpen(true)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-md transition flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Record New Sale</span>
        </button>
      </div>

      {/* Sales Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 dark:bg-slate-800/50 border-b border-slate-200/80 dark:border-slate-800 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                <th className="p-4">Invoice #</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Items Fulfilled</th>
                <th className="p-4">Payment Method</th>
                <th className="p-4">Total Amount</th>
                <th className="p-4">Net Profit</th>
                <th className="p-4">Status</th>
                <th className="p-4">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {sales.map(sale => (
                <tr key={sale.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition">
                  <td className="p-4 font-mono font-bold text-slate-900 dark:text-white">{sale.invoiceNumber}</td>
                  <td className="p-4 font-medium text-slate-800 dark:text-slate-200">{sale.customerName}</td>
                  <td className="p-4 text-slate-500">
                    {sale.items.map(i => `${i.productName} (${i.quantity})`).join(', ')}
                  </td>
                  <td className="p-4 font-semibold text-slate-600 dark:text-slate-300">{sale.paymentMethod}</td>
                  <td className="p-4 font-extrabold text-slate-900 dark:text-white">
                    {companySettings.currencySymbol}{sale.totalAmount.toFixed(2)}
                  </td>
                  <td className="p-4 font-bold text-emerald-600">
                    +{companySettings.currencySymbol}{sale.profit.toFixed(2)}
                  </td>
                  <td className="p-4">
                    <StatusBadge status={sale.paymentStatus} />
                  </td>
                  <td className="p-4 text-slate-500">{sale.saleDate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Sale Modal */}
      <Modal
        isOpen={isRecordModalOpen}
        onClose={() => setIsRecordModalOpen(false)}
        title="Record Point-of-Sale Order"
        subtitle="Deducts items from stock automatically upon completion"
        maxWidth="2xl"
      >
        <form onSubmit={handleRecordSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Customer</label>
              <select
                value={selectedCustomerId}
                onChange={e => setSelectedCustomerId(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs rounded-xl outline-none"
              >
                {customers.map(c => (
                  <option key={c.id} value={c.id}>{c.name} ({c.companyName || 'Individual'})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Payment Method</label>
              <select
                value={paymentMethod}
                onChange={e => setPaymentMethod(e.target.value as any)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs rounded-xl outline-none"
              >
                <option value="STRIPE">Stripe Card Payment</option>
                <option value="CREDIT_CARD">Credit / Debit Card</option>
                <option value="CASH">Cash POS</option>
                <option value="BANK_TRANSFER">Bank Wire Transfer</option>
              </select>
            </div>
          </div>

          {/* Sale Line items */}
          <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex justify-between items-center">
              <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">Purchased Items</label>
              <button
                type="button"
                onClick={addSaleLine}
                className="text-xs text-blue-600 font-semibold hover:underline"
              >
                + Add Item
              </button>
            </div>

            {saleItems.map((item, idx) => (
              <div key={idx} className="flex gap-2 items-center bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl">
                <select
                  value={item.productId}
                  onChange={e => updateSaleLine(idx, 'productId', e.target.value)}
                  className="flex-1 px-2.5 py-1.5 bg-white dark:bg-slate-800 border rounded-lg text-xs"
                >
                  {products.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({companySettings.currencySymbol}{p.sellingPrice.toFixed(2)}) - Stock: {p.quantity}
                    </option>
                  ))}
                </select>

                <input
                  type="number"
                  min="1"
                  value={item.quantity}
                  onChange={e => updateSaleLine(idx, 'quantity', parseInt(e.target.value, 10) || 1)}
                  className="w-20 px-2.5 py-1.5 bg-white dark:bg-slate-800 border rounded-lg text-xs"
                />

                <button
                  type="button"
                  onClick={() => removeSaleLine(idx)}
                  className="text-red-500 font-bold px-2 text-xs"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>

          <div className="flex justify-end pt-4 border-t border-slate-100 dark:border-slate-800 gap-3">
            <button
              type="button"
              onClick={() => setIsRecordModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-md"
            >
              Complete Sale
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
