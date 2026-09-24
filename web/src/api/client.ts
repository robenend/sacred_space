const API_BASE = import.meta.env.VITE_API_URL ?? '/api';

function getToken(): string | null {
  return localStorage.getItem('token');
}

export function setToken(token: string | null) {
  if (token) localStorage.setItem('token', token);
  else localStorage.removeItem('token');
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, {
    headers: { ...headers, ...options?.headers as Record<string, string> },
    ...options,
  });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json() as Promise<T>;
}

export const api = {
  login: (data: { email: string; password: string }) =>
    request<{ token: string; user: import('@shared/types').UserProfile }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  register: (data: { email: string; password: string; name?: string }) =>
    request<{ token: string; user: import('@shared/types').UserProfile }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  getProfile: () =>
    request<import('@shared/types').UserProfile>('/auth/profile'),
  updateProfile: (data: { name?: string; preferredReminderTime?: string }) =>
    request<import('@shared/types').UserProfile>('/auth/profile', {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    request<{ success: boolean }>('/auth/password', {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
  getTodayPrayer: () => request<import('@shared/types').DailyPrayer>('/prayers/today'),
  getPrayers: () => request<import('@shared/types').DailyPrayer[]>('/prayers'),
  getPrayer: (id: string) =>
    request<import('@shared/types').DailyPrayer>(`/prayers/${id}`),
  getJournal: () => request<import('@shared/types').JournalEntry[]>('/journal'),
  createJournal: (data: import('@shared/types').CreateJournalEntryDto) =>
    request<import('@shared/types').JournalEntry>('/journal', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  updateJournal: (id: string, data: { content: string }) =>
    request<import('@shared/types').JournalEntry>(`/journal/${id}`, {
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
    return request<import('@shared/types').PaginatedCourses>(`/courses${qs ? '?' + qs : ''}`);
  },
  createCourse: (data: { title: string }) =>
    request<import('@shared/types').Course>('/courses', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  getCourse: (id: string) =>
    request<import('@shared/types').Course>(`/courses/${id}`),
  updateCourse: (id: string, data: { title?: string }) =>
    request<import('@shared/types').Course>(`/courses/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
  deleteCourse: (id: string) =>
    request<{ success: boolean }>(`/courses/${id}`, { method: 'DELETE' }),
  createLesson: (courseId: string, data: { title: string; content: string }) =>
    request<import('@shared/types').Lesson>(`/courses/${courseId}/lessons`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  updateLesson: (id: string, data: { title?: string; content?: string }) =>
    request<import('@shared/types').Lesson>(`/lessons/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
  deleteLesson: (id: string) =>
    request<{ success: boolean }>(`/lessons/${id}`, { method: 'DELETE' }),
};
