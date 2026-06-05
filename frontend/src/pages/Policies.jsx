import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ChevronRight, AlertTriangle } from 'lucide-react';
import { api } from '../api';

const fmtD = d => d ? new Date(d).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}) : '—';

function daysLeft(d) {
  return Math.ceil((new Date(d) - new Date()) / (1000*60*60*24));
}

export default function Policies() {
  const [policies, setPolicies] = useState([]);
  const [q,        setQ]        = useState('');
  const [type,     setType]     = useState('all');
  const [status,   setStatus]   = useState('all');
  const [loading,  setLoading]  = useState(true);
  const navigate = useNavigate();

  const load = () => {
    setLoading(true);
    const p = new URLSearchParams();
    if (q)          p.set('q', q);
    if (type!=='all')   p.set('type', type);
    if (status!=='all') p.set('status', status);
    api.getPolicies(p.toString() ? '?' + p : '')
      .then(setPolicies).catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [q, type, status]);

  return (
    <div className="page-fade space-y-5">
      <div>
        <h1 className="font-heading text-2xl font-bold text-slate-900">Policies</h1>
        <p className="text-slate-500 text-sm">{policies.length} records</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input pl-9" placeholder="Search by policy ID, type, customer…" value={q} onChange={e=>setQ(e.target.value)} />
        </div>
        <select className="input sm:w-36" value={type} onChange={e=>setType(e.target.value)}>
          <option value="all">All Types</option>
          {['home','auto','life','business','renters','travel'].map(t=>
            <option key={t} value={t}>{t.charAt(0).toUpperCase()+t.slice(1)}</option>
          )}
        </select>
        <select className="input sm:w-36" value={status} onChange={e=>setStatus(e.target.value)}>
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="expired">Expired</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <div className="table-wrap overflow-hidden rounded-lg border border-slate-200 shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="th">ID</th>
                <th className="th">Policy</th>
                <th className="th">Customer</th>
                <th className="th">Coverage</th>
                <th className="th">Expiry</th>
                <th className="th">Premium</th>
                <th className="th">Coverage Amt</th>
                <th className="th">Status</th>
                <th className="th"></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={9} className="td text-center py-10 text-slate-400">Loading…</td></tr>
              ) : policies.length === 0 ? (
                <tr><td colSpan={9} className="td text-center py-10 text-slate-400">No policies found.</td></tr>
              ) : policies.map(p => {
                const days = daysLeft(p.end_date);
                const expiringSoon = p.status === 'active' && days >= 0 && days <= 60;
                return (
                  <tr key={p.id} className="hover:bg-blue-50/40 cursor-pointer transition-colors" onClick={() => navigate(`/policies/${p.id}`)}>
                    <td className="td font-mono text-xs font-bold text-primary">{p.id}</td>
                    <td className="td">
                      <div className="flex items-center gap-2">
                        {/* <span className="text-xl">{p.icon}</span> */}
                        <span className="text-3xl">
  {p.type === 'home' && '🏠'}
  {p.type === 'auto' && '🚗'}
  {p.type === 'life' && '❤️'}
  {p.type === 'business' && '🏢'}
  {p.type === 'renters' && '🏡'}
  {p.type === 'travel' && '✈️'}
</span>
                        <div>
                          <p className="font-semibold text-sm">{p.sub_type}</p>
                          <span className={`badge badge-${p.type} text-xs capitalize`}>{p.type}</span>
                        </div>
                      </div>
                    </td>
                    <td className="td">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold"
                          style={{ background: p.customer_avatar_color }}>
                          {p.customer_avatar}
                        </div>
                        <span className="text-sm">{p.customer_name}</span>
                      </div>
                    </td>
                    <td className="td text-sm capitalize">{p.coverage}</td>
                    <td className="td text-sm">
                      {fmtD(p.end_date)}
                      {expiringSoon && (
                        <div className="flex items-center gap-1 text-orange-500 text-xs font-bold mt-0.5">
                          <AlertTriangle size={11} /> {days}d left
                        </div>
                      )}
                    </td>
                    <td className="td font-bold text-primary text-sm">${Number(p.premium).toFixed(0)}/mo</td>
                    <td className="td text-sm">${Number(p.coverage_amount).toLocaleString()}</td>
                    <td className="td"><span className={`badge badge-${p.status}`}>{p.status}</span></td>
                    <td className="td"><ChevronRight size={16} className="text-slate-400" /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
