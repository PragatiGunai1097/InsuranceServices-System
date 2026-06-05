import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, FileText } from 'lucide-react';
import { api } from '../api';

const fmt  = v => `$${Number(v).toLocaleString()}`;
const fmtD = d => d ? new Date(d).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}) : '—';
const STATUS_COLORS = { pending:'badge-pending', under_review:'badge-under_review', approved:'badge-approved', paid:'badge-paid', denied:'badge-denied' };
const STATUSES = ['pending','under_review','approved','paid','denied'];

export default function ClaimDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving,  setSaving]  = useState(false);
  const [editStatus, setEditStatus] = useState('');
  const [editNotes,  setEditNotes]  = useState('');
  const [editApproved, setEditApproved] = useState('');

  useEffect(() => {
    api.getClaim(id)
      .then(d => { setData(d); setEditStatus(d.status); setEditNotes(d.notes||''); setEditApproved(d.approved_amount||''); })
      .catch(() => navigate('/claims'))
      .finally(() => setLoading(false));
  }, [id]);

  const saveUpdate = async () => {
    setSaving(true);
    try {
      const updated = await api.updateClaim(id, {
        status: editStatus,
        notes: editNotes,
        approved_amount: editApproved || null,
        priority: data.priority,
        adjuster_id: data.adjuster_id,
      });
      setData({ ...data, ...updated });
    } catch (e) { alert(e.message); }
    finally { setSaving(false); }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-10 h-10 rounded-full border-4 border-primary/30 border-t-primary animate-spin" />
    </div>
  );
  if (!data) return null;

  const timeline = [
    { label: 'Claim Filed',          done: true, date: data.date_filed },
    { label: 'Under Review',         done: ['under_review','approved','paid','denied'].includes(data.status) },
    { label: 'Adjuster Assessment',  done: ['approved','paid','denied'].includes(data.status) },
    { label: data.status === 'denied' ? 'Claim Denied' : 'Approved', done: ['approved','paid','denied'].includes(data.status) },
    { label: 'Payment Issued',       done: data.status === 'paid' },
  ];

  return (
    <div className="page-fade space-y-5">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-primary transition-colors">
        <ArrowLeft size={15} /> Back to Claims
      </button>

      {/* Hero */}
      <div className="rounded-lg p-6 text-white" style={{ background:'linear-gradient(135deg,#0f172a 0%,#1235e1 60%,#16278d 100%)' }}>
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <h1 className="font-heading text-2xl font-bold">{data.type}</h1>
              <span className={`badge ${STATUS_COLORS[data.status]||'badge-pending'}`}>{data.status.replace('_',' ')}</span>
              <span className={`badge badge-${data.priority}`}>{data.priority} priority</span>
            </div>
            <p className="text-blue-200 text-sm">{data.id} · Filed {fmtD(data.date_filed)}</p>
            <p className="text-blue-100 text-sm mt-2">{data.description}</p>
          </div>
          <div className="grid grid-cols-2 gap-4 text-center">
            <div>
              <p className="text-2xl font-heading font-bold">{data.amount > 0 ? fmt(data.amount) : '—'}</p>
              <p className="text-blue-300 text-xs">Claim Amount</p>
            </div>
            <div>
              <p className="text-2xl font-heading font-bold">{data.approved_amount ? fmt(data.approved_amount) : '—'}</p>
              <p className="text-blue-300 text-xs">Approved</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        {/* Left: details */}
        <div className="space-y-4">
          <div className="card p-5 space-y-3">
            <h2 className="font-heading font-bold text-slate-900 border-b border-slate-100 pb-2">Claim Details</h2>
            {[
              ['Claim ID',     data.id],
              ['Customer',     data.customer_name],
              ['Policy',        data.policy_type],
              ['Date of Loss', fmtD(data.date_of_loss)],
              ['Date Filed',   fmtD(data.date_filed)],
              ['Adjuster',     data.adjuster_name || '—'],
            ].map(([k,v])=>(
              <div key={k} className="flex justify-between text-sm">
                <span className="text-slate-500">{k}</span>
                <span className="font-semibold text-slate-800 text-right">{v}</span>
              </div>
            ))}
          </div>

          {/* Documents */}
          <div className="card p-5">
            <h2 className="font-heading font-bold text-slate-900 border-b border-slate-100 pb-2 mb-3">Documents</h2>
            {(!data.documents || data.documents.length === 0) ? (
              <p className="text-slate-400 text-sm">No documents attached.</p>
            ) : (
              <div className="space-y-2">
                {data.documents.map(doc => (
                  <div key={doc} className="flex items-center gap-2 p-2 bg-slate-50 rounded-sm border border-slate-100 text-sm">
                    <FileText size={14} className="text-primary flex-shrink-0" />
                    <span className="text-primary font-medium truncate">{doc}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Middle: timeline */}
        <div className="card p-5">
          <h2 className="font-heading font-bold text-slate-900 border-b border-slate-100 pb-2 mb-4">Timeline</h2>
          <div className="timeline">
            {timeline.map((t, i) => (
              <div key={i} className="timeline-item">
                <div className={`timeline-dot ${t.done ? 'timeline-dot-filled' : ''}`} />
                <p className={`text-sm font-bold ${t.done ? 'text-slate-900' : 'text-slate-400'}`}>{t.label}</p>
                {t.date && <p className="text-xs text-slate-400">{fmtD(t.date)}</p>}
              </div>
            ))}
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100">
            <h3 className="font-bold text-sm text-slate-700 mb-2">Adjuster Notes</h3>
            <p className="text-sm text-slate-600 bg-slate-50 rounded-sm p-3 leading-relaxed">{data.notes || 'No notes yet.'}</p>
          </div>
        </div>

        {/* Right: update panel */}
        <div className="card p-5 space-y-4">
          <h2 className="font-heading font-bold text-slate-900 border-b border-slate-100 pb-2">Update Claim</h2>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Status</label>
            <select className="input" value={editStatus} onChange={e => setEditStatus(e.target.value)}>
              {STATUSES.map(s => <option key={s} value={s}>{s.replace('_',' ')}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Approved Amount ($)</label>
            <input className="input" type="number" min="0" value={editApproved} onChange={e=>setEditApproved(e.target.value)} placeholder="Leave blank if not yet approved" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Adjuster Notes</label>
            <textarea className="input resize-none" rows={4} value={editNotes} onChange={e=>setEditNotes(e.target.value)} placeholder="Update notes…" />
          </div>
          <button
            onClick={saveUpdate}
            disabled={saving}
            className="btn-blue w-full justify-center"
          >
            {saving ? 'Saving…' : '💾 Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
}
