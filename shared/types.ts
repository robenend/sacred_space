export type PrayerStageId =
	| "reverence"
	| "motivation"
	| "alignment"
	| "faith"
	| "repentance"
	| "forgiveness"
	| "holy-spirit"
	| "house-of-prayer"
	| "community";

export interface PrayerStage {
	id: PrayerStageId;
	title: string;
	subtitle: string;
	prompt: string;
	durationMinutes: number;
}

export interface DailyPrayer {
	id: string;
	date: string;
	title: string;
	theme: string;
	scripture: {
		reference: string;
		text: string;
	};
	stages: PrayerStage[];
}

export interface JournalEntry {
	id: string;
	prayerId: string;
	date: string;
	content: string;
	stageId?: PrayerStageId;
	createdAt: string;
}

export interface CreateJournalEntryDto {
	prayerId: string;
	content: string;
	stageId?: PrayerStageId;
}

export interface Course {
	id: string;
	title: string;
	lessons?: Lesson[];
	createdAt: string;
}

export interface Lesson {
	id: string;
	courseId: string;
	title: string;
	content: string;
	createdAt: string;
}

export interface PaginatedCourses {
	data: Course[];
	total: number;
	page: number;
	totalPages: number;
}

export interface UserProfile {
	id: string;
	name: string;
	streak: number;
	totalSessions: number;
	preferredReminderTime?: string;
}
