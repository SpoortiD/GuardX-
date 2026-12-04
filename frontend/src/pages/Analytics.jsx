import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { fetchAnalytics } from '../utils/api';
import {
  Activity,
  CheckCircle2,
  Clock,
  XCircle,
  ArrowUpRight,
  ArrowDownRight,
  FileText,
  Download,
  TrendingUp,
  CreditCard,
  Users,
  ShieldCheck,
  ChevronUp,
  ChevronDown,
  Layers,
  Inbox
} from 'lucide-react';
import { cn } from '../utils/cn';

/* ── Print-to-PDF Functionality (Real Telemetry Only) ── */
function downloadPDF(metrics, hourlyData, topPayers, channels) {
  const peak = hourlyData?.length
    ? hourlyData.reduce((a, b) => (a.volume > b.volume ? a : b), { hour: '—', volume: 0 })
    : { hour: '—', volume: 0 };

  const w = window.open('', '_blank');
  if (!w) {
    alert('Allow pop-ups to download the PDF report.');
    return;
  }
  w.document.write(`<!DOCTYPE html><html><head><title>GuardX Merchant Telemetry Report</title>
  <style>
    body{font-family:Arial,sans-serif;padding:40px;color:#2b3033;background:#F2F1F0}
    h1{color:#15BCDF;font-size:24px;margin:0 0 4px;font-weight:900;text-transform:uppercase}
    .sub{color:#64748b;font-size:12px;margin-bottom:24px}
    .grid{display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:12px;margin-bottom:24px}
    .card{border:1px solid #cbd5e1;border-radius:10px;padding:14px;background:#ffffff}
    .card label{display:block;font-size:10px;text-transform:uppercase;color:#64748b;margin-bottom:4px;font-weight:800;letter-spacing:.05em}
    .card span{font-size:20px;font-weight:900}
    .cyan{color:#15BCDF}.green{color:#10B981}.amber{color:#F59E0B}.red{color:#EF4444}
    table{width:100%;border-collapse:collapse;margin-top:16px;background:#ffffff;border-radius:8px;overflow:hidden}
    th,td{text-align:left;padding:10px 14px;border-bottom:1px solid #e2e8f0;font-size:12px}
    th{font-weight:800;background:#f8fafc;text-transform:uppercase;color:#475569}
    @media print{body{padding:20px}}
  </style></head><body>
  <h1>GuardX Protocol: Verified Telemetry</h1>
  <p class="sub">Generated on ${new Date().toLocaleString('en-IN')} (Strict Real-Time Audit)</p>
  <div class="grid">
    <div class="card"><label>Total Settled Volume</label><span class="cyan">₹${(metrics.revenue || 0).toLocaleString('en-IN')}</span></div>
    <div class="card"><label>Verified Transactions</label><span class="green">${metrics.verified || 0}</span></div>
    <div class="card"><label>Pending Verification</label><span class="amber">${metrics.pending || 0}</span></div>
    <div class="card"><label>Blocked Threats</label><span class="red">${metrics.failed || 0}</span></div>
  </div>
  <h2 style="font-size:14px;text-transform:uppercase;color:#334155;margin-top:20px;">Top Payers (Audited)</h2>
  <table>
    <tr><th>Payer</th><th>Total Volume</th><th>Transactions</th></tr>
    ${(topPayers || []).length > 0
      ? topPayers.map(p => `<tr><td>${p.name}</td><td>₹${p.volume.toLocaleString('en-IN')}</td><td>${p.count}</td></tr>`).join('')
      : '<tr><td colspan="3" style="color:#94a3b8">No payer activity recorded yet</td></tr>'}
  </table>
  <h2 style="font-size:14px;text-transform:uppercase;color:#334155;margin-top:20px;">Payment Channels (Audited)</h2>
  <table>
    <tr><th>Channel</th><th>Volume</th><th>Share</th></tr>
    ${(channels || []).length > 0
      ? channels.map(c => `<tr><td>${c.channel}</td><td>₹${c.volume.toLocaleString('en-IN')}</td><td>${c.percentage}%</td></tr>`).join('')
      : '<tr><td colspan="3" style="color:#94a3b8">No channel activity recorded yet</td></tr>'}
  </table>
  </body></html>`);
  w.document.close();
  setTimeout(() => {
    w.focus();
    w.print();
    w.close();
  }, 500);
}

/* ── Smooth Spline Curve Generator (Catmull-Rom to Cubic Bezier) ── */
function getSmoothSplinePath(points) {
  if (!points || points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

function getSmoothAreaPath(points, height) {
  if (!points || points.length === 0) return '';
  const spline = getSmoothSplinePath(points);
  const first = points[0];
  const last = points[points.length - 1];
  return `${spline} L ${last.x.toFixed(1)} ${height} L ${first.x.toFixed(1)} ${height} Z`;
}

/* ── Bucket Time Series Telemetry from Real Transactions ── */
function generateTelemetryBuckets(transactions, timeRange, now = Date.now()) {
  let rangeMs = 30 * 24 * 60 * 60 * 1000;
  let bucketCount = 15;
  let formatTick = (t) => new Date(t).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });

  if (timeRange === '24H') {
    rangeMs = 24 * 60 * 60 * 1000;
    bucketCount = 12;
    formatTick = (t) => new Date(t).toLocaleTimeString('en-IN', { hour: 'numeric' });
  } else if (timeRange === '7D') {
    rangeMs = 7 * 24 * 60 * 60 * 1000;
    bucketCount = 7;
    formatTick = (t) => new Date(t).toLocaleDateString('en-IN', { weekday: 'short' });
  } else if (timeRange === '30D') {
    rangeMs = 30 * 24 * 60 * 60 * 1000;
    bucketCount = 15;
    formatTick = (t) => new Date(t).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
  } else if (timeRange === '90D') {
    rangeMs = 90 * 24 * 60 * 60 * 1000;
    bucketCount = 12;
    formatTick = (t) => new Date(t).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
  }

  const currentStart = now - rangeMs;
  const prevStart = now - 2 * rangeMs;
  const bucketSize = rangeMs / bucketCount;

  const currentBuckets = Array.from({ length: bucketCount }, (_, i) => {
    const start = currentStart + i * bucketSize;
    return {
      start,
      end: start + bucketSize,
      label: formatTick(start),
      revenue: 0,
      orders: 0,
    };
  });

  const prevBuckets = Array.from({ length: bucketCount }, (_, i) => {
    const start = prevStart + i * bucketSize;
    return {
      start,
      end: start + bucketSize,
      label: formatTick(start),
      revenue: 0,
      orders: 0,
    };
  });

  for (const txn of transactions) {
    const t = Number(txn.time) || (txn.createdAt ? new Date(txn.createdAt).getTime() : now);
    const amt = Number(txn.amount) || 0;
    const isVerified = txn.status === 'verified';

    // Current window
    if (t >= currentStart && t <= now) {
      const idx = Math.min(bucketCount - 1, Math.max(0, Math.floor((t - currentStart) / bucketSize)));
      currentBuckets[idx].orders += 1;
      if (isVerified) currentBuckets[idx].revenue += amt;
    }
    // Previous window
    else if (t >= prevStart && t < currentStart) {
      const idx = Math.min(bucketCount - 1, Math.max(0, Math.floor((t - prevStart) / bucketSize)));
      prevBuckets[idx].orders += 1;
      if (isVerified) prevBuckets[idx].revenue += amt;
    }
  }

  return {
    rangeMs,
    currentStart,
    prevStart,
    currentBuckets,
    prevBuckets,
    ticks: currentBuckets.map(b => b.label),
  };
}

function computeWaveGeometry(fgBuckets, bgBuckets, key, width = 600, height = 180) {
  const fgValues = fgBuckets.map(b => b[key]);
  const bgValues = bgBuckets.map(b => b[key]);
  const maxVal = Math.max(...fgValues, ...bgValues, 0);
  const step = width / Math.max(1, fgBuckets.length - 1);

  const baselineY = height - 16;
  const usableHeight = height - 38;

  const fgPoints = fgValues.map((v, i) => {
    const y = maxVal === 0 ? baselineY : baselineY - (v / maxVal) * usableHeight;
    return { x: i * step, y, value: v };
  });

  const bgPoints = bgValues.map((v, i) => {
    const y = maxVal === 0 ? baselineY : baselineY - (v / maxVal) * usableHeight;
    return { x: i * step, y, value: v };
  });

  return {
    fgSpline: getSmoothSplinePath(fgPoints),
    fgArea: getSmoothAreaPath(fgPoints, height),
    bgSpline: getSmoothSplinePath(bgPoints),
    bgArea: getSmoothAreaPath(bgPoints, height),
    hasData: fgValues.some(v => v > 0) || bgValues.some(v => v > 0),
    maxVal,
  };
}

/* ── Comparison Growth Helper ── */
function calculateGrowth(current, prev, prefix = '') {
  if (prev === 0) {
    if (current > 0) return { pct: '+100%', up: true, text: 'First active volume' };
    return { pct: '0%', up: true, text: 'No prior records' };
  }
  const diff = ((current - prev) / prev) * 100;
  const isUp = diff >= 0;
  const formattedPct = `${isUp ? '+' : ''}${Math.round(diff)}%`;
  const formattedPrev = prefix ? `${prefix} ${prev.toLocaleString('en-IN')}` : `${prev.toLocaleString()}`;
  return {
    pct: formattedPct,
    up: isUp,
    text: `vs prev (${formattedPrev})`
  };
}

export default function Analytics({ addToast, readOnly = false }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('30D'); // '24H' | '7D' | '30D' | '90D'

  useEffect(() => {
    fetchAnalytics()
      .then((result) => {
        if (!result.success) throw new Error(result.message || 'Failed to load analytics');
        setData(result);
      })
      .catch(() => addToast?.('Failed to load merchant analytics', 'error'))
      .finally(() => setLoading(false));
  }, []);

  // Compute all metrics from 100% REAL transactions
  const telemetry = useMemo(() => {
    if (!data) return null;
    const now = Date.now();
    const allTxns = Array.isArray(data.transactions) ? data.transactions : [];

    const bucketData = generateTelemetryBuckets(allTxns, timeRange, now);
    const { currentStart, prevStart, currentBuckets, prevBuckets, ticks } = bucketData;

    // Filter transactions into periods
    const currentTxns = allTxns.filter(t => {
      const time = Number(t.time) || (t.createdAt ? new Date(t.createdAt).getTime() : now);
      return time >= currentStart && time <= now;
    });

    const prevTxns = allTxns.filter(t => {
      const time = Number(t.time) || (t.createdAt ? new Date(t.createdAt).getTime() : now);
      return time >= prevStart && time < currentStart;
    });

    // Real Metrics
    const currentVerified = currentTxns.filter(t => t.status === 'verified');
    const currentRev = currentVerified.reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
    const currentOrders = currentTxns.length;
    const currentCompleted = currentVerified.length;
    const currentPending = currentTxns.filter(t => ['pending', 'unmatched'].includes(t.status)).length;
    const currentFailed = currentTxns.filter(t => t.status === 'suspicious' || t.status === 'failed').length;

    const prevVerified = prevTxns.filter(t => t.status === 'verified');
    const prevRev = prevVerified.reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
    const prevOrders = prevTxns.length;

    // Real Payers
    const currentPayersSet = new Set(
      currentTxns.map(t => (t.name || t.txnId || '').trim()).filter(Boolean)
    );
    const currentPayersCount = currentPayersSet.size;

    const prevPayersSet = new Set(
      prevTxns.map(t => (t.name || t.txnId || '').trim()).filter(Boolean)
    );
    const prevPayersCount = prevPayersSet.size;

    // Highlights (4 Mini Summary Boxes)
    const daysInPeriod = timeRange === '24H' ? 1 : timeRange === '7D' ? 7 : timeRange === '30D' ? 30 : 90;
    const avgDailySales = currentRev / daysInPeriod;
    const settledVolume = currentRev;
    const grossOrderFlow = currentTxns.reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
    const clearanceRate = currentOrders > 0
      ? ((currentCompleted / currentOrders) * 100).toFixed(1)
      : '100.0';

    // Growth metrics vs prev period
    const revGrowth = calculateGrowth(currentRev, prevRev, '₹');
    const ordersGrowth = calculateGrowth(currentOrders, prevOrders, '');
    const payersGrowth = calculateGrowth(currentPayersCount, prevPayersCount, '');

    // Wave geometries
    const salesWave = computeWaveGeometry(currentBuckets, prevBuckets, 'revenue');
    const ordersWave = computeWaveGeometry(currentBuckets, prevBuckets, 'orders');

    // Aggregate Real Top Payers by Volume
    const payerMap = new Map();
    for (const t of currentTxns) {
      const rawName = (t.name || '').trim();
      const displayName = rawName && rawName.toLowerCase() !== 'anonymous'
        ? rawName
        : (t.txnId ? `Txn ${t.txnId.slice(-8)}` : 'Customer');

      const amt = Number(t.amount) || 0;
      const isVerified = t.status === 'verified';
      const existing = payerMap.get(displayName) || { name: displayName, volume: 0, count: 0, verifiedCount: 0 };
      existing.count += 1;
      if (isVerified) {
        existing.volume += amt;
        existing.verifiedCount += 1;
      }
      payerMap.set(displayName, existing);
    }
    const topPayers = Array.from(payerMap.values())
      .filter(p => p.volume > 0 || p.count > 0)
      .sort((a, b) => b.volume - a.volume)
      .slice(0, 7);

    // Aggregate Real Payment Channels
    const channelMap = new Map();
    for (const t of currentTxns) {
      const rawMethod = (t.method || 'UPI').toUpperCase();
      let channelName = 'UPI / Dynamic QR';
      if (rawMethod.includes('RAZORPAY') || rawMethod.includes('GATEWAY')) channelName = 'Razorpay Gateway';
      else if (rawMethod.includes('CARD')) channelName = 'Debit / Credit Card';
      else if (rawMethod.includes('NETBANKING') || rawMethod.includes('BANK')) channelName = 'Netbanking';
      else if (rawMethod.includes('IMPS') || rawMethod.includes('NEFT')) channelName = 'Instant IMPS / Bank';
      else if (rawMethod === 'UPI') channelName = 'UPI / Dynamic QR';
      else channelName = t.method || 'UPI';

      const amt = Number(t.amount) || 0;
      const isVerified = t.status === 'verified';
      const existing = channelMap.get(channelName) || { channel: channelName, volume: 0, count: 0 };
      existing.count += 1;
      if (isVerified) existing.volume += amt;
      channelMap.set(channelName, existing);
    }
    const channels = Array.from(channelMap.values())
      .filter(c => c.count > 0)
      .sort((a, b) => b.volume - a.volume)
      .map(c => ({
        ...c,
        percentage: currentRev > 0 ? Math.round((c.volume / currentRev) * 100) : 0,
      }));

    // Date range label
    const startDateStr = new Date(currentStart).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
    const endDateStr = new Date(now).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
    const rangeLabel = `${timeRange} (${startDateStr} - ${endDateStr})`;

    return {
      currentRev,
      currentOrders,
      currentCompleted,
      currentPending,
      currentFailed,
      currentPayersCount,
      avgDailySales,
      settledVolume,
      grossOrderFlow,
      clearanceRate,
      revGrowth,
      ordersGrowth,
      payersGrowth,
      salesWave,
      ordersWave,
      ticks,
      topPayers,
      channels,
      rangeLabel,
      totalLifetimeOrders: allTxns.length,
    };
  }, [data, timeRange]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <Activity className="w-10 h-10 text-[#15BCDF] animate-spin" />
        <p className="text-xs font-bold uppercase tracking-widest text-slate-500">
          Loading GuardX Merchant Telemetry...
        </p>
      </div>
    );
  }

  if (!data || !telemetry) return null;

  const { hourlyData, highestPayment, lowestPayment } = data;

  return (
    <div className="space-y-6 font-sans pb-16">
      {/* ── Top Header & Range Controls ───────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-300/80 dark:border-white/10">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
            <span>Merchant</span>
            <span>/</span>
            <span className="text-[#15BCDF]">Insights Overview</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold uppercase tracking-wider text-[#2b3033] dark:text-white">
            Merchant Insights & Telemetry
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Real-time verified transaction volume, customer payment mix, and throughput telemetry.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {/* Timeframe Selector */}
          <div className="flex items-center bg-slate-200/70 dark:bg-white/5 p-1 rounded-xl border border-slate-300/60 dark:border-white/10 text-xs font-bold uppercase tracking-wider">
            {['24H', '7D', '30D', '90D'].map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={cn(
                  'px-3 py-1.5 rounded-lg transition-all',
                  timeRange === range
                    ? 'bg-[#15BCDF] text-white shadow-sm shadow-[#15BCDF]/20'
                    : 'text-slate-500 dark:text-slate-400 hover:text-[#15BCDF] dark:hover:text-white'
                )}
              >
                {range}
              </button>
            ))}
          </div>

          {!readOnly && (
            <button
              onClick={() => downloadPDF(data.metrics, hourlyData, telemetry.topPayers, telemetry.channels)}
              className="btn-chamfered px-4 py-2 bg-slate-800 hover:bg-slate-900 dark:bg-white/10 dark:hover:bg-white/15 text-white text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-sm transition-all"
            >
              <FileText className="w-4 h-4 text-[#15BCDF]" />
              <span>Export PDF</span>
            </button>
          )}
        </div>
      </div>

      {/* ── ROW 1: Two Hero Databox-Style Real Wave Charts ────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Hero Card 1: Total Sales */}
        <div className="glass-card rounded-2xl p-6 border border-slate-300/80 dark:border-white/10 shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-80 h-80 bg-[#15BCDF]/5 rounded-full blur-3xl pointer-events-none" />

          {/* Top Label & Date Range */}
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
              {telemetry.rangeLabel}
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Settled Sales
            </span>
          </div>

          {/* Big Number & Comparison Pill */}
          <div className="flex items-baseline justify-center gap-3 my-2">
            <span className="text-3xl sm:text-4xl font-extrabold text-[#2b3033] dark:text-white font-sans">
              ₹ {telemetry.currentRev.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span
              className={cn(
                'inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded border',
                telemetry.revGrowth.up
                  ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 dark:bg-emerald-500/15 border-emerald-500/20'
                  : 'text-red-500 bg-red-500/10 border-red-500/20'
              )}
            >
              {telemetry.revGrowth.up ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              {telemetry.revGrowth.pct}
            </span>
            <span className="text-[10px] text-slate-400">
              {telemetry.revGrowth.text}
            </span>
          </div>

          {/* Real Dynamic Wave Spline Chart */}
          <div className="relative mt-4 pt-2">
            {/* Horizontal Gridlines */}
            <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-20">
              <div className="border-b border-dashed border-slate-400" />
              <div className="border-b border-dashed border-slate-400" />
              <div className="border-b border-dashed border-slate-400" />
              <div className="border-b border-dashed border-slate-400" />
            </div>

            <svg viewBox="0 0 600 180" className="w-full h-44 overflow-visible" preserveAspectRatio="none">
              <defs>
                <linearGradient id="realSalesCyanGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#15BCDF" stopOpacity="0.45" />
                  <stop offset="70%" stopColor="#15BCDF" stopOpacity="0.10" />
                  <stop offset="100%" stopColor="#15BCDF" stopOpacity="0.00" />
                </linearGradient>

                <linearGradient id="realSalesBackGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#818cf8" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#818cf8" stopOpacity="0.00" />
                </linearGradient>
              </defs>

              {/* Background Wave (Previous Period) */}
              <path d={telemetry.salesWave.bgArea} fill="url(#realSalesBackGrad)" />
              <path d={telemetry.salesWave.bgSpline} fill="none" stroke="#818cf8" strokeWidth="1.5" strokeOpacity="0.3" strokeDasharray="4 4" />

              {/* Foreground Wave (Current Period) */}
              <path d={telemetry.salesWave.fgArea} fill="url(#realSalesCyanGrad)" />
              <path
                d={telemetry.salesWave.fgSpline}
                fill="none"
                stroke="#15BCDF"
                strokeWidth="2.5"
                strokeLinecap="round"
                className="drop-shadow-[0_0_8px_rgba(21,188,223,0.4)]"
              />
            </svg>

            {/* X-Axis Labels */}
            <div className="flex items-center justify-between text-[9px] font-mono font-bold text-slate-400 mt-2 px-1">
              {telemetry.ticks.map((t, idx) => (
                <span key={idx}>{t}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Hero Card 2: Orders Placed / Total Transactions */}
        <div className="glass-card rounded-2xl p-6 border border-slate-300/80 dark:border-white/10 shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />

          {/* Top Label & Date Range */}
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
              {telemetry.rangeLabel}
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Orders Processed
            </span>
          </div>

          {/* Big Number & Comparison Pill */}
          <div className="flex items-baseline justify-center gap-3 my-2">
            <span className="text-3xl sm:text-4xl font-extrabold text-[#2b3033] dark:text-white font-sans">
              {telemetry.currentOrders.toLocaleString()}
            </span>
            <span
              className={cn(
                'inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded border',
                telemetry.ordersGrowth.up
                  ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 dark:bg-emerald-500/15 border-emerald-500/20'
                  : 'text-red-500 bg-red-500/10 border-red-500/20'
              )}
            >
              {telemetry.ordersGrowth.up ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              {telemetry.ordersGrowth.pct}
            </span>
            <span className="text-[10px] text-slate-400">
              {telemetry.ordersGrowth.text}
            </span>
          </div>

          {/* Real Dynamic Wave Spline Chart */}
          <div className="relative mt-4 pt-2">
            {/* Horizontal Gridlines */}
            <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-20">
              <div className="border-b border-dashed border-slate-400" />
              <div className="border-b border-dashed border-slate-400" />
              <div className="border-b border-dashed border-slate-400" />
              <div className="border-b border-dashed border-slate-400" />
            </div>

            <svg viewBox="0 0 600 180" className="w-full h-44 overflow-visible" preserveAspectRatio="none">
              <defs>
                <linearGradient id="realOrdersIndigoGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#818cf8" stopOpacity="0.45" />
                  <stop offset="70%" stopColor="#818cf8" stopOpacity="0.10" />
                  <stop offset="100%" stopColor="#818cf8" stopOpacity="0.00" />
                </linearGradient>

                <linearGradient id="realOrdersCyanBackGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#15BCDF" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#15BCDF" stopOpacity="0.00" />
                </linearGradient>
              </defs>

              {/* Background Wave (Previous Period) */}
              <path d={telemetry.ordersWave.bgArea} fill="url(#realOrdersCyanBackGrad)" />
              <path d={telemetry.ordersWave.bgSpline} fill="none" stroke="#15BCDF" strokeWidth="1.5" strokeOpacity="0.3" strokeDasharray="4 4" />

              {/* Foreground Wave (Current Period) */}
              <path d={telemetry.ordersWave.fgArea} fill="url(#realOrdersIndigoGrad)" />
              <path
                d={telemetry.ordersWave.fgSpline}
                fill="none"
                stroke="#818cf8"
                strokeWidth="2.5"
                strokeLinecap="round"
                className="drop-shadow-[0_0_8px_rgba(129,140,248,0.4)]"
              />
            </svg>

            {/* X-Axis Labels */}
            <div className="flex items-center justify-between text-[9px] font-mono font-bold text-slate-400 mt-2 px-1">
              {telemetry.ticks.map((t, idx) => (
                <span key={idx}>{t}</span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── ROW 2: Split KPI Section + 2 Ranked Performance Tables ───────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Subgrid: Net Sales, Payers, and 4 Mini Cards (Col 1 to 5) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Top 2 Cards: Net Sales & Active Payers */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Net Sales */}
            <div className="glass-card rounded-2xl p-5 border border-slate-300/80 dark:border-white/10 shadow-sm space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Net Settled Sales
              </span>
              <div className="text-2xl font-black text-[#2b3033] dark:text-white">
                ₹ {telemetry.currentRev.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
              <div className="flex items-center gap-1.5 text-[11px] font-bold">
                <span
                  className={cn(
                    'flex items-center gap-0.5',
                    telemetry.revGrowth.up ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'
                  )}
                >
                  {telemetry.revGrowth.up ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  {telemetry.revGrowth.pct}
                </span>
                <span className="text-slate-400 text-[10px]">vs prior period</span>
              </div>
            </div>

            {/* Unique Active Payers */}
            <div className="glass-card rounded-2xl p-5 border border-slate-300/80 dark:border-white/10 shadow-sm space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Active Payers
              </span>
              <div className="text-2xl font-black text-[#2b3033] dark:text-white">
                {telemetry.currentPayersCount}
              </div>
              <div className="flex items-center gap-1.5 text-[11px] font-bold">
                <span
                  className={cn(
                    'flex items-center gap-0.5',
                    telemetry.payersGrowth.up ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'
                  )}
                >
                  {telemetry.payersGrowth.up ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  {telemetry.payersGrowth.pct}
                </span>
                <span className="text-slate-400 text-[10px]">vs prior period</span>
              </div>
            </div>
          </div>

          {/* 4-Box Performance Summary Grid (Calculated from Real Transactions) */}
          <div className="glass-card rounded-2xl p-5 border border-slate-300/80 dark:border-white/10 shadow-sm">
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block mb-3">
              Sales Performance Highlights
            </span>

            <div className="grid grid-cols-2 gap-3.5">
              {/* Box 1: Average Daily Sales */}
              <div className="p-3.5 rounded-xl bg-white/60 dark:bg-white/5 border border-slate-300/60 dark:border-white/10 space-y-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Avg Daily Sales
                </p>
                <p className="text-base font-extrabold text-[#2b3033] dark:text-white font-mono">
                  ₹ {telemetry.avgDailySales.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
                <p className="text-[10px] font-bold text-slate-400">
                  Daily run rate
                </p>
              </div>

              {/* Box 2: Settled Volume */}
              <div className="p-3.5 rounded-xl bg-white/60 dark:bg-white/5 border border-slate-300/60 dark:border-white/10 space-y-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Settled Volume
                </p>
                <p className="text-base font-extrabold text-[#2b3033] dark:text-white font-mono">
                  ₹ {telemetry.settledVolume.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
                <p className="text-[10px] font-bold text-emerald-500 flex items-center gap-0.5">
                  <CheckCircle2 className="w-3 h-3" /> {telemetry.currentCompleted} verified
                </p>
              </div>

              {/* Box 3: Gross Order Flow */}
              <div className="p-3.5 rounded-xl bg-white/60 dark:bg-white/5 border border-slate-300/60 dark:border-white/10 space-y-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Gross Order Flow
                </p>
                <p className="text-base font-extrabold text-[#2b3033] dark:text-white font-mono">
                  ₹ {telemetry.grossOrderFlow.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
                <p className="text-[10px] font-bold text-slate-400">
                  {telemetry.currentOrders} total orders
                </p>
              </div>

              {/* Box 4: Success Clearance Rate */}
              <div className="p-3.5 rounded-xl bg-white/60 dark:bg-white/5 border border-slate-300/60 dark:border-white/10 space-y-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Clearance Rate
                </p>
                <p className="text-base font-extrabold text-[#2b3033] dark:text-white font-mono">
                  {telemetry.clearanceRate}%
                </p>
                <p className="text-[10px] font-bold text-slate-400">
                  {telemetry.currentFailed} threats blocked
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Subgrid: 2 Ranked Performance Tables (Col 6 to 12) */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* Table 1: Real Top Payers by Volume */}
          <div className="glass-card rounded-2xl p-5 border border-slate-300/80 dark:border-white/10 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10 mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-[#2b3033] dark:text-white flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-[#15BCDF]" />
                  Top Payers by Volume
                </span>
                <span className="text-[9px] font-bold uppercase text-slate-400">
                  {timeRange}
                </span>
              </div>

              {telemetry.topPayers.length === 0 ? (
                <div className="py-12 text-center">
                  <Inbox className="w-8 h-8 mx-auto mb-2 text-slate-300 dark:text-slate-600" />
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    No Payer Records Yet
                  </p>
                  <p className="text-[11px] text-slate-400 mt-1 max-w-[200px] mx-auto">
                    Customer payment telemetry will rank here as transactions settle.
                  </p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-12 text-[10px] font-bold uppercase tracking-wider text-slate-400 pb-2 px-1">
                    <span className="col-span-6">Name</span>
                    <span className="col-span-3 text-right">Value</span>
                    <span className="col-span-3 text-right">Activity</span>
                  </div>

                  <div className="divide-y divide-slate-100 dark:divide-white/5 text-xs font-sans">
                    {telemetry.topPayers.map((row, idx) => (
                      <div key={idx} className="grid grid-cols-12 py-2.5 px-1 items-center hover:bg-white/40 dark:hover:bg-white/5 transition-colors rounded-lg">
                        <span className="col-span-6 font-bold text-slate-700 dark:text-slate-200 truncate">
                          {row.name}
                        </span>
                        <span className="col-span-3 text-right font-mono font-bold text-slate-800 dark:text-white">
                          ₹ {row.volume.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </span>
                        <span className="col-span-3 text-right">
                          <span className="inline-flex items-center text-[10px] font-bold px-1.5 py-0.5 rounded text-[#15BCDF] bg-[#15BCDF]/10">
                            {row.count} txn{row.count > 1 ? 's' : ''}
                          </span>
                        </span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Table 2: Real Gross Sales by Channel */}
          <div className="glass-card rounded-2xl p-5 border border-slate-300/80 dark:border-white/10 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10 mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-[#2b3033] dark:text-white flex items-center gap-1.5">
                  <CreditCard className="w-3.5 h-3.5 text-[#15BCDF]" />
                  Sales by Channel
                </span>
                <span className="text-[9px] font-bold uppercase text-slate-400">
                  Payment Mix
                </span>
              </div>

              {telemetry.channels.length === 0 ? (
                <div className="py-12 text-center">
                  <Inbox className="w-8 h-8 mx-auto mb-2 text-slate-300 dark:text-slate-600" />
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    No Channel Data Yet
                  </p>
                  <p className="text-[11px] text-slate-400 mt-1 max-w-[200px] mx-auto">
                    Payment methods (UPI, Cards, Netbanking) will categorize as payments are received.
                  </p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-12 text-[10px] font-bold uppercase tracking-wider text-slate-400 pb-2 px-1">
                    <span className="col-span-6">Product / Channel</span>
                    <span className="col-span-3 text-right">Value</span>
                    <span className="col-span-3 text-right">Share</span>
                  </div>

                  <div className="divide-y divide-slate-100 dark:divide-white/5 text-xs font-sans">
                    {telemetry.channels.map((row, idx) => (
                      <div key={idx} className="py-2 px-1 hover:bg-white/40 dark:hover:bg-white/5 transition-colors rounded-lg space-y-1">
                        <div className="grid grid-cols-12 items-center">
                          <span className="col-span-6 font-bold text-slate-700 dark:text-slate-200 truncate">
                            {row.channel}
                          </span>
                          <span className="col-span-3 text-right font-mono font-bold text-slate-800 dark:text-white">
                            ₹ {row.volume.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </span>
                          <span className="col-span-3 text-right">
                            <span className="inline-flex items-center text-[10px] font-bold px-1.5 py-0.5 rounded text-emerald-600 dark:text-emerald-400 bg-emerald-500/10">
                              {row.percentage}%
                            </span>
                          </span>
                        </div>
                        {/* Channel Proportional Progress Bar */}
                        <div className="w-full h-1 bg-slate-200 dark:bg-white/10 rounded-full overflow-hidden">
                          <div
                            style={{ width: `${row.percentage}%` }}
                            className="h-full bg-[#15BCDF] rounded-full transition-all duration-300"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── ROW 3: Security & Settlement Status Telemetry ─────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Real Status Breakdown Bar */}
        <div className="glass-card rounded-2xl p-6 border border-slate-300/80 dark:border-white/10 shadow-sm space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#2b3033] dark:text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#15BCDF]" />
            Transaction Status Telemetry
          </h3>

          <div className="h-3 w-full flex rounded-full overflow-hidden bg-slate-200 dark:bg-white/10">
            <div
              style={{ width: `${telemetry.currentOrders > 0 ? Math.round((telemetry.currentCompleted / telemetry.currentOrders) * 100) : 0}%` }}
              className="bg-emerald-500 transition-all duration-500"
            />
            <div
              style={{ width: `${telemetry.currentOrders > 0 ? Math.round((telemetry.currentPending / telemetry.currentOrders) * 100) : 0}%` }}
              className="bg-amber-500 transition-all duration-500"
            />
            <div
              style={{ width: `${telemetry.currentOrders > 0 ? Math.round((telemetry.currentFailed / telemetry.currentOrders) * 100) : 0}%` }}
              className="bg-red-500 transition-all duration-500"
            />
          </div>

          <div className="space-y-2.5 text-xs font-bold">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                Verified & Completed
              </span>
              <span className="text-[#2b3033] dark:text-white font-mono">{telemetry.currentCompleted}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                Pending Verification
              </span>
              <span className="text-[#2b3033] dark:text-white font-mono">{telemetry.currentPending}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                Blocked Fraud Threats
              </span>
              <span className="text-[#2b3033] dark:text-white font-mono">{telemetry.currentFailed}</span>
            </div>
          </div>
        </div>

        {/* Real Notable Highlights (Highest / Lowest Payments) */}
        <div className="glass-card rounded-2xl p-6 border border-slate-300/80 dark:border-white/10 shadow-sm space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#2b3033] dark:text-white flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#15BCDF]" />
            Notable Payment Records
          </h3>

          <div className="space-y-3">
            <div className="p-3.5 rounded-xl bg-white/60 dark:bg-white/5 border border-slate-300/60 dark:border-white/10 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Highest Settled
                </p>
                <p className="text-sm font-extrabold text-[#2b3033] dark:text-white font-mono">
                  {highestPayment ? `₹ ${highestPayment.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : '—'}
                </p>
                <p className="text-[10px] text-slate-400">
                  {highestPayment ? (highestPayment.name || `Txn ${highestPayment.txnId?.slice(-8) || ''}`) : 'No transactions recorded'}
                </p>
              </div>
              <div className="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-500 flex items-center justify-center">
                <ArrowUpRight className="w-4 h-4" />
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-white/60 dark:bg-white/5 border border-slate-300/60 dark:border-white/10 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Micro-Transaction
                </p>
                <p className="text-sm font-extrabold text-[#2b3033] dark:text-white font-mono">
                  {lowestPayment ? `₹ ${lowestPayment.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : '—'}
                </p>
                <p className="text-[10px] text-slate-400">
                  {lowestPayment ? (lowestPayment.name || `Txn ${lowestPayment.txnId?.slice(-8) || ''}`) : 'No transactions recorded'}
                </p>
              </div>
              <div className="w-8 h-8 rounded-lg bg-[#15BCDF]/15 text-[#15BCDF] flex items-center justify-center">
                <CreditCard className="w-4 h-4" />
              </div>
            </div>
          </div>
        </div>

        {/* Peak Velocity Time */}
        <div className="glass-card rounded-2xl p-6 border border-slate-300/80 dark:border-white/10 shadow-sm flex flex-col justify-between space-y-4">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#2b3033] dark:text-white flex items-center gap-2 mb-2">
              <Clock className="w-4 h-4 text-[#15BCDF]" />
              Peak Processing Velocity
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Highest hourly throughput detected by GuardX telemetry engines.
            </p>
          </div>

          {(() => {
            const peakSlot = hourlyData?.length
              ? hourlyData.reduce((a, b) => (a.volume > b.volume ? a : b), { hour: '—', volume: 0 })
              : { hour: '—', volume: 0 };
            const hasActivity = peakSlot.volume > 0;

            return (
              <div className="p-4 rounded-xl bg-[#15BCDF]/10 border border-[#15BCDF]/30 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    Peak Time Slot
                  </p>
                  <p className="text-xl font-extrabold text-[#15BCDF]">
                    {hasActivity ? peakSlot.hour : 'Quiet / Off-Peak'}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-mono font-bold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded">
                    {hasActivity ? `${peakSlot.volume} txn${peakSlot.volume > 1 ? 's' : ''}` : 'Optimal Throughput'}
                  </span>
                </div>
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
}
