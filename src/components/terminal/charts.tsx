import { useState } from 'react';
import type { TradeFeed } from '@/data/feed';

export function EquityChart({ feed }: { feed: TradeFeed }) {
  const [hover, setHover] = useState<number | null>(null);
  const values = feed.equity; const max = Math.max(...values, 1) * 1.08; const min = Math.min(...values, 0);
  const points = values.map((value, i) => ({ x: 15 + i / (values.length - 1) * 920, y: 150 - (value - min) / (max - min) * 133 }));
  const line = points.map((p, i) => `${i ? 'L' : 'M'}${p.x},${p.y}`).join(' '); const last = points[points.length - 1]!;
  const selected = hover !== null ? points[hover] : undefined;
  return <div className="equity-plot"><svg viewBox="0 0 990 180" preserveAspectRatio="none" role="img" aria-label="Account balance equity curve" onPointerLeave={() => setHover(null)} onPointerMove={e => { const box = e.currentTarget.getBoundingClientRect(); setHover(Math.max(0, Math.min(values.length - 1, Math.round(((e.clientX - box.left) / box.width * 990 - 15) / 920 * (values.length - 1))))); }}>
    <defs><linearGradient id="equity-line"><stop stopColor="var(--primary)"/><stop offset="1" stopColor="var(--success)"/></linearGradient><linearGradient id="equity-fill" x1="0" y1="0" x2="0" y2="1"><stop stopColor="var(--primary)" stopOpacity=".14"/><stop offset="1" stopColor="var(--primary)" stopOpacity="0"/></linearGradient><filter id="line-glow" x="-10%" y="-40%" width="120%" height="180%"><feGaussianBlur stdDeviation="3"/></filter></defs>
    {[22, 64, 106, 150].map((y, i) => <g key={y}><line x1="15" x2="935" y1={y} y2={y} className="chart-grid"/><text x="948" y={y + 4} className="chart-label">${Math.round(max * (3 - i) / 3 / 1000 * 10) / 10}k</text></g>)}
    <path d={`${line} L${last.x},150 L15,150 Z`} fill="url(#equity-fill)"/><path d={line} fill="none" stroke="url(#equity-line)" strokeWidth="7" opacity=".2" filter="url(#line-glow)"/><path d={line} fill="none" stroke="url(#equity-line)" strokeWidth="2.6" vectorEffect="non-scaling-stroke" strokeLinejoin="round"/>
    <circle cx={last.x} cy={last.y} r="9" className="chart-tip-halo"/><circle cx={last.x} cy={last.y} r="4" fill="var(--success)"/>
    {selected && <g><line x1={selected.x} x2={selected.x} y1="15" y2="150" stroke="var(--muted-foreground)" strokeDasharray="3 4"/><circle cx={selected.x} cy={selected.y} r="4" fill="var(--primary)"/><text x={Math.min(selected.x + 10, 830)} y={Math.max(selected.y - 12, 15)} className="chart-tooltip">${values[hover!]?.toFixed(2)}</text></g>}
    {['START', '1,000 TRADES', '2,000 TRADES', '3,000 TRADES', '4,000 TRADES', 'NOW'].map((s,i) => <text key={s} x={15 + i * 184} y="175" textAnchor={i === 5 ? 'end' : 'start'} className="chart-label">{s}</text>)}
  </svg></div>;
}
export function WinLossBreakdown({ feed }: { feed: TradeFeed }) {
  const total = feed.wins + feed.losses;
  const share = total ? feed.wins / total * 100 : 0;
  return <div className="breakdown-content"><div className="breakdown-values"><div><span>WINS</span><strong className="green">{feed.wins.toLocaleString('en-US')}</strong></div><div><span>LOSSES</span><strong className="red">{feed.losses.toLocaleString('en-US')}</strong></div></div><div className="breakdown-track" role="img" aria-label={`${feed.wins} wins and ${feed.losses} losses`}><i style={{width:`${share}%`}}/></div><div className="breakdown-footer"><span>{total.toLocaleString('en-US')} SETTLED POSITIONS</span><span>ALL TIME</span></div></div>;
}
