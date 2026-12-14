import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export type TicketHolder = {
  id: string;
  full_name?: string | null;
  email?: string | null;
  tickets?: number | null;
  pharmacy_name?: string | null;
};

const BRAND = "BIOMED FAMILY";
// Classic orange admission-ticket palette from the owner's reference.
const PRIMARY: [number, number, number] = [202, 71, 36];
const DEEP: [number, number, number] = [93, 42, 19];
const ACCENT: [number, number, number] = [248, 178, 57];
const INK: [number, number, number] = [48, 26, 12];
const MUTED: [number, number, number] = [104, 62, 28];

function splitName(full?: string | null) {
  const parts = String(full ?? "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { first: "Member", last: "" };
  return { first: parts[0], last: parts.slice(1).join(" ") };
}

function serial(userId: string, index: number) {
  const short = userId.replace(/-/g, "").slice(0, 6).toUpperCase();
  return `BF-${short}-${String(index).padStart(4, "0")}`;
}

/** Vector admission ticket: orange stock, red inset border and tear-off stub. */
function drawTicket(
  doc: jsPDF,
  opts: {
    x: number; y: number; w: number; h: number;
    first: string; last: string; serialCode: string;
    ticketNo: number; ticketTotal: number;
    pharmacy?: string | null; raffleDate: string;
  },
) {
  const { x, y, w, h } = opts;
  const stubH = 25;
  const dividerY = y + h - stubH;
  doc.setFillColor(...ACCENT);
  doc.rect(x, y, w, h, "F");
  doc.setDrawColor(...PRIMARY);
  doc.setLineWidth(0.9);
  doc.roundedRect(x + 5, y + 5, w - 10, h - 10, 4, 4, "S");
  doc.setLineDashPattern([2, 2], 0);
  doc.line(x + 5, dividerY, x + w - 5, dividerY);
  doc.setLineDashPattern([], 0);
  doc.setFillColor(255, 255, 255);
  for (const cx of [x, x + w]) {
    doc.circle(cx, y, 4, "F");
    doc.circle(cx, y + h, 4, "F");
    doc.circle(cx, dividerY, 3, "F");
    for (let cy = y + 10; cy < y + h - 5; cy += 7) doc.circle(cx, cy, 1.4, "F");
  }
  const center = x + w / 2;
  const textW = w - 18;
  const fit = (text: string) => {
    if (doc.getTextWidth(text) <= textW) return text;
    let clipped = text;
    while (clipped.length && doc.getTextWidth(`${clipped}...`) > textW) clipped = clipped.slice(0, -1);
    return `${clipped}...`;
  };
  doc.setTextColor(...INK);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("TICKET", center, y + 19, { align: "center" });
  doc.setFontSize(5);
  doc.text(BRAND, center, y + 27, { align: "center" });
  doc.setFontSize(7);
  doc.text(fit(opts.first.toUpperCase()), center, y + 39, { align: "center" });
  doc.text(fit(opts.last.toUpperCase()), center, y + 48, { align: "center" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(5);
  doc.text(fit(opts.pharmacy || "Pharmacy: —"), center, y + 57, { align: "center" });
  doc.text(`CHRISTMAS DRAW: ${opts.raffleDate.toUpperCase()}`, center, y + 66, { align: "center" });
  doc.setFont("courier", "bold");
  doc.setFontSize(6.5);
  doc.text(opts.serialCode, center, dividerY + 10, { align: "center" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(4.5);
  doc.text(`${opts.ticketNo} OF ${opts.ticketTotal}  |  NON-TRANSFERABLE`, center, dividerY + 18, { align: "center" });

}

export async function downloadTicketsPdf(
  holders: TicketHolder[],
  opts: { raffleDate?: string; filename?: string } = {},
) {
  const raffleDate = opts.raffleDate ?? "December 18";
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 28;
  const generated = new Date().toLocaleString();

  const rows = holders
    .map((h) => ({ ...h, count: Math.max(0, Math.floor(Number(h.tickets ?? 0))) }))
    .filter((h) => h.count > 0)
    .sort((a, b) => b.count - a.count || String(a.full_name ?? "").localeCompare(String(b.full_name ?? "")));

  const totalTickets = rows.reduce((s, r) => s + r.count, 0);

  // ---- Cover / summary ----
  doc.setFillColor(...DEEP);
  doc.rect(0, 0, pageW, 120, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text("Raffle Tickets", margin, 58);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.text(`${BRAND} · Christmas raffle draw ${raffleDate}`, margin, 78);
  doc.setFontSize(9);
  doc.text(`Generated ${generated}`, margin, 96);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(...ACCENT);
  doc.text(`${totalTickets} tickets · ${rows.length} holders`, pageW - margin, 96, { align: "right" });

  autoTable(doc, {
    startY: 150,
    head: [["Holder", "Email", "Pharmacy", "Tickets"]],
    body: rows.map((r) => [
      r.full_name ?? "—",
      r.email ?? "—",
      r.pharmacy_name ?? "—",
      String(r.count),
    ]),
    styles: { fontSize: 9, cellPadding: 5, textColor: INK },
    headStyles: { fillColor: PRIMARY, textColor: 255, fontStyle: "bold" },
    alternateRowStyles: { fillColor: [255, 245, 225] },
    columnStyles: { 3: { halign: "right", cellWidth: 60 } },
    margin: { left: margin, right: margin },
  });

  // ---- Ticket sheets ----
  const columns = 4;
  const gap = 8;
  const cardW = (pageW - margin * 2 - gap * (columns - 1)) / columns;
  const cardH = 100;
  const headerH = 30;
  const perPage = columns * Math.floor((pageH - margin * 2 - headerH + gap) / (cardH + gap));

  let slot = perPage; // force a new page on first ticket
  let pageHolder = "";

  const newSheet = (holderLabel: string) => {
    doc.addPage();
    doc.setFillColor(...DEEP);
    doc.rect(0, 0, pageW, 30, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.text(`${BRAND} · RAFFLE TICKETS`, margin, 19);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.text(holderLabel, pageW - margin, 19, { align: "right" });
    slot = 0;
  };

  for (const r of rows) {
    const { first, last } = splitName(r.full_name);
    const label = `${first} ${last}`.trim();
    pageHolder = label;
    // each holder starts on a fresh sheet
    newSheet(label);
    for (let i = 1; i <= r.count; i++) {
      if (slot >= perPage) newSheet(pageHolder);
      const y = margin + headerH + Math.floor(slot / columns) * (cardH + gap);
      drawTicket(doc, {
        x: margin + (slot % columns) * (cardW + gap),
        y,
        w: cardW,
        h: cardH,
        first,
        last,
        serialCode: serial(r.id, i),
        ticketNo: i,
        ticketTotal: r.count,
        pharmacy: r.pharmacy_name ?? null,
        raffleDate,
      });
      slot++;
    }
  }

  // footer page numbers
  const pages = doc.getNumberOfPages();
  for (let p = 1; p <= pages; p++) {
    doc.setPage(p);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...MUTED);
    doc.text(`Page ${p} of ${pages}`, pageW / 2, pageH - 18, { align: "center" });
  }

  doc.save(opts.filename ?? "raffle-tickets.pdf");
}
