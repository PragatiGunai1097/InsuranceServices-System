import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Tag, ChevronRight, Star, Zap } from 'lucide-react';
import { api } from '../api';

const TYPE_META = {
  home:     { emoji: '🏠', label: 'Home',     color: 'bg-blue-50 border-blue-200 text-blue-700' },
  auto:     { emoji: '🚗', label: 'Auto',     color: 'bg-amber-50 border-amber-200 text-amber-700' },
  life:     { emoji: '❤️', label: 'Life',     color: 'bg-pink-50 border-pink-200 text-pink-700' },
  business: { emoji: '💼', label: 'Business', color: 'bg-violet-50 border-violet-200 text-violet-700' },
  renters:  { emoji: '🔑', label: 'Renters',  color: 'bg-teal-50 border-teal-200 text-teal-700' },
  travel:   { emoji: '✈️', label: 'Travel',  color: 'bg-sky-50 border-sky-200 text-sky-700' },
};

export default function PolicyCatalog() {
  const [catalog,  setCatalog]  = useState([]);
  const [coupons,  setCoupons]  = useState([]);
  const [typeFilter, setTypeFilter] = useState('all');
  const [q,        setQ]        = useState('');
  const [loading,  setLoading]  = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([api.getCatalog(), api.getCoupons()])
      .then(([cat, coup]) => { setCatalog(cat); setCoupons(coup); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = catalog.filter(p => {
    const matchType = typeFilter === 'all' || p.type === typeFilter;
    const matchQ    = !q || (p.sub_type + p.description + p.type).toLowerCase().includes(q.toLowerCase());
    return matchType && matchQ;
  });

  return (
    <div className="page-fade space-y-6">

      {/* ── Hero banner ─────────────────────────────────────────── */}
      <div
        className="rounded-lg p-7 text-white relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg,#0f172a 0%,#1235e1 55%,#16278d 100%)' }}
      >
        <div className="relative z-10">
          <p className="text-accent font-bold text-sm tracking-widest uppercase mb-1">
            🛡️ SecureGuard Insurance
          </p>
          <h1 className="font-heading text-3xl font-bold mb-2">Policy Catalog & Quotes</h1>
          <p className="text-blue-200 text-sm max-w-xl">
            Browse all available policies, compare coverage tiers, and get instant quotes.
            Apply a coupon code at checkout to save up to 25%.
          </p>
          <div className="flex flex-wrap gap-3 mt-4">
            {Object.entries(TYPE_META).map(([key, m]) => (
              <button
                key={key}
                onClick={() => setTypeFilter(typeFilter === key ? 'all' : key)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-all
                  ${typeFilter === key
                    ? 'bg-accent border-accent text-white scale-105'
                    : 'bg-white/10 border-white/20 text-white hover:bg-white/20'}`}
              >
                <span>{m.emoji}</span> {m.label}
              </button>
            ))}
          </div>
        </div>
        {/* decorative orbs */}
        <div className="absolute -right-12 -top-12 w-48 h-48 rounded-full bg-white/5" />
        <div className="absolute right-20 -bottom-8 w-32 h-32 rounded-full bg-accent/10" />
      </div>

      <div className="grid lg:grid-cols-4 gap-6">

        {/* ── Left: catalog cards ──────────────────────────────── */}
        <div className="lg:col-span-3 space-y-5">

          {/* Search + count */}
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <div className="relative flex-1 max-w-sm">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                className="input pl-9"
                placeholder="Search policies…"
                value={q}
                onChange={e => setQ(e.target.value)}
              />
            </div>
            <p className="text-slate-500 text-sm font-medium">{filtered.length} plans available</p>
          </div>

          {loading ? (
            <div className="flex items-center justify-center h-48">
              <div className="w-10 h-10 rounded-full border-4 border-primary/30 border-t-primary animate-spin" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16 text-slate-400">
              <p className="text-3xl mb-2">🔍</p>
              <p>No policies match your search.</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {filtered.map(p => (
                <CatalogCard key={p.id} policy={p} onQuote={() => navigate(`/catalog/${p.id}`)} />
              ))}
            </div>
          )}
        </div>

        {/* ── Right: coupon sidebar ────────────────────────────── */}
        <div className="space-y-4">
          <div className="card p-4 sticky top-5">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-sm flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg,#f57f00,#ffbb4d)' }}>
                <Tag size={15} className="text-white" />
              </div>
              <div>
                <h3 className="font-heading font-bold text-slate-900 text-sm">Available Coupons</h3>
                <p className="text-xs text-slate-400">Apply at quote checkout</p>
              </div>
            </div>

            {coupons.length === 0 ? (
              <p className="text-slate-400 text-xs text-center py-4">No coupons available.</p>
            ) : (
              <div className="space-y-2.5">
                {coupons.map(c => (
                  <CouponCard key={c.id} coupon={c} />
                ))}
              </div>
            )}

            <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-400 space-y-1">
              <p>• Coupons apply to monthly premium total</p>
              <p>• Bundle codes need 2+ policies in quote</p>
              <p>• One coupon per quote</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

/* ── Individual catalog card ──────────────────────────────────── */
function CatalogCard({ policy, onQuote }) {
  const [tier, setTier] = useState('standard');
  const meta = TYPE_META[policy.type] || {};

  const price = {
    basic: policy.basic_price,
    standard: policy.standard_price,
    premium: policy.premium_price,
  }[tier];

  const features = {
    basic: policy.basic_features || [],
    standard: policy.standard_features || [],
    premium: policy.premium_features || [],
  }[tier];

  return (
    <div className={`card flex flex-col ${policy.popular ? 'ring-2 ring-primary' : ''} relative`}>
      {policy.popular && (
        <div className="absolute -top-3 left-4 flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold text-white"
          style={{ background: 'linear-gradient(90deg,#f57f00,#ffbb4d)' }}>
          <Star size={10} fill="white" /> Most Popular
        </div>
      )}

      {/* Card header */}
      <div className="p-4 pb-3 border-b border-slate-100">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            {/* <span className="text-3xl">{policy.icon}</span> */}

            <span className="text-5xl">
              {policy.type === 'home' && '🏠'}
              {policy.type === 'auto' && '🚗'}
              {policy.type === 'life' && '❤️'}
              {policy.type === 'business' && '🏢'}
              {policy.type === 'renters' && '🏡'}
              {policy.type === 'travel' && '✈️'}
            </span>

            <div>
              <h3 className="font-heading font-bold text-slate-900 text-base leading-tight">{policy.sub_type}</h3>
              <span className={`badge border text-xs ${meta.color}`}>{meta.label}</span>
            </div>
          </div>
          <div className="text-right flex-shrink-0">
            <p className="text-xl font-heading font-bold text-primary">${Number(price).toFixed(0)}</p>
            <p className="text-xs text-slate-400">/month</p>
          </div>
        </div>
        <p className="text-xs text-slate-500 mt-2 line-clamp-2">{policy.tagline}</p>
      </div>

      {/* Tier selector */}
      <div className="px-4 pt-3">
        <div className="flex bg-slate-100 rounded-sm p-0.5 gap-0.5">
          {['basic','standard','premium'].map(t => (
            <button
              key={t}
              onClick={() => setTier(t)}
              className={`flex-1 py-1 text-xs font-bold rounded-[5px] transition-all capitalize
                ${tier === t ? 'bg-white text-primary shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Features list */}
      <div className="px-4 py-3 flex-1">
        <ul className="space-y-1.5">
          {(features || []).slice(0, 4).map((f, i) => (
            <li key={i} className="flex items-start gap-1.5 text-xs text-slate-600">
              <span className="text-green-500 mt-0.5 flex-shrink-0">✓</span>
              <span>{f}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* CTA */}
      <div className="px-4 pb-4">
        <button
          onClick={onQuote}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-sm text-sm font-bold text-white transition-all hover:scale-[1.02] active:scale-95"
          style={{ background: 'linear-gradient(90deg,#1235e1 0%,#5c91ff 50%,#1235e1 100%)', backgroundSize: '200% auto', animation: 'shimmer 2.5s linear infinite' }}
        >
          <Zap size={14} /> Get Quote
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}

/* ── Coupon card ──────────────────────────────────────────────── */
function CouponCard({ coupon }) {
  const [copied, setCopied] = useState(false);

  const copy = () => {
    navigator.clipboard.writeText(coupon.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="border border-dashed border-amber-300 bg-amber-50 rounded-sm p-3">
      <div className="flex items-center justify-between gap-2 mb-1">
        <button
          onClick={copy}
          className="font-mono font-bold text-sm text-amber-800 hover:text-amber-600 transition-colors"
          title="Click to copy"
        >
          {coupon.code}
        </button>
        <div className="flex items-center gap-1.5">
          <span className="text-lg font-heading font-bold text-accent">{coupon.discount_pct}%</span>
          <span className="text-xs text-slate-500">OFF</span>
        </div>
      </div>
      <p className="text-xs text-slate-600">{coupon.description}</p>
      {coupon.min_policies > 1 && (
        <p className="text-xs text-amber-600 mt-1 font-medium">Min. {coupon.min_policies} policies</p>
      )}
      <p className="text-xs text-slate-400 mt-1">
        Expires {new Date(coupon.valid_until).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}
      </p>
      {copied && (
        <p className="text-xs text-green-600 font-bold mt-1">✓ Copied!</p>
      )}
    </div>
  );
}
