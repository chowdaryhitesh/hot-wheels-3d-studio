import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Bookmark, CarFront, Home, Info, Menu, X } from 'lucide-react';
import { useStudioStore } from '../../store/useStudioStore';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/studio', label: 'Customize', icon: CarFront, end: false },
  { to: '/designs', label: 'My Designs', icon: Bookmark, end: false },
  { to: '/about', label: 'About', icon: Info, end: false },
];

export const BrandLogo: React.FC = () => (
  <span className="inline-flex items-center gap-2.5">
    <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#e6192e]/50 bg-gradient-to-br from-[#e6192e] to-[#7d0a16] shadow-lg shadow-[#e6192e]/20">
      <svg viewBox="0 0 32 32" className="h-5 w-5" fill="none" aria-hidden="true">
        <path d="M4 21L9 11H19L23 16H28V21H4Z" fill="#fff" />
        <circle cx="10.5" cy="21.5" r="3.4" fill="#0d0e13" stroke="#e5e7eb" strokeWidth="1.8" />
        <circle cx="22.5" cy="21.5" r="3.4" fill="#0d0e13" stroke="#e5e7eb" strokeWidth="1.8" />
        <path d="M2 14.5H7M1 18H5.5" stroke="#ffd21f" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </span>
    <span className="leading-none">
      <span className="block font-display text-lg font-bold tracking-wider text-white">
        HOT WHEELS <span className="text-[#ff2a3c]">3D</span>
      </span>
      <span className="block text-[10px] font-medium tracking-[0.22em] text-zinc-400 uppercase">
        Die-Cast Studio
      </span>
    </span>
  </span>
);

export const Navbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const savedCount = useStudioStore((s) => s.savedDesigns.length);
  const location = useLocation();
  const isStudio = location.pathname === '/studio';

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#090a0f]/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1680px] items-center justify-between px-4 sm:px-6">
        <NavLink
          to="/"
          onClick={() => setMobileOpen(false)}
          className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e6192e] rounded-lg"
        >
          <BrandLogo />
        </NavLink>

        {/* Desktop nav */}
        <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                  isActive
                    ? 'bg-[#e6192e]/15 text-white ring-1 ring-[#e6192e]/40'
                    : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-100'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
              {to === '/designs' && savedCount > 0 && (
                <span className="ml-0.5 rounded-full bg-[#e6192e] px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">
                  {savedCount}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        {!isStudio && (
          <div className="hidden items-center gap-3 md:flex">
            <NavLink
              to="/studio"
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#e6192e] to-[#bf1224] px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-[#e6192e]/25 transition hover:from-[#ff2a3c] hover:to-[#d91628]"
            >
              <CarFront className="h-4 w-4" />
              Launch Studio
            </NavLink>
          </div>
        )}

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-zinc-200 transition hover:bg-white/10 md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-white/10 bg-[#0d0f15] px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-[#e6192e]/15 text-white ring-1 ring-[#e6192e]/40'
                      : 'text-zinc-300 hover:bg-white/5'
                  }`
                }
              >
                <span className="inline-flex items-center gap-2.5">
                  <Icon className="h-4 w-4" />
                  {label}
                </span>
                {to === '/designs' && savedCount > 0 && (
                  <span className="rounded-full bg-[#e6192e] px-2 py-0.5 text-xs font-bold text-white">
                    {savedCount}
                  </span>
                )}
              </NavLink>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
};
