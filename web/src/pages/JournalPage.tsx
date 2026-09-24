import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client';
import type { JournalEntry } from '@shared/types';

export default function JournalPage() {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const [deleting, setDeleting] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    api
      .getJournal()
      .then(setEntries)
      .catch(() => setEntries([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async () => {
    if (!content.trim()) return;
    setSaving(true);
    try {
      const prayer = await api.getTodayPrayer();
      const entry = await api.createJournal({
        prayerId: prayer.id,
        content: content.trim(),
      });
      setEntries((prev) => [entry, ...prev]);
      setContent('');
    } finally {
      setSaving(false);
    }
  };

  const startEditing = (entry: JournalEntry) => {
    setEditingId(entry.id);
    setEditContent(entry.content);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditContent('');
  };

  const saveEdit = async (id: string) => {
    if (!editContent.trim()) return;
    try {
      const updated = await api.updateJournal(id, { content: editContent.trim() });
      setEntries((prev) => prev.map((e) => (e.id === id ? updated : e)));
      cancelEditing();
    } catch {
      alert('Failed to update entry');
    }
  };

  const handleDelete = async (id: string) => {
    setDeleting(id);
    try {
      await api.deleteJournal(id);
      setEntries((prev) => prev.filter((e) => e.id !== id));
      setConfirmDeleteId(null);
    } catch {
      alert('Failed to delete entry');
    } finally {
      setDeleting(null);
    }
  };

  return (
    <>
      <header className="page-header" style={{ marginBottom: '1.5rem' }}>
        <h1>Journal</h1>
        <p>Capture what God is speaking to your heart</p>
      </header>

      <div className="card" style={{ marginBottom: '2rem' }}>
        <textarea
          className="textarea"
          placeholder="Write your reflection..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
        <button
          className="btn btn-primary"
          onClick={handleSave}
          disabled={saving || !content.trim()}
          style={{ marginTop: '1rem' }}
        >
          {saving ? 'Saving...' : 'Save Reflection'}
        </button>
      </div>

      {entries.length > 0 && (
        <h2
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: '1.25rem',
            marginBottom: '1rem',
          }}
        >
          Past Reflections
        </h2>
      )}

      {loading && entries.length === 0 ? (
        <div className="loading">Loading...</div>
      ) : entries.length === 0 ? (
        <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
          No reflections yet. Start writing above.
        </p>
      ) : (
        entries.map((entry) => (
          <div key={entry.id} className="card journal-entry">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '0.5rem',
              }}
            >
              <p className="entry-date" style={{ margin: 0 }}>{entry.date}</p>
              {editingId !== entry.id && confirmDeleteId !== entry.id && (
                <div style={{ display: 'flex', gap: '0.25rem' }}>
                  <button
                    className="btn-icon"
                    title="Edit"
                    onClick={() => startEditing(entry)}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                    </svg>
                  </button>
                  <button
                    className="btn-icon btn-icon-danger"
                    title="Delete"
                    onClick={() => setConfirmDeleteId(entry.id)}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="3 6 5 6 21 6" />
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                    </svg>
                  </button>
                </div>
              )}
              {confirmDeleteId === entry.id && (
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Delete this reflection?</span>
                  <button
                    className="btn btn-primary"
                    style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                    onClick={() => handleDelete(entry.id)}
                    disabled={deleting === entry.id}
                  >
                    {deleting === entry.id ? 'Deleting...' : 'Yes'}
                  </button>
                  <button
                    className="btn"
                    style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                    onClick={() => setConfirmDeleteId(null)}
                    disabled={deleting === entry.id}
                  >
                    No
                  </button>
                </div>
              )}
            </div>
            {editingId === entry.id ? (
              <div>
                <textarea
                  className="textarea"
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                />
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem' }}>
                  <button
                    className="btn btn-primary"
                    onClick={() => saveEdit(entry.id)}
                    disabled={!editContent.trim()}
                  >
                    Save
                  </button>
                  <button className="btn" onClick={cancelEditing}>
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <p style={{ whiteSpace: 'pre-wrap' }}>{entry.content}</p>
            )}
          </div>
        ))
      )}
    </>
  );
}
