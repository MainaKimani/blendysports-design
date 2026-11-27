import React from 'react';
import { Play } from 'lucide-react';
import { formatLocalKickoff, isLiveMatchStatus } from '../data/footballData';
import type { Match } from '../types/football';
import { TeamCrest } from './Crests';

interface MatchRowProps {
  match: Match;
  onSelect: (match: Match, focusId: string) => void;
  focusId: string;
  isDefaultFocus?: boolean;
  flashSide?: 'home' | 'away' | null;
}

export const MatchRow: React.FC<MatchRowProps> = ({
  match,
  onSelect,
  focusId,
  isDefaultFocus = false,
  flashSide = null,
}) => {
  const isLive = isLiveMatchStatus(match.status);
  const isFinished = match.status === 'finished';
  const clockLabel =
    match.status === 'halftime'
      ? 'HT'
      : match.status === 'penalties'
      ? 'PENS'
      : match.clock;

  return (
    <button
      type="button"
      data-nav-focusable="true"
      data-focus-id={focusId}
      data-nav-default={isDefaultFocus ? 'true' : undefined}
      onClick={() => onSelect(match, focusId)}
      className={`w-full text-left rounded-xl border px-4 py-3.5 flex items-center justify-between gap-4 cursor-pointer min-h-[72px] transition-colors ${
        isLive
          ? 'bg-[#0B0B10] border-[#E0243A] glow-red hover:bg-[#15151D]'
          : isFinished
          ? 'bg-[#0B0B10]/70 border-[#24242E] hover:bg-[#15151D]'
          : 'bg-[#0B0B10] border-[#24242E] hover:bg-[#15151D]'
      }`}
    >
      {/* Left: Teams stack */}
      <div className="space-y-2 min-w-0 flex-1">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <TeamCrest team={match.home_team} size={24} />
            <span
              className={`text-sm font-medium truncate ${
                isFinished ? 'text-[#9A9AA8]' : 'text-[#F2F2F5]'
              }`}
            >
              {match.home_team.name}
            </span>
          </div>
          {(isLive || isFinished) && (
            <span
              className={`font-display font-bold text-base tabular shrink-0 ${
                isFinished
                  ? 'text-[#9A9AA8]'
                  : flashSide === 'home'
                  ? 'animate-score-flash'
                  : 'text-[#F2F2F5]'
              }`}
            >
              {match.home_score}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <TeamCrest team={match.away_team} size={24} />
            <span
              className={`text-sm font-medium truncate ${
                isFinished ? 'text-[#9A9AA8]' : 'text-[#F2F2F5]'
              }`}
            >
              {match.away_team.name}
            </span>
          </div>
          {(isLive || isFinished) && (
            <span
              className={`font-display font-bold text-base tabular shrink-0 ${
                isFinished
                  ? 'text-[#9A9AA8]'
                  : flashSide === 'away'
                  ? 'animate-score-flash'
                  : 'text-[#F2F2F5]'
              }`}
            >
              {match.away_score}
            </span>
          )}
        </div>
      </div>

      {/* Right: Clock / Local Kick-off / FT + Stream tag */}
      <div className="pl-3 border-l border-[#24242E] flex flex-col items-end justify-center gap-1 min-w-[78px] shrink-0">
        {isLive ? (
          <>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#E0243A] tabular">
              <span
                className="w-1.5 h-1.5 rounded-full bg-[#E0243A] animate-pulse"
                aria-hidden="true"
              />
              <span>{clockLabel || 'LIVE'}</span>
            </span>
            {match.has_stream && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#3AE6F5] whitespace-nowrap">
                <Play className="w-2.5 h-2.5 fill-current" />
                <span>Stream</span>
              </span>
            )}
          </>
        ) : isFinished ? (
          <span className="text-xs font-semibold text-[#9A9AA8] tabular">FT</span>
        ) : (
          <>
            <span className="font-display font-bold text-sm text-[#F2F2F5] tabular">
              {formatLocalKickoff(match.match_time)}
            </span>
            {match.has_stream && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#3AE6F5] whitespace-nowrap">
                <Play className="w-2.5 h-2.5 fill-current" />
                <span>Stream</span>
              </span>
            )}
          </>
        )}
      </div>
    </button>
  );
};
