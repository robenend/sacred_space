import { PrayerStageId } from '../../shared/types';

export class CreateJournalEntryDto {
  prayerId!: string;
  content!: string;
  stageId?: PrayerStageId;
}
