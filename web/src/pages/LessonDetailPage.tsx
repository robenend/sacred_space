import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client';
import type { Course, Lesson } from '@shared/types';

export default function LessonDetailPage() {
  const { courseId, lessonId } = useParams<{ courseId: string; lessonId: string }>();
  const [course, setCourse] = useState<Course | null>(null);
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!courseId || !lessonId) return;
    setLoading(true);
    try {
      const c = await api.getCourse(courseId);
      setCourse(c);
      const l = c.lessons?.find((x) => x.id === lessonId) || null;
      setLesson(l);
    } finally {
      setLoading(false);
    }
  }, [courseId, lessonId]);

  useEffect(() => { load(); }, [load]);

  if (loading) return <div className="loading">Loading...</div>;
  if (!course || !lesson) return <div className="error">Lesson not found</div>;

  return (
    <>
      <header className="page-header" style={{ marginBottom: '1.5rem' }}>
        <Link to={`/lessons/${courseId}`} style={{ color: 'var(--accent)', fontSize: '0.875rem', textDecoration: 'none' }}>
          &larr; Back to {course.title}
        </Link>
        <h1 style={{ marginTop: '0.25rem' }}>{lesson.title}</h1>
      </header>

      <div className="card">
        <div className="rich-content" dangerouslySetInnerHTML={{ __html: lesson.content }} />
      </div>
    </>
  );
}
