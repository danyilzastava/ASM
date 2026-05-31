import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { ScanLine } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await base44.auth.loginViaEmailPassword(email, password);
      window.location.href = '/';
    } catch (err) {
      setError('Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-wms-bg flex flex-col items-center justify-center px-6">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="flex flex-col items-center mb-10">
          <div className="w-12 h-12 bg-wms-surface border border-wms-border rounded-sm flex items-center justify-center mb-4">
            <ScanLine size={22} className="text-wms-blue" strokeWidth={1.5} />
          </div>
          <div className="text-[11px] uppercase tracking-[0.2em] text-wms-dim font-medium">WMS Scanner</div>
          <div className="text-[10px] text-wms-faint mt-0.5">v2.1 · Warehouse Management</div>
        </div>

        {/* Form */}
        <form onSubmit={handleLogin} className="space-y-3">
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-wms-dim mb-1.5">Operator ID / Email</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="operator@warehouse.com"
              className="w-full bg-wms-surface border border-wms-border text-wms-text text-[14px] px-3 py-3 rounded-sm outline-none focus:border-wms-blue transition-colors placeholder:text-wms-faint"
              required
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-wms-dim mb-1.5">Password</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-wms-surface border border-wms-border text-wms-text text-[14px] px-3 py-3 rounded-sm outline-none focus:border-wms-blue transition-colors placeholder:text-wms-faint"
              required
            />
          </div>

          {error && (
            <div className="text-[12px] text-wms-red px-3 py-2 bg-wms-elevated border border-wms-border rounded-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-wms-blue text-white text-[13px] font-semibold uppercase tracking-wider rounded-sm disabled:opacity-50 transition-colors active:bg-wms-blue-dim mt-2"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-8 text-center text-[11px] text-wms-faint">
          Contact your supervisor to reset credentials
        </div>
      </div>
    </div>
  );
}