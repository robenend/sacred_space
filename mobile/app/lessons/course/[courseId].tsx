import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { api } from '../../../src/api/client';
import { ScreenHeader } from '../../../src/components/ScreenHeader';
import { Button, Card } from '../../../src/components/ui';
import { theme } from '../../../src/theme';
import type { Course, Lesson } from '@shared/types';

function snippet(text: string, maxLen = 200): string {
  const plain = text.replace(/<[^>]*>/g, '');
  if (plain.length <= maxLen) return plain;
  return plain.slice(0, maxLen) + '...';
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString();
}

export default function CourseDetailScreen() {
  const { courseId } = useLocalSearchParams<{ courseId: string }>();
  const router = useRouter();
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const load = useCallback(() => {
    if (!courseId) return;
    setLoading(true);
    api.getCourse(courseId).then(setCourse).catch(() => setCourse(null)).finally(() => setLoading(false));
  }, [courseId]);

  useEffect(() => { load(); }, [load]);

  const filteredLessons = useMemo(() => {
    const lessons = course?.lessons || [];
    if (!search) return lessons;
    const q = search.toLowerCase();
    return lessons.filter(
      (l) => l.title.toLowerCase().includes(q) || l.content.toLowerCase().includes(q),
    );
  }, [course, search]);

  const handleCreate = async () => {
    if (!newTitle.trim() || !courseId) return;
    setSaving(true);
    try {
      await api.createLesson(courseId, { title: newTitle.trim(), content: newContent });
      setNewTitle('');
      setNewContent('');
      load();
    } catch {
      Alert.alert('Error', 'Failed to create lesson');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (lesson: Lesson) => {
    try {
      await api.updateLesson(lesson.id, { title: editTitle.trim(), content: editContent });
      setEditingId(null);
      load();
    } catch {
      Alert.alert('Error', 'Failed to update lesson');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.deleteLesson(id);
      setConfirmDelete(null);
      load();
    } catch {
      Alert.alert('Error', 'Failed to delete lesson');
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  if (!course) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>Course not found</Text>
      </View>
    );
  }

  const renderItem = ({ item }: { item: Lesson }) => (
    <Card style={styles.lessonCard}>
      {editingId === item.id ? (
        <View>
          <TextInput
            style={styles.input}
            value={editTitle}
            onChangeText={setEditTitle}
            placeholder="Lesson title"
          />
          <TextInput
            style={[styles.input, styles.contentInput]}
            value={editContent}
            onChangeText={setEditContent}
            placeholder="Lesson content (HTML)"
            multiline
          />
          <View style={styles.editActions}>
            <Button title="Save" onPress={() => handleUpdate(item)} style={styles.smallBtn} />
            <Button title="Cancel" variant="ghost" onPress={() => setEditingId(null)} style={styles.smallBtn} />
          </View>
        </View>
      ) : (
        <Pressable
          onPress={() => router.push(`/lessons/course/${courseId}/lesson/${item.id}` as any)}
        >
          <View style={styles.lessonHeader}>
            <Text style={styles.lessonTitle}>{item.title}</Text>
            <View style={styles.lessonActions}>
              <Pressable
                onPress={() => {
                  setEditingId(item.id);
                  setEditTitle(item.title);
                  setEditContent(item.content);
                }}
                hitSlop={8}
              >
                <Text style={styles.actionIcon}>✏️</Text>
              </Pressable>
              {confirmDelete === item.id ? (
                <View style={styles.deleteRow}>
                  <Text style={styles.deleteText}>Delete?</Text>
                  <Pressable onPress={() => handleDelete(item.id)} hitSlop={8}>
                    <Text style={styles.actionIcon}>✅</Text>
                  </Pressable>
                  <Pressable onPress={() => setConfirmDelete(null)} hitSlop={8}>
                    <Text style={styles.actionIcon}>❌</Text>
                  </Pressable>
                </View>
              ) : (
                <Pressable onPress={() => setConfirmDelete(item.id)} hitSlop={8}>
                  <Text style={styles.actionIcon}>🗑️</Text>
                </Pressable>
              )}
            </View>
          </View>
          <Text style={styles.lessonPreview} numberOfLines={3}>
            {snippet(item.content)}
          </Text>
          <Text style={styles.createdAt}>Created {formatDate(item.createdAt)}</Text>
          {item.content.replace(/<[^>]*>/g, '').length > 200 && (
            <Text style={styles.readMore}>Read more →</Text>
          )}
        </Pressable>
      )}
    </Card>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={filteredLessons}
        keyExtractor={item => item.id}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
        ListHeaderComponent={
          <View>
            <ScreenHeader
              title={course.title}
              subtitle={`Created ${formatDate(course.createdAt)} · Course lessons`}
            />
            <TextInput
              style={styles.searchInput}
              placeholder="Search lessons..."
              placeholderTextColor={theme.colors.textMuted}
              value={search}
              onChangeText={setSearch}
            />
            <Card style={styles.form}>
              <TextInput
                style={styles.input}
                placeholder="Lesson title..."
                placeholderTextColor={theme.colors.textMuted}
                value={newTitle}
                onChangeText={setNewTitle}
              />
              <TextInput
                style={[styles.input, styles.contentInput]}
                placeholder="Lesson content..."
                placeholderTextColor={theme.colors.textMuted}
                value={newContent}
                onChangeText={setNewContent}
                multiline
              />
              <Button
                title={saving ? 'Adding...' : 'Add Lesson'}
                onPress={handleCreate}
                disabled={saving || !newTitle.trim()}
              />
            </Card>
            {filteredLessons.length > 0 && (
              <Text style={styles.sectionTitle}>
                {search ? `Matching Lessons (${filteredLessons.length})` : `All Lessons (${filteredLessons.length})`}
              </Text>
            )}
          </View>
        }
        ListEmptyComponent={
          <Text style={styles.empty}>
            {search ? 'No matching lessons.' : 'No lessons yet.'}
          </Text>
        }
        renderItem={renderItem}
        contentContainerStyle={styles.list}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  list: { padding: theme.spacing.lg, paddingBottom: theme.spacing.xxl },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
  },
  errorText: { color: theme.colors.textMuted, fontSize: 16 },
  searchInput: {
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    fontSize: 16,
    color: theme.colors.text,
    backgroundColor: theme.colors.surface,
    marginBottom: theme.spacing.md,
  },
  form: { marginBottom: theme.spacing.lg, gap: theme.spacing.md },
  input: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    padding: theme.spacing.sm,
    fontSize: 15,
    color: theme.colors.text,
  },
  contentInput: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  sectionTitle: {
    fontFamily: theme.font.serif,
    fontSize: 20,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  lessonCard: { marginBottom: theme.spacing.md },
  lessonHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  lessonTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
    flex: 1,
  },
  lessonPreview: {
    fontSize: 14,
    color: theme.colors.textMuted,
    marginTop: theme.spacing.sm,
    lineHeight: 20,
  },
  createdAt: {
    fontSize: 12,
    color: theme.colors.textMuted,
    marginTop: theme.spacing.xs,
  },
  readMore: {
    color: theme.colors.accent,
    fontSize: 13,
    fontWeight: '600',
    marginTop: theme.spacing.xs,
  },
  lessonActions: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    alignItems: 'center',
  },
  editActions: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    marginTop: theme.spacing.sm,
  },
  smallBtn: { paddingVertical: 6, paddingHorizontal: 12 },
  actionIcon: { fontSize: 16 },
  deleteRow: { flexDirection: 'row', gap: theme.spacing.xs, alignItems: 'center' },
  deleteText: { fontSize: 12, color: theme.colors.textMuted },
  empty: {
    textAlign: 'center',
    color: theme.colors.textMuted,
    marginTop: theme.spacing.xl,
    fontSize: 15,
  },
});
