import { createContext, useContext, useEffect, useReducer, useState, useCallback, type ReactNode } from 'react';
import type { Db, Deal, DealStage, Division } from '../data/types';
import { seed, TODAY } from '../data/seed';
import { addDays } from '../lib/format';
import { billState, projectStatus } from './selectors';

const KEY = 'arus-demo-v1';

export type Action =
  | { type: 'MOVE_DEAL'; id: string; stage: DealStage }
  | { type: 'ADD_DEAL'; deal: Omit<Deal, 'id' | 'stageSince'> }
  | { type: 'WIN_DEAL'; id: string }
  | { type: 'LOSE_DEAL'; id: string }
  | { type: 'MARK_READY'; terminId: string }
  | { type: 'SEND_INVOICE'; terminId: string }
  | { type: 'SEND_REMINDER'; terminId: string }
  | { type: 'RECORD_PAYMENT'; terminId: string }
  | { type: 'APPROVE_BILLS'; ids: string[] }
  | { type: 'CLOSE_PROJECT'; id: string }
  | { type: 'RESTORE'; db: Db }
  | { type: 'RESET' };

const log = (db: Db, text: string, projectId?: string, who = 'DS') => [{ id: `a${db.seq}`, projectId, who, text, at: TODAY }, ...db.activity];

export function reducer(db: Db, a: Action): Db {
  const next = { ...db, seq: db.seq + 1 };
  switch (a.type) {
    case 'MOVE_DEAL':
      return { ...next, deals: db.deals.map((d) => (d.id === a.id && d.stage !== a.stage ? { ...d, stage: a.stage, stageSince: TODAY } : d)) };
    case 'ADD_DEAL':
      return { ...next, deals: [...db.deals, { ...a.deal, id: `d${db.seq}`, stageSince: TODAY }] };
    case 'LOSE_DEAL':
      return { ...next, deals: db.deals.filter((d) => d.id !== a.id) };
    case 'WIN_DEAL': {
      const d = db.deals.find((x) => x.id === a.id);
      if (!d) return db;
      const id = `p${db.seq}`;
      const start = addDays(TODAY, 14);
      // BR-07: the three termin always add up to the deal value; the last one takes the rounding remainder.
      const split: [string, string, number, number][] = [['Down payment', 'Contract signed', 0.3, 7], ['Delivery', 'Main delivery accepted', 0.4, 90], ['Handover', 'Warranty starts', 0.3, 180]];
      return {
        ...next,
        deals: db.deals.filter((x) => x.id !== a.id),
        projects: [...db.projects, { id, code: `PRJ-2026-${db.seq}`, name: `${d.client} ${d.name.toLowerCase()}`, client: d.client, clientPic: 'To be confirmed', contractNo: 'Draft', pm: d.owner, owner: 'DS', division: d.division as Division, start, end: addDays(start, 180) }],
        termins: [...db.termins, ...split.map(([label, milestone, share, days], i) => ({ id: `${id}-t${i + 1}`, projectId: id, n: i + 1, label, milestone, amount: i < split.length - 1 ? Math.round(d.value * share) : d.value - split.slice(0, -1).reduce((sum, x) => sum + Math.round(d.value * x[2]), 0), due: addDays(start, days), status: (i === 0 ? 'ready' : 'scheduled') as 'ready' | 'scheduled', reminders: 0 }))],
        activity: log(db, `won the deal and created the project`, id),
      };
    }
    case 'MARK_READY':
      return { ...next, termins: db.termins.map((t) => (t.id === a.terminId && t.status === 'scheduled' ? { ...t, status: 'ready' } : t)), activity: log(db, 'marked a milestone as done, ready to invoice', db.termins.find((t) => t.id === a.terminId)?.projectId) };
    case 'SEND_INVOICE': {
      const t = db.termins.find((x) => x.id === a.terminId);
      if (!t || (t.status !== 'ready' && t.status !== 'scheduled')) return db;
      const invoiceNo = `INV-2026-${db.seq}`;
      return { ...next, termins: db.termins.map((x) => (x.id === t.id ? { ...x, status: 'invoiced', issued: TODAY, due: addDays(TODAY, 21), invoiceNo } : x)), activity: log(db, `sent ${invoiceNo} (${t.label})`, t.projectId, 'FL') };
    }
    case 'SEND_REMINDER': {
      const t = db.termins.find((x) => x.id === a.terminId)!;
      return { ...next, termins: db.termins.map((x) => (x.id === a.terminId ? { ...x, reminders: x.reminders + 1 } : x)), activity: log(db, `sent reminder ${t.reminders + 1} for ${t.invoiceNo}`, t.projectId, 'FL') };
    }
    case 'RECORD_PAYMENT': {
      const t = db.termins.find((x) => x.id === a.terminId);
      if (!t || t.status !== 'invoiced') return db;
      return { ...next, termins: db.termins.map((x) => (x.id === t.id ? { ...x, status: 'paid', paidOn: TODAY } : x)), activity: log(db, `recorded payment for ${t.invoiceNo}`, t.projectId, 'FL') };
    }
    case 'APPROVE_BILLS': {
      // BR-06: only bills whose funding client termin is paid can be paid out. Bills on hold are ignored, even if selected.
      const ok = db.bills.filter((b) => a.ids.includes(b.id) && billState(db, b) === 'ready').map((b) => b.id);
      if (!ok.length) return db;
      return { ...next, bills: db.bills.map((b) => (ok.includes(b.id) ? { ...b, paidOn: TODAY } : b)), activity: log(db, `approved ${ok.length} partner payment${ok.length > 1 ? 's' : ''}`) };
    }
    case 'CLOSE_PROJECT': {
      // BR-08: a project can be closed only once every termin is paid.
      const p = db.projects.find((x) => x.id === a.id);
      if (!p || projectStatus(db, p) !== 'Paid') return db;
      return { ...next, projects: db.projects.map((x) => (x.id === a.id ? { ...x, closed: true } : x)), activity: log(db, 'closed the project', a.id) };
    }
    case 'RESTORE':
      return a.db;
    case 'RESET':
      return seed();
  }
}

const load = (): Db => {
  try { const s = localStorage.getItem(KEY); if (s) return JSON.parse(s) as Db; } catch { /* fall back to seed */ }
  return seed();
};

interface Toast { id: number; text: string; undo?: Db }
interface Ctx { db: Db; act: (a: Action, toast?: string) => void; toasts: Toast[]; dismiss: (id: number) => void }
const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [db, dispatch] = useReducer(reducer, undefined, load);
  const [toasts, setToasts] = useState<Toast[]>([]);
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(db)); }, [db]);
  const dismiss = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const act = useCallback((a: Action, toast?: string) => {
    if (toast) { const id = Date.now(); setToasts([{ id, text: toast, undo: a.type === 'RESET' ? undefined : db }]); setTimeout(() => dismiss(id), 6000); }
    dispatch(a);
  }, [db, dismiss]);
  return <StoreCtx.Provider value={{ db, act, toasts, dismiss }}>{children}</StoreCtx.Provider>;
}

export const useStore = () => { const c = useContext(StoreCtx); if (!c) throw new Error('StoreProvider missing'); return c; };

export const useRoute = () => {
  const [hash, setHash] = useState(() => location.hash || '#/overview');
  useEffect(() => { const on = () => { setHash(location.hash || '#/overview'); }; addEventListener('hashchange', on); return () => removeEventListener('hashchange', on); }, []);
  return hash.replace(/^#\//, '').split('/');
};
