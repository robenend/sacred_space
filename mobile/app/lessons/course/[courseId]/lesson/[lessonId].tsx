import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { api } from '../../../../../src/api/client';
import { Button, Card } from '../../../../../src/components/ui';
import { theme } from '../../../../../src/theme';
import type { Course } from '@shared/types';

export default function LessonDetailScreen() {
  const { courseId, lessonId } = useLocalSearchParams<{
    courseId: string;
    lessonId: string;
  }>();
  const router = useRouter();
  const [course, setCourse] = useState<Course | null>(null);
  const [lesson, setLesson] = useState<{ title: string; content: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!courseId || !lessonId) return;
    api
      .getCourse(courseId)
      .then((c) => {
        setCourse(c);
        const found = c.lessons?.find((l) => l.id === lessonId);
        if (found) setLesson(found);
      })
      .finally(() => setLoading(false));
  }, [courseId, lessonId]);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  if (!lesson) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>Lesson not found</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Button
        title={`← Back to ${course?.title || 'Course'}`}
        variant="ghost"
        onPress={() => router.back()}
        style={styles.backBtn}
      />
      <Text style={styles.title}>{lesson.title}</Text>
      {course && <Text style={styles.courseLabel}>{course.title}</Text>}
      <Card style={styles.contentCard}>
        <Text style={styles.content}>{lesson.content.replace(/<[^>]*>/g, '')}</Text>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: theme.spacing.lg, paddingBottom: theme.spacing.xxl },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
  },
  errorText: { color: theme.colors.textMuted, fontSize: 16 },
  backBtn: { alignSelf: 'flex-start', marginBottom: theme.spacing.sm },
  title: {
    fontFamily: theme.font.serif,
    fontSize: 26,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  courseLabel: {
    fontSize: 13,
    color: theme.colors.accent,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: theme.spacing.lg,
  },
  contentCard: {},
  content: {
    fontSize: 16,
    lineHeight: 26,
    color: theme.colors.text,
  },
});
