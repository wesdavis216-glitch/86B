import { z } from 'zod';

const amount = z.number().finite();
export const tradeSchema = z.object({ time: z.string().max(40), market: z.string().max(24).optional(), odds: z.number().min(0).max(100).optional(), result: z.enum(['WIN', 'LOSS']), pnl: amount });
export const feedSchema = z.object({
  startingCapital: amount.positive(), balance: amount.nonnegative(), wins: z.number().int().nonnegative(), losses: z.number().int().nonnegative(), todayProfit: amount,
  winRate: z.number().min(0).max(100).optional(),
  equity: z.array(amount.nonnegative()).min(2).max(5000),
  trades: z.array(tradeSchema).max(1000),
  candles: z.array(z.object({ open: amount, high: amount, low: amount, close: amount })).max(500).optional(),
});
export type TradeFeed = z.infer<typeof feedSchema>;
export type Settlement = z.infer<typeof tradeSchema>;
export const baseline: TradeFeed = {
  startingCapital: 33.39, balance: 3041.61, wins: 3412, losses: 1516, todayProfit: 483.89, winRate: 69.2,
  equity: [33.39, 80, 74, 138, 155, 140, 240, 225, 345, 398, 360, 490, 570, 525, 660, 810, 760, 900, 1030, 980, 1110, 1320, 1250, 1480, 1590, 1500, 1730, 1900, 1830, 2180, 2310, 2220, 2550, 2680, 2640, 2850, 3041.61],
  trades: [
    { time: '15:10:00', result: 'WIN', pnl: 44.20 },
    { time: '15:05:00', result: 'WIN', pnl: 42.76 },
    { time: '15:00:00', result: 'LOSS', pnl: -38.40 },
    { time: '14:55:00', result: 'WIN', pnl: 41.18 },
    { time: '14:50:00', result: 'WIN', pnl: 39.62 },
    { time: '14:45:00', result: 'WIN', pnl: 38.14 },
    { time: '14:40:00', result: 'LOSS', pnl: -34.85 },
  ],
};
export function metrics(feed: TradeFeed) {
  const total = feed.wins + feed.losses;
  return { netProfit: feed.balance - feed.startingCapital, multiplier: feed.balance / feed.startingCapital, winRate: feed.winRate ?? (total ? feed.wins / total * 100 : 0) };
}
export function countdown(date: Date) {
  const seconds = 300 - (Math.floor(date.getTime() / 1000) % 300);
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}
function csvRows(text: string): string[][] {
  const rows: string[][] = []; let row: string[] = []; let cell = ''; let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char === '"') { if (quoted && text[i + 1] === '"') { cell += '"'; i++; } else quoted = !quoted; }
    else if (char === ',' && !quoted) { row.push(cell.trim()); cell = ''; }
    else if (char === '\n' && !quoted) { row.push(cell.trim()); if (row.some(Boolean)) rows.push(row); row = []; cell = ''; }
    else if (char !== '\r') cell += char;
  }
  if (quoted) throw new Error('CSV contains an unclosed quoted field.');
  row.push(cell.trim()); if (row.some(Boolean)) rows.push(row);
  return rows;
}
export function parseFeed(text: string): TradeFeed {
  if (text.length > 2_000_000) throw new Error('Feed exceeds the 2 MB limit.');
  try {
    if (text.trim().startsWith('{')) return feedSchema.parse(JSON.parse(text));
    const [headers, ...rows] = csvRows(text); if (!headers || !rows.length) throw new Error('CSV requires a header and data rows.');
    const records = rows.map(row => Object.fromEntries(headers.map((key, i) => [key, row[i] ?? ''])));
    const first = records[0]!;
    const number = (value: string | undefined) => value?.trim() ? Number(value) : NaN;
    return feedSchema.parse({ startingCapital: number(first['startingCapital']), balance: number(first['balance']), wins: number(first['wins']), losses: number(first['losses']), todayProfit: number(first['todayProfit']), ...(first['winRate'] ? { winRate: number(first['winRate']) } : {}), equity: records.filter(r => r['equity']).map(r => number(r['equity'])), trades: records.filter(r => r['result']).map(r => ({ time: r['time'], ...(r['market'] ? { market: r['market'] } : {}), ...(r['odds'] ? { odds: number(r['odds']) } : {}), result: r['result'], pnl: number(r['pnl']) })) });
  } catch (error) {
    if (error instanceof z.ZodError) throw new Error(`Invalid trade feed: check ${error.issues[0]?.path.join('.') || 'required fields'}.`);
    if (error instanceof SyntaxError) throw new Error('Invalid JSON. Check the file formatting.');
    throw error;
  }
}
/** Public CORS-enabled endpoints only. Never place API keys in this URL. */
export async function loadFeed(url: string, signal?: AbortSignal): Promise<TradeFeed> {
  const endpoint = new URL(url);
  if (endpoint.protocol !== 'https:') throw new Error('Use an HTTPS feed URL.');
  const response = await fetch(endpoint.href, { signal: signal ?? null, credentials: 'omit', cache: 'no-store' });
  if (!response.ok) throw new Error(`Feed unavailable (${response.status}).`);
  return parseFeed(await response.text());
}
