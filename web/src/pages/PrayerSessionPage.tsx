import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../api/client";
import type { DailyPrayer, PrayerStage } from "@shared/types";

export default function PrayerSessionPage() {
	const { id } = useParams<{ id: string }>();
	const navigate = useNavigate();
	const [prayer, setPrayer] = useState<DailyPrayer | null>(null);
	const [stageIndex, setStageIndex] = useState(0);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		if (!id) return;
		api
			.getPrayer(id)
			.then(setPrayer)
			.finally(() => setLoading(false));
	}, [id]);

	if (loading) return <div className="loading">Loading...</div>;
	if (!prayer) return <div className="error">Prayer not found</div>;

	const stage: PrayerStage = prayer.stages[stageIndex];
	const isLast = stageIndex === prayer.stages.length - 1;

	return (
		<>
			<div className="session-progress">
				{prayer.stages.map((s, i) => (
					<div
						key={s.id}
						className={`session-dot${i <= stageIndex ? " active" : ""}`}
					/>
				))}
			</div>

			<p className="session-step">
				Stage {stageIndex + 1} of {prayer.stages.length}
			</p>
			<h1 className="session-title">{stage.title}</h1>
			<p className="session-subtitle">{stage.subtitle}</p>

			<div className="card session-prompt">
				<p>{stage.prompt}</p>
			</div>

			{stage.id === "alignment" && (
				<div className="card session-scripture">
					<p className="scripture-ref">{prayer.scripture.reference}</p>
					<p className="scripture-text">"{prayer.scripture.text}"</p>
				</div>
			)}

			<p className="session-duration">Suggested: {stage.durationMinutes} min</p>

			<div className="session-actions">
				{stageIndex > 0 && (
					<button
						className="btn btn-secondary"
						onClick={() => setStageIndex((i) => i - 1)}
					>
						Previous
					</button>
				)}
				<button
					className="btn btn-primary"
					onClick={() => {
						if (isLast) {
							navigate("/");
						} else {
							setStageIndex((i) => i + 1);
						}
					}}
				>
					{isLast ? "Complete Session" : "Next Stage"}
				</button>
			</div>
		</>
	);
}
