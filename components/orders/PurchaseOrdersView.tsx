'use client';

import React, { useState } from 'react';
import { useInventory } from '@/lib/inventory-context';
import { PurchaseOrder, POStatus } from '@/lib/types';
import { StatusBadge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import {
  ShoppingBag,
  Plus,
  CheckCircle2,
  Clock,
  Truck,
  FileText,
  Calendar,
  AlertCircle,
  Package,
} from 'lucide-react';

export function PurchaseOrdersView() {
  const { purchaseOrders, suppliers, products, companySettings, createPurchaseOrder, updatePOStatus } = useInventory();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedSupplierId, setSelectedSupplierId] = useState(suppliers[0]?.id || '');
  const [expectedDate, setExpectedDate] = useState('2026-08-05');
  const [poNotes, setPONotes] = useState('Urgent stock replenishment');

  // Line items for PO
  const [orderItems, setOrderItems] = useState<Array<{ productId: string; quantity: number; unitCost: number }>>([
    {
      productId: products[0]?.id || '',
      quantity: 20,
      unitCost: products[0]?.purchasePrice || 15,
    },
  ]);

  const addLineItem = () => {
    setOrderItems(prev => [
      ...prev,
      { productId: products[0]?.id || '', quantity: 10, unitCost: products[0]?.purchasePrice || 10 },
    ]);
  };

  const removeLineItem = (index: number) => {
    setOrderItems(prev => prev.filter((_, i) => i !== index));
  };

  const updateLineItem = (index: number, field: string, value: any) => {
    setOrderItems(prev =>
      prev.map((item, i) => {
        if (i !== index) return item;
        if (field === 'productId') {
          const prod = products.find(p => p.id === value);
          return { ...item, productId: value, unitCost: prod ? prod.purchasePrice : item.unitCost };
        }
        return { ...item, [field]: value };
      })
    );
  };

  const calculateSubtotal = () => {
    return orderItems.reduce((sum, item) => sum + item.quantity * item.unitCost, 0);
  };

  const handleCreatePOSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const sup = suppliers.find(s => s.id === selectedSupplierId);
    if (!sup) return;

    const formattedItems = orderItems.map(item => {
      const prod = products.find(p => p.id === item.productId);
      return {
        productId: item.productId,
        productName: prod ? prod.name : 'Product',
        sku: prod ? prod.sku : 'SKU',
        quantity: item.quantity,
        unitCost: item.unitCost,
        totalCost: item.quantity * item.unitCost,
      };
    });

    const subtotal = calculateSubtotal();
    const tax = (subtotal * companySettings.defaultTaxRate) / 100;
    const total = subtotal + tax;

    createPurchaseOrder({
      supplierId: sup.id,
      supplierName: sup.name,
      items: formattedItems,
      subtotal,
      tax,
      total,
      status: 'SENT',
      expectedDeliveryDate: expectedDate,
      notes: poNotes,
    });

    setIsCreateModalOpen(false);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Title Header */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <ShoppingBag className="w-6 h-6 text-blue-600" />
            <span>Supplier Purchase Orders</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Create POs, track shipment lead times, and automatically receive inventory into stock
          </p>
        </div>

        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-md transition flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>New Purchase Order</span>
        </button>
      </div>

      {/* PO List Cards */}
      <div className="space-y-4">
        {purchaseOrders.map(po => (
          <div
            key={po.id}
            className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4 hover:border-slate-300 transition"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-base text-slate-900 dark:text-white">{po.poNumber}</span>
                  <StatusBadge status={po.status} />
                </div>
                <p className="text-xs text-slate-500 mt-0.5">Supplier: <span className="font-semibold text-slate-800 dark:text-slate-200">{po.supplierName}</span></p>
              </div>

              <div className="flex items-center gap-2">
                {po.status === 'SENT' && (
                  <button
                    onClick={() => updatePOStatus(po.id, 'RECEIVED')}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl shadow-xs transition flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Mark as Received (& Stock In)</span>
                  </button>
                )}
                {po.status === 'DRAFT' && (
                  <button
                    onClick={() => updatePOStatus(po.id, 'SENT')}
                    className="px-3 py-1.5 bg-blue-600 text-white text-xs font-semibold rounded-xl"
                  >
                    Send to Supplier
                  </button>
                )}
              </div>
            </div>

            {/* Line items table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-[10px] uppercase font-bold text-slate-400 border-b border-slate-100 dark:border-slate-800">
                    <th className="py-2">Item</th>
                    <th className="py-2">SKU</th>
                    <th className="py-2">Qty</th>
                    <th className="py-2">Unit Cost</th>
                    <th className="py-2 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {po.items.map((item, idx) => (
                    <tr key={idx}>
                      <td className="py-2 font-medium text-slate-900 dark:text-white">{item.productName}</td>
                      <td className="py-2 font-mono text-slate-500">{item.sku}</td>
                      <td className="py-2 font-bold">{item.quantity}</td>
                      <td className="py-2">{companySettings.currencySymbol}{item.unitCost.toFixed(2)}</td>
                      <td className="py-2 text-right font-bold">{companySettings.currencySymbol}{item.totalCost.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pt-2 text-xs border-t border-slate-100 dark:border-slate-800 text-slate-500">
              <div>Issue Date: {po.issueDate} | Expected Delivery: <span className="font-semibold text-slate-800 dark:text-slate-200">{po.expectedDeliveryDate}</span></div>
              <div className="font-extrabold text-sm text-slate-900 dark:text-white mt-1 sm:mt-0">
                PO Total: {companySettings.currencySymbol}{po.total.toFixed(2)}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Create Purchase Order Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Create Purchase Order"
        subtitle="Order replacement inventory from registered suppliers"
        maxWidth="3xl"
      >
        <form onSubmit={handleCreatePOSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Supplier</label>
              <select
                value={selectedSupplierId}
                onChange={e => setSelectedSupplierId(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs rounded-xl outline-none"
              >
                {suppliers.map(sup => (
                  <option key={sup.id} value={sup.id}>{sup.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Expected Delivery Date</label>
              <input
                type="date"
                required
                value={expectedDate}
                onChange={e => setExpectedDate(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs rounded-xl outline-none"
              />
            </div>
          </div>

          {/* Line Items Builder */}
          <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex justify-between items-center">
              <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">Line Items</label>
              <button
                type="button"
                onClick={addLineItem}
                className="text-xs text-blue-600 font-semibold hover:underline"
              >
                + Add Item Line
              </button>
            </div>

            {orderItems.map((item, idx) => (
              <div key={idx} className="flex flex-col sm:flex-row gap-2 items-center bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl border border-slate-200/60 dark:border-slate-700">
                <select
                  value={item.productId}
                  onChange={e => updateLineItem(idx, 'productId', e.target.value)}
                  className="flex-1 w-full px-2.5 py-1.5 bg-white dark:bg-slate-800 border rounded-lg text-xs"
                >
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>
                  ))}
                </select>

                <input
                  type="number"
                  min="1"
                  value={item.quantity}
                  onChange={e => updateLineItem(idx, 'quantity', parseInt(e.target.value, 10) || 1)}
                  placeholder="Qty"
                  className="w-20 px-2.5 py-1.5 bg-white dark:bg-slate-800 border rounded-lg text-xs"
                />

                <input
                  type="number"
                  step="0.01"
                  value={item.unitCost}
                  onChange={e => updateLineItem(idx, 'unitCost', parseFloat(e.target.value) || 0)}
                  placeholder="Unit Cost"
                  className="w-24 px-2.5 py-1.5 bg-white dark:bg-slate-800 border rounded-lg text-xs"
                />

                <button
                  type="button"
                  onClick={() => removeLineItem(idx)}
                  className="text-red-500 hover:text-red-700 text-xs font-bold px-2"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>

          <div className="flex justify-end pt-4 border-t border-slate-100 dark:border-slate-800 gap-3">
            <button
              type="button"
              onClick={() => setIsCreateModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-md"
            >
              Issue Purchase Order
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
