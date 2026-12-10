// Every derived number lives here. Screens never calculate on their own.
import type { Db, PartnerBill, Project, ProjectStatus, Termin } from '../data/types';
import { TODAY } from '../data/seed';

export type Period = 'Month' | 'Quarter' | 'Year';
export const periodRange = (p: Period): [string, string] =>
  p === 'Month' ? ['2026-11-01', '2026-11-30'] : p === 'Quarter' ? ['2026-10-01', '2026-12-31'] : ['2026-01-01', '2026-12-31'];
const inRange = (d: string | undefined, [a, b]: [string, string]) => !!d && d >= a && d <= b;

export const daysBetween = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
export const isOverdue = (t: Termin) => t.status === 'invoiced' && t.due < TODAY;
export const daysOverdue = (t: Termin) => daysBetween(t.due, TODAY);

export const terminsOf = (db: Db, projectId: string) => db.termins.filter((t) => t.projectId === projectId).sort((a, b) => a.n - b.n);
export const projectValue = (db: Db, projectId: string) => terminsOf(db, projectId).reduce((s, t) => s + t.amount, 0);

/** Status follows the money, in one fixed order: Contract → Delivery → Invoiced → Paid → Closed. */
export const projectStatus = (db: Db, p: Project): ProjectStatus => {
  if (p.closed) return 'Closed';
  const ts = terminsOf(db, p.id);
  if (ts.length && ts.every((t) => t.status === 'paid')) return 'Paid';
  if (ts.some((t) => t.status === 'invoiced')) return 'Invoiced';
  return p.start <= TODAY ? 'Delivery' : 'Contract';
};

/** Unpaid invoices by days past due, as of today. The four buckets never overlap and always add up to Outstanding. */
export const ageing = (db: Db) => {
  const open = db.termins.filter((t) => t.status === 'invoiced');
  const bucket = (lo: number, hi: number) => open.filter((t) => { const d = daysOverdue(t); return d >= lo && d <= hi; });
  return { open, current: open.filter((t) => !isOverdue(t)), b30: bucket(1, 30), b60: bucket(31, 60), b90: bucket(61, Infinity) };
};

export type BillState = 'ready' | 'hold' | 'paid';
export const billState = (db: Db, b: PartnerBill): BillState => {
  if (b.paidOn) return 'paid';
  return db.termins.find((t) => t.id === b.fundedBy)?.status === 'paid' ? 'ready' : 'hold';
};

/** The four headline numbers, each with one written definition (shown in the UI). */
export const kpis = (db: Db, period: Period) => {
  const r = periodRange(period);
  const contracted = db.projects.filter((p) => inRange(p.start, r) || (period === 'Year' && p.start.startsWith('2026'))).reduce((s, p) => s + projectValue(db, p.id), 0);
  const invoicedT = db.termins.filter((t) => inRange(t.issued, r));
  const paidT = db.termins.filter((t) => t.status === 'paid' && inRange(t.paidOn, r));
  const open = db.termins.filter((t) => t.status === 'invoiced');
  return {
    contracted, contractCount: db.projects.filter((p) => inRange(p.start, r)).length,
    invoiced: invoicedT.reduce((s, t) => s + t.amount, 0), invoicedCount: invoicedT.length,
    paid: paidT.reduce((s, t) => s + t.amount, 0), paidCount: paidT.length,
    outstanding: open.reduce((s, t) => s + t.amount, 0), overdueCount: open.filter(isOverdue).length,
  };
};
export const definitions = {
  contracted: 'Total value of signed contracts whose project starts in the period. Counted once, on the start date.',
  invoiced: 'Invoices sent to clients in the period, counted on the invoice date, paid or not.',
  paid: 'Cash received from clients in the period, counted on the payment date. Invoices that are sent but unpaid are not included.',
  outstanding: 'Everything invoiced and not yet paid, today. Overdue = past its due date.',
  // Billing ageing: unpaid invoices grouped by days past their due date, as of today.
  current: 'Invoices sent and unpaid whose due date has not passed yet.',
  b30: 'Invoices sent and unpaid, 1 to 30 days past their due date. Counted from the due date to today.',
  b60: 'Invoices sent and unpaid, 31 to 60 days past their due date.',
  b90: 'Invoices sent and unpaid, more than 60 days past their due date. These are the first to chase.',
  // Partner payables: a bill is ready only once the client termin that funds it is paid.
  ready: 'Partner bills whose funding client termin is already paid, and that we have not paid yet.',
  hold: 'Partner bills whose funding client termin is not paid yet. They move to Ready to pay by themselves when the client pays.',
  dueWeek: 'Unpaid partner bills due in the next 7 days, including any already past their due date, ready or on hold.',
  billsPaid: 'Partner bills we have paid out, counted on the date we paid them.',
  // Project page: the same termin and bills as Billing and Revenue, filtered to this project.
  contractValue: 'Sum of every termin on this project, as signed in the contract.',
  projectPaid: 'Termin the client has paid, counted on the payment date. The percentage is paid ÷ contract value.',
  partnerCost: 'Every partner bill on this project, paid or not. "Paid" is the part already sent to partners.',
};

export const monthly = (db: Db) => {
  const m = Array.from({ length: 12 }, (_, i) => ({ month: i, paid: 0, unpaid: 0, projected: 0 }));
  for (const t of db.termins) {
    if (t.status === 'paid' && t.paidOn?.startsWith('2026')) m[+t.paidOn.slice(5, 7) - 1].paid += t.amount;
    if (t.status === 'invoiced' && t.issued?.startsWith('2026')) m[+t.issued.slice(5, 7) - 1].unpaid += t.amount;
    const when = t.status === 'paid' ? t.paidOn : t.due;
    if (when?.startsWith('2026')) m[+when.slice(5, 7) - 1].projected += t.amount;
  }
  return m;
};

export const byDivision = (db: Db) => {
  const plan: Record<string, number> = { 'Digital Services': 3600, 'Managed IT': 3400, 'Data & Analytics': 2200 };
  return Object.keys(plan).map((d) => {
    const paid = db.termins.filter((t) => t.status === 'paid' && t.paidOn?.startsWith('2026') && db.projects.find((p) => p.id === t.projectId)?.division === d).reduce((s, t) => s + t.amount, 0);
    return { division: d, paid, plan: plan[d], pct: Math.round((paid / plan[d]) * 100) };
  });
};

export const attention = (db: Db) => {
  const items: { kind: 'overdue' | 'ending' | 'partner' | 'ready'; title: string; detail: string; href: string }[] = [];
  for (const t of db.termins.filter(isOverdue).sort((a, b) => a.due.localeCompare(b.due))) {
    const p = db.projects.find((x) => x.id === t.projectId)!;
    items.push({ kind: 'overdue', title: `${t.invoiceNo} is ${daysOverdue(t)} days overdue`, detail: `${p.client} · ${t.label}`, href: `#/billing/${t.id}` });
  }
  for (const t of db.termins.filter((x) => x.status === 'ready')) {
    const p = db.projects.find((x) => x.id === t.projectId)!;
    items.push({ kind: 'ready', title: `Termin ${t.n} is ready to invoice`, detail: `${p.name} · ${t.label}`, href: `#/projects/${p.id}` });
  }
  for (const b of db.bills.filter((x) => billState(db, x) === 'ready' && daysBetween(TODAY, x.due) <= 7)) {
    items.push({ kind: 'partner', title: `Partner payment due ${b.due === '2026-12-04' ? 'Friday' : b.due}`, detail: `${b.partner} · ${b.ref}`, href: '#/payables' });
  }
  for (const p of db.projects.filter((x) => !x.closed && daysBetween(TODAY, x.end) >= 0 && daysBetween(TODAY, x.end) <= 14)) {
    items.push({ kind: 'ending', title: `Contract ends in ${daysBetween(TODAY, p.end)} days`, detail: `${p.name} · no renewal yet`, href: `#/projects/${p.id}` });
  }
  return items;
};
