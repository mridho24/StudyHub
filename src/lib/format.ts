export const difficultyLabels = {
  beginner: "Pemula",
  intermediate: "Menengah",
  advanced: "Lanjutan",
} as const;

export function formatNumber(value: number) {
  return new Intl.NumberFormat("id-ID").format(value);
}

export function formatCompact(value: number) {
  return new Intl.NumberFormat("id-ID", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

export function formatDate(value: string | Date, withTime = false) {
  const date = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  }).format(date);
}

export function relativeTime(value: string | Date) {
  const date = typeof value === "string" ? new Date(value) : value;
  const diff = date.getTime() - Date.now();
  const abs = Math.abs(diff);
  const formatter = new Intl.RelativeTimeFormat("id-ID", { numeric: "auto" });

  const minute = 60_000;
  const hour = 60 * minute;
  const day = 24 * hour;
  const week = 7 * day;

  if (abs < minute) return "baru saja";
  if (abs < hour) return formatter.format(Math.round(diff / minute), "minute");
  if (abs < day) return formatter.format(Math.round(diff / hour), "hour");
  if (abs < week) return formatter.format(Math.round(diff / day), "day");
  return formatDate(date);
}

export function greeting(date = new Date()) {
  const hour = date.getHours();
  if (hour < 11) return "Selamat pagi";
  if (hour < 15) return "Selamat siang";
  if (hour < 19) return "Selamat sore";
  return "Selamat malam";
}

export function levelProgress(xp: number) {
  const currentLevelFloor = Math.pow(Math.max(1, Math.floor(Math.sqrt(xp / 100))), 2) * 100;
  const nextLevelFloor = Math.pow(Math.floor(Math.sqrt(xp / 100)) + 1, 2) * 100;
  const span = Math.max(1, nextLevelFloor - currentLevelFloor);
  const progress = Math.min(100, Math.round(((xp - currentLevelFloor) / span) * 100));
  return { progress, nextLevelXp: nextLevelFloor, currentLevelFloor };
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);
}
