/** Returns "YYYY-MM-DD" for a given Date object (local date). */
export const toDateString = (date: Date): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

/** Returns today's date string "YYYY-MM-DD". */
export const todayString = (): string => toDateString(new Date());

/** Adds (or subtracts) days to a "YYYY-MM-DD" string. */
export const shiftDate = (dateStr: string, days: number): string => {
  // Use noon to avoid DST edge-cases
  const d = new Date(`${dateStr}T12:00:00`);
  d.setDate(d.getDate() + days);
  return toDateString(d);
};

/** Returns a human-friendly label for a date string. */
export const formatDateLabel = (dateStr: string): string => {
  const today = todayString();
  const yesterday = shiftDate(today, -1);
  if (dateStr === today) return 'Today';
  if (dateStr === yesterday) return 'Yesterday';
  const d = new Date(`${dateStr}T12:00:00`);
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
};
