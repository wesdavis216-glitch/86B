import { describe, expect, it } from 'vitest';
import { baseline, countdown, metrics, parseFeed } from './feed';
describe('terminal figures and external feed', () => {
  it('keeps the exact supplied baseline and account multiplier', () => { const m = metrics(baseline); expect(m.netProfit).toBeCloseTo(3008.22); expect(m.multiplier.toFixed(1)).toBe('91.1'); expect(m.winRate).toBe(69.2); expect(baseline.todayProfit).toBe(483.89); });
  it('counts to the next five-minute boundary', () => { expect(countdown(new Date('2026-12-25T20:00:48Z'))).toBe('04:12'); expect(countdown(new Date('2026-12-25T20:05:00Z'))).toBe('05:00'); });
  it('loads JSON without changing the submitted balance', () => { expect(parseFeed(JSON.stringify({ ...baseline, balance: 4000 })).balance).toBe(4000); });
  it('loads CSV summary, equity and settlements', () => { const f = parseFeed('startingCapital,balance,wins,losses,todayProfit,equity,time,result,pnl\n33.39,3041.61,3412,1516,483.89,33.39,15:10:00,WIN,44.20\n,,,,,3041.61,,,'); expect(f.balance).toBe(3041.61); expect(f.equity).toEqual([33.39, 3041.61]); expect(f.trades[0]?.pnl).toBe(44.2); });
  it('rejects invalid risk-independent trade data', () => { expect(() => parseFeed(JSON.stringify({ ...baseline, balance: -1 }))).toThrow('balance'); expect(() => parseFeed(JSON.stringify({ ...baseline, trades: [{ ...baseline.trades[0], odds: 101 }] }))).toThrow('odds'); });
  it('derives win rate and handles no trades', () => { expect(metrics({ ...baseline, winRate: undefined } as unknown as typeof baseline).winRate).toBeCloseTo(69.237); expect(metrics({ ...baseline, wins: 0, losses: 0, winRate: undefined } as unknown as typeof baseline).winRate).toBe(0); });
});
