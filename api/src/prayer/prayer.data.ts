import { DailyPrayer } from '../shared/types';
import { PRAYER_STAGES } from '../shared/constants';

const FALLBACK_SCRIPTURE = {
  reference: 'John 15:5',
  text: 'I am the vine; you are the branches. Whoever remains in me and I in them will bear much fruit, for apart from me you can do nothing.',
};

const THEMES = [
  'Rest in God\'s presence',
  'Trust in uncertainty',
  'Gratitude for today',
  'Finding peace within',
  'God\'s faithful love',
  'Letting go and receiving',
  'Walking with Christ',
];

let scriptureCache: { reference: string; text: string } | null = null;
let cacheDate: string | null = null;

async function getDailyScripture(): Promise<{ reference: string; text: string }> {
  const today = new Date().toISOString().split('T')[0];
  if (cacheDate === today && scriptureCache) {
    return scriptureCache;
  }

  try {
    const res = await fetch('https://bible-api.com/data/WEB/random', { signal: AbortSignal.timeout(5000) });
    if (!res.ok) throw new Error(`Bible API error: ${res.status}`);
    const data = await res.json();
    const verse = data.random_verse;
    scriptureCache = {
      reference: `${verse.book} ${verse.chapter}:${verse.verse}`,
      text: verse.text.trim(),
    };
    cacheDate = today;
  } catch {
    scriptureCache = FALLBACK_SCRIPTURE;
    cacheDate = today;
  }

  return scriptureCache;
}

function buildPrayer(date: Date, scripture: { reference: string; text: string }): DailyPrayer {
  const dateStr = date.toISOString().split('T')[0];
  const dayOfYear = Math.floor((date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86400000);
  return {
    id: `prayer-${dateStr}`,
    date: dateStr,
    title: `Sacred Space — ${date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}`,
    theme: THEMES[dayOfYear % THEMES.length],
    scripture,
    stages: PRAYER_STAGES,
  };
}

export async function getTodayPrayer(): Promise<DailyPrayer> {
  const scripture = await getDailyScripture();
  return buildPrayer(new Date(), scripture);
}

export async function getPrayerById(id: string): Promise<DailyPrayer | undefined> {
  const today = await getTodayPrayer();
  if (today.id === id) return today;

  const prefix = 'prayer-';
  if (!id.startsWith(prefix)) return undefined;
  const targetDate = id.slice(prefix.length);
  const diff = Math.round((new Date().getTime() - new Date(targetDate).getTime()) / 86400000);
  if (diff < 0 || diff > 6) return undefined;

  const date = new Date();
  date.setDate(date.getDate() - diff);
  const scripture = await getDailyScripture();
  return buildPrayer(date, scripture);
}

export async function getPrayers(): Promise<DailyPrayer[]> {
  const today = await getTodayPrayer();
  const scripture = today.scripture;
  const prayers: DailyPrayer[] = [today];

  for (let i = 1; i <= 6; i++) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    prayers.push(buildPrayer(date, scripture));
  }

  return prayers;
}
