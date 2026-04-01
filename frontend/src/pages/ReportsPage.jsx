import React, { useState, useEffect, useCallback } from 'react';
import {
  FiDownload, FiPrinter, FiCalendar, FiFilter,
  FiUsers, FiHome, FiMapPin, FiBriefcase, FiBarChart2
} from 'react-icons/fi';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, CartesianGrid, PieChart, Pie, Cell, Legend
} from 'recharts';
import toast from 'react-hot-toast';
import api from '../services/api';
import { MUNICIPALITIES, REPORT_YEARS, MUN_COLORS } from '../utils/constants';

const MONTHS = [
  { value: '', label: 'All Months' },
  { value: 1, label: 'January' }, { value: 2, label: 'February' },
  { value: 3, label: 'March' }, { value: 4, label: 'April' },
  { value: 5, label: 'May' }, { value: 6, label: 'June' },
  { value: 7, label: 'July' }, { value: 8, label: 'August' },
  { value: 9, label: 'September' }, { value: 10, label: 'October' },
  { value: 11, label: 'November' }, { value: 12, label: 'December' }
];
const SHORT_MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export default function ReportsPage() {
  const [filters, setFilters] = useState({ year: 2026, month: '', municipality: '' });
  const [stats, setStats] = useState(null);
  const [visitorStats, setVisitorStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [printing, setPrinting] = useState(false);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.year) params.append('year', filters.year);
      const [dashResp, visResp] = await Promise.all([
        api.get(`/dashboard/stats?${params}`),
        api.get(`/visitors/stats?${params}`)
      ]);
      setStats(dashResp.data.data);
      setVisitorStats(visResp.data.data);
    } catch (err) {
      toast.error('Failed to load report data');
    } finally {
      setLoading(false);
    }
  }, [filters.year]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const handlePrint = () => {
    setPrinting(true);
    setTimeout(() => { window.print(); setPrinting(false); }, 300);
  };

  // Build monthly trend from visitor data
  const monthlyTrend = (visitorStats?.byMonth || []).map(m => ({
    name: SHORT_MONTHS[(m._id?.month || 1) - 1],
    Local: m.local || 0,
    Foreign: m.foreign || 0,
    Total: m.count || 0
  }));

  // Municipality comparison
  const munComparison = (stats?.byMunicipality?.sae || []).slice(0, 10).map(s => {
    const staItem = (stats?.byMunicipality?.sta || []).find(t => t._id === s._id);
    const steItem = (stats?.byMunicipality?.ste || []).find(t => t._id === s._id);
    return {
      name: s._id?.length > 10 ? s._id.slice(0, 10) + '…' : s._id || 'Unknown',
      fullName: s._id || 'Unknown',
      Accommodation: s.count || 0,
      Attractions: staItem?.count || 0,
      Enterprises: steItem?.count || 0
    };
  });

  const saeTypePie = (stats?.byType?.sae || []).map(t => ({ name: t._id || 'Unknown', value: t.count }));
  const staTypePie = (stats?.byType?.sta || []).map(t => ({ name: (t._id || 'Unknown').replace(/_/g, ' '), value: t.count }));

  const filterLabel = [
    filters.year, filters.month ? MONTHS.find(m => m.value === Number(filters.month))?.label : null,
    filters.municipality || null
  ].filter(Boolean).join(' · ');

  return (
    <div className="space-y-6" id="report-content">
      {/* Header */}
      <div className="page-header no-print">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="w-9 h-9 bg-emerald-100 rounded-xl flex items-center justify-center">
              <FiBarChart2 className="text-emerald-600 text-lg" />
            </div>
            <h1 className="page-title">Reports & Analytics</h1>
          </div>
          <p className="page-subtitle ml-12">Province of Tarlac Tourism Inventory Summary Report</p>
        </div>
        <div className="flex gap-2">
          <button onClick={handlePrint} disabled={printing}
            className="btn-outline text-sm py-2 px-4 flex items-center gap-2">
            <FiPrinter /> {printing ? 'Opening…' : 'Print Report'}
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="card no-print">
        <div className="flex items-center gap-2 mb-3">
          <FiFilter className="text-emerald-600" />
          <span className="text-sm font-semibold text-gray-700">Report Filters</span>
        </div>
        <div className="flex flex-wrap gap-3">
          <div>
            <label className="form-label text-xs">Report Year</label>
            <select className="form-select text-sm py-2"
              value={filters.year} onChange={e => setFilters(f => ({ ...f, year: Number(e.target.value) }))}>
              {REPORT_YEARS.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
          <div>
            <label className="form-label text-xs">Municipality</label>
            <select className="form-select text-sm py-2"
              value={filters.municipality} onChange={e => setFilters(f => ({ ...f, municipality: e.target.value }))}>
              <option value="">All Municipalities</option>
              {MUNICIPALITIES.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="spinner w-10 h-10 mx-auto mb-3" />
            <p className="text-sm text-gray-400">Loading report data…</p>
          </div>
        </div>
      ) : (
        <>
          {/* Print header (only shows during print) */}
          <div className="print-only" style={{ display: 'none' }}>
            <div style={{ borderBottom: '3px solid #2E6B3E', paddingBottom: '12px', marginBottom: '20px' }}>
              <h1 style={{ fontSize: '22px', fontWeight: 700, color: '#2E6B3E' }}>TARLAC TOURISM OFFICE</h1>
              <p style={{ fontSize: '12px', color: '#888', letterSpacing: '2px', textTransform: 'uppercase' }}>Heart of Wonders · Province of Tarlac, Region III</p>
              <h2 style={{ fontSize: '16px', fontWeight: 600, marginTop: '6px' }}>INVENTORY SUPPLY DATA — SUMMARY REPORT</h2>
              <p style={{ fontSize: '11px', color: '#666', marginTop: '3px' }}>Period: {filterLabel} · Generated: {new Date().toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
            </div>
          </div>

          {/* Summary Numbers */}
          <div>
            <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
              <div className="w-1 h-4 bg-emerald-500 rounded-full" /> Summary Statistics · {filterLabel}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label: 'Accommodation Establishments', value: stats?.totals?.sae, icon: FiHome, color: 'emerald', sub: `${stats?.totals?.rooms || 0} total rooms` },
                { label: 'Tourist Attractions', value: stats?.totals?.sta, icon: FiMapPin, color: 'emerald', sub: 'STA records' },
                { label: 'Tourism Enterprises', value: stats?.totals?.ste, icon: FiBriefcase, color: 'gold', sub: 'STE records' },
                { label: 'Total Visitors', value: visitorStats?.total ?? 0, icon: FiUsers, color: 'gold', sub: `${visitorStats?.totalForeign ?? 0} foreign` }
              ].map(s => (
                <div key={s.label} className="card text-center py-5">
                  <div className={`w-10 h-10 rounded-xl mx-auto mb-3 flex items-center justify-center ${s.color === 'gold' ? 'bg-amber-100 text-amber-600' : 'bg-emerald-100 text-emerald-600'}`}>
                    <s.icon className="text-xl" />
                  </div>
                  <p className={`text-3xl font-bold font-display ${s.color === 'gold' ? 'text-amber-600' : 'text-emerald-700'}`}>
                    {(s.value || 0).toLocaleString()}
                  </p>
                  <p className="text-xs font-semibold text-gray-600 mt-1">{s.label}</p>
                  <p className="text-xs text-gray-400">{s.sub}</p>
                </div>
              ))}
            </div>

            {/* Secondary stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4">
              {[
                { label: 'Total Rooms', value: stats?.totals?.rooms || 0 },
                { label: 'AE Employees', value: stats?.totals?.employees || 0 },
                { label: 'Male Visitors', value: visitorStats?.totalMale || 0 },
                { label: 'Female Visitors', value: visitorStats?.totalFemale || 0 }
              ].map(s => (
                <div key={s.label} className="card py-3 flex items-center gap-3">
                  <div>
                    <p className="text-xl font-bold font-display text-gray-700">{s.value.toLocaleString()}</p>
                    <p className="text-xs text-gray-400">{s.label}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Monthly Trend */}
          {monthlyTrend.length > 0 && (
            <div className="card">
              <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <div className="w-1.5 h-5 bg-emerald-500 rounded-full" />
                Monthly Visitor Trend — {filters.year}
              </h3>
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={monthlyTrend} margin={{ top: 5, right: 20, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0fdf4" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Line type="monotone" dataKey="Total" stroke="#059669" strokeWidth={2.5} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                  <Line type="monotone" dataKey="Local" stroke="#10b981" strokeWidth={1.5} strokeDasharray="5 3" dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="Foreign" stroke="#f59e0b" strokeWidth={1.5} strokeDasharray="5 3" dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Municipality Comparison */}
          {munComparison.length > 0 && (
            <div className="card">
              <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <div className="w-1.5 h-5 bg-amber-500 rounded-full" />
                Inventory by Municipality
              </h3>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={munComparison} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px' }} labelFormatter={(_, p) => p?.[0]?.payload?.fullName || ''} />
                  <Bar dataKey="Accommodation" fill="#059669" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Attractions" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Enterprises" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Pie charts row */}
          <div className="grid lg:grid-cols-2 gap-5">
            {saeTypePie.length > 0 && (
              <div className="card">
                <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <div className="w-1.5 h-5 bg-emerald-500 rounded-full" />
                  Accommodation Types
                </h3>
                <ResponsiveContainer width="100%" height={240}>
                  <PieChart>
                    <Pie data={saeTypePie} cx="50%" cy="50%" outerRadius={85} dataKey="value" labelLine={false}
                      label={({ percent }) => percent > 0.06 ? `${(percent * 100).toFixed(0)}%` : ''}>
                      {saeTypePie.map((_, i) => <Cell key={i} fill={MUN_COLORS[i % MUN_COLORS.length]} />)}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
            {staTypePie.length > 0 && (
              <div className="card">
                <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <div className="w-1.5 h-5 bg-amber-500 rounded-full" />
                  Tourist Attraction Types
                </h3>
                <ResponsiveContainer width="100%" height={240}>
                  <PieChart>
                    <Pie data={staTypePie} cx="50%" cy="50%" outerRadius={85} dataKey="value" labelLine={false}
                      label={({ percent }) => percent > 0.06 ? `${(percent * 100).toFixed(0)}%` : ''}>
                      {staTypePie.map((_, i) => <Cell key={i} fill={MUN_COLORS[(i + 5) % MUN_COLORS.length]} />)}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Top Tourist Spots table */}
          {visitorStats?.bySpot?.length > 0 && (
            <div className="card p-0 overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-100">
                <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                  <div className="w-1.5 h-5 bg-emerald-500 rounded-full" />
                  Top Tourist Spots by Visitor Count
                </h3>
              </div>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>Tourist Spot</th>
                    <th>Visitor Count</th>
                    <th>Share</th>
                  </tr>
                </thead>
                <tbody>
                  {visitorStats.bySpot.map((spot, i) => {
                    const share = visitorStats.total > 0 ? ((spot.count / visitorStats.total) * 100).toFixed(1) : 0;
                    return (
                      <tr key={i}>
                        <td><span className={`badge ${i === 0 ? 'bg-amber-100 text-amber-700' : i === 1 ? 'bg-gray-100 text-gray-600' : i === 2 ? 'bg-orange-100 text-orange-600' : 'badge-gray'}`}>#{i + 1}</span></td>
                        <td className="font-medium text-gray-800">{spot._id}</td>
                        <td><span className="font-bold text-emerald-700">{spot.count.toLocaleString()}</span></td>
                        <td>
                          <div className="flex items-center gap-2">
                            <div className="w-24 bg-gray-100 rounded-full h-1.5 overflow-hidden">
                              <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${Math.min(100, share * 2)}%` }} />
                            </div>
                            <span className="text-xs text-gray-500">{share}%</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Print footer */}
          <div className="print-only" style={{ display: 'none', marginTop: '30px', borderTop: '2px solid #2E6B3E', paddingTop: '10px' }}>
            <p style={{ fontSize: '10px', color: '#aaa' }}>Tarlac Tourism Office · Province of Tarlac, Region III · {new Date().toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
          </div>
        </>
      )}

      {/* Print styles injected */}
      <style>{`
        @media print {
          .no-print { display: none !important; }
          .print-only { display: block !important; }
          body { background: white; }
          .card { box-shadow: none; border: 1px solid #e5e7eb; }
          nav, aside, header { display: none !important; }
        }
      `}</style>
    </div>
  );
}
