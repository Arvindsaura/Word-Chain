'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminLogin() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const res = await fetch('/api/admin/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });

    setLoading(false);

    if (res.ok) {
      router.refresh();
    } else {
      setError('Invalid password');
    }
  };

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-5 font-montserrat">
      <div className="w-full max-w-[400px] bg-dark border border-white/10 rounded-2xl p-8">
        <h1 className="text-2xl font-black text-white uppercase tracking-widest mb-6 text-center">
          Admin Login
        </h1>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Secure Password..."
            className="w-full bg-black/50 border border-white/20 rounded-xl px-5 py-4 text-white focus:outline-none focus:border-cardPurple transition-colors"
          />
          {error && <p className="text-cardRed text-xs font-bold uppercase">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-cardPurple text-white font-black py-4 rounded-xl uppercase tracking-widest hover:opacity-90 active:scale-95 transition-all"
          >
            {loading ? 'Authenticating...' : 'Access Dashboard'}
          </button>
        </form>
      </div>
    </div>
  );
}
