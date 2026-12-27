import { useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import type { TradeFeed } from '@/data/feed';

export function RecentSettlements({ feed, paused, connected }: { feed: TradeFeed; paused: boolean; connected: boolean }) {
  const [cycle, setCycle] = useState(0);
  useEffect(() => { setCycle(0); }, [feed]);
  useEffect(() => {
    if (paused || connected || feed.trades.length < 2) return;
    const timer = window.setInterval(() => setCycle(c => c + 1), 3200);
    return () => clearInterval(timer);
  }, [paused, connected, feed.trades.length]);
  const offset = cycle % Math.max(feed.trades.length, 1);
  const rows = connected ? feed.trades.slice(0, 7) : [...feed.trades.slice(offset), ...feed.trades.slice(0, offset)].slice(0, 7);
  return <div className="panel settlements">
    <div className="card-heading"><span>RECENT SETTLEMENTS</span>{connected && <span className="live-label"><i className="live-dot"/> FEED</span>}</div>
    <table aria-label="Recent settlements"><thead><tr><th>TIME <span>ET</span></th><th>STATUS</th><th>P&L</th></tr></thead><tbody>
      {rows.map((trade, i) => <tr key={`${connected ? 'feed' : cycle}-${trade.time}-${i}`} className={i === 0 ? 'settlement-enter' : ''}><td>{trade.time.slice(0, 5)}</td><td><span className="result settled">Settled</span></td><td className={trade.pnl >= 0 ? 'green' : 'red'}>{trade.pnl >= 0 ? '+' : '−'}${Math.abs(trade.pnl).toFixed(2)}</td></tr>)}
    </tbody></table>
    {!rows.length && <div className="empty-state">No settled positions in this feed.</div>}
    <div className="settlements-footer"><ShieldCheck size={12}/><span>Settled positions. Clear accountability.</span></div>
  </div>;
}