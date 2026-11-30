import { useState } from 'react';
import { monthName, rp } from '../lib/format';

/** Paired bars: a = actual (teal), b = projected (grey). Hover a month to read both values. */
export function BarChart({ data, height = 190 }: { data: { label: number; a: number; b: number }[]; height?: number }) {
  const [hover, setHover] = useState<number | null>(null);
  const W = 700, H = height - 30, x0 = 44, max = Math.max(...data.flatMap((d) => [d.a, d.b]), 1);
  const top = Math.ceil(max / 1500) * 1500, cw = (W - x0) / data.length, y = (v: number) => H - (v / top) * H + 4;
  return (
    <div className="chart-x"><svg viewBox={`0 0 ${W} ${height}`} width="100%" height={height} role="img" aria-label="Paid versus projected revenue by month">
      {[0, 1, 2, 3].map((g) => <g key={g}><line x1={x0} x2={W} y1={y((top / 3) * g)} y2={y((top / 3) * g)} stroke="#E1E6EA" /><text x="0" y={y((top / 3) * g) + 4} fontSize="11" fill="#8A949E">{rp((top / 3) * g, 1)}</text></g>)}
      {data.map((d, i) => { const cx = x0 + i * cw + cw / 2; return (
        <g key={i} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
          <rect x={cx - cw / 2} y="0" width={cw} height={H + 4} fill={hover === i ? '#F4F6F7' : 'transparent'} />
          <rect x={cx - 26} y={y(d.b)} width="24" height={H + 4 - y(d.b)} rx="4" className="bar" fill="#C9D1D7" />
          {d.a > 0 && <rect x={cx + 2} y={y(d.a)} width="24" height={H + 4 - y(d.a)} rx="4" className="bar" fill="#0F766E" />}
          <text x={cx} y={H + 24} textAnchor="middle" fontSize="12" fill="#8A949E">{monthName(d.label)}</text>
          {hover === i && <g><rect x={Math.min(cx - 70, W - 150)} y="2" width="140" height="44" rx="6" fill="#101820" /><text x={Math.min(cx - 60, W - 140)} y="20" fontSize="12" fill="#fff">Paid {rp(d.a)}</text><text x={Math.min(cx - 60, W - 140)} y="37" fontSize="12" fill="#9FB0B6">Projected {rp(d.b)}</text></g>}
        </g>); })}
    </svg></div>
  );
}

/** Stacked paid + invoiced-unpaid bars with a dashed projection line and a "today" marker. */
export function RevenueChart({ data, todayMonth }: { data: { month: number; paid: number; unpaid: number; projected: number }[]; todayMonth: number }) {
  const [hover, setHover] = useState<number | null>(null);
  const W = 760, H = 200, x0 = 48, top = Math.ceil(Math.max(...data.flatMap((d) => [d.paid + d.unpaid, d.projected]), 1) / 1500) * 1500;
  const cw = (W - x0) / 12, y = (v: number) => H - (v / top) * H + 4;
  return (
    <div className="chart-x"><svg viewBox={`0 0 ${W} ${H + 34}`} width="100%" height={H + 34} role="img" aria-label="Monthly paid revenue, unpaid invoices and projection for 2026">
      {[0, 1, 2, 3].map((g) => <g key={g}><line x1={x0} x2={W} y1={y((top / 3) * g)} y2={y((top / 3) * g)} stroke="#E1E6EA" /><text x="0" y={y((top / 3) * g) + 4} fontSize="11" fill="#8A949E">{rp((top / 3) * g)}</text></g>)}
      {data.map((d, i) => { const cx = x0 + i * cw + cw / 2; return (
        <g key={i} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
          <rect x={cx - cw / 2} y="0" width={cw} height={H + 4} fill={hover === i ? '#F4F6F7' : 'transparent'} />
          <rect x={cx - 13} y={y(d.paid)} width="26" height={H + 4 - y(d.paid)} rx="3" className="bar" fill="#0F766E" />
          {d.unpaid > 0 && <rect x={cx - 13} y={y(d.paid + d.unpaid)} width="26" height={y(d.paid) - y(d.paid + d.unpaid) - 2} rx="3" className="bar" fill="#A15C07" />}
          <text x={cx} y={H + 26} textAnchor="middle" fontSize="12" fill={i === todayMonth ? '#101820' : '#8A949E'} fontWeight={i === todayMonth ? 600 : 400}>{monthName(i)}</text>
        </g>); })}
      <polyline fill="none" stroke="#56616C" strokeWidth="2" strokeDasharray="5 4" points={data.map((d, i) => `${x0 + i * cw + cw / 2},${y(d.projected)}`).join(' ')} />
      <line x1={x0 + todayMonth * cw + cw * 0.95} x2={x0 + todayMonth * cw + cw * 0.95} y1="0" y2={H + 4} stroke="#101820" strokeDasharray="2 3" />
      <text x={x0 + todayMonth * cw + cw * 0.95 + 6} y="12" fontSize="11" fill="#101820" fontWeight="600">Today</text>
      {hover !== null && (() => { const d = data[hover], cx = Math.min(x0 + hover * cw + cw / 2 - 80, W - 170); return <g><rect x={cx} y="18" width="164" height="62" rx="6" fill="#101820" /><text x={cx + 10} y="36" fontSize="12" fill="#fff">{monthName(hover)} · paid {rp(d.paid)}</text><text x={cx + 10} y="53" fontSize="12" fill="#F3C98B">Invoiced, unpaid {rp(d.unpaid)}</text><text x={cx + 10} y="70" fontSize="12" fill="#9FB0B6">Projected {rp(d.projected)}</text></g>; })()}
    </svg></div>
  );
}
