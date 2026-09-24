import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import type { DailyPrayer } from "@shared/types";

export default function HomePage() {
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

	if (loading) return <div className="loading">Loading...</div>;
	if (error || !prayer) return <div className="error">{error}</div>;

	return (
		<>
			<div className="hero">
				<p className="label">Daily Prayer</p>
				<h2>{prayer.theme}</h2>
				<p className="date">{prayer.date}</p>
			</div>

			<header className="page-header" style={{ marginBottom: "1.5rem" }}>
				<h1>Today's Scripture</h1>
				<p>A passage to guide your prayer</p>
			</header>

			<div className="card" style={{ marginBottom: "2rem" }}>
				<p className="scripture-ref">{prayer.scripture.reference}</p>
				<p className="scripture-text">"{prayer.scripture.text}"</p>
			</div>

			<header className="page-header" style={{ marginBottom: "1rem" }}>
				<h1>Conditions for Effective Prayer</h1>
				<p>Teachings to shape your prayer and walk with God</p>
			</header>

			<div className="stages">
				{prayer.stages.map((stage, index) => (
					<div key={stage.id} className="stage-row">
						<div className="stage-number">{index + 1}</div>
						<div>
							<p className="stage-title">{stage.title}</p>
							<p className="stage-subtitle">{stage.subtitle}</p>
						</div>
					</div>
				))}
			</div>

			<Link to={`/prayer/${prayer.id}`} className="btn btn-primary">
				Begin Prayer Session
			</Link>
		</>
	);
}
