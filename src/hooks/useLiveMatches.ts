import { useEffect, useState } from 'react';
import { INITIAL_KEY_MOMENTS, INITIAL_MATCHES } from '../data/footballData';
import type { KeyMoment, Match } from '../types/football';

export interface ScoreFlashState {
  matchId: string;
  side: 'home' | 'away';
  timestamp: number;
}

function advanceClockString(clock: string): string {
  if (!clock || clock === 'HT' || clock === 'FT' || clock === 'PENS') return clock;
  if (clock.endsWith("+'")) return clock;
  if (clock.startsWith('ET ')) {
    const num = parseInt(clock.replace('ET ', '').replace("'", ''), 10);
    if (Number.isNaN(num)) return clock;
    const next = num + 1;
    return next > 120 ? 'PENS' : `ET ${next}'`;
  }
  const num = parseInt(clock.replace("'", ''), 10);
  if (Number.isNaN(num)) return clock;
  const next = num + 1;
  if (next === 46 && num <= 45) return "45+'";
  if (next > 90) return "90+'";
  return `${next}'`;
}

export function useLiveMatches() {
  const [matches, setMatches] = useState<Match[]>(() => INITIAL_MATCHES);
  const [keyMomentsByMatch, setKeyMomentsByMatch] = useState<Record<string, KeyMoment[]>>(
    () => INITIAL_KEY_MOMENTS
  );
  const [scoreFlash, setScoreFlash] = useState<ScoreFlashState | null>(null);

  // Tick live match clocks once per minute (60,000ms)
  useEffect(() => {
    const minuteTimer = window.setInterval(() => {
      setMatches((prev) =>
        prev.map((m) => {
          if (m.status !== 'live' && m.status !== 'extra_time') return m;
          const nextClock = advanceClockString(m.clock);
          if (nextClock === 'PENS') {
            return { ...m, status: 'penalties', clock: 'PENS' };
          }
          return { ...m, clock: nextClock };
        })
      );
    }, 60000);

    return () => window.clearInterval(minuteTimer);
  }, []);

  // Live score update without reload + neon flash on changed score
  useEffect(() => {
    const goalTimer = window.setTimeout(() => {
      setMatches((prev) =>
        prev.map((m) => {
          if (m.id !== 'k82rekhgd4y0rep' || m.status !== 'live') return m;
          const curMin = parseInt(m.clock.replace("'", ''), 10) || 67;
          const nextMin = Math.min(89, curMin + 1);
          return {
            ...m,
            home_score: m.home_score + 1,
            clock: `${nextMin}'`,
          };
        })
      );
      setKeyMomentsByMatch((prev) => {
        const cur = prev.k82rekhgd4y0rep ?? [];
        return {
          ...prev,
          k82rekhgd4y0rep: [...cur, { side: 'home', type: 'goal', minute: 68 }],
        };
      });
      setScoreFlash({ matchId: 'k82rekhgd4y0rep', side: 'home', timestamp: Date.now() });
    }, 14000);

    return () => window.clearTimeout(goalTimer);
  }, []);

  return { matches, keyMomentsByMatch, scoreFlash };
}
