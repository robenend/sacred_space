import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client';
import RichTextEditor from '../components/RichTextEditor';
import { highlightText, snippetHighlighted } from '../utils/highlight';
import type { Course, Lesson } from '@shared/types';

function htmlEmpty(html: string) {
  return !html.replace(/<[^>]*>/g, '').trim();
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString();
}

export default function CourseDetailPage() {
  const { courseId } = useParams<{ courseId: string }>();
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(() => {
    if (!courseId) return;
    setLoading(true);
    api.getCourse(courseId).then(setCourse).catch(() => setCourse(null)).finally(() => setLoading(false));
  }, [courseId]);

  useEffect(() => { load(); }, [load]);

  const filteredLessons = useMemo(() => {
    const lessons = course?.lessons || [];
    if (!searchQuery) return lessons;
    const q = searchQuery.toLowerCase();
    return lessons.filter(
      (l) => l.title.toLowerCase().includes(q) || l.content.toLowerCase().includes(q),
    );
  }, [course, searchQuery]);

  const handleCreate = async () => {
    if (!courseId || !newTitle.trim() || htmlEmpty(newContent)) return;
    setSaving(true);
    try {
      const lesson = await api.createLesson(courseId, { title: newTitle.trim(), content: newContent });
      setCourse((prev) => prev ? { ...prev, lessons: [lesson, ...(prev.lessons || [])] } : prev);
      setNewTitle('');
      setNewContent('');
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (lesson: Lesson) => {
    setEditingId(lesson.id);
    setEditTitle(lesson.title);
    setEditContent(lesson.content);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditTitle('');
    setEditContent('');
  };

  const handleUpdate = async (id: string) => {
    if (!editTitle.trim() || htmlEmpty(editContent)) return;
    const updated = await api.updateLesson(id, { title: editTitle.trim(), content: editContent });
    setCourse((prev) => prev ? { ...prev, lessons: prev.lessons?.map((l) => l.id === id ? updated : l) } : prev);
    cancelEdit();
  };

  const handleDelete = async (id: string) => {
    setDeleting(true);
    try {
      await api.deleteLesson(id);
      setCourse((prev) => prev ? { ...prev, lessons: prev.lessons?.filter((l) => l.id !== id) } : prev);
      setConfirmDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;
  if (!course) return <div className="error">Course not found</div>;

  const lessons = filteredLessons;

  return (
    <>
      <header className="page-header" style={{ marginBottom: '1.5rem' }}>
        <Link to="/lessons" style={{ color: 'var(--accent)', fontSize: '0.875rem', textDecoration: 'none' }}>
          &larr; Back to Lessons
        </Link>
        <h1 style={{ marginTop: '0.25rem' }}>{course.title}</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
          Created {formatDate(course.createdAt)}
        </p>
      </header>

      <input
        className="search-field"
        style={{ marginBottom: '1rem' }}
        placeholder="Search lessons..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
      />

      <div className="card" style={{ marginBottom: '2rem' }}>
        <input
          className="textarea"
          style={{ width: '100%', resize: 'none', padding: '0.75rem', marginBottom: '0.5rem' }}
          placeholder="Lesson title..."
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
        />
        <RichTextEditor
          value={newContent}
          onChange={setNewContent}
          placeholder="Your notes..."
        />
        <button
          className="btn btn-primary"
          onClick={handleCreate}
          disabled={saving || !newTitle.trim() || htmlEmpty(newContent)}
          style={{ marginTop: '0.75rem' }}
        >
          {saving ? 'Adding...' : 'Add Lesson'}
        </button>
      </div>

      {lessons.length === 0 && !searchQuery ? (
        <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No lessons yet.</p>
      ) : lessons.length === 0 && searchQuery ? (
        <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No matching lessons.</p>
      ) : (
        lessons.map((lesson) => (
          <div key={lesson.id} className="card journal-entry">
            {editingId === lesson.id ? (
              <div>
                <input
                  className="textarea"
                  style={{ width: '100%', resize: 'none', padding: '0.5rem', marginBottom: '0.5rem' }}
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                />
                <RichTextEditor
                  value={editContent}
                  onChange={setEditContent}
                />
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem' }}>
                  <button className="btn btn-primary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }} onClick={() => handleUpdate(lesson.id)} disabled={!editTitle.trim() || htmlEmpty(editContent)}>Save</button>
                  <button className="btn" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }} onClick={cancelEdit}>Cancel</button>
                </div>
              </div>
            ) : (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <h3 style={{ margin: 0, fontSize: '1rem' }}>{highlightText(lesson.title, searchQuery)}</h3>
                  {confirmDelete !== lesson.id && (
                    <div style={{ display: 'flex', gap: '0.25rem' }}>
                      <button className="btn-icon" title="Edit" onClick={() => startEdit(lesson)}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                      </button>
                      <button className="btn-icon btn-icon-danger" title="Delete" onClick={() => setConfirmDelete(lesson.id)}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                        </svg>
                      </button>
                    </div>
                  )}
                </div>
                <p style={{ margin: '0 0 0.5rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                  Created {formatDate(lesson.createdAt)}
                </p>
                {confirmDelete === lesson.id ? (
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginTop: '0.5rem' }}>
                    <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Delete this lesson?</span>
                    <button className="btn btn-primary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }} onClick={() => handleDelete(lesson.id)} disabled={deleting}>
                      {deleting ? 'Deleting...' : 'Yes'}
                    </button>
                    <button className="btn" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }} onClick={() => setConfirmDelete(null)} disabled={deleting}>No</button>
                  </div>
                ) : (
                  <div>
                    <div className="rich-content" dangerouslySetInnerHTML={{ __html: searchQuery ? snippetHighlighted(lesson.content, searchQuery, 200) : lesson.content.slice(0, 200) }} />
                    {lesson.content.length > 200 && (
                      <Link to={`/lessons/${courseId}/lesson/${lesson.id}`} style={{ color: 'var(--accent)', fontSize: '0.875rem', textDecoration: 'none' }}>
                        Read more &rarr;
                      </Link>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        ))
      )}
    </>
  );
}
