import { useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { Menu, Bell, Phone } from 'lucide-react';
import Sidebar from './Sidebar';

const breadcrumbMap = {
  '/':           ['Dashboard'],
  '/customers':  ['Customers'],
  '/policies':   ['Policies'],
  '/claims':     ['Claims'],
  '/agents':     ['Agents'],
};

export default function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { pathname } = useLocation();

  const crumbs = breadcrumbMap[pathname] ||
    pathname.split('/').filter(Boolean).map((s, i, arr) =>
      i === arr.length - 1 ? (s.length === 10 ? 'Detail' : s) : s
    );

  return (
    <div className="flex h-screen overflow-hidden bg-slate-100 font-body">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className="bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between shadow-sm flex-shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-sm hover:bg-slate-100 text-slate-600 transition-colors"
            >
              <Menu size={18} />
            </button>
            {/* Breadcrumb */}
            <nav className="flex items-center gap-1 text-sm">
              <Link to="/" className="text-slate-400 hover:text-primary transition-colors">Home</Link>
              {crumbs.map((c, i) => (
                <span key={i} className="flex items-center gap-1">
                  <span className="text-slate-300">/</span>
                  <span className={i === crumbs.length - 1 ? 'text-slate-700 font-semibold' : 'text-slate-400'}>
                    {c.charAt(0).toUpperCase() + c.slice(1)}
                  </span>
                </span>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="tel:18007328731"
              className="hidden sm:flex items-center gap-1.5 text-xs text-slate-500 hover:text-primary transition-colors"
            >
              <Phone size={13} />
              <span className="text-primary font-bold">1-800-SECURE</span>
            </a>
            <button className="relative p-2 rounded-sm hover:bg-slate-100 text-slate-500 transition-colors">
              <Bell size={16} />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-accent rounded-full" />
            </button>
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold"
              style={{ background: 'linear-gradient(135deg,#1235e1,#5c91ff)' }}
            >
              A
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-5">
          <div className="max-w-screen-xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
