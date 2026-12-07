import { useState } from 'react';
import { useStore } from '../state/store';
import { billState, byDivision, definitions, kpis, monthly, type BillState } from '../state/selectors';
import { TODAY, people } from '../data/seed';
import { Badge, Empty, Icon, Kpi, TableStatus, simulateError, useLoad } from '../components/ui';
import { RevenueChart } from '../components/Charts';
import { date, rp } from '../lib/format';
import { daysBetween } from '../state/selectors';

export function Revenue() {
  const { db } = useStore();
  const k = kpis(db, 'Year');
  const div = byDivision(db);
  const behind = div.filter((d) => d.pct < 90);
  return (
    <>
      <div className="ph"><div className="t"><h1>Revenue</h1><p className="sub">2026 · All divisions · one definition per number</p></div></div>
      <section className="card defs" aria-label="Definitions">
        {([['Contracted', k.contracted, definitions.contracted], ['Invoiced', k.invoiced, definitions.invoiced], ['Paid', k.paid, definitions.paid], ['Outstanding', k.outstanding, definitions.outstanding]] as const).map(([t, v, d]) => (
          <div key={t}><span className="label-cap">{t}</span><div className="kv">{rp(v)}</div><p className="small">{d}</p></div>))}
      </section>
      <div className="row">
        <section className="card grow" aria-labelledby="mr-h"><div className="hd"><div className="grow"><h2 id="mr-h">Monthly paid revenue vs projection</h2><p className="small">Projection = paid termin plus scheduled termin on their due dates</p></div>
          <div className="legend"><span><i style={{ background: 'var(--teal)' }} />Paid</span><span><i style={{ background: 'var(--amber)' }} />Invoiced, unpaid</span><span><i className="dash" />Projection</span></div></div>
          <RevenueChart data={monthly(db)} todayMonth={10} /></section>
        <section className="card" style={{ width: 340 }} aria-labelledby="div-h"><h2 id="div-h">Paid by division vs plan</h2>
          <table className="compact"><thead><tr><th>Division</th><th className="r">Paid</th><th className="r">vs plan</th></tr></thead>
            <tbody>{div.map((d) => <tr key={d.division}><td><b>{d.division}</b></td><td className="r">{rp(d.paid)}</td><td className={`r ${d.pct >= 100 ? 'up' : d.pct < 90 ? 'down' : ''}`}>{d.pct}%</td></tr>)}
              <tr><td><b>Total</b></td><td className="r"><b>{rp(div.reduce((s, d) => s + d.paid, 0))}</b></td><td className="r"><b>{Math.round((div.reduce((s, d) => s + d.paid, 0) / div.reduce((s, d) => s + d.plan, 0)) * 100)}%</b></td></tr></tbody></table>
          {behind.length > 0 && <div className="def"><Icon name="info" size={16} /><span>{behind.map((b) => b.division).join(' and ')} {behind.length > 1 ? 'are' : 'is'} behind plan. Check its invoiced, unpaid termin on Billing.</span></div>}</section>
      </div>
    </>
  );
}

export function Payables() {
  const { db, act } = useStore();
  const [tab, setTab] = useState<BillState>('ready');
  const [sel, setSel] = useState<string[]>([]);
  const load = useLoad();
  const rows = db.bills.filter((b) => billState(db, b) === tab).sort((a, b) => a.due.localeCompare(b.due));
  const sum = (st: BillState) => db.bills.filter((b) => billState(db, b) === st).reduce((s, b) => s + b.amount, 0);
  const dueWeek = db.bills.filter((b) => !b.paidOn && daysBetween(TODAY, b.due) <= 7);
  const selected = db.bills.filter((b) => sel.includes(b.id));
  const toggle = (id: string) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const labels: Record<BillState, string> = { ready: 'Ready to pay', hold: 'On hold', paid: 'Paid' };
  return (
    <>
      <div className="ph"><div className="t"><h1>Partner payables</h1><p className="sub">What we owe partners, linked to the client termin that funds each bill</p></div></div>
      <div className="row">
        <Kpi label="Ready to pay" value={rp(sum('ready'))} delta="Client already paid the matching termin" def={definitions.ready} />
        <Kpi label="On hold" value={rp(sum('hold'))} delta="Waiting for the client to pay" def={definitions.hold} />
        <Kpi label="Due in the next 7 days" value={rp(dueWeek.reduce((s, b) => s + b.amount, 0))} delta={`${dueWeek.length} bill${dueWeek.length === 1 ? '' : 's'}`} tone={dueWeek.length ? 'down' : 'up'} def={definitions.dueWeek} />
        <Kpi label="Paid in 2026" value={rp(sum('paid'))} delta={`${db.bills.filter((b) => b.paidOn).length} bills`} def={definitions.billsPaid} />
      </div>
      <div className="tabs" role="tablist">{(['ready', 'hold', 'paid'] as BillState[]).map((t) => <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'on' : ''} onClick={() => { setTab(t); setSel([]); }}>{labels[t]} <i className="n">{db.bills.filter((b) => billState(db, b) === t).length}</i></button>)}</div>
      <div className="card flush">
        {load.state !== 'ready' ? <TableStatus load={load} what="partner bills" cols={6} /> : rows.length === 0 ? <Empty art={tab === 'ready' ? 'wait' : 'done'} title={`No bills ${labels[tab].toLowerCase()}`} text={tab === 'ready' ? 'When a client pays a termin, the partner bills it funds appear here.' : 'Nothing in this list.'} /> : (
          <table><thead><tr>{tab === 'ready' && <th style={{ width: 40 }}><input type="checkbox" aria-label="Select all" checked={sel.length === rows.length} onChange={() => setSel(sel.length === rows.length ? [] : rows.map((r) => r.id))} /></th>}<th>Partner bill</th><th>Project</th><th>Funded by client termin</th><th>Due</th><th className="r">Amount</th><th>Status</th></tr></thead>
            <tbody>{rows.map((b) => { const t = db.termins.find((x) => x.id === b.fundedBy)!; const p = db.projects.find((x) => x.id === b.projectId)!; const soon = !b.paidOn && daysBetween(TODAY, b.due) <= 7; return (
              <tr key={b.id} className={sel.includes(b.id) ? 'sel' : ''}>{tab === 'ready' && <td><input type="checkbox" aria-label={`Select ${b.ref}`} checked={sel.includes(b.id)} onChange={() => toggle(b.id)} /></td>}
                <td><b>{b.partner}</b><span className="small mono">{b.ref} · {b.scope}</span></td><td><a href={`#/projects/${p.id}`}>{p.name}</a></td>
                <td><span className={`funded ${t.status === 'paid' ? 'up' : 'muted'}`}><Icon name="link" size={14} />Termin {t.n} · {t.status === 'paid' ? `Paid ${date(t.paidOn)}` : t.status === 'invoiced' ? `Invoiced ${t.invoiceNo}` : 'Not invoiced'}</span></td>
                <td className={soon ? 'down' : 'muted'}>{date(b.paidOn ?? b.due)}</td><td className="r">{rp(b.amount)}</td><td><Badge s={billState(db, b)}>{labels[billState(db, b)]}</Badge></td></tr>); })}</tbody></table>)}
      </div>
      {selected.length > 0 && (
        <div className="bulk"><b>{selected.length} bill{selected.length > 1 ? 's' : ''} selected · {rp(selected.reduce((s, b) => s + b.amount, 0))}</b><span className="small">All matching client termin are paid</span>
          <button className="btn ghost-dark" onClick={() => setSel([])}>Clear</button><button className="btn p" onClick={() => { act({ type: 'APPROVE_BILLS', ids: sel }, `${sel.length} partner payment${sel.length > 1 ? 's' : ''} approved`); setSel([]); }}><Icon name="check" size={16} />Approve payment</button></div>)}
    </>
  );
}

export function People() {
  const { db } = useStore();
  return (
    <>
      <div className="ph"><div className="t"><h1>People</h1><p className="sub">Who owns what</p></div></div>
      <div className="card flush"><table><thead><tr><th>Name</th><th>Role</th><th className="r">Projects</th><th className="r">Open deals</th></tr></thead>
        <tbody>{people.map((p) => <tr key={p.id}><td><span className="who"><span className={`av sm t-${p.tone}`}>{p.initials}</span><b>{p.name}</b></span></td><td className="muted">{p.role}</td><td className="r">{db.projects.filter((x) => x.pm === p.id && !x.closed).length}</td><td className="r">{db.deals.filter((d) => d.owner === p.id).length}</td></tr>)}</tbody></table></div>
    </>
  );
}

export function Settings() {
  const { act } = useStore();
  return (
    <>
      <div className="ph"><div className="t"><h1>Settings</h1><p className="sub">This is a demo. Changes are saved only in your browser.</p></div></div>
      <section className="card" style={{ maxWidth: 560 }}><h2>Reset demo data</h2><p className="small">Puts every deal, project, invoice and partner bill back to the starting sample data.</p>
        <div><button className="btn danger" onClick={() => { act({ type: 'RESET' }, 'Demo data reset'); location.hash = '#/overview'; }}>Reset demo data</button></div></section>
      <section className="card" style={{ maxWidth: 560 }}><h2>Preview a failed load</h2><p className="small">Shows what a table looks like when its data cannot be loaded. “Try again” on that screen recovers. Your data is not touched.</p>
        <div><button className="btn s" onClick={() => { simulateError(true); location.hash = '#/billing'; }}>Show the error state on Billing</button></div></section>
      <section className="card arus-about">
        <div><h2>About Arus</h2><p className="small">Arus is a concept project by Raka Ammarputra, product designer. It explores an ERP for project-based companies where every number has one definition and project status follows the money. All companies, people and figures are invented.</p></div>
        <figure className="scene-cast"><img className="scene-cast__bg" src={`${import.meta.env.BASE_URL}characters/new-scene.webp`} alt="" width={1200} height={675} loading="lazy" /><img className="scene-cast__pose" src={`${import.meta.env.BASE_URL}characters/new-pose.webp`} alt="" width={435} height={724} loading="lazy" /></figure>
      </section>
    </>
  );
}
