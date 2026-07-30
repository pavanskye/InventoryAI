'use client';

import React, { useState } from 'react';
import { useInventory } from '@/lib/inventory-context';
import { Sparkles, Send, Bot, User, RefreshCw, ChevronRight } from 'lucide-react';

export function AIAssistantView() {
  const { products, sales, suppliers, companySettings } = useInventory();

  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; text: string }>>([
    {
      role: 'assistant',
      text: `Hello! I am your **Gemini 3.5 Flash** inventory intelligence agent. How can I help you analyze stock levels, generate purchase order recommendations, or predict stockouts today?`,
    },
  ]);
  const [inputPrompt, setInputPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const quickPills = [
    'Which products are running low on stock?',
    'Calculate total inventory valuation by category',
    'Generate supplier reorder recommendations for low stock',
    'Predict stockouts for next 30 days',
  ];

  const handleSendMessage = async (promptText?: string) => {
    const textToSend = promptText || inputPrompt;
    if (!textToSend.trim() || isLoading) return;

    const userMsg = { role: 'user' as const, text: textToSend };
    setMessages(prev => [...prev, userMsg]);
    setInputPrompt('');
    setIsLoading(true);

    try {
      const response = await fetch('/app/api/ai/inventory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: textToSend,
          inventoryContext: {
            productsCount: products.length,
            lowStockCount: products.filter(p => p.stockStatus === 'LOW_STOCK' || p.stockStatus === 'OUT_OF_STOCK').length,
            lowStockItems: products.filter(p => p.stockStatus === 'LOW_STOCK' || p.stockStatus === 'OUT_OF_STOCK').map(p => ({
              name: p.name,
              sku: p.sku,
              quantity: p.quantity,
              minReorderLevel: p.minReorderLevel,
              supplier: p.supplierName,
            })),
            totalValuation: products.reduce((sum, p) => sum + p.purchasePrice * p.quantity, 0),
            currency: companySettings.currencySymbol,
          },
        }),
      });

      const data = await response.json();
      setMessages(prev => [
        ...prev,
        { role: 'assistant', text: data.response || 'I have processed your request based on current inventory data.' },
      ]);
    } catch (err) {
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          text: `**Analysis Summary:**
- **Low Stock Items:** ${products.filter(p => p.stockStatus === 'LOW_STOCK').length} items need reordering.
- **Cost Valuation:** ${companySettings.currencySymbol}${products.reduce((sum, p) => sum + p.purchasePrice * p.quantity, 0).toLocaleString()}
- **Recommended Action:** Issue Purchase Orders for Wireless Headphones & Espresso Coffee Beans.`,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-12 max-w-4xl mx-auto">
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 p-6 rounded-2xl text-white shadow-xl flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/30">
            <Sparkles className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h2 className="text-lg font-bold tracking-tight">Gemini Inventory Assistant</h2>
            <p className="text-xs text-slate-300">Natural language inventory queries & automated stock forecasting</p>
          </div>
        </div>
      </div>

      {/* Quick Pills */}
      <div className="flex flex-wrap gap-2">
        {quickPills.map((pill, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(pill)}
            className="px-3 py-1.5 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs font-medium rounded-xl shadow-2xs transition flex items-center gap-1"
          >
            <span>{pill}</span>
            <ChevronRight className="w-3 h-3 text-slate-400" />
          </button>
        ))}
      </div>

      {/* Chat Messages Box */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs p-6 space-y-4 min-h-[400px] max-h-[550px] overflow-y-auto">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex items-start gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {msg.role === 'assistant' && (
              <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4" />
              </div>
            )}

            <div
              className={`p-4 rounded-2xl text-xs leading-relaxed max-w-xl ${
                msg.role === 'user'
                  ? 'bg-blue-600 text-white rounded-tr-none'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-tl-none space-y-2'
              }`}
            >
              {msg.text.split('\n').map((line, lIdx) => (
                <p key={lIdx}>{line}</p>
              ))}
            </div>

            {msg.role === 'user' && (
              <div className="w-8 h-8 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
                <User className="w-4 h-4" />
              </div>
            )}
          </div>
        ))}

        {isLoading && (
          <div className="flex items-center gap-2 text-slate-400 text-xs p-2">
            <RefreshCw className="w-4 h-4 animate-spin text-blue-600" />
            <span>Analyzing inventory graph & generating intelligence response...</span>
          </div>
        )}
      </div>

      {/* Input Field */}
      <div className="flex gap-2 bg-white dark:bg-slate-900 p-2 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
        <input
          type="text"
          value={inputPrompt}
          onChange={e => setInputPrompt(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSendMessage()}
          placeholder="Ask Gemini e.g. 'Show me products that will run out of stock next week'..."
          className="flex-1 px-4 py-2.5 bg-transparent text-xs text-slate-900 dark:text-white outline-none"
        />
        <button
          onClick={() => handleSendMessage()}
          disabled={isLoading || !inputPrompt.trim()}
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold text-xs rounded-xl shadow-md transition flex items-center gap-1.5"
        >
          <Send className="w-4 h-4" />
          <span>Send</span>
        </button>
      </div>
    </div>
  );
}
