import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { api } from '../../src/api/client';
import { Button } from '../../src/components/ui';
import { theme } from '../../src/theme';
import type { DailyPrayer, PrayerStage } from '@shared/types';

export default function PrayerSessionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [prayer, setPrayer] = useState<DailyPrayer | null>(null);
  const [stageIndex, setStageIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const prayerId = id ?? 'today';
    const fetcher =
      prayerId === 'today' ? api.getTodayPrayer() : api.getPrayer(prayerId);
    fetcher
      .then(setPrayer)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  if (!prayer) return null;

  const stage: PrayerStage = prayer.stages[stageIndex];
  const isLast = stageIndex === prayer.stages.length - 1;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.progress}>
        {prayer.stages.map((s, i) => (
          <View
            key={s.id}
            style={[
              styles.dot,
              i <= stageIndex ? styles.dotActive : styles.dotInactive,
            ]}
          />
        ))}
      </View>

      <Text style={styles.step}>
        Stage {stageIndex + 1} of {prayer.stages.length}
      </Text>
      <Text style={styles.title}>{stage.title}</Text>
      <Text style={styles.subtitle}>{stage.subtitle}</Text>

      <View style={styles.promptCard}>
        <Text style={styles.prompt}>{stage.prompt}</Text>
      </View>

      {stage.id === 'scripture' && (
        <View style={styles.scriptureCard}>
          <Text style={styles.scriptureRef}>{prayer.scripture.reference}</Text>
          <Text style={styles.scriptureText}>"{prayer.scripture.text}"</Text>
        </View>
      )}

      <Text style={styles.duration}>Suggested: {stage.durationMinutes} min</Text>

      <View style={styles.actions}>
        {stageIndex > 0 && (
          <Button
            title="Previous"
            variant="secondary"
            onPress={() => setStageIndex((i) => i - 1)}
            style={styles.actionBtn}
          />
        )}
        <Button
          title={isLast ? 'Complete Session' : 'Next Stage'}
          onPress={() => {
            if (isLast) {
              router.back();
            } else {
              setStageIndex((i) => i + 1);
            }
          }}
          style={styles.actionBtn}
        />
      </View>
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
  progress: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: theme.spacing.lg,
  },
  dot: {
    flex: 1,
    height: 4,
    borderRadius: 2,
  },
  dotActive: { backgroundColor: theme.colors.primary },
  dotInactive: { backgroundColor: theme.colors.border },
  step: {
    fontSize: 12,
    color: theme.colors.accent,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: theme.spacing.sm,
  },
  title: {
    fontFamily: theme.font.serif,
    fontSize: 28,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  subtitle: {
    fontSize: 16,
    color: theme.colors.textMuted,
    marginBottom: theme.spacing.xl,
  },
  promptCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginBottom: theme.spacing.lg,
  },
  prompt: {
    fontSize: 17,
    lineHeight: 28,
    color: theme.colors.text,
  },
  scriptureCard: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
  },
  scriptureRef: {
    color: theme.colors.accent,
    fontWeight: '600',
    marginBottom: theme.spacing.sm,
  },
  scriptureText: {
    fontFamily: theme.font.serif,
    fontSize: 16,
    lineHeight: 26,
    color: '#FFFFFF',
    fontStyle: 'italic',
  },
  duration: {
    textAlign: 'center',
    color: theme.colors.textMuted,
    fontSize: 13,
    marginBottom: theme.spacing.xl,
  },
  actions: { flexDirection: 'row', gap: theme.spacing.md },
  actionBtn: { flex: 1 },
});
