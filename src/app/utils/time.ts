/** Devuelve la hora actual en la zona horaria de Lima (America/Lima, UTC-5). */
export function getNowInLima(): Date {
  return new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Lima' }));
}

/** Formatea HH:mm desde un objeto Date. */
export function formatHHMM(date: Date): string {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}
