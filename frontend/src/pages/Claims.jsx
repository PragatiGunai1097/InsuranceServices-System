import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, ChevronRight } from 'lucide-react';
import { api } from '../api';

const fmtD = d => d ? new Date(d).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}) : '—';
const STATUS_COLORS = { pending:'badge-pending', under_review:'badge-under_review', approved:'badge-approved', paid:'badge-paid', denied:'badge-denied' };

export default function Claims() {
  const [claims,   setClaims]   = useState([]);
  const [q,        setQ]        = useState('');
  const [status,   setStatus]   = useState('all');
  const [priority, setPriority] = useState('all');
  const [loading,  setLoading]  = useState(true);
  const [showForm, setShowForm] = useState(false);
  const navigate = useNavigate();

  const load = () => {
    setLoading(true);
    const p = new URLSearchParams();
    if (q)             p.set('q', q);
    if (status!=='all')   p.set('status', status);
    if (priority!=='all') p.set('priority', priority);
    api.getClaims(p.toString() ? '?' + p : '')
      .then(setClaims).catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [q, status, priority]);

  return (
    <div className="page-fade space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-slate-900">Claims</h1>
          <p className="text-slate-500 text-sm">{claims.length} records</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-blue">
          <Plus size={16} /> File New Claim
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input pl-9" placeholder="Search claims…" value={q} onChange={e=>setQ(e.target.value)} />
        </div>
        <select className="input sm:w-40" value={status} onChange={e=>setStatus(e.target.value)}>
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="under_review">Under Review</option>
          <option value="approved">Approved</option>
          <option value="paid">Paid</option>
          <option value="denied">Denied</option>
        </select>
        <select className="input sm:w-36" value={priority} onChange={e=>setPriority(e.target.value)}>
          <option value="all">All Priority</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </div>

      <div className="table-wrap overflow-hidden rounded-lg border border-slate-200 shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="th">ID</th>
                <th className="th">Customer</th>
                <th className="th">Type</th>
                <th className="th">Policy</th>
                <th className="th">Filed</th>
                <th className="th">Amount</th>
                <th className="th">Status</th>
                <th className="th">Priority</th>
                <th className="th">Adjuster</th>
                <th className="th"></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={10} className="td text-center py-10 text-slate-400">Loading…</td></tr>
              ) : claims.length === 0 ? (
                <tr><td colSpan={10} className="td text-center py-10 text-slate-400">No claims found.</td></tr>
              ) : claims.map(cl => (
                <tr key={cl.id} className="hover:bg-blue-50/40 cursor-pointer transition-colors" onClick={() => navigate(`/claims/${cl.id}`)}>
                  <td className="td font-mono text-xs font-bold text-primary">{cl.id}</td>
                  <td className="td">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold"
                        style={{ background: cl.customer_avatar_color }}>
                        {cl.customer_avatar}
                      </div>
                      <span className="text-sm">{cl.customer_name}</span>
                    </div>
                  </td>
                  <td className="td text-sm font-medium">{cl.type}</td>
                  <td className="td text-sm">{cl.policy_type}</td>
                  <td className="td text-sm text-slate-500">{fmtD(cl.date_filed)}</td>
                  <td className="td font-bold text-sm">{cl.amount > 0 ? `$${Number(cl.amount).toLocaleString()}` : '—'}</td>
                  <td className="td"><span className={`badge ${STATUS_COLORS[cl.status] || 'badge-pending'}`}>{cl.status.replace('_',' ')}</span></td>
                  <td className="td"><span className={`badge badge-${cl.priority}`}>{cl.priority}</span></td>
                  <td className="td text-sm text-slate-500">{cl.adjuster_name || '—'}</td>
                  <td className="td"><ChevronRight size={16} className="text-slate-400" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <NewClaimModal
          onClose={() => setShowForm(false)}
          onSaved={() => { setShowForm(false); load(); }}
        />
      )}
    </div>
  );
}

function NewClaimModal({ onClose, onSaved }) {
  const [customers, setCustomers] = useState([]);
  const [policies,  setPolicies]  = useState([]);
  const [form, setForm] = useState({
    customer_id:'', policy_id:'', type:'Property Damage',
    description:'', date_of_loss:'', amount:'', priority:'medium'
  });
  const [saving, setSaving] = useState(false);
  const [error,  setError]  = useState('');

  useEffect(() => { api.getCustomers().then(setCustomers).catch(console.error); }, []);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const onCustomerChange = async id => {
    set('customer_id', id); set('policy_id', '');
    if (id) {
      const data = await api.getCustomer(id).catch(() => null);
      setPolicies(data?.policies.filter(p=>p.status==='active') || []);
    } else setPolicies([]);
  };

  const submit = async e => {
    e.preventDefault(); setSaving(true); setError('');
    try { await api.createClaim(form); onSaved(); }
    catch (err) { setError(err.message); }
    finally { setSaving(false); }
  };

  const TYPES = ['Property Damage','Theft','Fire Damage','Water Damage','Wind Damage',
    'Collision','Liability','Accidental Death','Vandalism','Premium Dispute','Other'];

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="p-5 border-b" style={{ background:'linear-gradient(135deg,#0f172a,#1235e1)' }}>
          <div className="flex items-center justify-between">
            <h2 className="font-heading font-bold text-white text-lg">File New Claim</h2>
            <button onClick={onClose} className="text-white/70 hover:text-white">✕</button>
          </div>
        </div>
        <form onSubmit={submit} className="p-5 space-y-3">
          {error && <p className="text-red-500 text-sm bg-red-50 rounded-sm p-2">{error}</p>}
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Customer *</label>
            <select className="input" required value={form.customer_id} onChange={e=>onCustomerChange(e.target.value)}>
              <option value="">Select customer…</option>
              {customers.map(c=><option key={c.id} value={c.id}>{c.first_name} {c.last_name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Policy *</label>
            <select className="input" required value={form.policy_id} onChange={e=>set('policy_id',e.target.value)}>
              <option value="">Select policy…</option>
              {policies.map(p=><option key={p.id} value={p.id}>{p.sub_type}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Claim Type *</label>
            <select className="input" required value={form.type} onChange={e=>set('type',e.target.value)}>
              {TYPES.map(t=><option key={t}>{t}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Date of Loss *</label>
              <input className="input" type="date" required value={form.date_of_loss} onChange={e=>set('date_of_loss',e.target.value)} />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Claim Amount ($) *</label>
              <input className="input" type="number" required min="0" value={form.amount} onChange={e=>set('amount',e.target.value)} />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Priority</label>
            <select className="input" value={form.priority} onChange={e=>set('priority',e.target.value)}>
              <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Description *</label>
            <textarea className="input resize-none" rows={3} required value={form.description} onChange={e=>set('description',e.target.value)} placeholder="Describe what happened…" />
          </div>
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose} className="btn-ghost flex-1">Cancel</button>
            <button type="submit" className="btn-blue flex-1" disabled={saving}>{saving ? 'Filing…' : 'File Claim'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
