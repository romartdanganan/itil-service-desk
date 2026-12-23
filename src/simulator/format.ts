/** 545 becomes "9:05 am". */
export function clock(minutes: number): string {
  const days = Math.floor(minutes / 1440);
  const inDay = minutes % 1440;
  const hours = Math.floor(inDay / 60);
  const time = `${hours % 12 || 12}:${String(inDay % 60).padStart(2, "0")} ${hours < 12 ? "am" : "pm"}`;
  if (days === 0) return time;
  return days === 1 ? `tomorrow, ${time}` : `in ${days} days, ${time}`;
}

/** 95 becomes "1 h 35 min". */
export function duration(minutes: number): string {
  const total = Math.abs(minutes);
  const hours = Math.floor(total / 60);
  if (!hours) return `${total} min`;
  return total % 60 ? `${hours} h ${total % 60} min` : `${hours} h`;
}
