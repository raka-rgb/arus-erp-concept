import { useEffect, useState, type ReactNode } from 'react';
import { Icon, Avatar } from './ui';
import { useStore } from '../state/store';
import { isOverdue } from '../state/selectors';

const nav: [string, [string, string, string][]][] = [
  ['Workspace', [['Overview', 'overview', 'overview'], ['Pipeline', 'pipeline', 'pipeline'], ['Projects', 'projects', 'projects']]],
  ['Finance', [['Billing & invoices', 'invoice', 'billing'], ['Revenue', 'revenue', 'revenue'], ['Partner payables', 'payables', 'payables']]],
  ['Company', [['People', 'people', 'people'], ['Settings', 'settings', 'settings']]],
];

export const Logo = () => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true"><rect width="28" height="28" rx="8" fill="#0F766E" /><path d="M6 17c3-5 6-5 8 0s5 5 8 0" stroke="#E3F2EF" strokeWidth="2.2" strokeLinecap="round" /><path d="M6 11.5c3-5 6-5 8 0s5 5 8 0" stroke="#E3F2EF" strokeOpacity=".5" strokeWidth="2.2" strokeLinecap="round" /></svg>
);

export function Shell({ route, crumbs, children }: { route: string; crumbs: [string, string?][]; children: ReactNode }) {
  const { db } = useStore();
  const overdue = db.termins.filter(isOverdue).length;
  const [shut, setShut] = useState<string[]>([]);
  // On phones the sidebar becomes a drawer; it closes when the route changes or on Esc.
  const [open, setOpen] = useState(false);
  useEffect(() => { setOpen(false); }, [route, crumbs.length]);
  useEffect(() => { if (!open) return; (document.querySelector('.sb-close') as HTMLElement | null)?.focus(); const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); }; addEventListener('keydown', k); return () => { removeEventListener('keydown', k); (document.querySelector('.nav-btn') as HTMLElement | null)?.focus(); }; }, [open]);
  const group = nav.find(([, items]) => items.some((i) => i[2] === route))?.[0] ?? 'Workspace';
  return (
    <div className={`app ${open ? 'nav-open' : ''}`}>
      <a className="skip" href="#main">Skip to content</a>
      <aside className="sb" id="sidebar">
        <button className="iconbtn plain sb-close" aria-label="Close menu" onClick={() => setOpen(false)}><Icon name="x" /></button>
        <div className="brand"><Logo /><b>arus</b><small>ERP</small></div>
        <nav aria-label="Main">
          {nav.map(([g, items]) => (
            <div key={g}><button className="grp" aria-expanded={!shut.includes(g)} onClick={() => setShut(shut.includes(g) ? shut.filter((x) => x !== g) : [...shut, g])}>{g}<Icon name="chevron-right" size={14} /></button>
              {!shut.includes(g) && items.map(([label, icon, r]) => (
                <a key={r} className={`nav ${route === r ? 'on' : ''}`} href={`#/${r}`} aria-current={route === r ? 'page' : undefined}>
                  <Icon name={icon} />{label}{r === 'billing' && overdue > 0 && <span className="count" aria-label={`${overdue} overdue`}>{overdue}</span>}
                </a>))}
            </div>))}
        </nav>
        <div className="sb-char"><img src={`${import.meta.env.BASE_URL}characters/sari-laptop.webp`} alt="" width={175} height={440} /><img src={`${import.meta.env.BASE_URL}characters/bima-form.webp`} alt="" width={165} height={440} /></div>
        <div className="user"><Avatar id="DS" /><div><b>Dewi Santoso</b><span>Head of Business</span></div></div>
      </aside>
      {open && <div className="sb-scrim" onClick={() => setOpen(false)} />}
      <div className="main">
        <header className="top">
          <button className="iconbtn nav-btn" aria-label="Open menu" aria-expanded={open} aria-controls="sidebar" onClick={() => setOpen(true)}><Icon name="menu" /></button>
          <div className="crumb">{crumbs.length === 1 ? <span className="crumb-group">{group}</span> : crumbs.map(([t, href], i) => i < crumbs.length - 1 ? <span key={t}><a href={href}>{t}</a><Icon name="chevron-right" size={16} /></span> : <b key={t}>{t}</b>)}</div>
          <label className="search"><Icon name="search" size={16} /><input placeholder="Search projects, clients, invoices" aria-label="Search" onKeyDown={(e) => { if (e.key === 'Enter') location.hash = `#/projects?q=${encodeURIComponent((e.target as HTMLInputElement).value)}`; }} /><kbd>↵</kbd></label>
          <a className="iconbtn" href="#/billing" aria-label="Notifications"><Icon name="bell" />{overdue > 0 && <span className="pip" />}</a>
        </header>
        <main id="main" className="content">{children}</main>
        <p className="note">Concept project by Raka Ammarputra · all names and figures are sample data</p>
      </div>
    </div>
  );
}
