import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, ChevronUp, Grid, Search, X } from 'lucide-react';
import { formatHeaderTodayDate, getCompetitionById } from '../data/footballData';
import type { ScoreFlashState } from '../hooks/useLiveMatches';
import type { Competition, CompetitionId, Match } from '../types/football';
import { BrandLogo } from './BrandLogo';
import { LeagueEmblem } from './Crests';
import { MatchCard } from './MatchCard';
import { MatchRow } from './MatchRow';
import { EmptyMatchesState, ErrorState, LoadingMatchesSkeleton, MatchListSkeleton } from './States';

interface HomeScreenProps {
  liveMatches: Match[];
  todayUpcomingMatches: Match[];
  todayFinishedMatches: Match[];
  leagueTiles: Competition[];
  allMatches: Match[];
  isLoading: boolean;
  error: string | null;
  scoreFlash: ScoreFlashState | null;
  onRetry: () => void;
  onSelectMatch: (match: Match, focusId: string) => void;
  onSelectLeague: (competitionId: CompetitionId, focusId: string) => void;
  onOpenAllLeagues: (focusId: string) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  liveMatches,
  todayUpcomingMatches,
  todayFinishedMatches,
  leagueTiles,
  allMatches,
  isLoading,
  error,
  scoreFlash,
  onRetry,
  onSelectMatch,
  onSelectLeague,
  onOpenAllLeagues,
}) => {
  const [earlierExpanded, setEarlierExpanded] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  React.useEffect(() => {
    if (!searchOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [searchOpen]);

  // Group today's upcoming matches by competition
  const todayGrouped = useMemo(() => {
    const map = new Map<CompetitionId, Match[]>();
    for (const m of todayUpcomingMatches) {
      const list = map.get(m.competition_id) ?? [];
      list.push(m);
      map.set(m.competition_id, list);
    }
    return Array.from(map.entries()).map(([competitionId, matches]) => ({
      competition: getCompetitionById(competitionId),
      matches: matches.sort((a, b) => a.match_time - b.match_time),
    }));
  }, [todayUpcomingMatches]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return allMatches
      .filter(
        (m) =>
          m.home_team.name.toLowerCase().includes(q) ||
          m.away_team.name.toLowerCase().includes(q) ||
          getCompetitionById(m.competition_id).name.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [allMatches, searchQuery]);

  if (error) {
    return (
      <div className="py-6">
        <ErrorState title="Couldn't load matches" message={error} onRetry={onRetry} />
      </div>
    );
  }

  return (
    <div className="space-y-8 sm:space-y-10 pb-8">
      {/* Home Header: Blendy Sports wordmark, today's date, search icon */}
      <header className="flex items-center justify-between gap-4 pb-2 border-b border-[#24242E]">
        <div className="flex items-center gap-4 min-w-0">
          <BrandLogo size="md" />
          <span className="hidden sm:inline-block h-4 w-px bg-[#24242E]" aria-hidden="true" />
          <span className="text-xs sm:text-sm font-medium text-[#9A9AA8] tabular whitespace-nowrap">
            {formatHeaderTodayDate()}
          </span>
        </div>

        <button
          type="button"
          data-nav-focusable="true"
          data-focus-id="home-search-btn"
          onClick={() => setSearchOpen(true)}
          aria-label="Search matches and teams"
          className="min-h-[44px] min-w-[44px] px-3 rounded-xl bg-[#0B0B10] border border-[#24242E] hover:bg-[#15151D] inline-flex items-center justify-center gap-2 text-sm text-[#9A9AA8] hover:text-[#F2F2F5] cursor-pointer shrink-0"
        >
          <Search className="w-4 h-4" />
          <span className="hidden lg:inline">Search</span>
        </button>
      </header>

      {/* 1. Live now: horizontal carousel — HIDDEN when nothing is live */}
      {(isLoading || liveMatches.length > 0) && (
        <section aria-labelledby="heading-live-now">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div className="flex items-center gap-2.5">
              <span
                className="w-2.5 h-2.5 rounded-full bg-[#E0243A] animate-pulse glow-red shrink-0"
                aria-hidden="true"
              />
              <h1
                id="heading-live-now"
                className="font-display text-xl sm:text-2xl lg:text-[26px] font-bold tracking-tight text-[#F2F2F5]"
              >
                Live now
              </h1>
            </div>
            {!isLoading && (
              <span className="text-xs sm:text-sm text-[#9A9AA8] tabular">
                {liveMatches.length} {liveMatches.length === 1 ? 'match' : 'matches'}
              </span>
            )}
          </div>

          {isLoading ? (
            <LoadingMatchesSkeleton count={3} />
          ) : (
            <div className="flex gap-4 overflow-x-auto no-scrollbar py-3 -mx-2 px-2">
              {liveMatches.map((match, idx) => {
                const isFlashing =
                  scoreFlash &&
                  scoreFlash.matchId === match.id &&
                  Date.now() - scoreFlash.timestamp < 2500;
                return (
                  <MatchCard
                    key={match.id}
                    match={match}
                    focusId={`home-live-${match.id}`}
                    isDefaultFocus={idx === 0}
                    flashSide={isFlashing ? scoreFlash.side : null}
                    onSelect={onSelectMatch}
                  />
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* 2. Today: vertical list on mobile, grid on desktop/TV, grouped by competition */}
      <section aria-labelledby="heading-today" className="space-y-5">
        <div className="flex items-center justify-between gap-4">
          <h2
            id="heading-today"
            className="font-display text-lg sm:text-xl lg:text-2xl font-bold tracking-tight text-[#F2F2F5]"
          >
            Today
          </h2>
          {!isLoading && todayUpcomingMatches.length > 0 && (
            <span className="text-xs sm:text-sm text-[#9A9AA8] tabular">
              {todayUpcomingMatches.length} upcoming
            </span>
          )}
        </div>

        {isLoading ? (
          <MatchListSkeleton count={4} />
        ) : todayGrouped.length === 0 && todayFinishedMatches.length === 0 ? (
          <EmptyMatchesState
            title="No matches scheduled today"
            subtitle="Explore any league below to check upcoming matchdays."
          />
        ) : (
          <div className="space-y-6">
            {todayGrouped.map((group) => (
              <div key={group.competition.id} className="space-y-2.5">
                <div className="flex items-center gap-2.5">
                  <LeagueEmblem competition={group.competition} size={22} />
                  <h3 className="font-display font-bold text-sm sm:text-base text-[#F2F2F5]">
                    {group.competition.name}
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                  {group.matches.map((match, idx) => (
                    <MatchRow
                      key={match.id}
                      match={match}
                      focusId={`home-today-${match.id}`}
                      isDefaultFocus={liveMatches.length === 0 && idx === 0}
                      onSelect={onSelectMatch}
                    />
                  ))}
                </div>
              </div>
            ))}

            {/* Finished matches today collapse into "Earlier today (n)" */}
            {todayFinishedMatches.length > 0 && (
              <div className="pt-2 border-t border-[#24242E]">
                <button
                  type="button"
                  data-nav-focusable="true"
                  data-focus-id="home-earlier-today-toggle"
                  aria-expanded={earlierExpanded}
                  onClick={() => setEarlierExpanded((prev) => !prev)}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0B0B10] border border-[#24242E] hover:bg-[#15151D] text-sm font-medium text-[#9A9AA8] hover:text-[#F2F2F5] inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>Earlier today ({todayFinishedMatches.length})</span>
                  {earlierExpanded ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </button>

                {earlierExpanded && (
                  <div className="mt-3 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                    {todayFinishedMatches.map((match) => (
                      <MatchRow
                        key={match.id}
                        match={match}
                        focusId={`home-finished-${match.id}`}
                        onSelect={onSelectMatch}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </section>

      {/* 3. Leagues row: 10 league tiles in fixed order + "All leagues" */}
      <section aria-labelledby="heading-leagues">
        <div className="flex items-center justify-between gap-4 mb-4">
          <h2
            id="heading-leagues"
            className="font-display text-lg sm:text-xl lg:text-2xl font-bold tracking-tight text-[#F2F2F5]"
          >
            Leagues
          </h2>
          <button
            type="button"
            data-nav-focusable="true"
            data-focus-id="home-all-leagues-link"
            onClick={() => onOpenAllLeagues('home-all-leagues-link')}
            className="min-h-[40px] px-3 rounded-lg text-xs sm:text-sm font-semibold text-[#3AE6F5] hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <span>All leagues</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex lg:grid lg:grid-cols-5 gap-3.5 overflow-x-auto no-scrollbar py-3 -mx-2 px-2">
          {leagueTiles.map((comp) => {
            const focusId = `home-league-${comp.id}`;
            return (
              <button
                key={comp.id}
                type="button"
                data-nav-focusable="true"
                data-focus-id={focusId}
                onClick={() => onSelectLeague(comp.id, focusId)}
                className="group min-w-[175px] lg:min-w-0 min-h-[64px] rounded-2xl border border-[#24242E] bg-[#0B0B10] px-4 py-3 flex items-center gap-3 hover:bg-[#15151D] hover:border-[#B82FAA] cursor-pointer shrink-0 text-left"
              >
                <LeagueEmblem competition={comp} size={32} />
                <span className="font-display font-bold text-sm text-[#F2F2F5] truncate">
                  {comp.name}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            data-nav-focusable="true"
            data-focus-id="home-all-leagues-tile"
            onClick={() => onOpenAllLeagues('home-all-leagues-tile')}
            className="min-w-[175px] lg:min-w-0 min-h-[64px] rounded-2xl border border-[#24242E] bg-[#15151D] px-4 py-3 flex items-center justify-between gap-3 hover:border-[#B82FAA] cursor-pointer shrink-0 text-left"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-[#0B0B10] border border-[#24242E] flex items-center justify-center text-[#FF3DF0]">
                <Grid className="w-4 h-4" />
              </div>
              <span className="font-display font-bold text-sm text-[#F2F2F5]">All leagues</span>
            </div>
            <ChevronRight className="w-4 h-4 text-[#9A9AA8]" />
          </button>
        </div>
      </section>

      {/* Search Stub Modal */}
      {searchOpen && (
        <div
          data-nav-scope="modal"
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-start justify-center p-4 pt-16 sm:pt-24"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-[#0B0B10] border border-[#24242E] p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 flex-1 bg-[#15151D] border border-[#24242E] rounded-xl px-3.5 py-2.5">
                <Search className="w-4 h-4 text-[#9A9AA8]" />
                <input
                  type="text"
                  autoFocus
                  data-nav-focusable="true"
                  data-nav-default="true"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search team or competition…"
                  className="bg-transparent text-sm text-[#F2F2F5] placeholder:text-[#9A9AA8] outline-none w-full"
                />
              </div>
              <button
                type="button"
                data-nav-focusable="true"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="min-h-[44px] min-w-[44px] rounded-xl bg-[#15151D] border border-[#24242E] flex items-center justify-center text-[#F2F2F5] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {searchQuery.trim() === '' ? (
              <p className="text-xs text-[#9A9AA8] py-2">
                Type a club or competition name to jump straight to a fixture.
              </p>
            ) : searchResults.length === 0 ? (
              <p className="text-sm text-[#9A9AA8] py-3">
                No fixtures found for &ldquo;{searchQuery}&rdquo;.
              </p>
            ) : (
              <div className="space-y-2 max-h-80 overflow-y-auto">
                {searchResults.map((match) => (
                  <MatchRow
                    key={match.id}
                    match={match}
                    focusId={`search-${match.id}`}
                    onSelect={(m) => {
                      setSearchOpen(false);
                      onSelectMatch(m, 'home-search-btn');
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
