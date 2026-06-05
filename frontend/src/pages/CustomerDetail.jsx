import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Mail, Phone, MapPin, Briefcase, Calendar, DollarSign } from 'lucide-react';
import { api } from '../api';

const fmt  = v => `$${Number(v).toLocaleString()}`;
const fmtD = d => d ? new Date(d).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}) : '—';
const STATUS_COLORS = { pending:'badge-pending', under_review:'badge-under_review', approved:'badge-approved', paid:'badge-paid', denied:'badge-denied' };

export default function CustomerDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab,     setTab]     = useState('policies');

  useEffect(() => {
    api.getCustomer(id)
      .then(setData)
      .catch(() => navigate('/customers'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-10 h-10 rounded-full border-4 border-primary/30 border-t-primary animate-spin" />
    </div>
  );
  if (!data) return null;

  const activePols  = data.policies.filter(p => p.status === 'active').length;
  const totalPrem   = data.policies.filter(p => p.status === 'active').reduce((s,p) => s + Number(p.premium), 0);
  const openClaims  = data.claims.filter(c => ['pending','under_review'].includes(c.status)).length;

  return (
    <div className="page-fade space-y-5">
      {/* Back */}
      <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-primary transition-colors">
        <ArrowLeft size={15} /> Back to Customers
      </button>

      {/* Header card */}
      <div className="rounded-lg p-6 text-white" style={{ background:'linear-gradient(135deg,#0f172a 0%,#1235e1 60%,#16278d 100%)' }}>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <div className="w-16 h-16 rounded-full flex items-center justify-center text-white text-xl font-bold border-2 border-white/30"
            style={{ background: data.avatar_color }}>
            {data.avatar}
          </div>
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <h1 className="font-heading text-2xl font-bold">{data.first_name} {data.last_name}</h1>
              <span className={`badge badge-${data.status} text-xs`}>{data.status}</span>
            </div>
            <p className="text-blue-200 text-sm">{data.id} · Joined {fmtD(data.join_date)}</p>
          </div>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div><p className="text-2xl font-heading font-bold">{activePols}</p><p className="text-blue-300 text-xs">Policies</p></div>
            <div><p className="text-2xl font-heading font-bold">{openClaims}</p><p className="text-blue-300 text-xs">Open Claims</p></div>
            <div><p className="text-lg font-heading font-bold">${totalPrem.toFixed(0)}</p><p className="text-blue-300 text-xs">/mo Premium</p></div>
          </div>
        </div>
      </div>

      {/* Info grid + tabs */}
      <div className="grid lg:grid-cols-3 gap-5">
        {/* Left: info */}
        <div className="card p-5 space-y-4">
          <h2 className="font-heading font-bold text-slate-900 text-base border-b border-slate-100 pb-2">Personal Info</h2>
          {[
            { icon: Mail,      label: 'Email',       value: data.email },
            { icon: Phone,     label: 'Phone',       value: data.phone },
            { icon: MapPin,    label: 'Address',     value: data.address },
            { icon: Calendar,  label: 'Date of Birth', value: fmtD(data.dob) + ` (${data.gender})` },
            { icon: Briefcase, label: 'Occupation',  value: data.occupation },
            { icon: DollarSign,label: 'Annual Income', value: fmt(data.annual_income) },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex gap-3">
              <div className="w-7 h-7 rounded-sm bg-blue-50 flex items-center justify-center flex-shrink-0 mt-0.5">
                <Icon size={13} className="text-primary" />
              </div>
              <div>
                <p className="text-xs text-slate-400 font-medium">{label}</p>
                <p className="text-sm text-slate-700 font-medium">{value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Right: policies + claims tabs */}
        <div className="lg:col-span-2 card overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-slate-100">
            {['policies', 'claims'].map(t => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`flex-1 py-3 text-sm font-semibold capitalize transition-colors
                  ${tab === t ? 'text-primary border-b-2 border-primary' : 'text-slate-500 hover:text-slate-700'}`}
              >
                {t} ({t === 'policies' ? data.policies.length : data.claims.length})
              </button>
            ))}
          </div>

          <div className="p-4 space-y-2 overflow-y-auto max-h-96">
            {tab === 'policies' && (
              data.policies.length === 0
                ? <p className="text-slate-400 text-sm text-center py-8">No policies found.</p>
                : data.policies.map(p => (
                  <Link
                    key={p.id}
                    to={`/policies/${p.id}`}
                    className="flex items-center justify-between p-3 border border-slate-100 rounded-sm hover:border-primary/30 hover:bg-blue-50/30 transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{p.icon}</span>
                      <div>
                        <p className="font-semibold text-sm text-slate-900">{p.sub_type}</p>
                        <p className="text-xs text-slate-400 capitalize">{p.type} · {p.coverage}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-sm text-primary">${Number(p.premium).toFixed(0)}/mo</p>
                      <span className={`badge badge-${p.status} text-xs`}>{p.status}</span>
                    </div>
                  </Link>
                ))
            )}
            {tab === 'claims' && (
              data.claims.length === 0
                ? <p className="text-slate-400 text-sm text-center py-8">No claims found.</p>
                : data.claims.map(cl => (
                  <Link
                    key={cl.id}
                    to={`/claims/${cl.id}`}
                    className="flex items-center justify-between p-3 border border-slate-100 rounded-sm hover:border-primary/30 hover:bg-blue-50/30 transition-all"
                  >
                    <div>
                      <p className="font-semibold text-sm text-slate-900">{cl.type}</p>
                      <p className="text-xs text-slate-400">{cl.policy_icon} {cl.policy_type} · {fmtD(cl.date_filed)}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-sm">{cl.amount > 0 ? fmt(cl.amount) : '—'}</p>
                      <span className={`badge ${STATUS_COLORS[cl.status] || 'badge-pending'}`}>
                        {cl.status.replace('_',' ')}
                      </span>
                    </div>
                  </Link>
                ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
