import { useEffect, useState } from 'react';
import { Star, Mail, Phone, MapPin } from 'lucide-react';
import { api } from '../api';

export default function Agents() {
  const [agents,  setAgents]  = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getAgents().then(setAgents).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-10 h-10 rounded-full border-4 border-primary/30 border-t-primary animate-spin" />
    </div>
  );

  return (
    <div className="page-fade space-y-5">
      <div>
        <h1 className="font-heading text-2xl font-bold text-slate-900">Agents</h1>
        <p className="text-slate-500 text-sm">{agents.length} licensed agents</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {agents.map(a => (
          <div
            key={a.id}
            className="card p-5 hover:shadow-card-hover transition-all hover:-translate-y-1"
          >
            {/* Agent header */}
            <div className="flex items-center gap-4 mb-4">
              <div
                className="w-14 h-14 rounded-full flex items-center justify-center text-white text-xl font-bold flex-shrink-0"
                style={{ background: a.avatar_color }}
              >{a.avatar}</div>
              <div>
                <h2 className="font-heading font-bold text-slate-900">{a.name}</h2>
                <p className="text-xs text-slate-500">{a.specialization}</p>
                <div className="flex items-center gap-0.5 mt-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      size={12}
                      className={i < Math.floor(a.rating) ? 'text-yellow-400 fill-yellow-400' : 'text-slate-200 fill-slate-200'}
                    />
                  ))}
                  <span className="text-xs text-slate-500 ml-1">{a.rating}</span>
                </div>
              </div>
            </div>

            {/* Contact */}
            <div className="space-y-2 mb-4 text-sm">
              <a href={`mailto:${a.email}`} className="flex items-center gap-2 text-slate-600 hover:text-primary transition-colors">
                <Mail size={13} className="text-primary flex-shrink-0" /> {a.email}
              </a>
              <div className="flex items-center gap-2 text-slate-600">
                <Phone size={13} className="text-primary flex-shrink-0" /> {a.phone}
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <MapPin size={13} className="text-primary flex-shrink-0" /> {a.region}
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-3">
              <div className="text-center p-2.5 bg-blue-50 rounded-sm">
                <p className="text-xl font-heading font-bold text-primary">{a.policy_count}</p>
                <p className="text-xs text-slate-500">Active Policies</p>
              </div>
              <div className="text-center p-2.5 bg-orange-50 rounded-sm">
                <p className="text-xl font-heading font-bold text-accent">{a.active_claims}</p>
                <p className="text-xs text-slate-500">Open Claims</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
