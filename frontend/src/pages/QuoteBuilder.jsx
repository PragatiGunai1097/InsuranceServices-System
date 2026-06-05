import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Tag, CheckCircle, Trash2 } from 'lucide-react';
import { api } from '../api';

const TIER_DESC = {
  basic:    'Essential protection at the lowest price.',
  standard: 'Most popular — balanced coverage and value.',
  premium:  'Maximum protection with all benefits included.',
};

export default function QuoteBuilder() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [policy,   setPolicy]   = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [tier,     setTier]     = useState('standard');

  // Quote cart (multiple policies)
  const [cart,     setCart]     = useState([]);

  // Coupon
  const [couponCode,   setCouponCode]   = useState('');
  const [couponResult, setCouponResult] = useState(null);
  const [couponError,  setCouponError]  = useState('');
  const [validating,   setValidating]   = useState(false);

  // Available coupons sidebar
  const [coupons,  setCoupons]  = useState([]);

  // Success state
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([api.getCatalogItem(id), api.getCoupons()])
      .then(([pol, coup]) => { setPolicy(pol); setCoupons(coup); })
      .catch(() => navigate('/catalog'))
      .finally(() => setLoading(false));
  }, [id]);

  /* ── Cart helpers ─────────────────────────────────────────── */
  const addToCart = () => {
    const exists = cart.find(i => i.id === policy.id && i.tier === tier);
    if (exists) return;
    setCart(prev => [...prev, {
      id:       policy.id,
      name:     policy.sub_type,
      type:     policy.type,
      icon:     policy.icon,
      tier,
      price:    Number(policy[`${tier}_price`]),
    }]);
  };

  const removeFromCart = (id, t) =>
    setCart(prev => prev.filter(i => !(i.id === id && i.tier === t)));

  /* ── Coupon ──────────────────────────────────────────────── */
  const validateCoupon = async () => {
    if (!couponCode.trim()) return;
    setValidating(true); setCouponError(''); setCouponResult(null);
    try {
      const res = await api.validateCoupon({ code: couponCode, policy_count: cart.length || 1 });
      if (res.valid) setCouponResult(res);
      else            setCouponError(res.message);
    } catch (e) { setCouponError(e.message); }
    finally { setValidating(false); }
  };

  const removeCoupon = () => { setCouponResult(null); setCouponCode(''); setCouponError(''); };

  const applyCoupon = (code) => {
    setCouponCode(code);
    setCouponError('');
    setCouponResult(null);
  };

  /* ── Totals ──────────────────────────────────────────────── */
  const subtotal = cart.reduce((s, i) => s + i.price, 0);
  const discount = couponResult ? Math.round(subtotal * couponResult.discount_pct / 100) : 0;
  const total    = subtotal - discount;

  /* ── Submit quote ────────────────────────────────────────── */
  const submitQuote = async () => {
    if (!cart.length) return;
    setSubmitting(true);
    if (couponResult) await api.redeemCoupon({ code: couponResult.code }).catch(() => {});
    setTimeout(() => { setSubmitting(false); setSubmitted(true); }, 1800);
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-10 h-10 rounded-full border-4 border-primary/30 border-t-primary animate-spin" />
    </div>
  );
  if (!policy) return null;

  const currentPrice    = Number(policy[`${tier}_price`]);
  const currentFeatures = policy[`${tier}_features`] || [];

  /* ── Success screen ──────────────────────────────────────── */
  if (submitted) return (
    <div className="page-fade flex items-center justify-center min-h-[60vh]">
      <div className="text-center max-w-md">
        <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
          <CheckCircle size={40} className="text-green-500" />
        </div>
        <h1 className="font-heading text-2xl font-bold text-slate-900 mb-2">Quote Submitted!</h1>
        <p className="text-slate-500 mb-2">
          Your insurance quote has been submitted. An agent will contact you within 24 hours.
        </p>
        <div className="card p-4 text-left mb-5 space-y-2">
          {cart.map(i => (
            <div key={i.id+i.tier} className="flex justify-between text-sm">
              <span>{i.icon} {i.name} <span className="text-slate-400 capitalize">({i.tier})</span></span>
              <span className="font-bold">${i.price}/mo</span>
            </div>
          ))}
          {discount > 0 && (
            <div className="flex justify-between text-sm text-green-600 font-bold border-t pt-2">
              <span>Coupon ({couponResult.code})</span>
              <span>-${discount}</span>
            </div>
          )}
          <div className="flex justify-between font-bold border-t pt-2">
            <span>Total/month</span>
            <span className="text-primary">${total}</span>
          </div>
        </div>
        <button onClick={() => navigate('/catalog')} className="btn-blue">
          ← Back to Catalog
        </button>
      </div>
    </div>
  );

  return (
    <div className="page-fade space-y-5">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-primary transition-colors">
        <ArrowLeft size={15} /> Back to Catalog
      </button>

      {/* ── Hero ───────────────────────────────────────────────── */}
      <div
        className="rounded-lg p-6 text-white"
        style={{ background: 'linear-gradient(135deg,#0f172a 0%,#1235e1 60%,#16278d 100%)' }}
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          {/* <span className="text-5xl">{policy.icon}</span> */}

  <span className="text-5xl">
              {policy.type === 'home' && '🏠'}
              {policy.type === 'auto' && '🚗'}
              {policy.type === 'life' && '❤️'}
              {policy.type === 'business' && '🏢'}
              {policy.type === 'renters' && '🏡'}
              {policy.type === 'travel' && '✈️'}
            </span>

          <div className="flex-1">
            <h1 className="font-heading text-2xl font-bold">{policy.sub_type}</h1>
            <p className="text-blue-200 text-sm capitalize mt-0.5">{policy.type} Insurance</p>
            <p className="text-blue-100 text-sm mt-2">{policy.description}</p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-heading font-bold">${currentPrice}<span className="text-blue-300 text-sm font-normal">/mo</span></p>
            <p className="text-blue-200 text-xs capitalize">{tier} coverage</p>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-5">

        {/* ── Left: tier selector + features ─────────────────── */}
        <div className="lg:col-span-2 space-y-4">

          {/* Tier cards */}
          <div className="card p-5">
            <h2 className="font-heading font-bold text-slate-900 mb-4">Choose Coverage Level</h2>
            <div className="grid sm:grid-cols-3 gap-3">
              {['basic','standard','premium'].map(t => {
                const price = Number(policy[`${t}_price`]);
                return (
                  <button
                    key={t}
                    onClick={() => setTier(t)}
                    className={`p-4 rounded-lg border-2 text-left transition-all
                      ${tier === t
                        ? 'border-primary bg-blue-50 scale-[1.02]'
                        : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'}`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <p className="font-bold capitalize text-sm text-slate-900">{t}</p>
                      {t === 'standard' && (
                        <span className="text-xs bg-accent text-white px-1.5 py-0.5 rounded-full font-bold">Popular</span>
                      )}
                    </div>
                    <p className="text-xl font-heading font-bold text-primary">${price}<span className="text-xs text-slate-400 font-normal">/mo</span></p>
                    <p className="text-xs text-slate-500 mt-1">{TIER_DESC[t]}</p>
                    {tier === t && <p className="text-xs text-primary font-bold mt-2">✓ Selected</p>}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Features */}
          <div className="card p-5">
            <h2 className="font-heading font-bold text-slate-900 mb-4 capitalize">
              {tier} Coverage Includes
            </h2>
            <div className="grid sm:grid-cols-2 gap-2">
              {currentFeatures.map((f, i) => (
                <div key={i} className="flex items-start gap-2 p-2.5 bg-green-50 rounded-sm border border-green-100">
                  <span className="text-green-500 font-bold text-sm flex-shrink-0">✓</span>
                  <span className="text-sm text-slate-700">{f}</span>
                </div>
              ))}
            </div>
          </div>

          {/* All tiers comparison */}
          <div className="card p-5">
            <h2 className="font-heading font-bold text-slate-900 mb-3">Compare All Tiers</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b-2 border-slate-100">
                    <th className="text-left py-2 text-slate-500 font-medium w-1/2">Feature</th>
                    {['basic','standard','premium'].map(t => (
                      <th key={t} className={`py-2 text-center capitalize font-bold ${tier===t?'text-primary':' text-slate-600'}`}>{t}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(policy.premium_features || []).map((_, i) => (
                    <tr key={i} className="border-b border-slate-50">
                      <td className="py-2 text-slate-600">{(policy.premium_features||[])[i]?.split(' ').slice(0,3).join(' ')}…</td>
                      <td className="py-2 text-center text-slate-400">{i < (policy.basic_features||[]).length    ? '✓' : '—'}</td>
                      <td className="py-2 text-center text-slate-600">{i < (policy.standard_features||[]).length ? '✓' : '—'}</td>
                      <td className="py-2 text-center text-green-600 font-bold">✓</td>
                    </tr>
                  ))}
                  <tr className="bg-slate-50 font-bold">
                    <td className="py-2 text-slate-700">Monthly Premium</td>
                    <td className="py-2 text-center text-slate-700">${Number(policy.basic_price).toFixed(0)}</td>
                    <td className="py-2 text-center text-primary">${Number(policy.standard_price).toFixed(0)}</td>
                    <td className="py-2 text-center text-slate-900">${Number(policy.premium_price).toFixed(0)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* ── Right: quote cart + coupon ──────────────────────── */}
        <div className="space-y-4">

          {/* Add to quote */}
          <div className="card p-5">
            <h2 className="font-heading font-bold text-slate-900 mb-3">Your Quote</h2>

            <button
              onClick={addToCart}
              disabled={cart.some(i => i.id === policy.id && i.tier === tier)}
              className={`w-full py-2.5 rounded-sm text-sm font-bold text-white transition-all mb-4
                ${cart.some(i => i.id === policy.id && i.tier === tier)
                  ? 'bg-slate-300 cursor-not-allowed'
                  : 'bg-[length:200%_auto] animate-shimmer hover:scale-[1.02]'}`}
              style={!cart.some(i => i.id === policy.id && i.tier === tier)
                ? { backgroundImage: 'linear-gradient(90deg,#f57f00 0%,#ffbb4d 40%,#f57f00 60%,#d65f00 100%)' }
                : {}}
            >
              {cart.some(i => i.id === policy.id && i.tier === tier)
                ? '✓ Added to Quote'
                : `+ Add ${tier} to Quote — $${currentPrice}/mo`}
            </button>

            {/* Cart items */}
            {cart.length === 0 ? (
              <p className="text-slate-400 text-xs text-center py-4">No policies added yet.</p>
            ) : (
              <div className="space-y-2 mb-4">
                {cart.map(item => (
                  <div key={item.id+item.tier} className="flex items-center justify-between bg-slate-50 rounded-sm p-2.5">
                    <div className="flex items-center gap-2">
                      {/* <span>{item.icon}</span> */}
                      
                        <span className="text-5xl">
              {item.type === 'home' && '🏠'}
              {item.type === 'auto' && '🚗'}
              {item.type === 'life' && '❤️'}
              {item.type === 'business' && '🏢'}
              {item.type === 'renters' && '🏡'}
              {item.type === 'travel' && '✈️'}
            </span>
            
                      <div>
                        <p className="text-xs font-bold text-slate-900">{item.name}</p>
                        <p className="text-xs text-slate-400 capitalize">{item.tier}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-primary">${item.price}/mo</span>
                      <button onClick={() => removeFromCart(item.id, item.tier)} className="text-red-400 hover:text-red-600">
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Totals */}
            {cart.length > 0 && (
              <div className="border-t border-slate-100 pt-3 space-y-1.5 text-sm">
                <div className="flex justify-between text-slate-500">
                  <span>Subtotal</span><span>${subtotal}/mo</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-green-600 font-bold">
                    <span>Discount ({couponResult.discount_pct}%)</span>
                    <span>-${discount}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-slate-900 text-base border-t border-slate-100 pt-2">
                  <span>Total/month</span>
                  <span className="text-primary">${total}</span>
                </div>
              </div>
            )}
          </div>

          {/* Coupon box */}
          <div className="card p-5">
            <div className="flex items-center gap-2 mb-3">
              <Tag size={15} className="text-accent" />
              <h2 className="font-heading font-bold text-slate-900">Coupon Code</h2>
            </div>

            {couponResult ? (
              <div className="bg-green-50 border border-green-200 rounded-sm p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-bold text-green-700 text-sm">{couponResult.code}</p>
                    <p className="text-green-600 text-xs">{couponResult.description}</p>
                  </div>
                  <button onClick={removeCoupon} className="text-red-400 hover:text-red-600">
                    <Trash2 size={14} />
                  </button>
                </div>
                <p className="text-green-600 font-bold text-sm mt-1">
                  ✅ {couponResult.discount_pct}% off applied!
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex gap-2">
                  <input
                    className="input flex-1 uppercase placeholder:normal-case"
                    placeholder="Enter code…"
                    value={couponCode}
                    onChange={e => { setCouponCode(e.target.value.toUpperCase()); setCouponError(''); }}
                    onKeyDown={e => e.key === 'Enter' && validateCoupon()}
                  />
                  <button
                    onClick={validateCoupon}
                    disabled={validating || !couponCode}
                    className="btn-blue px-3 py-2 text-xs"
                  >
                    {validating ? '…' : 'Apply'}
                  </button>
                </div>
                {couponError && <p className="text-red-500 text-xs">{couponError}</p>}
              </div>
            )}

            {/* Quick-apply coupons */}
            {!couponResult && coupons.length > 0 && (
              <div className="mt-3">
                <p className="text-xs text-slate-400 mb-2">Quick apply:</p>
                <div className="flex flex-wrap gap-1.5">
                  {coupons.slice(0, 5).map(c => (
                    <button
                      key={c.id}
                      onClick={() => applyCoupon(c.code)}
                      className="text-xs font-mono font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded hover:bg-amber-100 transition-colors"
                    >
                      {c.code}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Submit */}
          {cart.length > 0 && (
            <button
              onClick={submitQuote}
              disabled={submitting}
              className="w-full py-3 rounded-sm text-sm font-bold text-white transition-all hover:scale-[1.02]"
              style={{ background: 'linear-gradient(135deg,#16a34a,#22c55e)' }}
            >
              {submitting ? '⏳ Processing…' : `✅ Submit Quote — $${total}/mo`}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
