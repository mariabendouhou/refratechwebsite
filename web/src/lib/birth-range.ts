/* Birth date limits for the CV form: ages 16 to 75 on the given day, as ISO dates (YYYY-MM-DD)
   in local time. Not toISOString(): that is UTC, a day early east of Greenwich (Algeria is UTC+1). */
const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export function birthRange(today: Date): { min: string; max: string } {
  const yearsAgo = (n: number) => new Date(today.getFullYear() - n, today.getMonth(), today.getDate());
  return { min: iso(yearsAgo(75)), max: iso(yearsAgo(16)) };
}
