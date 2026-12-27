import { act, cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { baseline } from '@/data/feed';
import { RecentSettlements } from './settlements';

afterEach(() => { cleanup(); vi.useRealTimers(); });
const firstTime = () => within(screen.getByRole('table')).getAllByRole('row')[1]?.textContent;
describe('settlement recording motion', () => {
  it('slides an existing settlement into view every few seconds without changing results', () => {
    vi.useFakeTimers();
    const original = JSON.stringify(baseline);
    render(<RecentSettlements feed={baseline} paused={false} connected={false}/>);
    expect(firstTime()).toContain('15:10');
    act(() => { vi.advanceTimersByTime(3200); });
    expect(firstTime()).toContain('15:05');
    expect(screen.getAllByText('Settled')).toHaveLength(7);
    expect(JSON.stringify(baseline)).toBe(original);
  });
  it('stops history motion when paused', () => {
    vi.useFakeTimers();
    render(<RecentSettlements feed={baseline} paused={true} connected={false}/>);
    act(() => { vi.advanceTimersByTime(6400); });
    expect(firstTime()).toContain('15:10');
  });
  it('never creates timed settlements for a connected feed', () => {
    vi.useFakeTimers();
    render(<RecentSettlements feed={baseline} paused={false} connected={true}/>);
    act(() => { vi.advanceTimersByTime(6400); });
    expect(firstTime()).toContain('15:10');
  });
});