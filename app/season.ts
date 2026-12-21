// Lucknow, IST. Keep lunar dates explicit since local observance can vary.
export const rajab = {
  start: Date.parse("2026-12-22T17:18:00+05:30"),
  end: Date.parse("2026-12-23T17:18:00+05:30"),
}
export function seasonAt(now: number) {
  const local = new Date(now + 330 * 60_000)
  const month = local.getUTCMonth() + 1
  const day = local.getUTCDate()
  if (now >= rajab.start && now < rajab.end) return "rajab"
  if (month === 12 && (day === 24 || day === 25)) return "christmas"
  return month === 12 || month === 1 ? "winter" : "regular"
}

