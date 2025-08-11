export function relativeTimeFromNow(iso: string): string {
  const now = Date.now();
  const then = new Date(iso).getTime();
  const diff = then - now;
  const absMs = Math.abs(diff);

  const units: { ms: number; name: Intl.RelativeTimeFormatUnit }[] = [
    { ms: 1000, name: "second" },
    { ms: 1000 * 60, name: "minute" },
    { ms: 1000 * 60 * 60, name: "hour" },
    { ms: 1000 * 60 * 60 * 24, name: "day" },
    { ms: 1000 * 60 * 60 * 24 * 7, name: "week" },
    { ms: 1000 * 60 * 60 * 24 * 30, name: "month" },
    { ms: 1000 * 60 * 60 * 24 * 365, name: "year" },
  ];

  let unit = units[0];
  for (let i = 1; i < units.length; i++) {
    if (absMs >= units[i].ms) {
      unit = units[i];
    } else {
      break;
    }
  }

  const value = Math.round(diff / unit.ms);
  return new Intl.RelativeTimeFormat(undefined, { numeric: "auto" }).format(
    value,
    unit.name,
  );
}
