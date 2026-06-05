import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, FileText, AlertCircle, DollarSign, Clock } from 'lucide-react';
import { api } from '../api';

const STATUS_COLORS = {
  pending: 'badge-pending', under_review: 'badge-under_review',
  approved: 'badge-approved', paid: 'badge-paid', denied: 'badge-denied',
};
const TYPE_EMOJI = { home:'🏠', auto:'🚗', life:'❤️', business:'💼', renters:'🔑', travel:'✈️' };
const TYPE_COLORS= { home:'bg-blue-50 text-blue-700', auto:'bg-amber-50 text-amber-700',
  life:'bg-pink-50 text-pink-700', business:'bg-violet-50 text-violet-700',
  renters:'bg-teal-50 text-teal-700', travel:'bg-sky-50 text-sky-700' };

function StatCard({ icon: Icon, label, value, color, sub }) {
  return (
    <div className="card p-5 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${color}`}>
        <Icon size={22} />
      </div>
      <div>
        <p className="text-xs text-slate-500 font-medium uppercase tracking-wide">{label}</p>
        <p className="text-2xl font-heading font-bold text-slate-900 leading-tight">{value}</p>
        {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [stats,     setStats]     = useState(null);
  const [claims,    setClaims]    = useState([]);
  const [expiring,  setExpiring]  = useState([]);
  const [breakdown, setBreakdown] = useState([]);
  const [loading,   setLoading]   = useState(true);

  useEffect(() => {
    Promise.all([
      api.dashboardStats(),
      api.dashboardClaims(),
      api.dashboardExpiring(),
      api.dashboardBreakdown(),
    ]).then(([s, c, e, b]) => {
      setStats(s); setClaims(c); setExpiring(e); setBreakdown(b);
    }).catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-10 h-10 rounded-full border-4 border-primary/30 border-t-primary animate-spin" />
    </div>
  );

  const maxCount = Math.max(...breakdown.map(b => b.count), 1);

  return (
    <div className="page-fade space-y-6">
      {/* Header */}
      <div
        className="rounded-lg p-6 text-white"
        style={{ background: 'linear-gradient(135deg,#0f172a 0%,#1235e1 60%,#16278d 100%)' }}
      >
        <h1 className="font-heading text-2xl font-bold mb-1">Welcome Admin 👋</h1>
        <p className="text-blue-200 text-sm">Here's what's happening with SecureGuard today.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users}        label="Active Customers" value={stats?.customers ?? '—'}  color="bg-blue-50 text-blue-600"   sub="registered clients" />
        <StatCard icon={FileText}     label="Active Policies"  value={stats?.policies  ?? '—'}  color="bg-violet-50 text-violet-600" sub="in force" />
        <StatCard icon={AlertCircle}  label="Open Claims"      value={stats?.claims    ?? '—'}  color="bg-orange-50 text-orange-600" sub="pending review" />
        <StatCard icon={DollarSign}   label="Monthly Premium"  value={stats ? `$${Number(stats.monthlyRevenue).toLocaleString()}` : '—'} color="bg-green-50 text-green-600" sub="total revenue/mo" />
      </div>

      {/* Two columns */}
      <div className="grid lg:grid-cols-3 gap-5">
        {/* Recent claims */}
        <div className="lg:col-span-2 card overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <h2 className="font-heading font-bold text-slate-900">Recent Claims</h2>
            <Link to="/claims" className="text-xs text-primary font-semibold hover:underline">View all →</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  <th className="th">ID</th>
                  <th className="th">Customer</th>
                  <th className="th">Type</th>
                  <th className="th">Status</th>
                  <th className="th text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {claims.map(cl => (
                  <tr key={cl.id} className="hover:bg-slate-50 cursor-pointer" onClick={() => window.location.href=`/claims/${cl.id}`}>
                    <td className="td font-mono text-xs font-bold text-primary">{cl.id}</td>
                    <td className="td">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                          style={{ background: cl.customer_avatar_color }}>
                          {cl.customer_avatar}
                        </div>
                        <span className="text-sm font-medium">{cl.customer_name}</span>
                      </div>
                    </td>
                    <td className="td text-sm">{cl.type}</td>
                    <td className="td">
                      <span className={`badge ${STATUS_COLORS[cl.status] || 'badge-pending'}`}>
                        {cl.status.replace('_',' ')}
                      </span>
                    </td>
                    <td className="td text-right font-bold text-sm">
                      {cl.amount > 0 ? `$${Number(cl.amount).toLocaleString()}` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-5">
          {/* Policy breakdown */}
          <div className="card p-5">
            <h2 className="font-heading font-bold text-slate-900 mb-4">Policy Mix</h2>
            <div className="space-y-2.5">
              {breakdown.map(b => (
                <div key={b.type} className="flex items-center gap-2">
                  <span className="text-base w-6">{TYPE_EMOJI[b.type] || '📋'}</span>
                  <span className="text-xs text-slate-600 w-16 capitalize">{b.type}</span>
                  <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.round(b.count / maxCount * 100)}%`,
                        background: 'linear-gradient(90deg,#1235e1,#5c91ff)',
                        transition: 'width 0.8s ease',
                      }}
                    />
                  </div>
                  <span className="text-xs font-bold text-slate-700 w-4">{b.count}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Expiring soon */}
          <div className="card p-5">
            <div className="flex items-center gap-2 mb-4">
              <Clock size={15} className="text-orange-500" />
              <h2 className="font-heading font-bold text-slate-900">Expiring Soon</h2>
            </div>
            {expiring.length === 0 ? (
              <p className="text-slate-400 text-sm text-center py-3">No policies expiring soon.</p>
            ) : (
              <div className="space-y-2">
                {expiring.map(p => (
                  <Link
                    key={p.id}
                    to={`/policies/${p.id}`}
                    className="flex items-center justify-between p-2.5 bg-orange-50 border border-orange-100 rounded-sm hover:border-orange-300 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{p.icon}</span>
                      <div>
                        <p className="font-bold text-xs text-slate-900">{p.sub_type}</p>
                        <p className="text-slate-400 text-xs">{p.customer_name}</p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-orange-600">{p.days_left}d</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
