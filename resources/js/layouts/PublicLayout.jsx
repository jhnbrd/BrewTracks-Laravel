// ─── Public Layout ────────────────────────────────────────────────────────
// Shell for the landing page and onboarding flow.

import { Outlet, Link, useNavigate } from 'react-router-dom';
import { Coffee, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../components/ui/index';
import { useAuthStore, SYSTEM_ROLES } from '../store/useAuthStore';

export const PublicLayout = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated, switchRole } = useAuthStore();
  const navigate = useNavigate();

  const handleTryDemo = () => {
    switchRole(SYSTEM_ROLES.TENANT_OWNER);
    navigate('/app/dashboard');
  };

  const handleLogin = () => {
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 glass-dark border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl brand-gradient flex items-center justify-center">
                <Coffee className="w-4 h-4 text-white" />
              </div>
              <span className="text-lg font-bold text-white">BrewTracks</span>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-6 text-sm text-slate-400">
              <a href="#features" className="hover:text-white transition-colors">Features</a>
              <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
              <a href="#contact" className="hover:text-white transition-colors">Contact</a>
            </div>

            {/* CTA */}
            <div className="hidden md:flex items-center gap-3">
              <button
                onClick={handleLogin}
                className="text-sm text-slate-400 hover:text-white transition-colors px-3 py-2"
              >
                Sign In
              </button>
              <Button variant="brand" size="sm" onClick={handleTryDemo}>
                Try Demo Free
              </Button>
            </div>

            {/* Mobile burger */}
            <button
              className="md:hidden text-slate-400 hover:text-white p-2"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-slate-800 bg-slate-900 px-4 py-4 space-y-3 animate-fade-in">
            <a href="#features" className="block text-sm text-slate-400 hover:text-white py-2">Features</a>
            <a href="#pricing" className="block text-sm text-slate-400 hover:text-white py-2">Pricing</a>
            <a href="#contact" className="block text-sm text-slate-400 hover:text-white py-2">Contact</a>
            <Button variant="brand" size="sm" fullWidth onClick={handleTryDemo}>Try Demo Free</Button>
          </div>
        )}
      </nav>

      {/* Page Content */}
      <main>
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-8 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Coffee className="w-4 h-4 text-[var(--color-primary)]" />
            <span className="text-sm text-slate-500">BrewTracks © 2026. Built for Philippine cafes.</span>
          </div>
          <div className="flex items-center gap-4 text-xs text-slate-600">
            <a href="https://cafe.jhnbrd.com" className="hover:text-slate-400 transition-colors">cafe.jhnbrd.com</a>
            <span>Secured by Cloudflare</span>
            <span>Powered by .NET 8 + React</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
