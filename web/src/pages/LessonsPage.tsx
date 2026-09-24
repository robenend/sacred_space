import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { highlightText, snippet } from '../utils/highlight';
import type { Course } from '@shared/types';

function formatDate(value: string) {
  return new Date(value).toLocaleDateString();
}

export default function LessonsPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [view, setView] = useState<'list' | 'grid'>('list');

  const [newTitle, setNewTitle] = useState('');
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const sentinelRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async (pageNum: number, q: string, append: boolean) => {
    if (pageNum === 1) setLoading(true);
    else setLoadingMore(true);
    try {
      const res = await api.getCourses({ page: pageNum, limit: 10, q: q || undefined });
      setCourses((prev) => append ? [...prev, ...res.data] : res.data);
      setTotalPages(res.totalPages);
      setPage(pageNum);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), 300);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    setCourses([]);
    setPage(1);
    load(1, debouncedQuery, false);
  }, [debouncedQuery, load]);

  useEffect(() => {
    if (!sentinelRef.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !loadingMore && page < totalPages) {
          load(page + 1, debouncedQuery, true);
        }
      },
      { rootMargin: '200px' },
    );
    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [page, totalPages, loadingMore, debouncedQuery, load]);

  const handleCreate = async () => {
    if (!newTitle.trim()) return;
    setSaving(true);
    try {
      const course = await api.createCourse({ title: newTitle.trim() });
      setCourses((prev) => [course, ...prev]);
      setNewTitle('');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (id: string) => {
    if (!editTitle.trim()) return;
    const updated = await api.updateCourse(id, { title: editTitle.trim() });
    setCourses((prev) => prev.map((c) => (c.id === id ? updated : c)));
    setEditingId(null);
  };

  const handleDelete = async (id: string) => {
    setDeleting(true);
    try {
      await api.deleteCourse(id);
      setCourses((prev) => prev.filter((c) => c.id !== id));
      setConfirmDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <header className="page-header" style={{ marginBottom: '1.5rem' }}>
        <h1>Lessons</h1>
        <p>Track your book studies, courses, and series</p>
      </header>

      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: '200px' }}>
          <input
            className="search-field"
            placeholder="Search courses and lessons..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div style={{ display: 'flex', gap: '0.25rem', alignItems: 'center' }}>
          <button
            className="btn-icon"
            title="List view"
            onClick={() => setView('list')}
            style={view === 'list' ? { background: 'var(--primary)', color: 'white' } : undefined}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" /><line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" />
            </svg>
          </button>
          <button
            className="btn-icon"
            title="Grid view"
            onClick={() => setView('grid')}
            style={view === 'grid' ? { background: 'var(--primary)', color: 'white' } : undefined}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="7" height="7" />
            </svg>
          </button>
        </div>
      </div>

      <div className="card" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <input
            className="textarea"
            style={{ flex: 1, resize: 'none', padding: '0.75rem' }}
            placeholder="New course title..."
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
          />
          <button
            className="btn btn-primary"
            onClick={handleCreate}
            disabled={saving || !newTitle.trim()}
          >
            {saving ? 'Adding...' : 'Add'}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="loading">Loading...</div>
      ) : courses.length === 0 ? (
        <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
          {debouncedQuery ? 'No matching courses.' : 'No courses yet. Add one above.'}
        </p>
      ) : (
        <div style={view === 'grid' ? { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' } : undefined}>
          {courses.map((course) => (
            <div key={course.id} className="card journal-entry">
              {view === 'list' ? (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    {editingId === course.id ? (
                      <div style={{ flex: 1, display: 'flex', gap: '0.5rem' }}>
                        <input
                          className="textarea"
                          style={{ flex: 1, resize: 'none', padding: '0.5rem' }}
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleUpdate(course.id)}
                        />
                        <button className="btn btn-primary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }} onClick={() => handleUpdate(course.id)} disabled={!editTitle.trim()}>Save</button>
                        <button className="btn" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }} onClick={() => setEditingId(null)}>Cancel</button>
                      </div>
                    ) : (
                      <>
                        <Link to={`/lessons/${course.id}`} style={{ textDecoration: 'none', color: 'inherit', fontWeight: 600, fontSize: '1.05rem' }}>
                          {highlightText(course.title, debouncedQuery)}
                        </Link>
                        <div style={{ display: 'flex', gap: '0.25rem' }}>
                          <button className="btn-icon" title="Edit" onClick={() => { setEditingId(course.id); setEditTitle(course.title); }}>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                            </svg>
                          </button>
                          <button className="btn-icon btn-icon-danger" title="Delete" onClick={() => setConfirmDelete(course.id)}>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="3 6 5 6 21 6" />
                              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                            </svg>
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                  <div style={{ marginTop: '0.35rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Created {formatDate(course.createdAt)}
                  </div>
                  {course.lessons && course.lessons.length > 0 && (
                    <div style={{ marginTop: '0.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      {course.lessons.map((l) => (
                        <div key={l.id} style={{ marginBottom: '0.25rem' }}>
                          <span style={{ fontWeight: 500 }}>{highlightText(l.title, debouncedQuery)}</span>
                          {l.content && (
                            <span> — {highlightText(snippet(l.content, debouncedQuery), debouncedQuery)}</span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                  {confirmDelete === course.id && (
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginTop: '0.75rem' }}>
                      <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Delete this course and all its lessons?</span>
                      <button className="btn btn-primary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }} onClick={() => handleDelete(course.id)} disabled={deleting}>
                        {deleting ? 'Deleting...' : 'Yes'}
                      </button>
                      <button className="btn" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }} onClick={() => setConfirmDelete(null)} disabled={deleting}>No</button>
                    </div>
                  )}
                </>
              ) : (
                <Link to={`/lessons/${course.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <h3 style={{ margin: 0, fontSize: '1.05rem' }}>{highlightText(course.title, debouncedQuery)}</h3>
                    <div style={{ display: 'flex', gap: '0.25rem' }} onClick={(e) => e.preventDefault()}>
                      <button className="btn-icon" title="Edit" onClick={(e) => { e.stopPropagation(); setEditingId(course.id); setEditTitle(course.title); }}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                      </button>
                      <button className="btn-icon btn-icon-danger" title="Delete" onClick={(e) => { e.stopPropagation(); setConfirmDelete(course.id); }}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                        </svg>
                      </button>
                    </div>
                  </div>
                  {course.lessons && course.lessons.length > 0 && (
                    <div style={{ marginTop: '0.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      {course.lessons.map((l) => (
                        <div key={l.id} style={{ marginBottom: '0.25rem' }}>
                          <span style={{ fontWeight: 500 }}>{highlightText(l.title, debouncedQuery)}</span>
                          {l.content && (
                            <span> — {highlightText(snippet(l.content, debouncedQuery), debouncedQuery)}</span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                  {editingId === course.id && (
                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem' }} onClick={(e) => e.stopPropagation()}>
                      <input
                        className="textarea"
                        style={{ flex: 1, resize: 'none', padding: '0.5rem' }}
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleUpdate(course.id)}
                      />
                      <button className="btn btn-primary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }} onClick={() => handleUpdate(course.id)} disabled={!editTitle.trim()}>Save</button>
                      <button className="btn" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }} onClick={() => setEditingId(null)}>Cancel</button>
                    </div>
                  )}
                  {confirmDelete === course.id && (
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginTop: '0.75rem' }}>
                      <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Delete this course and all its lessons?</span>
                      <button className="btn btn-primary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }} onClick={() => handleDelete(course.id)} disabled={deleting}>
                        {deleting ? 'Deleting...' : 'Yes'}
                      </button>
                      <button className="btn" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }} onClick={() => setConfirmDelete(null)} disabled={deleting}>No</button>
                    </div>
                  )}
                </Link>
              )}
            </div>
          ))}
        </div>
      )}

      {loadingMore && <div className="loading">Loading more...</div>}

      <div ref={sentinelRef} style={{ height: 1 }} />
    </>
  );
}
