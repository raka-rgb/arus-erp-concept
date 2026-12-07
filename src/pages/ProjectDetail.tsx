import { useState } from 'react';
import { useStore } from '../state/store';
import { billState, definitions, isOverdue, daysOverdue, projectStatus, terminsOf } from '../state/selectors';
import { people } from '../data/seed';
import type { Termin } from '../data/types';
import { Avatar, Badge, Icon, Kpi, Modal } from '../components/ui';
import { date, rp } from '../lib/format';

const CHAIN = ['Opportunity', 'Proposal', 'Contract', 'Delivery', 'Invoiced', 'Paid', 'Closed'];

export default function ProjectDetail({ id }: { id: string }) {
  const { db, act } = useStore();
  const [confirm, setConfirm] = useState<Termin | null>(null);
  const p = db.projects.find((x) => x.id === id);
  if (!p) return <div className="card"><h2>Project not found</h2><a className="link" href="#/projects">Back to projects</a></div>;
  const status = projectStatus(db, p);
  const ts = terminsOf(db, p.id);
  const bills = db.bills.filter((b) => b.projectId === p.id);
  const value = ts.reduce((s, t) => s + t.amount, 0);
  const paid = ts.filter((t) => t.status === 'paid').reduce((s, t) => s + t.amount, 0);
  const cost = bills.reduce((s, b) => s + b.amount, 0), costPaid = bills.filter((b) => b.paidOn).reduce((s, b) => s + b.amount, 0);
  const margin = value ? ((value - cost) / value) * 100 : 0;
  const cur = CHAIN.indexOf(status);
  const next = ts.find((t) => t.status === 'ready');
  const releases = (t: Termin) => db.bills.filter((b) => b.fundedBy === t.id && !b.paidOn).reduce((s, b) => s + b.amount, 0);
  const person = (pid: string) => people.find((x) => x.id === pid)?.name ?? pid;

  const action = (t: Termin) => {
    if (t.status === 'scheduled') return <button className="btn s sm" onClick={() => act({ type: 'MARK_READY', terminId: t.id }, `Termin ${t.n} is ready to invoice`)}>Mark milestone done</button>;
    if (t.status === 'ready') return <button className="btn s sm" onClick={() => act({ type: 'SEND_INVOICE', terminId: t.id }, `Invoice sent for termin ${t.n}`)}><Icon name="send" size={14} />Send invoice</button>;
    if (t.status === 'invoiced') return <button className="btn s sm" onClick={() => setConfirm(t)}>Record payment</button>;
    return <span className="small">{date(t.paidOn, true)}</span>;
  };

  return (
    <>
      <div className="ph"><div className="t"><h1>{p.name}</h1><p className="sub">{p.client} · <span className="mono">{p.code}</span></p></div>
        {status === 'Paid' && <button className="btn s" onClick={() => act({ type: 'CLOSE_PROJECT', id: p.id }, `${p.name} closed`)}><Icon name="check" size={16} />Close project</button>}
        {next && <button className="btn p" onClick={() => act({ type: 'SEND_INVOICE', terminId: next.id }, `Invoice sent for termin ${next.n}`)}><Icon name="send" size={16} />Send termin {next.n} invoice</button>}</div>
      <dl className="card fact-row" aria-label="Project facts">
        <div><dt><Icon name="people" size={14} />Client PIC</dt><dd>{p.clientPic}</dd></div>
        <div><dt><Icon name="people" size={14} />Project manager</dt><dd>{person(p.pm)}</dd></div>
        <div><dt><Icon name="people" size={14} />Account owner</dt><dd>{person(p.owner)}</dd></div>
        <div><dt><Icon name="calendar" size={14} />Period</dt><dd className="nw">{date(p.start, true)} – {date(p.end, true)}</dd></div>
        <div><dt><Icon name="overview" size={14} />Division</dt><dd>{p.division}</dd></div>
        <div><dt><Icon name="file" size={14} />Contract no.</dt><dd className="mono">{p.contractNo}</dd></div>
      </dl>
      <div className="card stepper-card"><ol className="stepper" aria-label={`Status: ${status}`}>
        {CHAIN.map((s, i) => <li key={s} className={i < cur ? 'done' : i === cur ? 'cur' : ''} aria-current={i === cur ? 'step' : undefined}>{i > 0 && <span className={`ln ${i <= cur ? 'done' : ''}`} />}<span className="st"><span className="dot">{i < cur && <Icon name="check" size={12} />}</span>{s}</span></li>)}
      </ol><p className="small">Status follows the money: it moves when a termin is invoiced or paid, never by hand.</p></div>
      <div className="row">
        <div className="col-main">
          <div className="row">
            <Kpi label="Contract value" value={rp(value, 2)} delta={`${ts.length} termin`} def={definitions.contractValue} />
            <Kpi label="Paid by client" value={rp(paid, 2)} delta={`${ts.filter((t) => t.status === 'paid').length} of ${ts.length} termin · ${value ? Math.round((paid / value) * 100) : 0}%`} def={definitions.projectPaid} />
            <Kpi label="Partner cost" value={rp(cost)} delta={`Paid ${rp(costPaid)}`} def={definitions.partnerCost} />
            <Kpi label="Gross margin" value={`${margin.toFixed(1)}%`} delta="(value − partner cost) ÷ value" def="Contract value minus all partner bills on this project, divided by contract value. Internal staff cost is not included." />
          </div>
          <section className="card flush" aria-labelledby="bill-h"><div className="hd pad"><h2 className="grow" id="bill-h">Client billing schedule</h2><span className="small">{next ? `Next: termin ${next.n} ready to invoice` : ''}</span></div>
            <table><thead><tr><th>Termin</th><th>Milestone</th><th>Due</th><th className="r">Amount</th><th>Status</th><th className="r">Action</th></tr></thead>
              <tbody>{ts.map((t) => (
                <tr key={t.id} className={t.status === 'ready' ? 'sel' : ''}><td><b>{t.n} · {t.label}</b>{t.invoiceNo && <a className="small mono" href={`#/billing/${t.id}`}>{t.invoiceNo}</a>}</td><td className="muted">{t.milestone}</td><td className="nw">{date(t.due, true)}</td><td className="r">{rp(t.amount)}</td>
                  <td>{isOverdue(t) ? <Badge s="overdue">{daysOverdue(t)} days overdue</Badge> : <Badge s={t.status}>{{ scheduled: 'Scheduled', ready: 'Ready to invoice', invoiced: 'Invoiced', paid: 'Paid' }[t.status]}</Badge>}</td><td className="r">{action(t)}</td></tr>))}</tbody></table></section>
          <section className="card flush" aria-labelledby="part-h"><div className="hd pad"><h2 className="grow" id="part-h">Partners on this project</h2><span className="small">Partners are paid after the client pays the termin that funds them</span></div>
            {bills.length === 0 ? <p className="small pad">No partner bills.</p> : (
              <table><thead><tr><th>Partner</th><th>Scope</th><th>Funded by</th><th className="r">Amount</th><th>Status</th></tr></thead>
                <tbody>{bills.map((b) => { const st = billState(db, b); const t = db.termins.find((x) => x.id === b.fundedBy); return (
                  <tr key={b.id}><td><b>{b.partner}</b><span className="small mono">{b.ref}</span></td><td className="muted">{b.scope}</td><td className="muted">Termin {t?.n} · {t?.label}</td><td className="r">{rp(b.amount)}</td>
                    <td><Badge s={st}>{st === 'paid' ? `Paid ${date(b.paidOn)}` : st === 'ready' ? 'Ready to pay' : 'On hold'}</Badge></td></tr>); })}</tbody></table>)}</section>
        </div>
        <aside className="col-side">
          <section className="card"><h2>Activity</h2><ul className="activity">{db.activity.filter((a) => a.projectId === p.id).slice(0, 6).map((a) => <li key={a.id}><Avatar id={a.who} small /><div><span>{person(a.who)} {a.text}</span><span className="tiny">{date(a.at, true)}</span></div></li>)}
            {db.activity.filter((a) => a.projectId === p.id).length === 0 && <li className="small">No activity yet.</li>}</ul></section>
        </aside>
      </div>
      {confirm && (
        <Modal title={`Mark termin ${confirm.n} as paid?`} onClose={() => setConfirm(null)}
          actions={<><button className="btn s" onClick={() => setConfirm(null)}>Cancel</button><button className="btn p" onClick={() => { act({ type: 'RECORD_PAYMENT', terminId: confirm.id }, `Payment recorded · ${rp(confirm.amount)}`); setConfirm(null); }}>Mark as paid</button></>}>
          <p className="small" style={{ fontSize: 13, lineHeight: '19px' }}>{rp(confirm.amount)} from {p.client} for “{confirm.label}”, received today.{releases(confirm) > 0 && <> This releases <b style={{ display: 'inline' }}>{rp(releases(confirm))}</b> in partner payments for approval.</>}</p>
          <div className="def neutral"><Icon name="info" size={16} /><span>You can undo this from the message that appears after you confirm.</span></div>
        </Modal>)}
    </>
  );
}
