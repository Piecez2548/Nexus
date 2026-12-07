// Small pure helpers behind the Dashboard's greeting, todo date chips and
// habit progress, kept out of the components so they can be unit-tested.

export type DayPart = "morning" | "afternoon" | "evening" | "night";

export function getDayPart(now = new Date()): DayPart {
  const hour = now.getHours();
  if (hour >= 5 && hour < 12) return "morning";
  if (hour >= 12 && hour < 17) return "afternoon";
  if (hour >= 17 && hour < 21) return "evening";
  return "night";
}

// Local "yyyy-MM-dd" (not toISOString, which is UTC), matching how todo due
// dates and habit check-ins are stored.
export function localDateKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export type DueChipKind = "overdue" | "today" | "tomorrow" | "upcoming";

export function getDueChipKind(dueDate: string, now = new Date()): DueChipKind {
  const today = localDateKey(now);
  const tomorrow = localDateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1));
  if (dueDate < today) return "overdue";
  if (dueDate === today) return "today";
  if (dueDate === tomorrow) return "tomorrow";
  return "upcoming";
}

// How many of the last `days` calendar days (today included) have a check-in.
export function countRecentCheckIns(completedDates: string[], now = new Date(), days = 7): number {
  const recent = new Set<string>();
  for (let offset = 0; offset < days; offset += 1) {
    recent.add(localDateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset)));
  }
  return new Set(completedDates.filter((date) => recent.has(date))).size;
}
