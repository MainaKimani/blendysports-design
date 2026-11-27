import React from 'react';
import { Play } from 'lucide-react';
import { getCompetitionById, getCompetitionRoundLabel } from '../data/footballData';
import type { Match } from '../types/football';
import { LeagueEmblem, TeamCrest } from './Crests';

interface MatchCardProps {
  match: Match;
  onSelect: (match: Match, focusId: string) => void;
  focusId: string;
  isDefaultFocus?: boolean;
  flashSide?: 'home' | 'away' | null;
}

export const MatchCard: React.FC<MatchCardProps> = ({
  match,
  onSelect,
  focusId,
  isDefaultFocus = false,
  flashSide = null,
}) => {
  const competition = getCompetitionById(match.competition_id);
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
      className="group min-w-[295px] sm:min-w-[336px] text-left rounded-2xl border border-[#E0243A] bg-[#0B0B10] glow-red p-4 sm:p-5 hover:bg-[#15151D] cursor-pointer flex flex-col justify-between shrink-0"
    >
      {/* Top: Small competition crest + name, pulsing red LIVE dot + ticking clock */}
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2 min-w-0">
          <LeagueEmblem competition={competition} size={22} />
          <span className="text-xs font-medium text-[#9A9AA8] truncate">
            {competition.name}
          </span>
        </div>

        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#E0243A] tabular shrink-0">
          <span
            className="w-2 h-2 rounded-full bg-[#E0243A] animate-pulse inline-block"
            aria-hidden="true"
          />
          <span>LIVE</span>
          {clockLabel && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#F2F2F5]">{clockLabel}</span>
            </>
          )}
        </span>
      </div>

      {/* Center: Home crest+name | Big Score 1 – 2 | Away crest+name */}
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 my-1">
        <div className="flex flex-col items-center text-center gap-2 min-w-0">
          <TeamCrest team={match.home_team} size={42} />
          <span className="font-medium text-xs sm:text-sm text-[#F2F2F5] truncate w-full">
            {match.home_team.name}
          </span>
        </div>

        <div className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-[#F2F2F5] tabular px-1 shrink-0">
          <span className={flashSide === 'home' ? 'animate-score-flash' : ''}>
            {match.home_score}
          </span>
          <span className="mx-1.5 text-[#9A9AA8]">–</span>
          <span className={flashSide === 'away' ? 'animate-score-flash' : ''}>
            {match.away_score}
          </span>
        </div>

        <div className="flex flex-col items-center text-center gap-2 min-w-0">
          <TeamCrest team={match.away_team} size={42} />
          <span className="font-medium text-xs sm:text-sm text-[#F2F2F5] truncate w-full">
            {match.away_team.name}
          </span>
        </div>
      </div>

      {/* Bottom: Watch button ONLY if a stream exists */}
      <div className="mt-4 pt-3 border-t border-[#24242E] flex items-center justify-between gap-3">
        <span className="text-xs text-[#9A9AA8] truncate">
          {getCompetitionRoundLabel(competition, match.round)}
        </span>

        {match.has_stream && (
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold text-[#F2F2F5] brand-gradient glow-brand whitespace-nowrap shrink-0">
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Watch</span>
          </span>
        )}
      </div>
    </button>
  );
};
