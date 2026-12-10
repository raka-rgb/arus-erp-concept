// Business rules from docs/analysis.md, written as tests. Each test name starts with its rule id.
import { describe, expect, it } from 'vitest';
import { seed, TODAY } from './data/seed';
import { reducer } from './state/store';
import { ageing, billState, byDivision, kpis, monthly, projectStatus, terminsOf } from './state/selectors';
import type { Db } from './data/types';

const run = (db: Db, ...actions: Parameters<typeof reducer>[1][]) => actions.reduce(reducer, db);
const statusOf = (db: Db, id: string) => projectStatus(db, db.projects.find((p) => p.id === id)!);

describe('Arus business rules', () => {
  it('BR-01 one definition per number: Revenue, divisions and the Year KPI agree on Paid', () => {
    const db = seed();
    const year = kpis(db, 'Year').paid;
    expect(monthly(db).reduce((s, m) => s + m.paid, 0)).toBe(year);
    expect(byDivision(db).reduce((s, d) => s + d.paid, 0)).toBe(year);
  });

  it('BR-02 status follows the money, in a fixed order', () => {
    const db = seed();
    for (const p of db.projects) {
      const ts = terminsOf(db, p.id); const s = projectStatus(db, p);
      if (p.closed) expect(s).toBe('Closed');
      else if (ts.length && ts.every((t) => t.status === 'paid')) expect(s).toBe('Paid');
      else if (ts.some((t) => t.status === 'invoiced')) expect(s).toBe('Invoiced');
      else expect(s).toBe(p.start <= TODAY ? 'Delivery' : 'Contract');
    }
  });

  it('BR-03 recording the last payment moves a project to Paid without a manual step', () => {
    let db = seed();
    const p = db.projects.find((x) => !x.closed && terminsOf(db, x.id).some((t) => t.status !== 'paid'))!;
    for (const t of terminsOf(db, p.id)) {
      if (t.status === 'scheduled' || t.status === 'ready') db = run(db, { type: 'SEND_INVOICE', terminId: t.id });
      db = run(db, { type: 'RECORD_PAYMENT', terminId: t.id });
    }
    expect(statusOf(db, p.id)).toBe('Paid');
  });

  it('BR-04 a payment can only be recorded on a sent invoice', () => {
    const db = seed();
    const t = db.termins.find((x) => x.status === 'scheduled')!;
    expect(run(db, { type: 'RECORD_PAYMENT', terminId: t.id })).toBe(db);
  });

  it('BR-05 a partner bill moves from On hold to Ready when its client termin is paid', () => {
    let db = seed();
    const b = db.bills.find((x) => billState(db, x) === 'hold' && db.termins.find((t) => t.id === x.fundedBy)?.status === 'invoiced')!;
    db = run(db, { type: 'RECORD_PAYMENT', terminId: b.fundedBy });
    expect(billState(db, db.bills.find((x) => x.id === b.id)!)).toBe('ready');
  });

  it('BR-06 bills on hold cannot be paid out, even when selected', () => {
    const db = seed();
    const held = db.bills.filter((b) => billState(db, b) === 'hold').map((b) => b.id);
    expect(held.length).toBeGreaterThan(0);
    expect(run(db, { type: 'APPROVE_BILLS', ids: held })).toBe(db);
  });

  it('BR-07 winning a deal creates the project with termin that add up to the deal value', () => {
    const db = seed();
    for (const d of [...db.deals, { ...db.deals[0], id: 'odd', value: 1001 }]) {
      const next = run({ ...db, deals: [...db.deals, d] }, { type: 'WIN_DEAL', id: d.id });
      const p = next.projects[next.projects.length - 1];
      expect(terminsOf(next, p.id).reduce((s, t) => s + t.amount, 0)).toBe(d.value);
      expect(next.deals.find((x) => x.id === d.id)).toBeUndefined();
      expect(terminsOf(next, p.id)[0].status).toBe('ready');
    }
  });

  it('BR-08 a project can be closed only when every termin is paid', () => {
    const db = seed();
    const open = db.projects.find((p) => !p.closed && statusOf(db, p.id) !== 'Paid')!;
    expect(run(db, { type: 'CLOSE_PROJECT', id: open.id })).toBe(db);
  });

  it('BR-09 ageing buckets never overlap and add up to Outstanding', () => {
    const db = seed();
    const a = ageing(db);
    const ids = [...a.current, ...a.b30, ...a.b60, ...a.b90].map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBe(a.open.length);
    expect(a.open.reduce((s, t) => s + t.amount, 0)).toBe(kpis(db, 'Year').outstanding);
  });
});
