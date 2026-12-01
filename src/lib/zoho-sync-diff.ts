/**
 * Decides whether a record from Zoho matches what the app already stored, so
 * the sync can skip rewriting it. Anything uncertain counts as changed.
 */

export type StoredCustomer = {
  email: string | null;
  full_name: string | null;
  company_name: string | null;
  loyalty_points: number | string | null;
  history_points: number | string | null;
  lmt: string | null;
};

export type StoredInvoice = {
  pharmacy_id: string | null;
  status: string | null;
  balance: number | string | null;
  total: number | string | null;
  zoho_tickets: number | null;
  lmt: string | null;
};

const sameNum = (a: unknown, b: unknown): boolean => {
  const an = a === null || a === undefined ? null : Number(a);
  const bn = b === null || b === undefined ? null : Number(b);
  return an === bn;
};

const sameText = (a: unknown, b: unknown): boolean =>
  (a === undefined || a === null ? null : String(a)) ===
  (b === undefined || b === null ? null : String(b));

export function isCustomerUnchanged(
  incoming: {
    email: string | null;
    full_name: string | null;
    company_name: string | null;
    loyalty_points: number | null;
    history_points: number | null;
    raw: { last_modified_time?: unknown } | null | undefined;
  },
  stored: StoredCustomer | undefined,
): boolean {
  if (!stored) return false;
  const lmt = incoming.raw?.last_modified_time;
  if (!lmt || !stored.lmt || String(lmt) !== stored.lmt) return false;
  return (
    sameText(incoming.email, stored.email) &&
    sameText(incoming.full_name, stored.full_name) &&
    sameText(incoming.company_name, stored.company_name) &&
    sameNum(incoming.loyalty_points, stored.loyalty_points) &&
    sameNum(incoming.history_points, stored.history_points)
  );
}

export function isPharmacyUnchanged(
  incoming: { name: string; address: string | null; invoice_references: string[]; is_active: boolean },
  stored:
    | { name?: string | null; address?: string | null; invoice_references?: string[] | null; is_active?: boolean | null }
    | undefined,
): boolean {
  if (!stored) return false;
  const storedRefs = Array.isArray(stored.invoice_references) ? stored.invoice_references : [];
  return (
    stored.name === incoming.name &&
    sameText(stored.address, incoming.address) &&
    stored.is_active === incoming.is_active &&
    storedRefs.length === incoming.invoice_references.length &&
    storedRefs.every((ref, i) => ref === incoming.invoice_references[i])
  );
}

/**
 * `listItem` is a row from Zoho's invoice list (no custom fields).
 * `mappedPharmacyId` is the pharmacy this invoice's customer maps to today.
 */
export function isInvoiceUnchanged(
  listItem: { last_modified_time?: unknown; status?: unknown; balance?: unknown; total?: unknown },
  stored: StoredInvoice | undefined,
  mappedPharmacyId: string | null,
): boolean {
  if (!stored) return false;
  const lmt = listItem.last_modified_time;
  if (!lmt || !stored.lmt || String(lmt) !== stored.lmt) return false;
  if ((stored.pharmacy_id ?? null) !== (mappedPharmacyId ?? null)) return false;
  return (
    sameText(listItem.status, stored.status) &&
    sameNum(listItem.balance ?? 0, stored.balance ?? 0) &&
    sameNum(listItem.total ?? 0, stored.total ?? 0)
  );
}
