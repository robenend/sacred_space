import { useCallback, useState } from 'react';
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
import { useFocusEffect } from 'expo-router';
import { api } from '../../src/api/client';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { Button, Card } from '../../src/components/ui';
import { theme } from '../../src/theme';
import type { JournalEntry } from '@shared/types';

export default function JournalScreen() {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [content, setContent] = useState('');
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    api
      .getJournal()
      .then(setEntries)
      .catch(() => setEntries([]))
      .finally(() => setLoading(false));
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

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
    } catch {
      Alert.alert('Error', 'Failed to save reflection');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (id: string) => {
    try {
      const updated = await api.updateJournal(id, { content: editContent });
      setEntries((prev) => prev.map((e) => (e.id === id ? updated : e)));
      setEditingId(null);
    } catch {
      Alert.alert('Error', 'Failed to update reflection');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.deleteJournal(id);
      setEntries((prev) => prev.filter((e) => e.id !== id));
      setConfirmDelete(null);
    } catch {
      Alert.alert('Error', 'Failed to delete reflection');
    }
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={entries}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
        ListHeaderComponent={
          <View>
            <ScreenHeader
              title="Journal"
              subtitle="Capture what God is speaking to your heart"
            />
            <Card style={styles.form}>
              <TextInput
                style={styles.input}
                placeholder="Write your reflection..."
                placeholderTextColor={theme.colors.textMuted}
                multiline
                value={content}
                onChangeText={setContent}
              />
              <Button
                title={saving ? 'Saving...' : 'Save Reflection'}
                onPress={handleSave}
                disabled={saving || !content.trim()}
              />
            </Card>
            {entries.length > 0 && (
              <Text style={styles.sectionTitle}>Past Reflections</Text>
            )}
          </View>
        }
        ListEmptyComponent={
          !loading ? (
            <Text style={styles.empty}>No reflections yet. Start writing above.</Text>
          ) : (
            <ActivityIndicator color={theme.colors.primary} style={styles.loader} />
          )
        }
        renderItem={({ item }) => (
          <Card style={styles.entry}>
            <View style={styles.entryHeader}>
              <Text style={styles.entryDate}>{item.date}</Text>
              <View style={styles.entryActions}>
                <Pressable
                  onPress={() => {
                    setEditingId(item.id);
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
            {editingId === item.id ? (
              <View>
                <TextInput
                  style={[styles.input, styles.editInput]}
                  value={editContent}
                  onChangeText={setEditContent}
                  multiline
                />
                <View style={styles.editActions}>
                  <Button title="Save" onPress={() => handleUpdate(item.id)} style={styles.smallBtn} />
                  <Button title="Cancel" variant="ghost" onPress={() => setEditingId(null)} style={styles.smallBtn} />
                </View>
              </View>
            ) : (
              <Text style={styles.entryContent}>{item.content}</Text>
            )}
          </Card>
        )}
        contentContainerStyle={styles.list}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  list: { padding: theme.spacing.lg, paddingBottom: theme.spacing.xxl },
  form: { marginBottom: theme.spacing.lg, gap: theme.spacing.md },
  input: {
    minHeight: 100,
    fontSize: 16,
    lineHeight: 24,
    color: theme.colors.text,
    textAlignVertical: 'top',
  },
  sectionTitle: {
    fontFamily: theme.font.serif,
    fontSize: 20,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  entry: { marginBottom: theme.spacing.md },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  entryDate: {
    fontSize: 12,
    color: theme.colors.accent,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  entryActions: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    alignItems: 'center',
  },
  entryContent: { fontSize: 15, lineHeight: 22, color: theme.colors.text },
  editInput: { borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.radius.sm, padding: theme.spacing.sm, marginBottom: theme.spacing.sm },
  editActions: { flexDirection: 'row', gap: theme.spacing.sm },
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
