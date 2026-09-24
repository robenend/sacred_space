import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { api } from '../../src/api/client';
import { useAuth } from '../../src/context/AuthContext';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { Button, Card } from '../../src/components/ui';
import { theme } from '../../src/theme';
import type { UserProfile } from '@shared/types';

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [editingName, setEditingName] = useState(false);
  const [name, setName] = useState('');
  const [savingName, setSavingName] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const p = await api.getProfile();
        setProfile(p);
        setName(p.name);
      } finally {
        setLoading(false);
      }
    };
    if (user) load();
  }, [user]);

  const handleSaveName = async () => {
    if (!name.trim()) return;
    setSavingName(true);
    try {
      const updated = await api.updateProfile({ name: name.trim() });
      setProfile(updated);
      setEditingName(false);
    } catch {
      Alert.alert('Error', 'Failed to update name');
    } finally {
      setSavingName(false);
    }
  };

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword) return;
    setSavingPassword(true);
    try {
      await api.changePassword({ currentPassword, newPassword });
      Alert.alert('Success', 'Password changed');
      setChangingPassword(false);
      setCurrentPassword('');
      setNewPassword('');
    } catch {
      Alert.alert('Error', 'Failed to change password');
    } finally {
      setSavingPassword(false);
    }
  };

  const handleLogout = async () => {
    await logout();
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  const p = profile;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.headerRow}>
        <ScreenHeader
          title={`Peace, ${p?.name || 'Friend'}`}
          subtitle="Your sacred space journey"
        />
        <Pressable onPress={handleLogout} hitSlop={8}>
          <Text style={styles.logoutText}>Sign Out</Text>
        </Pressable>
      </View>

      <View style={styles.stats}>
        <Card style={styles.statCard}>
          <Text style={styles.statValue}>{p?.streak ?? 0}</Text>
          <Text style={styles.statLabel}>Day Streak</Text>
        </Card>
        <Card style={styles.statCard}>
          <Text style={styles.statValue}>{p?.totalSessions ?? 0}</Text>
          <Text style={styles.statLabel}>Sessions</Text>
        </Card>
      </View>

      <Card style={styles.section}>
        <Text style={styles.sectionTitle}>Display Name</Text>
        {editingName ? (
          <View>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              autoFocus
            />
            <View style={styles.editActions}>
              <Button title={savingName ? 'Saving...' : 'Save'} onPress={handleSaveName} disabled={savingName} style={styles.smallBtn} />
              <Button title="Cancel" variant="ghost" onPress={() => { setEditingName(false); setName(p?.name || ''); }} style={styles.smallBtn} />
            </View>
          </View>
        ) : (
          <Pressable onPress={() => setEditingName(true)}>
            <Text style={styles.settingValue}>{p?.name || 'Friend'}</Text>
            <Text style={styles.tapHint}>Tap to edit</Text>
          </Pressable>
        )}
      </Card>

      <Card style={styles.section}>
        <Text style={styles.sectionTitle}>Daily Reminder</Text>
        <Text style={styles.settingValue}>
          {p?.preferredReminderTime ?? 'Not set'}
        </Text>
      </Card>

      <Card style={styles.section}>
        <Pressable onPress={() => setChangingPassword(!changingPassword)}>
          <Text style={styles.sectionTitle}>Change Password</Text>
          <Text style={styles.tapHint}>{changingPassword ? 'Tap to hide' : 'Tap to change'}</Text>
        </Pressable>
        {changingPassword && (
          <View style={styles.passwordForm}>
            <TextInput
              style={styles.input}
              placeholder="Current password"
              placeholderTextColor={theme.colors.textMuted}
              value={currentPassword}
              onChangeText={setCurrentPassword}
              secureTextEntry
            />
            <TextInput
              style={styles.input}
              placeholder="New password"
              placeholderTextColor={theme.colors.textMuted}
              value={newPassword}
              onChangeText={setNewPassword}
              secureTextEntry
            />
            <Button
              title={savingPassword ? 'Changing...' : 'Change Password'}
              onPress={handleChangePassword}
              disabled={savingPassword || !currentPassword || !newPassword}
            />
          </View>
        )}
      </Card>

      <Card style={styles.section}>
        <Text style={styles.sectionTitle}>About Sacred Space</Text>
        <Text style={styles.aboutText}>
          Inspired by Ignatian spirituality, Sacred Space guides you through six
          stages of prayer — helping you find God in the midst of daily life.
        </Text>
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
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  logoutText: {
    color: theme.colors.primary,
    fontSize: 14,
    fontWeight: '600',
    marginTop: theme.spacing.sm,
  },
  stats: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    marginBottom: theme.spacing.lg,
  },
  statCard: { flex: 1, alignItems: 'center' },
  statValue: {
    fontFamily: theme.font.serif,
    fontSize: 36,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  statLabel: {
    marginTop: theme.spacing.xs,
    fontSize: 13,
    color: theme.colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  section: { marginBottom: theme.spacing.md },
  sectionTitle: {
    fontFamily: theme.font.serif,
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  settingValue: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text,
  },
  tapHint: {
    fontSize: 12,
    color: theme.colors.textMuted,
    marginTop: theme.spacing.xs,
  },
  input: {
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    fontSize: 16,
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  editActions: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    marginTop: theme.spacing.sm,
  },
  smallBtn: { paddingVertical: 6, paddingHorizontal: 12 },
  passwordForm: {
    gap: theme.spacing.sm,
    marginTop: theme.spacing.sm,
  },
  aboutText: { fontSize: 15, lineHeight: 24, color: theme.colors.textMuted },
});
