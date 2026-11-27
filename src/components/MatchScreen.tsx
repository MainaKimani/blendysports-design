import React, { useEffect, useState } from 'react';
import { ArrowLeft, Clock, Play, Radio, Tv } from 'lucide-react';
import {
  formatLocalKickoff,
  formatStatusBadge,
  getCompetitionById,
  getCompetitionRoundLabel,
  getServersForMatch,
  isLiveMatchStatus,
} from '../data/footballData';
import type { ScoreFlashState } from '../hooks/useLiveMatches';
import type { CompetitionId, KeyMoment, Match, ServerOption, ServerStatus } from '../types/football';
import { LeagueEmblem, TeamCrest } from './Crests';
import { MatchRow } from './MatchRow';
import { MatchHeroSkeleton } from './States';

interface MatchScreenProps {
  match: Match;
  keyMoments: KeyMoment[];
  otherLiveMatches: Match[];
  scoreFlash: ScoreFlashState | null;
  onBack: () => void;
  onSelectLeague: (competitionId: CompetitionId, focusId: string) => void;
  onSelectMatch: (match: Match, focusId: string) => void;
  onWatchServer: (match: Match, server: ServerOption, focusId: string) => void;
}

function formatCountdown(totalSeconds: number): string {
  const clamped = Math.max(0, totalSeconds);
  const hrs = Math.floor(clamped / 3600);
  const mins = Math.floor((clamped % 3600) / 60);
  const secs = clamped % 60;
  return [hrs, mins, secs].map((v) => String(v).padStart(2, '0')).join(':');
}

function getServerDotClass(status: ServerStatus): string {
  switch (status) {
    case 'ready':
      return 'bg-[#2FB1BE]';
    case 'checking':
      return 'bg-[#F5C518]';
    case 'unavailable':
      return 'bg-[#E0243A]';
  }
}

function getServerStatusText(status: ServerStatus): string {
  switch (status) {
    case 'ready':
      return 'Ready';
    case 'checking':
      return 'Checking';
    case 'unavailable':
      return 'Unavailable';
  }
}

export const MatchScreen: React.FC<MatchScreenProps> = ({
  match,
  keyMoments,
  otherLiveMatches,
  scoreFlash,
  onBack,
  onSelectLeague,
  onSelectMatch,
  onWatchServer,
}) => {
  const competition = getCompetitionById(match.competition_id);
  const servers = getServersForMatch(match);

  const [isHeroLoading, setIsHeroLoading] = useState(true);
  const [nowSeconds, setNowSeconds] = useState(() => Math.floor(Date.now() / 1000));

  useEffect(() => {
    setIsHeroLoading(true);
    const t = window.setTimeout(() => setIsHeroLoading(false), 180);
    return () => window.clearTimeout(t);
  }, [match.id]);

  // Tick local countdown clock every second for upcoming matches
  useEffect(() => {
    if (match.status !== 'upcoming') return;
    const interval = window.setInterval(() => {
      setNowSeconds(Math.floor(Date.now() / 1000));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [match.status]);

  const isLive = isLiveMatchStatus(match.status);
  const isFinished = match.status === 'finished';
  const isUpcoming = match.status === 'upcoming';

  // Upcoming matches with streams open ~15m before kick-off unless already within window (or first featured upcoming)
  const secondsUntilOpen = Math.max(0, match.match_time - 900 - nowSeconds);
  const isStreamWaitingForKickoff =
    isUpcoming && match.has_stream && match.id !== 'm-today-up-1' && secondsUntilOpen > 0;

  const flashSide =
    scoreFlash &&
    scoreFlash.matchId === match.id &&
    Date.now() - scoreFlash.timestamp < 2500
      ? scoreFlash.side
      : null;

  const statusChipLabel = formatStatusBadge(match);
  const showKeyMoments = (isLive || isFinished) && keyMoments.length > 0;
  const homeMoments = keyMoments.filter((e) => e.side === 'home');
  const awayMoments = keyMoments.filter((e) => e.side === 'away');

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-16">
      {/* Top navigation row */}
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          data-nav-focusable="true"
          data-focus-id="match-back-btn"
          onClick={onBack}
          className="min-h-[44px] px-3.5 rounded-xl bg-[#0B0B10] border border-[#24242E] inline-flex items-center gap-2 text-sm font-medium text-[#F2F2F5] hover:bg-[#15151D] cursor-pointer shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <button
          type="button"
          data-nav-focusable="true"
          data-focus-id="match-league-link"
          onClick={() => onSelectLeague(competition.id, 'match-league-link')}
          className="min-h-[44px] px-3.5 rounded-xl bg-[#0B0B10] border border-[#24242E] inline-flex items-center gap-2.5 text-sm text-[#F2F2F5] hover:bg-[#15151D] cursor-pointer min-w-0"
        >
          <LeagueEmblem competition={competition} size={22} />
          <span className="truncate font-medium">{competition.name}</span>
          <span className="text-[#9A9AA8] hidden sm:inline" aria-hidden="true">
            ·
          </span>
          <span className="text-[#9A9AA8] hidden sm:inline truncate">
            {getCompetitionRoundLabel(competition, match.round)}
          </span>
        </button>
      </div>

      {/* Match Hero */}
      {isHeroLoading ? (
        <MatchHeroSkeleton />
      ) : (
        <section
          aria-label="Match scoreboard"
          className={`rounded-2xl border bg-[#0B0B10] p-6 sm:p-8 lg:p-10 ${
            isLive ? 'border-[#E0243A] glow-red' : 'border-[#24242E]'
          }`}
        >
          <div className="flex items-center justify-center gap-2 text-xs sm:text-sm text-[#9A9AA8] mb-6 sm:mb-8">
            <span className="font-medium text-[#F2F2F5]">{competition.name}</span>
            <span aria-hidden="true">·</span>
            <span>{getCompetitionRoundLabel(competition, match.round)}</span>
          </div>

          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4 sm:gap-8">
            {/* Home Team */}
            <div className="flex flex-col items-center text-center gap-3 min-w-0">
              <TeamCrest team={match.home_team} size={68} />
              <h1 className="font-display font-bold text-base sm:text-xl lg:text-2xl text-[#F2F2F5] leading-tight text-balance">
                {match.home_team.name}
              </h1>
            </div>

            {/* Center Score / Kickoff + Status Chip */}
            <div className="flex flex-col items-center justify-center text-center px-2 sm:px-4">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold tabular mb-3 ${
                  isLive
                    ? 'bg-[#E0243A]/15 border border-[#E0243A] text-[#E0243A]'
                    : 'bg-[#15151D] border border-[#24242E] text-[#9A9AA8]'
                }`}
              >
                {isLive && (
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-[#E0243A] animate-pulse"
                    aria-hidden="true"
                  />
                )}
                <span>{statusChipLabel}</span>
              </span>

              {isLive || isFinished ? (
                <div
                  className={`font-display font-bold text-3xl sm:text-5xl lg:text-6xl tracking-tight tabular ${
                    isFinished ? 'text-[#9A9AA8]' : 'text-[#F2F2F5]'
                  }`}
                >
                  <span className={flashSide === 'home' ? 'animate-score-flash' : ''}>
                    {match.home_score}
                  </span>
                  <span className="mx-2 text-[#9A9AA8]">–</span>
                  <span className={flashSide === 'away' ? 'animate-score-flash' : ''}>
                    {match.away_score}
                  </span>
                </div>
              ) : (
                <div className="font-display font-bold text-3xl sm:text-5xl tracking-tight text-[#F2F2F5] tabular">
                  {formatLocalKickoff(match.match_time)}
                </div>
              )}
            </div>

            {/* Away Team */}
            <div className="flex flex-col items-center text-center gap-3 min-w-0">
              <TeamCrest team={match.away_team} size={68} />
              <h2 className="font-display font-bold text-base sm:text-xl lg:text-2xl text-[#F2F2F5] leading-tight text-balance">
                {match.away_team.name}
              </h2>
            </div>
          </div>

          {/* Key Moments Timeline (0' to 90', live and finished only, hidden if no events) */}
          {showKeyMoments && (
            <div className="mt-8 pt-6 border-t border-[#24242E]">
              <div className="flex items-center justify-between text-[11px] text-[#9A9AA8] tabular mb-2">
                <span>0&apos;</span>
                <span>HT</span>
                <span>90&apos;</span>
              </div>

              <div className="relative h-20 flex items-center">
                <div className="w-full h-[2px] bg-[#24242E] relative">
                  <div
                    className="absolute top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 w-[2px] h-3.5 bg-[#9A9AA8]/70"
                    aria-label="Half time"
                  />

                  {/* Home markers ABOVE timeline */}
                  {homeMoments.map((ev, idx) => {
                    const leftPct = Math.max(2, Math.min(98, (ev.minute / 90) * 100));
                    return (
                      <div
                        key={`home-${ev.minute}-${idx}`}
                        style={{ left: `${leftPct}%` }}
                        className="absolute bottom-2.5 -translate-x-1/2 flex flex-col items-center gap-0.5"
                      >
                        <span className="text-[10px] text-[#9A9AA8] tabular leading-none">
                          {ev.minute}&apos;
                        </span>
                        <EventIcon type={ev.type} />
                      </div>
                    );
                  })}

                  {/* Away markers BELOW timeline */}
                  {awayMoments.map((ev, idx) => {
                    const leftPct = Math.max(2, Math.min(98, (ev.minute / 90) * 100));
                    return (
                      <div
                        key={`away-${ev.minute}-${idx}`}
                        style={{ left: `${leftPct}%` }}
                        className="absolute top-2.5 -translate-x-1/2 flex flex-col items-center gap-0.5"
                      >
                        <EventIcon type={ev.type} />
                        <span className="text-[10px] text-[#9A9AA8] tabular leading-none">
                          {ev.minute}&apos;
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between text-[10px] text-[#9A9AA8] mt-1">
                <span>Above: {match.home_team.short}</span>
                <span>Below: {match.away_team.short}</span>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Finished: servers hidden */}
      {isFinished && (
        <section className="rounded-2xl border border-[#24242E] bg-[#0B0B10] px-6 py-7 text-center">
          <p className="text-sm font-medium text-[#9A9AA8]">
            Full time · Final score {match.home_score} – {match.away_score}
          </p>
        </section>
      )}

      {/* Upcoming or Live WITH stream */}
      {!isFinished && match.has_stream && servers.length > 0 && (
        <section aria-labelledby="heading-servers" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2
                id="heading-servers"
                className="font-display text-lg sm:text-xl font-bold text-[#F2F2F5]"
              >
                Streams
              </h2>
              {isStreamWaitingForKickoff ? (
                <p className="text-xs sm:text-sm text-[#3AE6F5] mt-0.5 flex items-center gap-1.5 tabular">
                  <Clock className="w-3.5 h-3.5" />
                  <span>
                    Stream opens around kick-off · {formatCountdown(secondsUntilOpen)}
                  </span>
                </p>
              ) : (
                <p className="text-xs sm:text-sm text-[#9A9AA8] mt-0.5">
                  Choose a server to open the player
                </p>
              )}
            </div>

            {!isStreamWaitingForKickoff && (
              <button
                type="button"
                data-nav-focusable="true"
                data-focus-id="match-watch-primary"
                onClick={() => onWatchServer(match, servers[0], 'match-watch-primary')}
                className="min-h-[44px] px-5 py-2.5 rounded-xl brand-gradient text-[#F2F2F5] font-semibold text-sm inline-flex items-center gap-2 glow-brand whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Watch on {servers[0].label}</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {servers.map((server, idx) => {
              const focusId = `match-server-${server.id}`;
              const disabled = isStreamWaitingForKickoff || server.status === 'unavailable';
              return (
                <button
                  key={server.id}
                  type="button"
                  disabled={disabled}
                  data-nav-focusable={disabled ? undefined : 'true'}
                  data-focus-id={focusId}
                  data-nav-default={!disabled && idx === 0 ? 'true' : undefined}
                  onClick={() => onWatchServer(match, server, focusId)}
                  className={`min-h-[72px] rounded-2xl border px-4 py-4 flex items-center justify-between gap-3 text-left ${
                    disabled
                      ? 'bg-[#0B0B10]/50 border-[#24242E] opacity-50 cursor-not-allowed'
                      : 'bg-[#0B0B10] border-[#24242E] hover:bg-[#15151D] cursor-pointer'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-[#15151D] border border-[#24242E] flex items-center justify-center text-[#3AE6F5] shrink-0">
                      <Radio className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-display font-bold text-base text-[#F2F2F5]">
                          {server.label}
                        </span>
                        {server.badge && (
                          <span
                            className={`px-2 py-0.5 rounded-md text-[11px] font-semibold uppercase tracking-wide ${
                              server.badge === 'HD'
                                ? 'bg-[#B82FAA]/20 border border-[#B82FAA] text-[#FF3DF0]'
                                : 'bg-[#15151D] border border-[#24242E] text-[#9A9AA8]'
                            }`}
                          >
                            {server.badge}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 mt-1 text-xs text-[#9A9AA8]">
                        <span
                          className={`w-2 h-2 rounded-full ${getServerDotClass(
                            isStreamWaitingForKickoff ? 'unavailable' : server.status
                          )}`}
                          aria-hidden="true"
                        />
                        <span>
                          {isStreamWaitingForKickoff
                            ? 'Opens near kick-off'
                            : getServerStatusText(server.status)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {!disabled && <Play className="w-4 h-4 text-[#3AE6F5] shrink-0" />}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* No stream -> "No stream for this match" + other live matches */}
      {!isFinished && !match.has_stream && (
        <section className="space-y-5">
          <div className="rounded-2xl border border-[#24242E] bg-[#0B0B10] px-6 py-8 flex flex-col items-center text-center">
            <div className="w-11 h-11 rounded-2xl bg-[#15151D] border border-[#24242E] flex items-center justify-center text-[#9A9AA8] mb-3">
              <Tv className="w-5 h-5" />
            </div>
            <h2 className="font-display text-base sm:text-lg font-bold text-[#F2F2F5]">
              No stream for this match
            </h2>
            <p className="text-sm text-[#9A9AA8] mt-1">
              {isLive
                ? 'Watch other live matches streaming right now below.'
                : 'Live streams are not scheduled for this fixture.'}
            </p>
          </div>

          {otherLiveMatches.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-display text-base font-bold text-[#F2F2F5]">
                Other live matches
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {otherLiveMatches.slice(0, 4).map((liveM, idx) => (
                  <MatchRow
                    key={liveM.id}
                    match={liveM}
                    focusId={`match-suggest-${liveM.id}`}
                    isDefaultFocus={idx === 0}
                    onSelect={onSelectMatch}
                  />
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Space reserved below the fold for future lineups & stats */}
      <div className="pt-4" aria-hidden="true" />
    </div>
  );
};

const EventIcon: React.FC<{ type: 'goal' | 'yellow' | 'red' }> = ({ type }) => {
  if (type === 'goal') {
    return (
      <span className="text-xs leading-none" role="img" aria-label="Goal">
        ⚽
      </span>
    );
  }
  if (type === 'yellow') {
    return (
      <span
        className="w-2.5 h-3.5 rounded-[2px] bg-[#F5C518] inline-block"
        aria-label="Yellow card"
      />
    );
  }
  return (
    <span
      className="w-2.5 h-3.5 rounded-[2px] bg-[#E0243A] inline-block"
      aria-label="Red card"
    />
  );
};
