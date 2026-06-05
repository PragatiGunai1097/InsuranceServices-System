import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { api } from '../api';

const fmt  = v => `$${Number(v).toLocaleString()}`;
const fmtD = d => d ? new Date(d).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}) : '—';
const STATUS_COLORS = { pending:'badge-pending', under_review:'badge-under_review', approved:'badge-approved', paid:'badge-paid', denied:'badge-denied' };

function coverageKey(k) {
  return k.replace(/([A-Z])/g,' $1').replace(/^./,s=>s.toUpperCase());
}

export default function PolicyDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getPolicy(id)
      .then(setData)
      .catch(() => navigate('/policies'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-10 h-10 rounded-full border-4 border-primary/30 border-t-primary animate-spin" />
    </div>
  );
  if (!data) return null;

  const cd = typeof data.coverage_details === 'object' ? data.coverage_details : {};

  return (
    <div className="page-fade space-y-5">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-primary transition-colors">
        <ArrowLeft size={15} /> Back
      </button>

      {/* Hero */}
      <div className="rounded-lg p-6 text-white" style={{ background:'linear-gradient(135deg,#0f172a 0%,#1235e1 60%,#16278d 100%)' }}>
        <div className="flex flex-col sm:flex-row items-start gap-4">
          {/* <span className="text-5xl">{data.icon}</span> */}

<span className="text-5xl">
  {data.type === 'home' && '🏠'}
  {data.type === 'auto' && '🚗'}
  {data.type === 'life' && '❤️'}
  {data.type === 'business' && '🏢'}
  {data.type === 'renters' && '🏡'}
  {data.type === 'travel' && '✈️'}
</span>

          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <h1 className="font-heading text-2xl font-bold">{data.sub_type}</h1>
              <span className={`badge badge-${data.status}`}>{data.status}</span>
            </div>
            <p className="text-blue-200 text-sm capitalize">{data.type} Insurance · {data.coverage} Coverage · {data.id}</p>
            <p className="text-blue-100 text-sm mt-2">{data.description}</p>
          </div>
          <div className="grid grid-cols-2 gap-4 text-center">
            <div><p className="text-2xl font-heading font-bold">${Number(data.premium).toFixed(0)}</p><p className="text-blue-300 text-xs">/mo premium</p></div>
            <div><p className="text-2xl font-heading font-bold">${Number(data.coverage_amount).toLocaleString().replace(/,\d{3}$/,()=>'k')}</p><p className="text-blue-300 text-xs">coverage</p></div>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        {/* Details */}
        <div className="card p-5 space-y-4">
          <h2 className="font-heading font-bold text-slate-900 border-b border-slate-100 pb-2">Policy Details</h2>
          {[
            ['Policy ID',       data.id],
            ['Customer',        data.customer_name],
            ['Agent',           data.agent_name],
            ['Start Date',      fmtD(data.start_date)],
            ['End Date',        fmtD(data.end_date)],
            ['Premium',         fmt(data.premium) + '/mo'],
            ['Deductible',      fmt(data.deductible)],
            ['Coverage Amount', fmt(data.coverage_amount)],
          ].map(([k,v]) => (
            <div key={k} className="flex justify-between text-sm">
              <span className="text-slate-500">{k}</span>
              <span className="font-semibold text-slate-800 text-right max-w-[55%]">{v}</span>
            </div>
          ))}
        </div>

        {/* Coverage breakdown */}
        <div className="card p-5">
          <h2 className="font-heading font-bold text-slate-900 border-b border-slate-100 pb-2 mb-3">Coverage Breakdown</h2>
          {Object.keys(cd).length === 0 ? (
            <p className="text-slate-400 text-sm">No breakdown available.</p>
          ) : Object.entries(cd).map(([k, v]) => (
            <div key={k} className="flex justify-between items-center text-sm py-2 border-b border-slate-50 last:border-0">
              <span className="text-slate-500">{coverageKey(k)}</span>
              <span className={`font-bold ${typeof v==='boolean'?(v?'text-green-600':'text-red-500'):'text-slate-800'}`}>
                {typeof v === 'boolean' ? (v ? '✓ Included' : '✗ Not included')
                  : typeof v === 'number' ? fmt(v)
                  : String(v)}
              </span>
            </div>
          ))}
        </div>

        {/* Claims on this policy */}
        <div className="card p-5">
          <h2 className="font-heading font-bold text-slate-900 border-b border-slate-100 pb-2 mb-3">
            Claims ({data.claims?.length || 0})
          </h2>
          {!data.claims?.length ? (
            <p className="text-slate-400 text-sm text-center py-6">No claims filed on this policy.</p>
          ) : (
            <div className="space-y-2">
              {data.claims.map(cl => (
                <Link
                  key={cl.id}
                  to={`/claims/${cl.id}`}
                  className="flex items-center justify-between p-3 bg-slate-50 rounded-sm hover:bg-blue-50 transition-colors"
                >
                  <div>
                    <p className="font-semibold text-sm">{cl.type}</p>
                    <p className="text-xs text-slate-400">{fmtD(cl.date_filed)}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-sm">{cl.amount > 0 ? fmt(cl.amount) : '—'}</p>
                    <span className={`badge ${STATUS_COLORS[cl.status] || 'badge-pending'}`}>
                      {cl.status.replace('_',' ')}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
