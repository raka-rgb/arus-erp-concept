import { useState } from 'react';
import { useStore } from '../state/store';
import { attention, definitions, kpis, monthly, projectStatus, projectValue, type Period } from '../state/selectors';
import { Badge, Icon, Kpi, Seg } from '../components/ui';
import { BarChart } from '../components/Charts';
import { rp } from '../lib/format';

const kindIcon = { overdue: ['alert', 'red'], ready: ['invoice', 'teal'], partner: ['payables', 'blue'], ending: ['calendar', 'amber'] } as const;

export default function Overview() {
  const { db } = useStore();
  const [period, setPeriod] = useState<Period>('Quarter');
  const k = kpis(db, period);
  const m = monthly(db).slice(6);
  const stages = (['Opportunity', 'Proposal', 'Negotiation'] as const).map((s) => {
    const ds = db.deals.filter((d) => d.stage === s);
    return { s, value: ds.reduce((a, d) => a + d.value, 0), weighted: ds.reduce((a, d) => a + (d.value * d.probability) / 100, 0), n: ds.length };
  });
  const maxStage = Math.max(...stages.map((x) => x.value), 1);
  const att = attention(db);
  const recent = [...db.projects].filter((p) => !p.closed).sort((a, b) => b.start.localeCompare(a.start)).slice(0, 4);
  const label = period === 'Month' ? 'November 2026' : period === 'Quarter' ? 'Q4 2026' : '2026';
  return (
    <>
      <div className="ph"><div className="t"><h1>Good morning, Dewi</h1><p className="sub">{label} · All divisions · {db.projects.filter((p) => !p.closed).length} active projects</p></div>
        <Seg label="Period" options={['Month', 'Quarter', 'Year'] as Period[]} value={period} onChange={setPeriod} />
        <button className="btn s" onClick={() => window.print()}><Icon name="download" size={16} />Export</button></div>
      <div className="row">
        <Kpi label="Contracted value" value={rp(k.contracted)} delta={`${k.contractCount} project${k.contractCount === 1 ? '' : 's'} starting in ${label}`} def={definitions.contracted} />
        <Kpi label="Invoiced" value={rp(k.invoiced)} delta={`${k.invoicedCount} invoices sent`} def={definitions.invoiced} />
        <Kpi label="Paid by clients" value={rp(k.paid)} delta={`${k.paidCount} payments received`} tone="up" def={definitions.paid} />
        <Kpi label="Outstanding" value={rp(k.outstanding)} delta={k.overdueCount ? `${k.overdueCount} invoice${k.overdueCount > 1 ? 's' : ''} overdue` : 'Nothing overdue'} tone={k.overdueCount ? 'down' : 'up'} def={definitions.outstanding} />
      </div>
      <div className="row">
        <section className="card grow" aria-labelledby="rev-h"><div className="hd"><div className="grow"><h2 id="rev-h">Revenue: paid vs projected</h2><p className="small">Paid = cash received from clients, by payment date</p></div>
          <div className="legend"><span><i style={{ background: 'var(--teal)' }} />Paid</span><span><i style={{ background: 'var(--line-2)' }} />Projected</span></div></div>
          <BarChart data={m.map((x) => ({ label: x.month, a: x.paid, b: x.projected }))} />
          <a className="link" href="#/revenue">Open revenue <Icon name="chevron-right" size={14} /></a></section>
        <section className="card" style={{ width: 380 }} aria-labelledby="pipe-h"><div><h2 id="pipe-h">Open pipeline</h2><p className="small">Bar length = deal value by stage. Weighted value (× probability) in brackets.</p></div>
          {stages.map((x) => (
            <a key={x.s} className="stage-row" href="#/pipeline"><div className="stage-top"><span>{x.s} <span className="faint">· {x.n}</span></span><span className="muted">{rp(x.value)} <span className="faint">({rp(x.weighted)})</span></span></div>
              <div className="prog"><i className={`fill-${x.s}`} style={{ width: `${(x.value / maxStage) * 100}%` }} /></div></a>))}
        </section>
      </div>
      <div className="row">
        <section className="card" style={{ width: 460, gap: 0 }} aria-labelledby="att-h"><div className="hd" style={{ paddingBottom: 12 }}><h2 className="grow" id="att-h">Needs attention</h2><span className="badge b-due">{att.length}</span></div>
          {att.length === 0 && <p className="small" style={{ padding: '12px 0' }}>Nothing needs you today.</p>}
          {att.slice(0, 5).map((a) => (
            <a key={a.title} className="att" href={a.href}><span className={`att-ic c-${kindIcon[a.kind][1]}`}><Icon name={kindIcon[a.kind][0]} size={16} /></span><span className="grow"><b>{a.title}</b><span className="small">{a.detail}</span></span><Icon name="chevron-right" size={16} className="faint" /></a>))}
        </section>
        <section className="card grow flush" aria-labelledby="rp-h"><div className="hd" style={{ padding: '20px 20px 12px' }}><h2 className="grow" id="rp-h">Recently started projects</h2><a className="link" href="#/projects">View all</a></div>
          <table><tbody>{recent.map((p) => (
            <tr key={p.id} className="click" onClick={() => (location.hash = `#/projects/${p.id}`)}><td><a href={`#/projects/${p.id}`}><b>{p.name}</b></a><span className="small">{p.client}</span></td><td><Badge s={projectStatus(db, p)} /></td><td className="r">{rp(projectValue(db, p.id))}</td></tr>))}</tbody></table>
        </section>
      </div>
    </>
  );
}
