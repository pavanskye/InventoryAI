'use client';

import React, { useState } from 'react';
import { useInventory } from '@/lib/inventory-context';
import { BarcodeFormat, Product } from '@/lib/types';
import { renderSVGBarcode, generateRandomBarcode } from '@/lib/barcode-utils';
import {
  QrCode,
  Printer,
  Download,
  Copy,
  Check,
  Package,
  Layers,
  Sparkles,
  Grid,
} from 'lucide-react';

export function BarcodeGenerator() {
  const { products, companySettings } = useInventory();

  const [selectedProductId, setSelectedProductId] = useState<string>(products[0]?.id || '');
  const [barcodeFormat, setBarcodeFormat] = useState<BarcodeFormat>('EAN13');
  const [customCode, setCustomCode] = useState<string>(products[0]?.barcode || generateRandomBarcode('EAN13'));
  const [showPrice, setShowPrice] = useState(true);
  const [showName, setShowName] = useState(true);
  const [labelTemplate, setLabelTemplate] = useState<'thermal_2x1' | 'sheet_3x8' | 'price_tag'>('thermal_2x1');
  const [copied, setCopied] = useState(false);

  // Get active product details if matched
  const activeProduct = products.find(p => p.id === selectedProductId);

  const handleSelectProduct = (id: string) => {
    setSelectedProductId(id);
    const prod = products.find(p => p.id === id);
    if (prod) {
      setCustomCode(prod.barcode);
      setBarcodeFormat(prod.barcodeFormat || 'EAN13');
    }
  };

  const handleGenerateRandom = () => {
    setCustomCode(generateRandomBarcode(barcodeFormat));
  };

  const svgContent = renderSVGBarcode(
    customCode,
    barcodeFormat,
    showName ? (activeProduct?.name || 'Custom Product Label') : undefined,
    showPrice ? (activeProduct?.sellingPrice || 29.99) : undefined
  );

  const handleDownloadSVG = () => {
    const blob = new Blob([svgContent], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Barcode_${customCode}_${barcodeFormat}.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleCopySVG = () => {
    navigator.clipboard.writeText(svgContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrintLabels = () => {
    window.print();
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Title Header */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <QrCode className="w-6 h-6 text-blue-600" />
            <span>Barcode & QR Label Studio</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Generate EAN-13, UPC, Code128, and QR barcodes for thermal label printers or sticker sheets
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleDownloadSVG}
            className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold rounded-xl transition flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" />
            <span>Download SVG</span>
          </button>
          <button
            onClick={handlePrintLabels}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-md transition flex items-center gap-1.5"
          >
            <Printer className="w-4 h-4" />
            <span>Print Label Sheet</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Controls Column */}
        <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider text-xs border-b border-slate-100 dark:border-slate-800 pb-3">
            Label Configuration
          </h3>

          {/* Select Product */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Select Product from Inventory
            </label>
            <select
              value={selectedProductId}
              onChange={e => handleSelectProduct(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs rounded-xl outline-none"
            >
              <option value="">-- Custom Manual Input --</option>
              {products.map(p => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.sku})
                </option>
              ))}
            </select>
          </div>

          {/* Barcode Standard */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Barcode Symbology Standard
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(['EAN13', 'UPC', 'CODE128', 'QR'] as BarcodeFormat[]).map(fmt => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => {
                    setBarcodeFormat(fmt);
                    setCustomCode(generateRandomBarcode(fmt));
                  }}
                  className={`py-2 px-3 text-xs font-semibold rounded-xl border transition ${
                    barcodeFormat === fmt
                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {fmt === 'EAN13' ? 'EAN-13' : fmt === 'UPC' ? 'UPC-A' : fmt === 'CODE128' ? 'Code 128' : 'QR Code'}
                </button>
              ))}
            </div>
          </div>

          {/* Barcode Number Field */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Barcode Value</label>
              <button
                type="button"
                onClick={handleGenerateRandom}
                className="text-[11px] text-blue-600 font-semibold hover:underline"
              >
                Auto Generate
              </button>
            </div>
            <input
              type="text"
              value={customCode}
              onChange={e => setCustomCode(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs rounded-xl font-mono outline-none"
            />
          </div>

          {/* Toggle Display Customizations */}
          <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={showName}
                onChange={e => setShowName(e.target.checked)}
                className="rounded text-blue-600"
              />
              <span>Include Product Name</span>
            </label>
            <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={showPrice}
                onChange={e => setShowPrice(e.target.checked)}
                className="rounded text-blue-600"
              />
              <span>Include Retail Price Tag ({companySettings.currencySymbol})</span>
            </label>
          </div>

          {/* Label Sheet Layout Template */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Print Sheet Layout Template
            </label>
            <select
              value={labelTemplate}
              onChange={e => setLabelTemplate(e.target.value as any)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs rounded-xl outline-none"
            >
              <option value="thermal_2x1">Thermal Sticker Roll (2&quot; x 1&quot;)</option>
              <option value="sheet_3x8">Standard Sheet (24 Labels per A4)</option>
              <option value="price_tag">Retail Hangtag / Shelf Edge</option>
            </select>
          </div>
        </div>

        {/* Live Preview Panel */}
        <div className="lg:col-span-2 space-y-6">
          <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col items-center justify-center space-y-4">
            <div className="flex items-center justify-between w-full border-b border-slate-100 dark:border-slate-800 pb-3">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Live Barcode Preview</span>
              <button
                onClick={handleCopySVG}
                className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 flex items-center gap-1 font-medium"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy SVG'}</span>
              </button>
            </div>

            {/* Rendered SVG Display */}
            <div className="w-full max-w-sm p-6 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-inner flex items-center justify-center">
              <div
                dangerouslySetInnerHTML={{ __html: svgContent }}
                className="w-full max-w-xs"
              />
            </div>
          </div>

          {/* Printable Layout Preview (Will print on Ctrl+P) */}
          <div id="printable-area" className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 no-print">
              Label Sheet Print Preview Grid ({labelTemplate === 'sheet_3x8' ? '3x8 Grid' : 'Thermal Roll'})
            </h4>

            <div className={`grid gap-4 ${labelTemplate === 'sheet_3x8' ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2'}`}>
              {Array.from({ length: labelTemplate === 'sheet_3x8' ? 6 : 2 }).map((_, idx) => (
                <div
                  key={idx}
                  className="p-3 border border-slate-300 dark:border-slate-700 rounded-xl bg-white text-slate-900 flex flex-col items-center justify-center text-center shadow-xs"
                >
                  <div dangerouslySetInnerHTML={{ __html: svgContent }} className="w-full max-w-[180px]" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
