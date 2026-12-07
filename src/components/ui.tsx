import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { CountUp } from './count';
import { people } from '../data/seed';
import type { ProjectStatus } from '../data/types';
import { useStore } from '../state/store';

const paths: Record<string, string> = {
  overview: '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
  pipeline: '<path d="M6 5v11M12 5v6M18 5v14"/>',
  projects: '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
  invoice: '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8M12 17.5v-11"/>',
  revenue: '<path d="M3 3v18h18"/><path d="m7 16 4-6 4 3 5-7"/>',
  payables: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
  people: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  settings: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h10"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', filter: '<path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
  alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4M12 17h.01"/>',
  'chevron-right': '<path d="m9 18 6-6-6-6"/>', 'chevron-down': '<path d="m6 9 6 6 6-6"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  file: '<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>',
  send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>', check: '<path d="M20 6 9 17l-5-5"/>',
  more: '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>', clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  undo: '<path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/>',
  trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
};
export const Icon = ({ name, size = 18, className = '' }: { name: string; size?: number; className?: string }) => (
  <svg className={`i ${className}`} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: paths[name] ?? '' }} />
);

const statusClass: Record<string, string> = {
  Opportunity: 'b-opp', Proposal: 'b-pro', Negotiation: 'b-neg', Won: 'b-paid', Contract: 'b-con', Delivery: 'b-del', Invoiced: 'b-inv', Paid: 'b-paid', Closed: 'b-clo',
  scheduled: 'b-opp', ready: 'b-del', invoiced: 'b-inv', paid: 'b-paid', overdue: 'b-due', hold: 'b-opp', soon: 'b-warn',
};
export const Badge = ({ s, children }: { s: ProjectStatus | string; children?: ReactNode }) => <span className={`badge ${statusClass[s] ?? 'b-opp'}`}>{children ?? s}</span>;

export const Avatar = ({ id, small }: { id: string; small?: boolean }) => {
  const p = people.find((x) => x.id === id);
  return <span className={`av ${small ? 'sm' : ''} t-${p?.tone ?? 'teal'}`} title={p?.name}>{p?.initials ?? id}</span>;
};

export const Kpi = ({ label, value, delta, tone, def }: { label: string; value: string; delta?: ReactNode; tone?: 'up' | 'down'; def?: string }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="kpi">
      <div className="l">{label}{def && (
        <button className="def-btn" aria-label={`How "${label}" is calculated`} aria-expanded={open} onClick={() => setOpen(!open)} onBlur={() => setOpen(false)}><Icon name="info" size={14} /></button>)}
      </div>
      <div className="v"><CountUp text={value} /></div>
      {delta && <div className={`d ${tone ?? ''}`}>{delta}</div>}
      {open && def && <div className="pop" role="tooltip"><b>How “{label}” is calculated</b>{def}</div>}
    </div>
  );
};

export function Seg<T extends string>({ options, value, onChange, label }: { options: T[]; value: T; onChange: (v: T) => void; label: string }) {
  return <div className="seg" role="radiogroup" aria-label={label}>{options.map((o) => <button key={o} role="radio" aria-checked={o === value} className={o === value ? 'on' : ''} onClick={() => onChange(o)}>{o}</button>)}</div>;
}

export const Modal = ({ title, children, onClose, actions }: { title: string; children: ReactNode; onClose: () => void; actions: ReactNode }) => {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { ref.current?.querySelector<HTMLElement>('input, select, button.btn.p')?.focus(); const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [onClose]);
  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title} ref={ref}>
        <h2 style={{ fontSize: 17 }}>{title}</h2>
        {children}
        <div className="modal-actions">{actions}</div>
      </div>
    </div>
  );
};

export const Drawer = ({ children, onClose, label }: { children: ReactNode; onClose: () => void; label: string }) => {
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [onClose]);
  return (
    <div className="overlay right" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <aside className="drawer" role="dialog" aria-modal="true" aria-label={label}>{children}</aside>
    </div>
  );
};

export const Toasts = () => {
  const { toasts, dismiss, act } = useStore();
  return (
    <div className="toasts" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className="toast"><Icon name="check" size={16} /><span>{t.text}</span>
          {t.undo && <button onClick={() => { act({ type: 'RESTORE', db: t.undo! }); dismiss(t.id); }}><Icon name="undo" size={14} />Undo</button>}
          <button aria-label="Dismiss" onClick={() => dismiss(t.id)}><Icon name="x" size={14} /></button></div>
      ))}
    </div>
  );
};

export const Empty = ({ title, text, action, art }: { title: string; text: string; action?: ReactNode; art?: 'done' | 'wait' }) => (
  <div className="empty">{art ? <img className="empty-char" src={`${import.meta.env.BASE_URL}characters/${art === 'done' ? 'sari-done' : 'bima-wait'}.webp`} alt="" width={166} height={440} /> : <div className="empty-ic"><Icon name="search" /></div>}<h2>{title}</h2><p className="small">{text}</p>{action}</div>
);

/* Tables arrive like a real fetch: a short skeleton, then rows. Settings can simulate one failed load so the error state can be seen; "Try again" recovers. */
const SIM_KEY = 'arus-sim-error';
export const simulateError = (on: boolean) => (on ? sessionStorage.setItem(SIM_KEY, '1') : sessionStorage.removeItem(SIM_KEY));
export type Load = { state: 'loading' | 'ready' | 'error'; retry: () => void };
export function useLoad(ms = 450): Load {
  const [state, setState] = useState<Load['state']>('loading');
  const [run, setRun] = useState(0);
  useEffect(() => { setState('loading'); const t = setTimeout(() => setState(sessionStorage.getItem(SIM_KEY) ? 'error' : 'ready'), ms); return () => clearTimeout(t); }, [ms, run]);
  const retry = useCallback(() => { simulateError(false); setRun((n) => n + 1); }, []);
  return { state, retry };
}
export const TableStatus = ({ load, what, cols = 5 }: { load: Load; what: string; cols?: number }) => load.state === 'error'
  ? <div className="empty" role="alert"><div className="empty-ic err"><Icon name="alert" /></div><h2>Couldn’t load {what}</h2><p className="small">Nothing was changed. Check your connection and try again.</p><button className="btn s" onClick={load.retry}>Try again</button></div>
  : <div className="tbl-loading" role="status"><span className="sr-only">Loading {what}…</span><table aria-hidden="true"><tbody>{Array.from({ length: 5 }, (_, r) => <tr key={r}>{Array.from({ length: cols }, (_, c) => <td key={c}><i className="sk" style={{ width: `${c === 0 ? 72 : 36 + ((r * 7 + c * 13) % 40)}%` }} /></td>)}</tr>)}</tbody></table></div>;
