import React, { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line, CartesianGrid
} from 'recharts';
import {
  FiHome, FiMapPin, FiBriefcase, FiUsers, FiCalendar,
  FiGlobe, FiUser, FiTrendingUp
} from 'react-icons/fi';
import { MdHotel, MdPark } from 'react-icons/md';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatDate, REPORT_YEARS, MUN_COLORS } from '../utils/constants';

const SHORT_MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

const StatCard = ({ icon: Icon, label, value, sub, color = 'emerald' }) => (
  <div className={`stat-card ${color} animate-fade-in`}>
    <div className="flex items-start justify-between mb-3">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${
        color === 'gold' ? 'bg-amber-100 text-amber-600' : 'bg-emerald-100 text-emerald-600'}`}>
        <Icon className="text-xl" />
      </div>
    </div>
    <p className="text-3xl font-bold font-display text-gray-800">{typeof value === 'number' ? value.toLocaleString() : (value || 0)}</p>
    <p className="text-sm font-semibold text-gray-700 mt-1">{label}</p>
    {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
  </div>
);

const RADIAN = Math.PI / 180;
const renderLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
  if (percent < 0.06) return null;
  const r = innerRadius + (outerRadius - innerRadius) * 0.5;
  return <text x={cx + r * Math.cos(-midAngle * RADIAN)} y={cy + r * Math.sin(-midAngle * RADIAN)}
    fill="white" textAnchor="middle" dominantBaseline="central" fontSize={11} fontWeight="600">
    {`${(percent * 100).toFixed(0)}%`}
  </text>;
};

export default function DashboardPage() {
  const { isAdmin } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [year, setYear] = useState(2026);

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/dashboard/stats?year=${year}`);
        setStats(data.data);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    fetch();
  }, [year]);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-center"><div className="spinner w-10 h-10 mx-auto mb-3" /><p className="text-emerald-700 text-sm">Loading dashboard...</p></div>
    </div>
  );

  const munChart = (stats?.byMunicipality?.sae || []).slice(0, 8).map(m => ({
    name: m._id?.length > 10 ? m._id.slice(0, 10) + '…' : m._id || 'Unknown',
    fullName: m._id || 'Unknown',
    SAE: m.count,
    STA: (stats?.byMunicipality?.sta || []).find(s => s._id === m._id)?.count || 0
  }));

  const saeTypePie = (stats?.byType?.sae || []).map(t => ({ name: t._id || 'Unknown', value: t.count }));

  const monthlyTrend = (stats?.visitorsByMonth || []).map(m => ({
    name: SHORT_MONTHS[(m._id?.month || 1) - 1],
    Local: m.local || 0, Foreign: m.foreign || 0, Total: m.count || 0
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard Overview</h1>
          <p className="page-subtitle">Province of Tarlac – Tourism Inventory Supply Data</p>
        </div>
        <div className="flex items-center gap-2">
          <FiCalendar className="text-emerald-600" />
          <select className="form-select w-auto" value={year} onChange={e => setYear(Number(e.target.value))}>
            {REPORT_YEARS.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
      </div>

      {/* Main stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={MdHotel} label="Accommodation Establishments" value={stats?.totals?.sae} sub="SAE records" color="emerald" />
        <StatCard icon={MdPark} label="Tourist Attractions" value={stats?.totals?.sta} sub="STA records" color="emerald" />
        <StatCard icon={FiBriefcase} label="Tourism Enterprises" value={stats?.totals?.ste} sub="STE records" color="gold" />
        <StatCard icon={FiUsers} label="Total Visitors" value={stats?.totals?.visitors} sub={`${stats?.totals?.foreignVisitors || 0} foreign`} color="gold" />
      </div>

      {/* Secondary stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Rooms', value: stats?.totals?.rooms || 0, icon: FiHome },
          { label: 'AE Employees', value: stats?.totals?.employees || 0, icon: FiUsers },
          { label: 'Local Visitors', value: stats?.totals?.localVisitors || 0, icon: FiUser },
          { label: 'Foreign Visitors', value: stats?.totals?.foreignVisitors || 0, icon: FiGlobe }
        ].map(s => (
          <div key={s.label} className="card flex items-center gap-4 py-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center flex-shrink-0">
              <s.icon className="text-emerald-500" />
            </div>
            <div>
              <p className="text-2xl font-bold font-display text-gray-800">{s.value.toLocaleString()}</p>
              <p className="text-xs text-gray-400">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts row 1 */}
      <div className="grid lg:grid-cols-2 gap-5">
        <div className="card">
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <div className="w-1.5 h-5 bg-emerald-500 rounded-full" />
            Inventory by Municipality
          </h3>
          {munChart.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={munChart} margin={{ top: 5, right: 10, left: -25, bottom: 5 }}>
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px' }}
                  labelFormatter={(_, p) => p?.[0]?.payload?.fullName || ''} />
                <Bar dataKey="SAE" fill="#059669" radius={[4,4,0,0]} />
                <Bar dataKey="STA" fill="#f59e0b" radius={[4,4,0,0]} />
                <Legend formatter={v => v === 'SAE' ? 'Accommodation' : 'Attractions'} wrapperStyle={{ fontSize: '11px' }} />
              </BarChart>
            </ResponsiveContainer>
          ) : <div className="h-56 flex items-center justify-center text-gray-300 text-sm">No data for {year}</div>}
        </div>

        <div className="card">
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <div className="w-1.5 h-5 bg-amber-500 rounded-full" />
            Accommodation Types
          </h3>
          {saeTypePie.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={saeTypePie} cx="50%" cy="50%" outerRadius={90} dataKey="value" labelLine={false} label={renderLabel}>
                  {saeTypePie.map((_, i) => <Cell key={i} fill={MUN_COLORS[i % MUN_COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          ) : <div className="h-56 flex items-center justify-center text-gray-300 text-sm">No accommodation data</div>}
        </div>
      </div>

      {/* Monthly Visitor Trend */}
      {monthlyTrend.length > 0 && (
        <div className="card">
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <div className="w-1.5 h-5 bg-emerald-500 rounded-full" />
            Monthly Visitor Trend — {year}
          </h3>
          <ResponsiveContainer width="100%" height={230}>
            <LineChart data={monthlyTrend} margin={{ top: 5, right: 20, left: -25, bottom: 5 }}>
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

      {/* Recent Records */}
      <div className="grid lg:grid-cols-2 gap-5">
        <div className="card">
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <div className="w-1.5 h-5 bg-amber-500 rounded-full" />
            Recent Supply Records
          </h3>
          <div className="space-y-2">
            {[...(stats?.recent?.sae || []), ...(stats?.recent?.sta || [])]
              .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
              .slice(0, 6)
              .map((rec, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl hover:bg-emerald-50 transition-colors">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-white flex-shrink-0 ${rec.nameOfEstablishment ? 'bg-emerald-500' : 'bg-amber-500'}`}>
                      {rec.nameOfEstablishment ? 'AE' : 'TA'}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-700 truncate">{rec.nameOfEstablishment || rec.taName}</p>
                      <p className="text-xs text-gray-400">{rec.municipality || rec.cityMun}</p>
                    </div>
                  </div>
                  <span className="text-xs text-gray-400 flex-shrink-0 ml-2">{formatDate(rec.createdAt)}</span>
                </div>
              ))}
            {!stats?.recent?.sae?.length && !stats?.recent?.sta?.length && (
              <p className="text-center text-gray-400 text-sm py-8">No recent records</p>
            )}
          </div>
        </div>

        <div className="card">
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <div className="w-1.5 h-5 bg-emerald-500 rounded-full" />
            Recent Visitor Arrivals
          </h3>
          <div className="space-y-2">
            {(stats?.recent?.visitors || []).slice(0, 6).map((v, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl hover:bg-emerald-50 transition-colors">
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-white flex-shrink-0 ${v.residenceType === 'Foreign' ? 'bg-amber-500' : 'bg-blue-500'}`}>
                    {v.gender?.[0] || 'V'}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-700 truncate">{v.firstName} {v.lastName}</p>
                    <p className="text-xs text-gray-400">{v.touristSpot} · {v.municipality}</p>
                  </div>
                </div>
                <span className="text-xs text-gray-400 flex-shrink-0 ml-2">{formatDate(v.visitDate)}</span>
              </div>
            ))}
            {!stats?.recent?.visitors?.length && (
              <p className="text-center text-gray-400 text-sm py-8">No visitor records yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
