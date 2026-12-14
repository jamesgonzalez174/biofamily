import { describe, expect, test } from "bun:test";
import { ticketMonthRange, sumMemberTickets } from "./ticket-month";

describe("monthly tickets", () => {
  test("filters a month using an inclusive start and exclusive next month", () => {
    expect(ticketMonthRange("2026-11")).toEqual({ start: "2026-11-01", end: "2026-12-01" });
  });
  test("December ends at the next year's January", () => {
    expect(ticketMonthRange("2026-12")).toEqual({ start: "2026-12-01", end: "2027-01-01" });
  });
  test("all months and invalid months do not create date filters", () => {
    for (const month of ["", "2026-13", "2026-00", "2026-1", "0000-01"]) expect(ticketMonthRange(month)).toBeNull();
  });
  test("adds credited invoice tickets separately for each member", () => {
    const totals = sumMemberTickets([
      { user_id: "a", tickets: 3 }, { user_id: "a", tickets: 2 }, { user_id: "b", tickets: 1 },
    ]);
    expect(totals.get("a")).toBe(5);
    expect(totals.get("b")).toBe(1);
    expect(totals.get("no-credit") ?? 0).toBe(0);
  });
});