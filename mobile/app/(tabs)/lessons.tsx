import { useCallback, useEffect, useRef, useState } from 'react';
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
import { useFocusEffect, useRouter } from 'expo-router';
import { api } from '../../src/api/client';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { Button, Card } from '../../src/components/ui';
import { theme } from '../../src/theme';
import type { Course, PaginatedCourses } from '@shared/types';

export default function LessonsScreen() {
  const router = useRouter();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [creating, setCreating] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const loadingRef = useRef(false);

  const load = useCallback(async (reset = false) => {
    if (loadingRef.current) return;
    loadingRef.current = true;
    if (reset) {
      setLoading(true);
      setPage(1);
    }
    try {
      const p = reset ? 1 : page;
      const res: PaginatedCourses = await api.getCourses({ page: p, limit: 20, q: search || undefined });
      if (reset || p === 1) {
        setCourses(res.data);
      } else {
        setCourses(prev => [...prev, ...res.data]);
      }
      setTotalPages(res.totalPages);
      setPage(res.page + 1);
    } catch {
      // ignore
    } finally {
      setLoading(false);
      setRefreshing(false);
      loadingRef.current = false;
    }
  }, [page, search]);

  useFocusEffect(
    useCallback(() => {
      load(true);
    }, [search]),
  );

  const handleRefresh = () => {
    setRefreshing(true);
    setPage(1);
    load(true);
  };

  const handleCreate = async () => {
    if (!newTitle.trim()) return;
    setCreating(true);
    try {
      await api.createCourse({ title: newTitle.trim() });
      setNewTitle('');
      load(true);
    } catch {
      Alert.alert('Error', 'Failed to create course');
    } finally {
      setCreating(false);
    }
  };

  const handleUpdate = async (id: string) => {
    if (!editTitle.trim()) return;
    try {
      await api.updateCourse(id, { title: editTitle.trim() });
      setEditingId(null);
      setEditTitle('');
      load(true);
    } catch {
      Alert.alert('Error', 'Failed to update course');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.deleteCourse(id);
      setConfirmDelete(null);
      load(true);
    } catch {
      Alert.alert('Error', 'Failed to delete course');
    }
  };

  const handleEndReached = () => {
    if (!loading && page <= totalPages) {
      load();
    }
  };

  const renderItem = ({ item }: { item: Course }) => (
    <Card style={styles.courseCard}>
      <Pressable
        onPress={() => router.push(`/lessons/course/${item.id}` as any)}
      >
        {editingId === item.id ? (
          <View style={styles.editRow}>
            <TextInput
              style={styles.editInput}
              value={editTitle}
              onChangeText={setEditTitle}
              autoFocus
            />
            <Button title="Save" onPress={() => handleUpdate(item.id)} style={styles.smallBtn} />
            <Button title="Cancel" variant="ghost" onPress={() => { setEditingId(null); setEditTitle(''); }} style={styles.smallBtn} />
          </View>
        ) : (
          <View style={styles.courseHeader}>
            <Text style={styles.courseTitle}>{item.title}</Text>
            <View style={styles.courseActions}>
              <Pressable
                onPress={() => {
                  setEditingId(item.id);
                  setEditTitle(item.title);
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
                <Pressable
                  onPress={() => setConfirmDelete(item.id)}
                  hitSlop={8}
                >
                  <Text style={styles.actionIcon}>🗑️</Text>
                </Pressable>
              )}
            </View>
          </View>
        )}
        {item.lessons && item.lessons.length > 0 && (
          <Text style={styles.lessonCount}>
            {item.lessons.length} lesson{item.lessons.length !== 1 ? 's' : ''}
          </Text>
        )}
      </Pressable>
    </Card>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={courses}
        keyExtractor={item => item.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
        ListHeaderComponent={
          <View>
            <ScreenHeader
              title="Lessons"
              subtitle="Courses and study notes"
            />
            <TextInput
              style={styles.searchInput}
              placeholder="Search courses..."
              placeholderTextColor={theme.colors.textMuted}
              value={search}
              onChangeText={setSearch}
            />
            <Card style={styles.form}>
              <TextInput
                style={styles.input}
                placeholder="New course title..."
                placeholderTextColor={theme.colors.textMuted}
                value={newTitle}
                onChangeText={setNewTitle}
              />
              <Button
                title={creating ? 'Adding...' : 'Add Course'}
                onPress={handleCreate}
                disabled={creating || !newTitle.trim()}
              />
            </Card>
            {courses.length > 0 && (
              <Text style={styles.sectionTitle}>All Courses</Text>
            )}
          </View>
        }
        ListEmptyComponent={
          !loading ? (
            <Text style={styles.empty}>No courses yet. Create one above.</Text>
          ) : (
            <ActivityIndicator color={theme.colors.primary} style={styles.loader} />
          )
        }
        renderItem={renderItem}
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.5}
        contentContainerStyle={styles.list}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  list: { padding: theme.spacing.lg, paddingBottom: theme.spacing.xxl },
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
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    fontSize: 16,
    color: theme.colors.text,
    minHeight: 44,
  },
  sectionTitle: {
    fontFamily: theme.font.serif,
    fontSize: 20,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  courseCard: { marginBottom: theme.spacing.md },
  courseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  courseTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: theme.colors.text,
    flex: 1,
  },
  courseActions: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    alignItems: 'center',
  },
  lessonCount: {
    fontSize: 13,
    color: theme.colors.textMuted,
    marginTop: theme.spacing.xs,
  },
  editRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    alignItems: 'center',
  },
  editInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    padding: theme.spacing.sm,
    fontSize: 15,
    color: theme.colors.text,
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
  loader: { marginTop: theme.spacing.xl },
});
