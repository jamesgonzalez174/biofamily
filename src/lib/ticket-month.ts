/** Calendar months follow the invoice date, not the date a sync ran. */
export function ticketMonthRange(month: string) {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month) || month.startsWith("0000")) return null;
  const year = Number(month.slice(0, 4));
  const number = Number(month.slice(5));
  const next = number === 12 ? `${year + 1}-01` : `${year}-${String(number + 1).padStart(2, "0")}`;
  return { start: `${month}-01`, end: `${next}-01` };
}

export function sumMemberTickets(rows: readonly { user_id: string; tickets: number }[]) {
  const totals = new Map<string, number>();
  for (const row of rows) totals.set(row.user_id, (totals.get(row.user_id) ?? 0) + row.tickets);
  return totals;
}

export function ticketMonthLabel(month: string) {
  return ticketMonthRange(month)
    ? new Date(`${month}-01T12:00:00Z`).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" })
    : "All months";
}