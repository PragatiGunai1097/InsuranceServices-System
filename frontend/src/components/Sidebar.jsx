import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Users, FileText, AlertCircle,
  UserCheck, Shield, BookOpen, Tag, X
} from 'lucide-react';

const links = [
  { to: '/',        icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/customers',icon: Users,          label: 'Customers' },
  { to: '/policies', icon: FileText,       label: 'Policies'  },
  { to: '/claims',   icon: AlertCircle,    label: 'Claims'    },
  { to: '/agents',   icon: UserCheck,      label: 'Agents'    },
];

const catalogLinks = [
  { to: '/catalog', icon: BookOpen, label: 'Policy Catalog' },
];

export default function Sidebar({ open, onClose }) {
  return (
    <>
      {open && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`
          fixed top-0 left-0 h-full w-64 z-50 flex flex-col
          transition-transform duration-300
          lg:translate-x-0 lg:static lg:z-auto
          ${open ? 'translate-x-0' : '-translate-x-full'}
        `}
        style={{ background: 'linear-gradient(180deg,#0f172a 0%,#1e293b 100%)' }}
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-5 py-5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-sm flex items-center justify-center text-white font-heading font-bold text-lg shadow"
              style={{ background: 'linear-gradient(90deg,#1235e1,#5c91ff)' }}
            >S</div>
            <div>
              <p className="font-heading text-white font-bold text-base leading-none">SecureGuard</p>
              <p className="text-slate-400 text-xs mt-0.5">Insurance Portal</p>
            </div>
          </div>
          <button onClick={onClose} className="lg:hidden text-slate-400 hover:text-white transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 overflow-y-auto">
          <p className="px-5 pb-2 text-[10px] font-bold uppercase tracking-widest text-slate-500">
            Management
          </p>
          {links.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={onClose}
              className={({ isActive }) => `
                flex items-center gap-3 mx-3 px-3 py-2.5 rounded-sm text-sm font-medium
                transition-all duration-200 mb-0.5
                ${isActive
                  ? 'text-white bg-primary/60 border-l-[3px] border-accent pl-[9px]'
                  : 'text-slate-400 hover:text-white hover:bg-white/8'}
              `}
            >
              <Icon size={17} className="flex-shrink-0" />
              {label}
            </NavLink>
          ))}

          <p className="px-5 pt-4 pb-2 text-[10px] font-bold uppercase tracking-widest text-slate-500">
            Customer Tools
          </p>
          {catalogLinks.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) => `
                flex items-center gap-3 mx-3 px-3 py-2.5 rounded-sm text-sm font-medium
                transition-all duration-200 mb-0.5
                ${isActive
                  ? 'text-white bg-primary/60 border-l-[3px] border-accent pl-[9px]'
                  : 'text-slate-400 hover:text-white hover:bg-white/8'}
              `}
            >
              <Icon size={17} className="flex-shrink-0" />
              {label}
            </NavLink>
          ))}

          {/* Coupon badge */}
          <div className="mx-3 mt-2 p-3 bg-accent/10 border border-accent/20 rounded-sm">
            <div className="flex items-center gap-2">
              <Tag size={14} className="text-accent" />
              <p className="text-xs font-bold text-accent">Discount Coupons</p>
            </div>
            <p className="text-slate-400 text-xs mt-1">Available in Policy Catalog</p>
          </div>
        </nav>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-white/10">
          <div className="flex items-center gap-2 text-slate-400">
            {/* <Shield size={14} />
            <span className="text-xs">SecureGuard v2.0</span> */}
          </div>
          
        </div>
      </aside>
    </>
  );
}
