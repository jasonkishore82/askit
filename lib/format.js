const BYTES_PER_KB = 1024;
const SIZE_UNITS = ["B", "KB", "MB", "GB"];

export function formatBytes(bytes) {
  let value = bytes;
  let unit = 0;
  while (value >= BYTES_PER_KB && unit < SIZE_UNITS.length - 1) {
    value /= BYTES_PER_KB;
    unit += 1;
  }
  const digits = unit === 0 || value >= 10 ? 0 : 1;
  return `${value.toFixed(digits)} ${SIZE_UNITS[unit]}`;
}

const dayFormat = new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short", year: "numeric" });
const timeFormat = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" });

function isSameDay(a, b) {
  return a.toDateString() === b.toDateString();
}

export function formatDate(iso) {
  const date = new Date(iso);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  if (isSameDay(date, today)) return `Today, ${timeFormat.format(date)}`;
  if (isSameDay(date, yesterday)) return `Yesterday, ${timeFormat.format(date)}`;
  return dayFormat.format(date);
}

export function formatTime(iso) {
  return timeFormat.format(new Date(iso));
}

export function fileExtension(name) {
  const dot = name.lastIndexOf(".");
  return dot === -1 ? "" : name.slice(dot + 1).toLowerCase();
}
