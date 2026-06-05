import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Plus, ChevronRight } from 'lucide-react';
import { api } from '../api';

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [q,         setQ]         = useState('');
  const [status,    setStatus]    = useState('all');
  const [loading,   setLoading]   = useState(true);
  const [showForm,  setShowForm]  = useState(false);
  const navigate = useNavigate();

  const load = () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (q)            params.set('q', q);
    if (status!=='all') params.set('status', status);
    api.getCustomers(params.toString() ? '?' + params : '')
      .then(setCustomers).catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [q, status]);

  return (
    <div className="page-fade space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-slate-900">Customers</h1>
          <p className="text-slate-500 text-sm">{customers.length} total records</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-blue">
          <Plus size={16} /> Add Customer
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            className="input pl-9"
            placeholder="Search by name, email, occupation…"
            value={q}
            onChange={e => setQ(e.target.value)}
          />
        </div>
        <select className="input sm:w-36" value={status} onChange={e => setStatus(e.target.value)}>
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {/* Table */}
      <div className="table-wrap overflow-hidden rounded-lg border border-slate-200 shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="th">Customer</th>
                <th className="th">Contact</th>
                <th className="th">Occupation</th>
                <th className="th">Policies</th>
                <th className="th">Monthly</th>
                <th className="th">Status</th>
                <th className="th">Joined</th>
                <th className="th"></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} className="td text-center py-10 text-slate-400">Loading…</td></tr>
              ) : customers.length === 0 ? (
                <tr><td colSpan={8} className="td text-center py-10 text-slate-400">No customers found.</td></tr>
              ) : customers.map(c => (
                <tr
                  key={c.id}
                  className="hover:bg-blue-50/40 cursor-pointer transition-colors"
                  onClick={() => navigate(`/customers/${c.id}`)}
                >
                  <td className="td">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
                        style={{ background: c.avatar_color }}
                      >{c.avatar}</div>
                      <div>
                        <p className="font-semibold text-slate-900 text-sm">{c.first_name} {c.last_name}</p>
                        <p className="text-slate-400 text-xs">{c.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="td text-sm">
                    <p>{c.email}</p>
                    <p className="text-slate-400 text-xs">{c.phone}</p>
                  </td>
                  <td className="td text-sm">{c.occupation}</td>
                  <td className="td">
                    <span className="font-bold text-primary text-sm">{c.policy_count}</span>
                  </td>
                  <td className="td font-bold text-sm text-slate-700">
                    {c.monthly_premium > 0 ? `$${Number(c.monthly_premium).toFixed(0)}/mo` : '—'}
                  </td>
                  <td className="td">
                    <span className={`badge badge-${c.status}`}>{c.status}</span>
                  </td>
                  <td className="td text-sm text-slate-500">
                    {new Date(c.join_date).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}
                  </td>
                  <td className="td">
                    <ChevronRight size={16} className="text-slate-400" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Customer Modal */}
      {showForm && (
        <AddCustomerModal
          onClose={() => setShowForm(false)}
          onSaved={() => { setShowForm(false); load(); }}
        />
      )}
    </div>
  );
}

function AddCustomerModal({ onClose, onSaved }) {
  const [form, setForm] = useState({
    first_name:'', last_name:'', email:'', phone:'',
    dob:'', gender:'Male', address:'', occupation:'', annual_income:'', status:'active'
  });
  const [saving, setSaving] = useState(false);
  const [error,  setError]  = useState('');

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submit = async e => {
    e.preventDefault();
    setSaving(true); setError('');
    try {
      await api.createCustomer(form);
      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between"
          style={{ background: 'linear-gradient(135deg,#0f172a,#1235e1)' }}>
          <h2 className="font-heading font-bold text-white text-lg">Add New Customer</h2>
          <button onClick={onClose} className="text-white/70 hover:text-white text-xl">✕</button>
        </div>
        <form onSubmit={submit} className="p-5 space-y-3">
          {error && <p className="text-red-500 text-sm bg-red-50 rounded-sm p-2">{error}</p>}
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-xs font-bold text-slate-600 mb-1">First Name *</label>
              <input className="input" required value={form.first_name} onChange={e=>set('first_name',e.target.value)} /></div>
            <div><label className="block text-xs font-bold text-slate-600 mb-1">Last Name *</label>
              <input className="input" required value={form.last_name} onChange={e=>set('last_name',e.target.value)} /></div>
          </div>
          <div><label className="block text-xs font-bold text-slate-600 mb-1">Email *</label>
            <input className="input" type="email" required value={form.email} onChange={e=>set('email',e.target.value)} /></div>
          <div><label className="block text-xs font-bold text-slate-600 mb-1">Phone *</label>
            <input className="input" required value={form.phone} onChange={e=>set('phone',e.target.value)} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-xs font-bold text-slate-600 mb-1">Date of Birth *</label>
              <input className="input" type="date" required value={form.dob} onChange={e=>set('dob',e.target.value)} /></div>
            <div><label className="block text-xs font-bold text-slate-600 mb-1">Gender</label>
              <select className="input" value={form.gender} onChange={e=>set('gender',e.target.value)}>
                <option>Male</option><option>Female</option><option>Other</option>
              </select></div>
          </div>
          <div><label className="block text-xs font-bold text-slate-600 mb-1">Address *</label>
            <input className="input" required value={form.address} onChange={e=>set('address',e.target.value)} /></div>
          <div><label className="block text-xs font-bold text-slate-600 mb-1">Occupation</label>
            <input className="input" value={form.occupation} onChange={e=>set('occupation',e.target.value)} /></div>
          <div><label className="block text-xs font-bold text-slate-600 mb-1">Annual Income ($)</label>
            <input className="input" type="number" value={form.annual_income} onChange={e=>set('annual_income',e.target.value)} /></div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-ghost flex-1">Cancel</button>
            <button type="submit" className="btn-blue flex-1" disabled={saving}>
              {saving ? 'Saving…' : 'Add Customer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
