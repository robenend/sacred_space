import type { ReactNode } from 'react';

export function highlightText(text: string, query: string): ReactNode {
  if (!query) return text;
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = text.split(new RegExp(`(${escaped})`, 'gi'));
  return parts.map((part, i) =>
    part.toLowerCase() === query.toLowerCase()
      ? <mark key={i} style={{ background: '#fef08a', borderRadius: '2px' }}>{part}</mark>
      : part,
  );
}

export function snippet(html: string, query: string, maxLen = 120): string {
  const text = html.replace(/<[^>]*>/g, '');
  const lower = text.toLowerCase();
  const qLower = query.toLowerCase();
  const idx = lower.indexOf(qLower);
  if (idx === -1) return text.slice(0, maxLen) + (text.length > maxLen ? '...' : '');

  const start = Math.max(0, idx - Math.floor((maxLen - query.length) / 2));
  const end = Math.min(text.length, start + maxLen);
  let out = text.slice(start, end);
  if (start > 0) out = '...' + out;
  if (end < text.length) out += '...';
  return out;
}

export function snippetHighlighted(html: string, query: string, maxLen = 120): string {
  const text = html.replace(/<[^>]*>/g, '');
  const lower = text.toLowerCase();
  const qLower = query.toLowerCase();
  const idx = lower.indexOf(qLower);
  if (idx === -1) return text.slice(0, maxLen) + (text.length > maxLen ? '...' : '');

  const start = Math.max(0, idx - Math.floor((maxLen - query.length) / 2));
  const end = Math.min(text.length, start + maxLen);
  let out = text.slice(start, end);
  if (start > 0) out = '...' + out;
  if (end < text.length) out += '...';

  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  out = out.replace(new RegExp(`(${escaped})`, 'gi'), '<mark style="background:#fef08a;border-radius:2px">$1</mark>');
  return out;
}
