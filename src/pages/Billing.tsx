import { useState } from 'react';
import { useStore } from '../state/store';
import { daysBetween, daysOverdue, definitions, isOverdue } from '../state/selectors';
import { TODAY } from '../data/seed';
import type { Termin } from '../data/types';
import { Badge, Drawer, Empty, Icon, Kpi, Modal, TableStatus, useLoad } from '../components/ui';
import { date, rp, rpFull, addDays } from '../lib/format';

type Tab = 'Open' | 'Overdue' | 'Paid' | 'Ready to send';

export default function Billing({ openId }: { openId?: string }) {
  const { db, act } = useStore();
  const [tab, setTab] = useState<Tab>('Open');
  const [confirm, setConfirm] = useState<Termin | null>(null);
  const load = useLoad();
  const proj = (t: Termin) => db.projects.find((p) => p.id === t.projectId)!;
  const open = db.termins.filter((t) => t.status === 'invoiced');
  const bucket = (lo: number, hi: number) => open.filter((t) => { const d = daysBetween(t.due, TODAY); return d >= lo && d <= hi; });
  const current = open.filter((t) => !isOverdue(t)), b30 = bucket(1, 30), b60 = bucket(31, 60), b90 = bucket(61, 9999);
  const sum = (ts: Termin[]) => ts.reduce((s, t) => s + t.amount, 0);
  const lists: Record<Tab, Termin[]> = {
    Open: open, Overdue: open.filter(isOverdue), Paid: db.termins.filter((t) => t.status === 'paid').sort((a, b) => (b.paidOn ?? '').localeCompare(a.paidOn ?? '')), 'Ready to send': db.termins.filter((t) => t.status === 'ready'),
  };
  const rows = [...lists[tab]].sort((a, b) => (tab === 'Paid' ? 0 : a.due.localeCompare(b.due)));
  const sel = openId ? db.termins.find((t) => t.id === openId) : undefined;
  const close = () => (location.hash = '#/billing');

  return (
    <>
      <div className="ph"><div className="t"><h1>Billing &amp; invoices</h1><p className="sub">Invoices sent to clients, and what is still owed today</p></div></div>
      <div className="row">
        <Kpi label="Current (not yet due)" value={rp(sum(current))} delta={`${current.length} invoices`} def={definitions.current} />
        <Kpi label="1–30 days overdue" value={rp(sum(b30))} delta={`${b30.length} invoices`} tone={b30.length ? 'down' : undefined} def={definitions.b30} />
        <Kpi label="31–60 days overdue" value={rp(sum(b60))} delta={`${b60.length} invoices`} tone={b60.length ? 'down' : undefined} def={definitions.b60} />
        <Kpi label="Over 60 days" value={rp(sum(b90))} delta={b90.length ? `${b90.length} invoices` : 'None'} tone={b90.length ? 'down' : undefined} def={definitions.b90} />
      </div>
      <div className="tabs" role="tablist">{(Object.keys(lists) as Tab[]).map((t) => <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{t} <i className="n">{lists[t].length}</i></button>)}</div>
      <div className="card flush">
        {load.state !== 'ready' ? <TableStatus load={load} what="invoices" cols={6} /> : rows.length === 0 ? <Empty art={tab === 'Overdue' ? 'done' : 'wait'} title={tab === 'Overdue' ? 'Nothing overdue' : 'Nothing here'} text={tab === 'Overdue' ? 'Every sent invoice is still within its due date.' : 'No invoices in this list.'} /> : (
          <table><thead><tr><th>Invoice</th><th>Client · project</th><th>Issued</th><th>Due</th><th className="r">Amount</th><th>Status</th><th className="r">Action</th></tr></thead>
            <tbody>{rows.map((t) => { const p = proj(t); return (
              <tr key={t.id} className={`click ${t.id === openId ? 'sel' : ''}`} onClick={() => (location.hash = `#/billing/${t.id}`)}>
                <td className="mono">{t.invoiceNo ?? 'Not sent'}</td><td><b>{p.client}</b><span className="small">{p.name} · termin {t.n}</span></td><td className="muted">{date(t.issued)}</td><td className="muted">{date(t.due)}</td><td className="r">{rp(t.amount)}</td>
                <td>{status(t)}</td>
                <td className="r" onClick={(e) => e.stopPropagation()}>{t.status === 'ready' ? <button className="btn s sm" onClick={() => act({ type: 'SEND_INVOICE', terminId: t.id }, `Invoice sent to ${p.client}`)}>Send</button> : t.status === 'invoiced' ? <button className="btn s sm" onClick={() => setConfirm(t)}>Record payment</button> : null}</td></tr>); })}</tbody></table>)}
      </div>

      {sel && (() => { const p = proj(sel); const held = db.bills.filter((b) => b.fundedBy === sel.id && !b.paidOn); return (
        <Drawer label={`Invoice ${sel.invoiceNo ?? ''}`} onClose={close}>
          <div className="dr-head"><div className="grow"><p className="mono faint">{sel.invoiceNo ?? 'Draft'}</p><h2 className="dr-amt">{rpFull(sel.amount)}</h2><p className="small">{p.client} · termin {sel.n}, {sel.label}</p></div>{status(sel)}<button className="iconbtn plain" aria-label="Close" onClick={close}><Icon name="x" /></button></div>
          <div className="dr-body">
            <dl className="facts"><dt>Project</dt><dd><a href={`#/projects/${p.id}`}>{p.name}</a></dd><dt>Issued</dt><dd>{date(sel.issued, true)}</dd><dt>Due</dt><dd>{date(sel.due, true)}</dd><dt>Client PIC</dt><dd>{p.clientPic}</dd><dt>Reminders</dt><dd>{sel.reminders ? `${sel.reminders} sent` : 'None yet'}</dd></dl>
            <div><p className="label-cap">Timeline</p><ul className="tl">
              {sel.issued && <li><span className="c-green"><Icon name="check" size={13} /></span><div><b>Invoice sent</b><span className="tiny">{date(sel.issued, true)}</span></div></li>}
              {isOverdue(sel) && <li><span className="c-red"><Icon name="alert" size={13} /></span><div><b>Due date passed</b><span className="tiny">{date(sel.due, true)}</span></div></li>}
              {Array.from({ length: sel.reminders }, (_, i) => <li key={i}><span className="c-blue"><Icon name="send" size={13} /></span><div><b>Reminder {i + 1} sent</b><span className="tiny">{i === 0 && sel.id === 'kencana-t3' ? '18 Nov 2026' : date(TODAY, true)}</span></div></li>)}
              {sel.status === 'paid' && <li><span className="c-green"><Icon name="check" size={13} /></span><div><b>Paid</b><span className="tiny">{date(sel.paidOn, true)}</span></div></li>}
              {sel.status === 'invoiced' && <li><span className="c-grey"><Icon name="clock" size={13} /></span><div><b>Next automatic reminder</b><span className="tiny">{date(addDays(TODAY, 3), true)}</span></div></li>}
            </ul></div>
            {held.length > 0 && <div className="def"><Icon name="info" size={16} /><span>{held.length} partner payment{held.length > 1 ? 's' : ''} ({rp(held.reduce((s, b) => s + b.amount, 0))}) stays on hold until this is paid.</span></div>}
          </div>
          {sel.status === 'invoiced' && <div className="dr-foot"><button className="btn s" onClick={() => setConfirm(sel)}>Record payment</button><button className="btn p" onClick={() => act({ type: 'SEND_REMINDER', terminId: sel.id }, `Reminder sent to ${p.client}`)}><Icon name="send" size={16} />Send reminder</button></div>}
          {sel.status === 'ready' && <div className="dr-foot"><button className="btn p" onClick={() => act({ type: 'SEND_INVOICE', terminId: sel.id }, `Invoice sent to ${p.client}`)}><Icon name="send" size={16} />Send invoice</button></div>}
        </Drawer>); })()}

      {confirm && (
        <Modal title="Record this payment?" onClose={() => setConfirm(null)} actions={<><button className="btn s" onClick={() => setConfirm(null)}>Cancel</button><button className="btn p" onClick={() => { act({ type: 'RECORD_PAYMENT', terminId: confirm.id }, `Payment recorded · ${rp(confirm.amount)}`); setConfirm(null); }}>Mark as paid</button></>}>
          <p className="small" style={{ fontSize: 13, lineHeight: '19px' }}>{rp(confirm.amount)} from {proj(confirm).client} ({confirm.invoiceNo}), received today. Outstanding drops by the same amount, and Paid goes up on today’s date.</p>
        </Modal>)}
    </>
  );
}

function status(t: Termin) {
  if (isOverdue(t)) return <Badge s="overdue">{daysOverdue(t)} days overdue</Badge>;
  if (t.status === 'invoiced') { const d = daysBetween(TODAY, t.due); return <Badge s={d <= 3 ? 'soon' : 'invoiced'}>{d <= 3 ? `Due in ${d} day${d === 1 ? '' : 's'}` : 'Sent'}</Badge>; }
  if (t.status === 'paid') return <Badge s="paid">Paid {date(t.paidOn)}</Badge>;
  return <Badge s="ready">Ready to send</Badge>;
}
