import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
	ActivityIndicator,
	ScrollView,
	StyleSheet,
	Text,
	View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { api } from "../../src/api/client";
import { ScreenHeader } from "../../src/components/ScreenHeader";
import { Button, Card } from "../../src/components/ui";
import { theme } from "../../src/theme";
import type { DailyPrayer } from "@shared/types";

export default function HomeScreen() {
	const router = useRouter();
	const [prayer, setPrayer] = useState<DailyPrayer | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		api
			.getTodayPrayer()
			.then(setPrayer)
			.catch(() =>
				setError("Unable to load today's prayer. Is the API running?"),
			)
			.finally(() => setLoading(false));
	}, []);

	if (loading) {
		return (
			<View style={styles.centered}>
				<ActivityIndicator size="large" color={theme.colors.primary} />
			</View>
		);
	}

	if (error || !prayer) {
		return (
			<View style={styles.centered}>
				<Text style={styles.error}>{error ?? "Something went wrong"}</Text>
				<Button
					title="Retry"
					onPress={() => router.replace("/")}
					variant="secondary"
				/>
			</View>
		);
	}

	return (
		<ScrollView style={styles.container} contentContainerStyle={styles.content}>
			<LinearGradient
				colors={[theme.colors.primary, theme.colors.primaryLight]}
				style={styles.hero}
			>
				<Text style={styles.heroLabel}>Daily Prayer</Text>
				<Text style={styles.heroTitle}>{prayer.theme}</Text>
				<Text style={styles.heroDate}>{prayer.date}</Text>
			</LinearGradient>

			<ScreenHeader
				title="Today's Scripture"
				subtitle="A passage to guide your prayer"
			/>

			<Card style={styles.scriptureCard}>
				<Text style={styles.scriptureRef}>{prayer.scripture.reference}</Text>
				<Text style={styles.scriptureText}>"{prayer.scripture.text}"</Text>
			</Card>

			<ScreenHeader
				title="Conditions for Effective Prayer"
				subtitle="Teachings to shape your prayer and walk with God"
			/>

			<View style={styles.stages}>
				{prayer.stages.map((stage, index) => (
					<View key={stage.id} style={styles.stageRow}>
						<View style={styles.stageNumber}>
							<Text style={styles.stageNumberText}>{index + 1}</Text>
						</View>
						<View style={styles.stageContent}>
							<Text style={styles.stageTitle}>{stage.title}</Text>
							<Text style={styles.stageSubtitle}>{stage.subtitle}</Text>
						</View>
					</View>
				))}
			</View>

			<Button
				title="Begin Prayer Session"
				onPress={() =>
					router.push({
						pathname: "/prayer/session",
						params: { id: prayer.id },
					})
				}
				style={styles.cta}
			/>
		</ScrollView>
	);
}

const styles = StyleSheet.create({
	container: { flex: 1, backgroundColor: theme.colors.background },
	content: { padding: theme.spacing.lg, paddingBottom: theme.spacing.xxl },
	centered: {
		flex: 1,
		justifyContent: "center",
		alignItems: "center",
		padding: theme.spacing.lg,
		backgroundColor: theme.colors.background,
	},
	error: {
		color: theme.colors.primary,
		textAlign: "center",
		marginBottom: theme.spacing.md,
		fontSize: 15,
	},
	hero: {
		borderRadius: theme.radius.lg,
		padding: theme.spacing.xl,
		marginBottom: theme.spacing.xl,
	},
	heroLabel: {
		color: "rgba(255,255,255,0.75)",
		fontSize: 13,
		textTransform: "uppercase",
		letterSpacing: 1.5,
		marginBottom: theme.spacing.sm,
	},
	heroTitle: {
		fontFamily: theme.font.serif,
		fontSize: 26,
		fontWeight: "600",
		color: "#FFFFFF",
		lineHeight: 34,
	},
	heroDate: {
		color: "rgba(255,255,255,0.7)",
		marginTop: theme.spacing.sm,
		fontSize: 14,
	},
	scriptureCard: { marginBottom: theme.spacing.xl },
	scriptureRef: {
		color: theme.colors.accent,
		fontWeight: "600",
		fontSize: 14,
		marginBottom: theme.spacing.sm,
	},
	scriptureText: {
		fontFamily: theme.font.serif,
		fontSize: 17,
		lineHeight: 28,
		color: theme.colors.text,
		fontStyle: "italic",
	},
	stages: { gap: theme.spacing.md, marginBottom: theme.spacing.xl },
	stageRow: {
		flexDirection: "row",
		alignItems: "flex-start",
		gap: theme.spacing.md,
	},
	stageNumber: {
		width: 32,
		height: 32,
		borderRadius: theme.radius.full,
		backgroundColor: theme.colors.primary,
		alignItems: "center",
		justifyContent: "center",
	},
	stageNumberText: { color: "#FFF", fontWeight: "700", fontSize: 14 },
	stageContent: { flex: 1, paddingTop: 4 },
	stageTitle: {
		fontWeight: "600",
		fontSize: 15,
		color: theme.colors.text,
		marginBottom: 2,
	},
	stageSubtitle: { fontSize: 13, color: theme.colors.textMuted },
	cta: { marginTop: theme.spacing.md },
});
