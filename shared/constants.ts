import type { PrayerStage } from "./types";

export const PRAYER_STAGES: PrayerStage[] = [
	{
		id: "reverence",
		title: "Reverence and Submission",
		subtitle: "Approach God with deep respect and surrender",
		prompt:
			'Come before God with reverence, as Jesus did in Gethsemane. Pray, "Not my will, but Yours be done," and submit your desires to God.',
		durationMinutes: 4,
	},
	{
		id: "motivation",
		title: "Correct Motivation",
		subtitle: "Seek God's glory and joy, not selfish gain",
		prompt:
			"Examine what is driving your prayer. Set aside selfish motives and ask that your prayer be shaped by a desire for God's glory and joy.",
		durationMinutes: 3,
	},
	{
		id: "alignment",
		title: "Alignment with God's Will",
		subtitle: "Pray from Scripture and God's promises",
		prompt:
			"Ground your requests in Scripture and God's promises. To pray in Jesus' name is to pray under the authority and according to the will He has established.",
		durationMinutes: 3,
	},
	{
		id: "faith",
		title: "Faith and Trust",
		subtitle: "Trust God to answer according to His will",
		prompt:
			"Ask with genuine faith, trusting that God has heard you and that you have received what you ask for when it accords with His will.",
		durationMinutes: 2,
	},
	{
		id: "repentance",
		title: "Purity of Heart and Repentance",
		subtitle: "Turn from sin and clear the barrier",
		prompt:
			"Invite God to search your heart. Confess sin and keep turning back to Him, because sin can form a wall that hinders our communication with God.",
		durationMinutes: 3,
	},
	{
		id: "forgiveness",
		title: "Forgiveness",
		subtitle: "Release bitterness toward those who hurt you",
		prompt:
			"Name the hurt honestly, then choose to forgive those who have wronged you. Do not let bitterness and grudges become an obstacle to your prayers.",
		durationMinutes: 3,
	},
	{
		id: "holy-spirit",
		title: "Guidance by the Holy Spirit",
		subtitle: "Rely on the Helper in your weakness",
		prompt:
			"Ask the Holy Spirit, our Paraclete and Helper, to guide you. When you do not know how to pray, trust Him to intercede according to God's perfect will.",
		durationMinutes: 5,
	},
	{
		id: "house-of-prayer",
		title: "The Church as a House of Prayer",
		subtitle: "Honor the church as God's dwelling place",
		prompt:
			"Remember that the church is God's dwelling place and a house of prayer, set apart for worship and communion rather than commercial or worldly interests.",
		durationMinutes: 3,
	},
	{
		id: "community",
		title: "The Importance of Community",
		subtitle: "Pray with and for the people God is drawing to Himself",
		prompt:
			"Pray for the church community and for those who are seeking Jesus. Ask God to draw people to salvation and to make you a faithful witness among them.",
		durationMinutes: 3,
	},
];

export const COLORS = {
	background: "#F7F3EE",
	surface: "#FFFFFF",
	primary: "#5C2E2E",
	primaryLight: "#8B4A4A",
	accent: "#C9A962",
	text: "#2C2420",
	textMuted: "#6B5E56",
	border: "#E8DFD4",
} as const;
