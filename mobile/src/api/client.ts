import Constants from 'expo-constants';
import type {
  DailyPrayer,
  JournalEntry,
  CreateJournalEntryDto,
  Course,
  Lesson,
  PaginatedCourses,
  UserProfile,
} from '@shared/types';

const DEV_API =
  Constants.expoConfig?.hostUri?.split(':')[0] ?? 'localhost';

export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ?? `http://${DEV_API}:3000/api`;

const AUTH_TOKEN_KEY = 'auth_token';

async function getSecureStore() {
  try {
    const { default: SecureStore } = await import('expo-secure-store');
    return SecureStore;
  } catch {
    return null;
  }
}

export async function getToken(): Promise<string | null> {
  const SecureStore = await getSecureStore();
  if (SecureStore) {
    try {
      return await SecureStore.getItemAsync(AUTH_TOKEN_KEY);
    } catch {
      return null;
    }
  }
  try {
    return localStorage.getItem(AUTH_TOKEN_KEY);
  } catch {
    return null;
  }
}

export async function setToken(token: string | null): Promise<void> {
  const SecureStore = await getSecureStore();
  if (token) {
    if (SecureStore) {
      await SecureStore.setItemAsync(AUTH_TOKEN_KEY, token);
    } else {
      try { localStorage.setItem(AUTH_TOKEN_KEY, token); } catch {}
    }
  } else {
    if (SecureStore) {
      await SecureStore.deleteItemAsync(AUTH_TOKEN_KEY);
    } else {
      try { localStorage.removeItem(AUTH_TOKEN_KEY); } catch {}
    }
  }
}

async function request<T>(
  path: string,
  options?: RequestInit,
  auth = true,
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (auth) {
    const token = await getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    headers,
    ...options,
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(body || `API error: ${res.status}`);
  }

  return res.json() as Promise<T>;
}

export const api = {
  login: (data: { email: string; password: string }) =>
    request<{ token: string; user: UserProfile }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    }, false),

  getProfile: () =>
    request<UserProfile>('/auth/profile'),

  updateProfile: (data: { name?: string; preferredReminderTime?: string }) =>
    request<UserProfile>('/auth/profile', {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    request<{ success: boolean }>('/auth/password', {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  getTodayPrayer: () => request<DailyPrayer>('/prayers/today', {}, false),
  getPrayers: () => request<DailyPrayer[]>('/prayers', {}, false),
  getPrayer: (id: string) => request<DailyPrayer>(`/prayers/${id}`, {}, false),

  getJournal: () => request<JournalEntry[]>('/journal'),
  createJournal: (data: CreateJournalEntryDto) =>
    request<JournalEntry>('/journal', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  updateJournal: (id: string, data: { content: string }) =>
    request<JournalEntry>(`/journal/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
  deleteJournal: (id: string) =>
    request<{ success: boolean }>(`/journal/${id}`, { method: 'DELETE' }),

  getCourses: (params?: { page?: number; limit?: number; q?: string }) => {
    const sp = new URLSearchParams();
    if (params?.page) sp.set('page', String(params.page));
    if (params?.limit) sp.set('limit', String(params.limit));
    if (params?.q) sp.set('q', params.q);
    const qs = sp.toString();
    return request<PaginatedCourses>(`/courses${qs ? '?' + qs : ''}`);
  },
  createCourse: (data: { title: string }) =>
    request<Course>('/courses', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  getCourse: (id: string) => request<Course>(`/courses/${id}`),
  updateCourse: (id: string, data: { title?: string }) =>
    request<Course>(`/courses/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
  deleteCourse: (id: string) =>
    request<{ success: boolean }>(`/courses/${id}`, { method: 'DELETE' }),
  createLesson: (courseId: string, data: { title: string; content: string }) =>
    request<Lesson>(`/courses/${courseId}/lessons`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  updateLesson: (id: string, data: { title?: string; content?: string }) =>
    request<Lesson>(`/lessons/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
  deleteLesson: (id: string) =>
    request<{ success: boolean }>(`/lessons/${id}`, { method: 'DELETE' }),
};
