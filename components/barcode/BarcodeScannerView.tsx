'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { useInventory } from '@/lib/inventory-context';
import { StatusBadge } from '@/components/ui/Badge';
import {
  Scan,
  Camera,
  CheckCircle2,
  XCircle,
  PlusCircle,
  MinusCircle,
  Volume2,
  Zap,
  Sparkles,
  Package,
  Layers,
  History,
  QrCode,
  Check,
  Flashlight,
} from 'lucide-react';

export function BarcodeScannerView() {
  const { products, scanHistory, recordScan, stockMovement, companySettings, setCurrentView } = useInventory();

  const [inputCode, setInputCode] = useState('');
  const [lastScannedResult, setLastScannedResult] = useState<any>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isFlashlightOn, setIsFlashlightOn] = useState(false);
  const [scanningStatus, setScanningStatus] = useState<'IDLE' | 'SCANNING' | 'SUCCESS' | 'NOT_FOUND'>('IDLE');
  const [audioFeedback, setAudioFeedback] = useState(true);
  const [scanMode, setScanMode] = useState<'LOOKUP' | 'STOCK_IN' | 'STOCK_OUT'>('LOOKUP');
  const [showSuccessOverlay, setShowSuccessOverlay] = useState(false);

  // Play audio beep/chime when scan succeeds or fails
  const triggerBeep = (type: 'SUCCESS' | 'ERROR' = 'SUCCESS') => {
    if (!audioFeedback) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      if (type === 'SUCCESS') {
        // High-pitch dual-tone barcode scanner confirmation chime (E6 1318Hz -> A6 1760Hz)
        const now = ctx.currentTime;
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();

        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(1318.51, now); // E6
        
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(1760.00, now + 0.07); // A6

        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.2, now + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(ctx.destination);

        osc1.start(now);
        osc1.stop(now + 0.07);
        osc2.start(now + 0.07);
        osc2.stop(now + 0.28);
      } else {
        // Low double-tone alert for unrecognized barcode
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(350, now);
        osc.frequency.setValueAtTime(220, now + 0.1);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now);
        osc.stop(now + 0.25);
      }
    } catch (e) {
      // Audio Context fallback catch
    }
  };

  const handleExecuteScan = (codeToScan: string, overrideAction?: 'LOOKUP' | 'STOCK_IN' | 'STOCK_OUT') => {
    const action = overrideAction || scanMode;
    if (!codeToScan.trim()) return;
    setScanningStatus('SCANNING');

    setTimeout(() => {
      const scanItem = recordScan(codeToScan.trim(), action);
      const matched = products.find(p => p.barcode === codeToScan.trim() || p.sku === codeToScan.trim());

      if (matched) {
        setScanningStatus('SUCCESS');
        triggerBeep('SUCCESS');
        setShowSuccessOverlay(true);
        setTimeout(() => setShowSuccessOverlay(false), 500);

        // Perform stock movement if in stock in/out mode
        if (action === 'STOCK_IN') {
          stockMovement(matched.id, 'STOCK_IN', 1, 'Laser Scanned Stock In');
        } else if (action === 'STOCK_OUT') {
          stockMovement(matched.id, 'STOCK_OUT', -1, 'Laser Scanned Stock Out');
        }

        setLastScannedResult({
          product: matched,
          scanItem,
          action,
        });
      } else {
        setScanningStatus('NOT_FOUND');
        triggerBeep('ERROR');
        setLastScannedResult({
          barcode: codeToScan.trim(),
          scanItem,
          action,
        });
      }
    }, 350);
  };

  const startCameraScan = () => {
    setIsCameraActive(true);
    setScanningStatus('SCANNING');

    // Simulate laser scan detection
    setTimeout(() => {
      const sampleProd = products[Math.floor(Math.random() * products.length)];
      if (sampleProd) {
        handleExecuteScan(sampleProd.barcode);
      }
      setIsCameraActive(false);
    }, 2200);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* StockPulse Header Title Card */}
      <div className="bg-zinc-900/90 p-6 rounded-3xl border border-zinc-800/80 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4 relative overflow-hidden">
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-xs font-mono font-bold mb-2">
            <Zap className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
            <span>OPTICAL SENSOR HUD v2.5</span>
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
            <Scan className="w-7 h-7 text-indigo-400" />
            <span>High-Speed Barcode Scanner</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-1 font-mono">
            Optical barcode HUD for instant EAN-13/UPC-A verification & real-time inventory synchronization
          </p>
        </div>

        {/* Scan Mode Toggle Controls */}
        <div className="flex flex-wrap items-center gap-2 relative z-10">
          <div className="p-1 bg-zinc-950 rounded-2xl border border-zinc-800 flex items-center gap-1">
            <button
              onClick={() => setScanMode('LOOKUP')}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition flex items-center gap-1.5 ${
                scanMode === 'LOOKUP'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Package className="w-3.5 h-3.5" />
              <span>Lookup Mode</span>
            </button>
            <button
              onClick={() => setScanMode('STOCK_IN')}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition flex items-center gap-1.5 ${
                scanMode === 'STOCK_IN'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Stock In (+1)</span>
            </button>
            <button
              onClick={() => setScanMode('STOCK_OUT')}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition flex items-center gap-1.5 ${
                scanMode === 'STOCK_OUT'
                  ? 'bg-rose-600 text-white shadow-md'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <MinusCircle className="w-3.5 h-3.5" />
              <span>Stock Out (-1)</span>
            </button>
          </div>

          <button
            onClick={() => setAudioFeedback(!audioFeedback)}
            className={`px-3.5 py-2 text-xs font-mono font-bold rounded-2xl border transition flex items-center gap-1.5 ${
              audioFeedback
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                : 'bg-zinc-800 text-zinc-400 border-zinc-700'
            }`}
          >
            <Volume2 className="w-4 h-4" />
            <span>Beep {audioFeedback ? 'ON' : 'OFF'}</span>
          </button>

          <button
            onClick={() => setIsFlashlightOn(!isFlashlightOn)}
            className={`px-3.5 py-2 text-xs font-mono font-bold rounded-2xl border transition flex items-center gap-1.5 ${
              isFlashlightOn
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-lg shadow-amber-500/20'
                : 'bg-zinc-800 text-zinc-400 border-zinc-700'
            }`}
          >
            <Flashlight className={`w-4 h-4 ${isFlashlightOn ? 'text-amber-400 fill-amber-400 animate-pulse' : ''}`} />
            <span>Flashlight {isFlashlightOn ? 'ON' : 'OFF'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Viewfinder & Input Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Futuristic Camera Glass Viewfinder */}
          <div className={`relative overflow-hidden glass-hud rounded-3xl p-8 flex flex-col items-center justify-center min-h-[340px] text-center shadow-2xl transition-all duration-300 ${
            showSuccessOverlay ? 'ring-4 ring-emerald-400 border-emerald-400' : ''
          }`}>
            {/* Green Border Flash Success Overlay (500ms) */}
            {showSuccessOverlay && (
              <div className="absolute inset-0 rounded-3xl border-4 border-emerald-400 bg-emerald-500/15 backdrop-blur-[2px] shadow-[inset_0_0_50px_rgba(52,211,153,0.6)] pointer-events-none z-50 flex items-center justify-center transition-all duration-150 animate-in fade-in">
                <div className="flex items-center gap-2.5 px-6 py-3 rounded-2xl bg-slate-950/90 border border-emerald-400/80 text-emerald-400 font-black text-sm shadow-2xl tracking-wide scale-105">
                  <CheckCircle2 className="w-6 h-6 text-emerald-400 animate-bounce" />
                  <span>BARCODE DECODED SUCCESS</span>
                </div>
              </div>
            )}

            {/* Flashlight Spotlight Overlay Beam */}
            {isFlashlightOn && (
              <div className="absolute inset-0 bg-radial from-amber-200/20 via-amber-400/5 to-transparent pointer-events-none transition-opacity duration-300 z-10" />
            )}

            {/* Ambient Optical Glow */}
            <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full blur-3xl pointer-events-none transition-colors duration-500 ${
              isFlashlightOn ? 'bg-amber-300/25' : 'bg-blue-500/10'
            }`} />

            {/* Corner Targeting Crosshairs */}
            <div className="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2 border-blue-400 rounded-tl-lg" />
            <div className="absolute top-4 right-4 w-6 h-6 border-t-2 border-r-2 border-blue-400 rounded-tr-lg" />
            <div className="absolute bottom-4 left-4 w-6 h-6 border-b-2 border-l-2 border-blue-400 rounded-bl-lg" />
            <div className="absolute bottom-4 right-4 w-6 h-6 border-b-2 border-r-2 border-blue-400 rounded-br-lg" />

            {/* Viewfinder Top HUD Overlay Bar with Flashlight Quick Switch */}
            <div className="absolute top-4 inset-x-12 flex items-center justify-between z-30">
              <div className="flex items-center gap-1.5 px-3 py-1 bg-slate-900/80 backdrop-blur-md rounded-full border border-blue-500/30 text-[11px] font-semibold text-blue-300">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span>CAMERA SENSOR ACTIVE</span>
              </div>

              <button
                onClick={() => setIsFlashlightOn(!isFlashlightOn)}
                className={`p-2 rounded-xl backdrop-blur-md border transition flex items-center gap-1.5 text-xs font-bold ${
                  isFlashlightOn
                    ? 'bg-amber-500/30 text-amber-300 border-amber-400/50 shadow-lg shadow-amber-500/30'
                    : 'bg-slate-900/80 text-slate-300 border-slate-700/60 hover:text-white'
                }`}
                title="Toggle Camera Flashlight Torch"
              >
                <Flashlight className={`w-4 h-4 ${isFlashlightOn ? 'text-amber-300 fill-amber-300 animate-bounce' : ''}`} />
                <span className="hidden sm:inline">{isFlashlightOn ? 'Light ON' : 'Torch Light'}</span>
              </button>
            </div>

            {/* Viewfinder Target Reticle */}
            <div className={`relative w-80 h-48 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center p-4 backdrop-blur-md shadow-inner overflow-hidden transition-all duration-300 ${
              showSuccessOverlay
                ? 'border-emerald-400 bg-emerald-950/40 shadow-[0_0_35px_rgba(52,211,153,0.5)] ring-2 ring-emerald-400/50'
                : isFlashlightOn
                ? 'border-amber-300/80 bg-slate-900/80 shadow-[0_0_30px_rgba(251,191,36,0.25)]'
                : 'border-blue-400/70 bg-slate-950/60'
            }`}>
              {/* Flashlight Beam Highlight Cone */}
              {isFlashlightOn && (
                <div className="absolute top-0 inset-x-0 h-full bg-gradient-to-b from-amber-200/25 via-amber-100/10 to-transparent pointer-events-none" />
              )}

              {/* Laser Scan Line Animation */}
              {(isCameraActive || scanningStatus === 'SCANNING') && (
                <div className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-red-500 to-transparent shadow-[0_0_20px_#ef4444] animate-scan z-20" />
              )}

              <Camera className={`w-12 h-12 mb-2.5 transition-colors ${
                isFlashlightOn ? 'text-amber-300' : 'text-blue-400'
              } ${isCameraActive ? 'animate-pulse' : 'animate-bounce'}`} />
              <p className={`text-xs font-bold tracking-wide ${isFlashlightOn ? 'text-amber-100' : 'text-blue-200'}`}>
                {isCameraActive ? 'LENS ACTIVE — Position barcode in view' : 'Align Barcode or Click "Activate Camera"'}
              </p>
              <p className="text-[10px] text-blue-300/70 mt-1 font-mono">
                {isFlashlightOn ? 'High-Illumination Torch Active (Low-Light Mode)' : 'Auto-Focus Laser Alignment Ready'}
              </p>
            </div>

            {/* Camera Controls */}
            <div className="flex flex-wrap justify-center gap-3 mt-6 z-20">
              <button
                onClick={startCameraScan}
                disabled={isCameraActive}
                className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs rounded-2xl shadow-xl shadow-blue-500/30 border border-white/20 transition flex items-center gap-2 active:scale-95"
              >
                <Camera className="w-4 h-4" />
                <span>{isCameraActive ? 'Laser Scanning...' : 'Activate Camera Scanner'}</span>
              </button>

              <button
                onClick={() => setIsFlashlightOn(!isFlashlightOn)}
                className={`px-5 py-3 text-xs font-bold rounded-2xl border transition flex items-center gap-2 shadow-lg active:scale-95 ${
                  isFlashlightOn
                    ? 'bg-amber-500 text-slate-950 border-amber-300 font-extrabold shadow-amber-500/30'
                    : 'bg-slate-800/80 hover:bg-slate-700/80 text-amber-300 border-amber-500/30'
                }`}
              >
                <Flashlight className={`w-4 h-4 ${isFlashlightOn ? 'fill-slate-950' : ''}`} />
                <span>{isFlashlightOn ? 'Turn Off Flashlight' : 'Toggle Flashlight'}</span>
              </button>
            </div>
          </div>

          {/* Manual Input / Hardware Scanner Box */}
          <div className="glass-card p-6 rounded-3xl border border-white/50 dark:border-slate-800/60 shadow-lg space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <QrCode className="w-4 h-4 text-blue-500" />
                <span>Manual / Hardware Scanner Line Input</span>
              </h3>
              <span className="text-[11px] text-slate-400 font-medium">Supports USB Laser Scanners</span>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={inputCode}
                onChange={e => setInputCode(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') handleExecuteScan(inputCode);
                }}
                placeholder="Scan or enter code (e.g. 8901234567891 or SKU)"
                className="flex-1 px-4 py-3 bg-slate-100/70 dark:bg-slate-800/70 border border-slate-300/50 dark:border-slate-700/60 rounded-2xl text-xs font-mono font-bold outline-none focus:ring-2 focus:ring-blue-500/50 transition"
              />
              <button
                onClick={() => handleExecuteScan(inputCode)}
                className="px-6 py-3 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-bold rounded-2xl hover:bg-slate-800 dark:hover:bg-slate-200 transition shadow-md"
              >
                Execute Scan
              </button>
            </div>

            {/* Quick Test Sample Barcodes Chips */}
            <div className="pt-2">
              <span className="text-[11px] font-semibold text-slate-400 block mb-2">Quick Test Barcode Chips:</span>
              <div className="flex flex-wrap gap-2">
                {products.slice(0, 5).map(prod => (
                  <button
                    key={prod.id}
                    onClick={() => {
                      setInputCode(prod.barcode);
                      handleExecuteScan(prod.barcode);
                    }}
                    className="px-3 py-1.5 bg-slate-200/60 dark:bg-slate-800/80 hover:bg-blue-500/20 text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 text-[11px] font-mono rounded-xl border border-slate-300/40 dark:border-slate-700/50 transition flex items-center gap-1.5"
                  >
                    <span>{prod.barcode}</span>
                    <span className="text-[10px] text-slate-400 font-sans">({prod.name.split(' ')[0]})</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Last Scan Result Glass Card */}
          {lastScannedResult && (
            <div className="glass-card p-6 rounded-3xl border border-white/50 dark:border-slate-800/60 shadow-xl space-y-4 relative overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-200/50 dark:border-slate-800/60 pb-3">
                <div className="flex items-center gap-2.5">
                  {lastScannedResult.product ? (
                    <div className="w-8 h-8 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center border border-emerald-500/20">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-rose-500/10 text-rose-500 flex items-center justify-center border border-rose-500/20">
                      <XCircle className="w-5 h-5" />
                    </div>
                  )}
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {lastScannedResult.product ? 'Barcode Match Verified' : 'Product Not Found'}
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Mode: <span className="font-bold text-blue-600 dark:text-blue-400">{lastScannedResult.action || 'LOOKUP'}</span>
                    </p>
                  </div>
                </div>
                {lastScannedResult.product && <StatusBadge status={lastScannedResult.product.stockStatus} />}
              </div>

              {lastScannedResult.product ? (
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-100/50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-200/50 dark:border-slate-700/40">
                  <div className="flex items-center gap-4">
                    <div className="relative w-16 h-16 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 shrink-0">
                      <Image
                        src={lastScannedResult.product.imageUrl}
                        alt={lastScannedResult.product.name}
                        fill
                        sizes="64px"
                        referrerPolicy="no-referrer"
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                        {lastScannedResult.product.name}
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        SKU: <span className="font-mono">{lastScannedResult.product.sku}</span> • Location: {lastScannedResult.product.location}
                      </p>
                      <p className="text-xs font-bold text-blue-600 dark:text-blue-400 mt-1">
                        Price: {companySettings.currencySymbol}{lastScannedResult.product.sellingPrice.toFixed(2)} | Current Stock: {lastScannedResult.product.quantity} {lastScannedResult.product.unit}
                      </p>
                    </div>
                  </div>

                  {/* Immediate Stock Action Buttons */}
                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <button
                      onClick={() => {
                        stockMovement(lastScannedResult.product.id, 'STOCK_OUT', -1, 'Scanned Stock Out');
                        setLastScannedResult({
                          ...lastScannedResult,
                          product: { ...lastScannedResult.product, quantity: Math.max(0, lastScannedResult.product.quantity - 1) },
                        });
                        triggerBeep();
                      }}
                      className="flex-1 sm:flex-none px-4 py-2.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-bold rounded-xl border border-rose-500/20 transition flex items-center justify-center gap-1.5"
                    >
                      <MinusCircle className="w-4 h-4" />
                      <span>Stock Out (-1)</span>
                    </button>
                    <button
                      onClick={() => {
                        stockMovement(lastScannedResult.product.id, 'STOCK_IN', 1, 'Scanned Stock In');
                        setLastScannedResult({
                          ...lastScannedResult,
                          product: { ...lastScannedResult.product, quantity: lastScannedResult.product.quantity + 1 },
                        });
                        triggerBeep();
                      }}
                      className="flex-1 sm:flex-none px-4 py-2.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-bold rounded-xl border border-emerald-500/20 transition flex items-center justify-center gap-1.5"
                    >
                      <PlusCircle className="w-4 h-4" />
                      <span>Stock In (+1)</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-2xl text-xs text-rose-600 dark:text-rose-400">
                  Barcode <span className="font-mono font-bold">{lastScannedResult.barcode}</span> is not registered in current catalog.
                  <button
                    onClick={() => setCurrentView('inventory')}
                    className="block font-bold text-blue-600 hover:underline mt-2"
                  >
                    + Register as new product in catalog
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Real-Time Scan History Feed Column */}
        <div className="glass-card p-6 rounded-3xl border border-white/50 dark:border-slate-800/60 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200/50 dark:border-slate-800/60 pb-3">
            <h3 className="text-xs font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <History className="w-4 h-4 text-blue-500" />
              <span>Real-Time Audit Scan Feed</span>
            </h3>
            <span className="text-[10px] font-bold px-2 py-0.5 bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-full">
              {scanHistory.length} Scans
            </span>
          </div>

          <div className="space-y-3 max-h-[500px] overflow-y-auto divide-y divide-slate-200/40 dark:divide-slate-800/50 pr-1">
            {scanHistory.length === 0 ? (
              <div className="py-12 text-center text-slate-400 space-y-2">
                <Scan className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-700" />
                <p className="text-xs">No scans logged in this session yet.</p>
              </div>
            ) : (
              scanHistory.map(item => (
                <div key={item.id} className="pt-3 first:pt-0 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white">
                      {item.productName || item.barcode}
                    </p>
                    <p className="text-[10px] text-slate-400 font-mono mt-0.5">{item.barcode} • {item.timestamp}</p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold border ${
                      item.status === 'SUCCESS'
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                        : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
