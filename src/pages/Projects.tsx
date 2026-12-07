import { useMemo, useState } from 'react';
import { useStore } from '../state/store';
import { isOverdue, projectStatus, projectValue, terminsOf } from '../state/selectors';
import { people } from '../data/seed';
import type { ProjectStatus } from '../data/types';
import { Avatar, Badge, Empty, Icon, TableStatus, useLoad } from '../components/ui';
import { date, rp } from '../lib/format';

const TABS: ('All' | ProjectStatus)[] = ['All', 'Contract', 'Delivery', 'Invoiced', 'Paid', 'Closed'];

export default function Projects({ initialQuery = '' }: { initialQuery?: string }) {
  const { db } = useStore();
  const [tab, setTab] = useState<(typeof TABS)[number]>('All');
  const [q, setQ] = useState(initialQuery);
  const load = useLoad();
  const [pm, setPm] = useState('All');
  const [overdueOnly, setOverdueOnly] = useState(false);
  const [sort, setSort] = useState<'value' | 'name'>('value');

  const rows = useMemo(() => db.projects.map((p) => {
    const ts = terminsOf(db, p.id);
    const next = ts.find((t) => t.status !== 'paid');
    return { p, status: projectStatus(db, p), value: projectValue(db, p.id), paid: ts.filter((t) => t.status === 'paid').length, total: ts.length, overdue: ts.filter(isOverdue).length, next };
  }), [db]);
  const counts = Object.fromEntries(TABS.map((t) => [t, t === 'All' ? rows.length : rows.filter((r) => r.status === t).length]));
  const shown = rows
    .filter((r) => (tab === 'All' || r.status === tab) && (pm === 'All' || r.p.pm === pm) && (!overdueOnly || r.overdue > 0))
    .filter((r) => !q || `${r.p.name} ${r.p.client} ${r.p.contractNo} ${r.p.code}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => (sort === 'value' ? b.value - a.value : a.p.name.localeCompare(b.p.name)));
  const clear = () => { setQ(''); setPm('All'); setOverdueOnly(false); setTab('All'); };

  const csv = () => {
    const lines = [['Code', 'Project', 'Client', 'Status', 'PM', 'Value (Rp juta)', 'Termin paid'].join(','), ...shown.map((r) => [r.p.code, r.p.name, r.p.client, r.status, r.p.pm, r.value, `${r.paid}/${r.total}`].map((v) => `"${v}"`).join(','))];
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/csv' })); a.download = 'arus-projects.csv'; a.click();
  };

  return (
    <>
      <div className="ph"><div className="t"><h1>Projects</h1><p className="sub">{rows.filter((r) => r.status !== 'Closed').length} active · {counts.Closed} closed</p></div>
        <button className="btn s" onClick={csv}><Icon name="download" size={16} />Export CSV</button><a className="btn p" href="#/pipeline"><Icon name="plus" size={16} />New project from a deal</a></div>
      <div className="tabs" role="tablist">{TABS.map((t) => <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{t} <i className="n">{counts[t]}</i></button>)}</div>
      <div className="filters">
        <label className="chip" style={{ width: 300 }}><Icon name="search" size={14} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by project, client or contract no." aria-label="Search projects" /></label>
        <label className="chip"><Icon name="people" size={14} />PM:<select value={pm} onChange={(e) => setPm(e.target.value)} aria-label="Filter by project manager"><option>All</option>{people.slice(0, 4).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
        <button className={`chip ${overdueOnly ? 'on' : ''}`} aria-pressed={overdueOnly} onClick={() => setOverdueOnly(!overdueOnly)}><Icon name="alert" size={14} />Has overdue termin</button>
        <label className="chip">Sort:<select value={sort} onChange={(e) => setSort(e.target.value as 'value' | 'name')} aria-label="Sort"><option value="value">Contract value</option><option value="name">Name</option></select></label>
        <span className="small" style={{ marginLeft: 'auto' }}>Showing {shown.length} of {rows.length}</span>
      </div>
      <div className="card flush">
        {load.state !== 'ready' ? <TableStatus load={load} what="projects" cols={6} /> : shown.length === 0 ? <Empty title="No projects match these filters" text="Try removing a filter, or search by contract number instead." action={<button className="btn s sm" onClick={clear}>Clear filters</button>} /> : (
          <table>
            <thead><tr><th>Project</th><th>Status</th><th>PM</th><th className="r">Contract value</th><th style={{ width: 190 }}>Client billing</th><th>Next termin</th></tr></thead>
            <tbody>{shown.map((r) => (
              <tr key={r.p.id} className="click" onClick={() => (location.hash = `#/projects/${r.p.id}`)}>
                <td><a href={`#/projects/${r.p.id}`}><b>{r.p.name}</b></a><span className="small">{r.p.client} · <span className="mono">{r.p.code}</span></span></td>
                <td><Badge s={r.status} /></td><td><Avatar id={r.p.pm} small /></td><td className="r">{rp(r.value)}</td>
                <td><div className="bill-top"><span className="muted">{r.paid} of {r.total} paid</span>{r.overdue > 0 && <span className="down">{r.overdue} overdue</span>}</div><div className="prog"><i style={{ width: `${(r.paid / r.total) * 100}%`, background: r.overdue ? 'var(--amber)' : undefined }} /></div></td>
                <td className="muted">{r.next ? `${r.next.label} · ${date(r.next.due)}` : '—'}</td>
              </tr>))}</tbody>
          </table>)}
      </div>
    </>
  );
}
