import { useEffect, useState } from 'react';
import { useStore } from '../state/store';
import { daysBetween } from '../state/selectors';
import { TODAY, people } from '../data/seed';
import type { Deal, DealStage, Division } from '../data/types';
import { Avatar, Badge, Icon, Modal } from '../components/ui';
import { rp } from '../lib/format';

const STAGES: DealStage[] = ['Opportunity', 'Proposal', 'Negotiation', 'Won'];
const STUCK = 30;

export default function Pipeline() {
  const { db, act } = useStore();
  const [owner, setOwner] = useState('All');
  const [stuckOnly, setStuckOnly] = useState(false);
  const [dragId, setDragId] = useState<string | null>(null);
  const [over, setOver] = useState<DealStage | null>(null);
  const [winning, setWinning] = useState<Deal | null>(null);
  const [adding, setAdding] = useState(false);
  const [menu, setMenu] = useState<string | null>(null);
  // One card menu at a time; a click elsewhere or Escape closes it.
  useEffect(() => { if (!menu) return; const close = (e: Event) => { if (e instanceof KeyboardEvent ? e.key === 'Escape' : !(e.target as Element).closest('.deal-menu')) setMenu(null); }; addEventListener('mousedown', close); addEventListener('keydown', close); return () => { removeEventListener('mousedown', close); removeEventListener('keydown', close); }; }, [menu]);

  const deals = db.deals.filter((d) => (owner === 'All' || d.owner === owner) && (!stuckOnly || daysBetween(d.stageSince, TODAY) > STUCK));
  const total = db.deals.reduce((s, d) => s + d.value, 0), weighted = db.deals.reduce((s, d) => s + (d.value * d.probability) / 100, 0);
  const move = (d: Deal, stage: DealStage) => {
    if (stage === 'Won') { setWinning(d); return; }
    if (d.stage !== stage) act({ type: 'MOVE_DEAL', id: d.id, stage }, `${d.client} moved to ${stage}`);
  };

  return (
    <>
      <div className="ph"><div className="t"><h1>Pipeline</h1><p className="sub">{db.deals.length} open deals · {rp(total)} total · {rp(weighted)} weighted</p></div>
        <button className="btn p" onClick={() => setAdding(true)}><Icon name="plus" size={16} />New deal</button></div>
      <div className="filters">
        <label className="chip"><Icon name="people" size={14} />Owner:<select value={owner} onChange={(e) => setOwner(e.target.value)} aria-label="Filter by owner"><option>All</option>{people.slice(0, 4).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
        <button className={`chip ${stuckOnly ? 'on' : ''}`} aria-pressed={stuckOnly} onClick={() => setStuckOnly(!stuckOnly)}><Icon name="clock" size={14} />Stuck &gt; {STUCK} days</button>
        <span className="small hint">Drag a card between stages, or use its ⋯ menu. Dropping on Won creates the project.</span>
      </div>
      <div className="kan">
        {STAGES.map((stage) => {
          const col = deals.filter((d) => d.stage === stage);
          return (
            <section key={stage} className={`col ${over === stage ? 'over' : ''} ${stage === 'Won' ? 'won' : ''}`} aria-label={stage}
              onDragOver={(e) => { e.preventDefault(); setOver(stage); }} onDragLeave={() => setOver(null)}
              onDrop={() => { const d = db.deals.find((x) => x.id === dragId); setOver(null); setDragId(null); if (d) move(d, stage); }}>
              <div className="ch"><Badge s={stage} /><span className="tiny">{col.length}</span><span className="sum">{rp(col.reduce((s, d) => s + d.value, 0))}</span></div>
              {stage === 'Won' && <div className="drop"><Icon name="trophy" size={16} />Drop a deal here to create its project, billing schedule and termin</div>}
              {col.map((d) => {
                const days = daysBetween(d.stageSince, TODAY);
                return (
                  <article key={d.id} className={`deal ${dragId === d.id ? 'drag' : ''}`} draggable onDragStart={() => setDragId(d.id)} onDragEnd={() => { setDragId(null); setOver(null); }}>
                    <div className="deal-hd"><div><span className="small">{d.client}</span><b className="deal-name">{d.name}</b></div>
                      <div className="deal-menu"><button className="iconbtn plain" aria-label={`Actions for ${d.name}`} aria-haspopup="menu" aria-expanded={menu === d.id} onClick={() => setMenu(menu === d.id ? null : d.id)}><Icon name="more" size={16} /></button>
                        {menu === d.id && <div className="menu" role="menu" aria-label={`Actions for ${d.name}`}><span className="menu-h">Move to</span>
                          {STAGES.filter((s) => s !== stage).map((s) => <button key={s} role="menuitem" onClick={() => { setMenu(null); move(d, s); }}>{s === 'Won' ? 'Won, create project' : s}</button>)}
                          <hr /><button role="menuitem" className="danger" onClick={() => { setMenu(null); act({ type: 'LOSE_DEAL', id: d.id }, `${d.client} marked as lost`); }}>Mark as lost</button></div>}</div></div>
                    <div className="meta"><b>{rp(d.value)}</b><span className="grow" /><span>{d.probability}%</span></div>
                    <div className="meta"><Avatar id={d.owner} small /><span className="grow" />{days > STUCK ? <span className="down stuck"><Icon name="clock" size={14} />{days} days in stage</span> : <span>{days} days</span>}</div>
                  </article>);
              })}
              {col.length === 0 && stage !== 'Won' && <p className="small" style={{ padding: 8 }}>{stuckOnly ? 'No stuck deals here.' : 'No deals.'}</p>}
            </section>);
        })}
      </div>

      {winning && (
        <Modal title={`Create project for ${winning.client}?`} onClose={() => setWinning(null)}
          actions={<><button className="btn s" onClick={() => setWinning(null)}>Cancel</button><button className="btn p" onClick={() => { act({ type: 'WIN_DEAL', id: winning.id }, `Project created for ${winning.client}`); setWinning(null); location.hash = '#/projects'; }}>Create project</button></>}>
          <p className="small" style={{ fontSize: 13, lineHeight: '19px' }}>“{winning.name}” ({rp(winning.value)}) leaves the pipeline and becomes a project in <b style={{ display: 'inline' }}>Contract</b> status, with a draft billing schedule of 3 termin (30% / 40% / 30%).</p>
          <div className="def"><Icon name="info" size={16} /><span>The down payment termin is marked ready to invoice. You can edit the schedule on the project page.</span></div>
        </Modal>)}
      {adding && <NewDeal onClose={() => setAdding(false)} />}
    </>
  );
}

function NewDeal({ onClose }: { onClose: () => void }) {
  const { act } = useStore();
  const [f, setF] = useState({ client: '', name: '', value: '', probability: '20', owner: 'DS', division: 'Digital Services' as Division });
  const valid = f.client.trim() && f.name.trim() && +f.value > 0;
  const save = () => { if (!valid) return; act({ type: 'ADD_DEAL', deal: { client: f.client.trim(), name: f.name.trim(), value: +f.value, probability: +f.probability, owner: f.owner, stage: 'Opportunity', division: f.division } }, `${f.client} added to Opportunity`); onClose(); };
  return (
    <Modal title="New deal" onClose={onClose} actions={<><button className="btn s" onClick={onClose}>Cancel</button><button className="btn p" disabled={!valid} onClick={save}>Add deal</button></>}>
      <form className="form" onSubmit={(e) => { e.preventDefault(); save(); }}>
        <label>Client<input value={f.client} onChange={(e) => setF({ ...f, client: e.target.value })} placeholder="e.g. Bank Arta" /></label>
        <label>Deal name<input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="e.g. Branch queue kiosk" /></label>
        <div className="form-row">
          <label>Value (Rp juta)<input inputMode="numeric" value={f.value} onChange={(e) => setF({ ...f, value: e.target.value.replace(/\D/g, '') })} placeholder="1200" /></label>
          <label>Probability<select value={f.probability} onChange={(e) => setF({ ...f, probability: e.target.value })}>{[10, 20, 40, 50, 70, 90].map((p) => <option key={p} value={p}>{p}%</option>)}</select></label>
        </div>
        <div className="form-row">
          <label>Owner<select value={f.owner} onChange={(e) => setF({ ...f, owner: e.target.value })}>{people.slice(0, 4).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
          <label>Division<select value={f.division} onChange={(e) => setF({ ...f, division: e.target.value as Division })}><option>Digital Services</option><option>Managed IT</option><option>Data &amp; Analytics</option></select></label>
        </div>
        {f.value && <p className="small">Shown as {rp(+f.value)} · weighted {rp((+f.value * +f.probability) / 100)}</p>}
        <button hidden type="submit" />
      </form>
    </Modal>
  );
}
