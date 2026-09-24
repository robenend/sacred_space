import { useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [saving, setSaving] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [changingPw, setChangingPw] = useState(false);
  const [pwMsg, setPwMsg] = useState('');

  const handleSaveName = async () => {
    if (!name.trim()) return;
    setSaving(true);
    try {
      await api.updateProfile({ name: name.trim() });
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword) return;
    setChangingPw(true);
    setPwMsg('');
    try {
      await api.changePassword({ currentPassword, newPassword });
      setPwMsg('Password changed successfully');
      setCurrentPassword('');
      setNewPassword('');
    } catch {
      setPwMsg('Failed to change password');
    } finally {
      setChangingPw(false);
    }
  };

  if (!user) return null;

  return (
    <>
      <header className="page-header" style={{ marginBottom: '1.5rem' }}>
        <h1>Peace, {user.name}</h1>
        <p>Your sacred space journey</p>
      </header>

      <div className="stats">
        <div className="card stat-card">
          <p className="stat-value">{user.streak}</p>
          <p className="stat-label">Day Streak</p>
        </div>
        <div className="card stat-card">
          <p className="stat-value">{user.totalSessions}</p>
          <p className="stat-label">Sessions</p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <p className="entry-date" style={{ marginBottom: '0.5rem' }}>Display Name</p>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <input
            className="search-field"
            style={{ flex: 1 }}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <button className="btn btn-primary" style={{ padding: '0.4rem 1rem', fontSize: '0.85rem' }} onClick={handleSaveName} disabled={saving}>
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <p className="entry-date" style={{ marginBottom: '0.5rem' }}>Change Password</p>
        <input
          className="search-field"
          style={{ width: '100%', marginBottom: '0.5rem' }}
          type="password"
          placeholder="Current password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
        />
        <input
          className="search-field"
          style={{ width: '100%', marginBottom: '0.75rem' }}
          type="password"
          placeholder="New password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
        />
        {pwMsg && <p style={{ fontSize: '0.875rem', marginBottom: '0.5rem', color: pwMsg.includes('success') ? 'var(--primary)' : '#dc2626' }}>{pwMsg}</p>}
        <button className="btn btn-primary" style={{ padding: '0.4rem 1rem', fontSize: '0.85rem' }} onClick={handleChangePassword} disabled={changingPw || !currentPassword || !newPassword}>
          {changingPw ? 'Changing...' : 'Change Password'}
        </button>
      </div>

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <p className="entry-date" style={{ marginBottom: '0.25rem' }}>Daily Reminder</p>
        <p style={{ fontSize: '1.1rem', fontWeight: 600 }}>
          {user.preferredReminderTime ?? 'Not set'}
        </p>
      </div>

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.1rem', marginBottom: '0.5rem' }}>
          About Sacred Space
        </h2>
        <p style={{ color: 'var(--text-muted)', lineHeight: 1.6 }}>
          Inspired by Ignatian spirituality, Sacred Space guides you through six
          stages of prayer — helping you find God in the midst of daily life.
        </p>
      </div>

      <button className="btn" style={{ width: '100%', color: '#dc2626' }} onClick={logout}>
        Sign Out
      </button>
    </>
  );
}
