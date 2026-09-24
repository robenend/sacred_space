import { PrayerStageId } from '../../shared/types';

export class UpdateJournalEntryDto {
  content?: string;
  stageId?: PrayerStageId;
}
