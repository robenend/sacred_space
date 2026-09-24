import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await login(email, password);
    } catch {
      setError('Invalid email or password');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '4rem auto' }}>
      <header className="page-header" style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <h1>Sacred Space</h1>
        <p>Sign in to continue</p>
      </header>

      <form onSubmit={handleSubmit}>
        <div className="card">
          <input
            className="search-field"
            style={{ width: '100%', marginBottom: '0.75rem' }}
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            className="search-field"
            style={{ width: '100%', marginBottom: '1rem' }}
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {error && <p style={{ color: '#dc2626', fontSize: '0.875rem', marginBottom: '0.75rem' }}>{error}</p>}
          <button className="btn btn-primary" style={{ width: '100%' }} disabled={busy || !email || !password}>
            {busy ? 'Please wait...' : 'Sign In'}
          </button>
        </div>
      </form>
    </div>
  );
}
