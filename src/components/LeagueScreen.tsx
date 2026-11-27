import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Calendar as CalendarIcon, ChevronLeft, ChevronRight, X } from 'lucide-react';
import {
  formatShortDayMonth,
  getCompetitionById,
  getCompetitionRoundLabel,
  getCurrentRoundMatchesGrouped,
  getLocalDateISO,
  getMatchLocalDateISO,
  getMatchesForCompetitionAndDate,
  getNextMatchdayForCompetition,
  isLiveMatchStatus,
} from '../data/footballData';
import type { ScoreFlashState } from '../hooks/useLiveMatches';
import type { CompetitionId, Match } from '../types/football';
import { LeagueEmblem } from './Crests';
import { MatchRow } from './MatchRow';
import { EmptyMatchesState, MatchListSkeleton } from './States';

interface LeagueScreenProps {
  competitionId: CompetitionId;
  allMatches: Match[];
  scoreFlash: ScoreFlashState | null;
  onBack: () => void;
  onSelectMatch: (match: Match, focusId: string) => void;
}

type LeagueTab = 'by-date' | 'this-round';

export const LeagueScreen: React.FC<LeagueScreenProps> = ({
  competitionId,
  allMatches,
  scoreFlash,
  onBack,
  onSelectMatch,
}) => {
  const competition = getCompetitionById(competitionId);
  const [activeTab, setActiveTab] = useState<LeagueTab>('by-date');
  const [selectedDate, setSelectedDate] = useState<string>(() => getLocalDateISO(0));
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [calendarOpen, setCalendarOpen] = useState<boolean>(false);
  const dateChipRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    if (!calendarOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Backspace') {
        e.preventDefault();
        e.stopPropagation();
        setCalendarOpen(false);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [calendarOpen]);

  // Smoothly scroll newly selected date chip (e.g. from Next matchday or Calendar) into view
  useEffect(() => {
    const chip = dateChipRefs.current[selectedDate];
    if (chip) {
      chip.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
    }
  }, [selectedDate]);

  const leagueMatchDates = useMemo(() => {
    const set = new Set<string>();
    for (const m of allMatches) {
      if (m.competition_id === competitionId) {
        set.add(getMatchLocalDateISO(m.match_time));
      }
    }
    return set;
  }, [allMatches, competitionId]);

  // Date strip: 1 back (-1) + Today (0) + 7 days forward (+1..+7)
  const dateStrip = useMemo(() => {
    const offsets = [-1, 0, 1, 2, 3, 4, 5, 6, 7];
    return offsets.map((offset) => {
      const iso = getLocalDateISO(offset);
      const [y, m, d] = iso.split('-').map(Number);
      const dateObj = new Date(y, m - 1, d, 12, 0, 0);
      let label = `${dateObj.toLocaleDateString('en-US', { weekday: 'short' })} ${dateObj.getDate()}`;
      if (offset === -1) label = 'Yesterday';
      if (offset === 0) label = 'Today';
      if (offset === 1) label = 'Tomorrow';
      return { iso, label, hasMatches: leagueMatchDates.has(iso) };
    });
  }, [leagueMatchDates]);

  useEffect(() => {
    setIsLoading(true);
    const timer = window.setTimeout(() => setIsLoading(false), 220);
    return () => window.clearTimeout(timer);
  }, [competitionId, selectedDate, activeTab]);

  const matchesOnSelectedDate = useMemo(
    () => getMatchesForCompetitionAndDate(allMatches, competitionId, selectedDate),
    [allMatches, competitionId, selectedDate]
  );

  const liveGroup = useMemo(
    () => matchesOnSelectedDate.filter((m) => isLiveMatchStatus(m.status)),
    [matchesOnSelectedDate]
  );
  const upcomingGroup = useMemo(
    () => matchesOnSelectedDate.filter((m) => m.status === 'upcoming'),
    [matchesOnSelectedDate]
  );
  const finishedGroup = useMemo(
    () => matchesOnSelectedDate.filter((m) => m.status === 'finished'),
    [matchesOnSelectedDate]
  );

  const nextMatchday = useMemo(
    () => getNextMatchdayForCompetition(allMatches, competitionId, selectedDate),
    [allMatches, competitionId, selectedDate]
  );

  const roundGroups = useMemo(
    () => getCurrentRoundMatchesGrouped(allMatches, competition),
    [allMatches, competition]
  );

  const isCustomDateOutsideStrip = !dateStrip.some((item) => item.iso === selectedDate);

  const getFlashSide = (matchId: string) => {
    if (!scoreFlash || scoreFlash.matchId !== matchId) return null;
    if (Date.now() - scoreFlash.timestamp >= 2500) return null;
    return scoreFlash.side;
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Header: crest, league name, country, current round */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <button
            type="button"
            data-nav-focusable="true"
            onClick={onBack}
            aria-label="Back"
            className="min-h-[44px] min-w-[44px] rounded-xl bg-[#0B0B10] border border-[#24242E] flex items-center justify-center text-[#F2F2F5] hover:bg-[#15151D] cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <LeagueEmblem competition={competition} size={44} />

          <div className="min-w-0">
            <h1 className="font-display text-xl sm:text-2xl lg:text-[28px] font-bold tracking-tight text-[#F2F2F5] truncate">
              {competition.name}
            </h1>
            <p className="text-xs sm:text-sm text-[#9A9AA8] truncate">
              {competition.country}
              <span className="mx-1.5" aria-hidden="true">
                ·
              </span>
              <span>{getCompetitionRoundLabel(competition)}</span>
            </p>
          </div>
        </div>

        {/* Two Tabs under header on mobile, right-aligned on Desktop/TV */}
        <div
          role="tablist"
          aria-label="League view"
          className="w-full sm:w-auto grid grid-cols-2 sm:inline-flex items-center gap-1.5 p-1 rounded-2xl bg-[#0B0B10] border border-[#24242E]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'by-date'}
            data-nav-focusable="true"
            data-nav-default="true"
            onClick={() => setActiveTab('by-date')}
            className={`min-h-[44px] px-4 sm:px-5 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'by-date'
                ? 'bg-[#3AE6F5] text-black glow-cyan'
                : 'text-[#9A9AA8] hover:text-[#F2F2F5]'
            }`}
          >
            By date
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'this-round'}
            data-nav-focusable="true"
            onClick={() => setActiveTab('this-round')}
            className={`min-h-[44px] px-4 sm:px-5 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'this-round'
                ? 'bg-[#3AE6F5] text-black glow-cyan'
                : 'text-[#9A9AA8] hover:text-[#F2F2F5]'
            }`}
          >
            This round
          </button>
        </div>
      </div>

      {/* Tab 1: By Date */}
      {activeTab === 'by-date' && (
        <div className="space-y-6">
          {/* Date Strip (dots under chips) + Calendar Icon */}
          <div className="flex items-start gap-2.5">
            <div className="flex-1 flex items-start gap-2 overflow-x-auto no-scrollbar py-3 -my-2 px-2 -mx-2">
              {isCustomDateOutsideStrip && (
                <div className="flex flex-col items-center gap-1.5 shrink-0">
                  <button
                    ref={(el) => {
                      dateChipRefs.current[selectedDate] = el;
                    }}
                    type="button"
                    data-nav-focusable="true"
                    onClick={() => setSelectedDate(selectedDate)}
                    className="min-h-[44px] px-4 rounded-xl bg-[#3AE6F5] text-black border border-[#3AE6F5] glow-cyan flex items-center justify-center cursor-pointer"
                  >
                    <span className="text-xs sm:text-sm font-bold whitespace-nowrap tabular">
                      {formatShortDayMonth(selectedDate)}
                    </span>
                  </button>
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      leagueMatchDates.has(selectedDate) ? 'bg-[#3AE6F5]' : 'bg-transparent'
                    }`}
                    aria-hidden="true"
                  />
                </div>
              )}

              {dateStrip.map((item) => {
                const isSelected = selectedDate === item.iso;
                return (
                  <div key={item.iso} className="flex flex-col items-center gap-1.5 shrink-0">
                    <button
                      ref={(el) => {
                        dateChipRefs.current[item.iso] = el;
                      }}
                      type="button"
                      data-nav-focusable="true"
                      onClick={() => setSelectedDate(item.iso)}
                      className={`min-h-[44px] px-4 rounded-xl border flex items-center justify-center cursor-pointer ${
                        isSelected
                          ? 'bg-[#3AE6F5] border-[#3AE6F5] text-black glow-cyan font-bold'
                          : 'bg-[#0B0B10] border-[#24242E] text-[#F2F2F5] hover:bg-[#15151D] font-semibold'
                      }`}
                    >
                      <span className="text-xs sm:text-sm whitespace-nowrap tabular">
                        {item.label}
                      </span>
                    </button>
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        item.hasMatches
                          ? isSelected
                            ? 'bg-[#3AE6F5] glow-cyan'
                            : 'bg-[#3AE6F5]/80'
                          : 'bg-transparent'
                      }`}
                      aria-hidden="true"
                    />
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              data-nav-focusable="true"
              onClick={() => setCalendarOpen(true)}
              aria-label="Open calendar"
              className="mt-1 min-h-[44px] min-w-[44px] px-3.5 rounded-xl bg-[#0B0B10] border border-[#24242E] text-[#F2F2F5] hover:bg-[#15151D] inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer"
            >
              <CalendarIcon className="w-4 h-4 text-[#3AE6F5]" />
              <span className="hidden sm:inline text-sm font-medium whitespace-nowrap">
                Calendar
              </span>
            </button>
          </div>

          {/* Match list in 3 groups: Live, Upcoming, Finished */}
          {isLoading ? (
            <MatchListSkeleton count={4} />
          ) : matchesOnSelectedDate.length === 0 ? (
            <EmptyMatchesState
              title={`No ${competition.name} matches on ${formatShortDayMonth(selectedDate)}`}
              nextMatchdayLabel={nextMatchday ? formatShortDayMonth(nextMatchday) : undefined}
              onNextMatchday={nextMatchday ? () => setSelectedDate(nextMatchday) : undefined}
            />
          ) : (
            <div className="space-y-6">
              {liveGroup.length > 0 && (
                <div className="space-y-2.5">
                  <h2 className="font-display text-sm font-bold text-[#E0243A] flex items-center gap-2">
                    <span
                      className="w-2 h-2 rounded-full bg-[#E0243A] animate-pulse"
                      aria-hidden="true"
                    />
                    <span>Live</span>
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                    {liveGroup.map((match) => (
                      <MatchRow
                        key={match.id}
                        match={match}
                        focusId={`league-date-${match.id}`}
                        flashSide={getFlashSide(match.id)}
                        onSelect={onSelectMatch}
                      />
                    ))}
                  </div>
                </div>
              )}

              {upcomingGroup.length > 0 && (
                <div className="space-y-2.5">
                  <h2 className="font-display text-sm font-bold text-[#F2F2F5]">Upcoming</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                    {upcomingGroup.map((match) => (
                      <MatchRow
                        key={match.id}
                        match={match}
                        focusId={`league-date-${match.id}`}
                        onSelect={onSelectMatch}
                      />
                    ))}
                  </div>
                </div>
              )}

              {finishedGroup.length > 0 && (
                <div className="space-y-2.5">
                  <h2 className="font-display text-sm font-bold text-[#9A9AA8]">Finished</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                    {finishedGroup.map((match) => (
                      <MatchRow
                        key={match.id}
                        match={match}
                        focusId={`league-date-${match.id}`}
                        onSelect={onSelectMatch}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: This Round (every match of current round grouped by day) */}
      {activeTab === 'this-round' && (
        <div className="space-y-8">
          {isLoading ? (
            <MatchListSkeleton count={6} />
          ) : roundGroups.length === 0 ? (
            <EmptyMatchesState
              title="No matches in current round"
              subtitle={`Switch to By date to browse upcoming ${competition.name} fixtures.`}
              actionLabel="Switch to By date"
              onAction={() => setActiveTab('by-date')}
            />
          ) : (
            roundGroups.map((group) => (
              <div key={group.date} className="space-y-3">
                <div className="flex items-center justify-between border-b border-[#24242E] pb-2">
                  <h2 className="font-display text-base sm:text-lg font-bold text-[#F2F2F5]">
                    {formatShortDayMonth(group.date)}
                  </h2>
                  <span className="text-xs text-[#9A9AA8] tabular">
                    {group.matches.length} {group.matches.length === 1 ? 'match' : 'matches'}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                  {group.matches.map((match) => (
                    <MatchRow
                      key={match.id}
                      match={match}
                      focusId={`league-round-${match.id}`}
                      flashSide={getFlashSide(match.id)}
                      onSelect={onSelectMatch}
                    />
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Full Date Picker Modal */}
      {calendarOpen && (
        <CalendarModal
          leagueMatchDates={leagueMatchDates}
          selectedDate={selectedDate}
          onSelectDate={(iso) => {
            setSelectedDate(iso);
            setCalendarOpen(false);
          }}
          onClose={() => setCalendarOpen(false)}
        />
      )}
    </div>
  );
};

interface CalendarModalProps {
  leagueMatchDates: Set<string>;
  selectedDate: string;
  onSelectDate: (isoDate: string) => void;
  onClose: () => void;
}

const CalendarModal: React.FC<CalendarModalProps> = ({
  leagueMatchDates,
  selectedDate,
  onSelectDate,
  onClose,
}) => {
  const todayISO = getLocalDateISO(0);
  const [initY, initM] = selectedDate.split('-').map(Number);
  const [viewYear, setViewYear] = useState(initY);
  const [viewMonth, setViewMonth] = useState(initM - 1);

  const monthTitle = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();

  const cells: Array<{ iso: string; day: number } | null> = [];
  for (let i = 0; i < firstDayOfWeek; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    const iso = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(d).padStart(
      2,
      '0'
    )}`;
    cells.push({ iso, day: d });
  }

  const shiftMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  return (
    <div
      data-nav-scope="modal"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Pick a date"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl bg-[#0B0B10] border border-[#24242E] p-5 sm:p-6"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display text-lg font-bold text-[#F2F2F5]">Pick a date</h3>
          <button
            type="button"
            data-nav-focusable="true"
            onClick={onClose}
            aria-label="Close calendar"
            className="min-h-[44px] min-w-[44px] rounded-xl bg-[#15151D] border border-[#24242E] flex items-center justify-center text-[#F2F2F5] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center justify-between mb-4">
          <button
            type="button"
            data-nav-focusable="true"
            onClick={() => shiftMonth(-1)}
            aria-label="Previous month"
            className="min-h-[44px] min-w-[44px] rounded-xl bg-[#15151D] border border-[#24242E] flex items-center justify-center text-[#F2F2F5] cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="font-display font-bold text-base text-[#F2F2F5]">{monthTitle}</span>
          <button
            type="button"
            data-nav-focusable="true"
            onClick={() => shiftMonth(1)}
            aria-label="Next month"
            className="min-h-[44px] min-w-[44px] rounded-xl bg-[#15151D] border border-[#24242E] flex items-center justify-center text-[#F2F2F5] cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1.5 text-center text-xs text-[#9A9AA8] mb-2">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((wd) => (
            <div key={wd} className="py-1">
              {wd}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {cells.map((cell, idx) => {
            if (!cell) return <div key={`empty-${idx}`} className="h-11" />;
            const isSelected = cell.iso === selectedDate;
            const isToday = cell.iso === todayISO;
            const hasMatches = leagueMatchDates.has(cell.iso);
            return (
              <button
                key={cell.iso}
                type="button"
                data-nav-focusable="true"
                data-nav-default={isSelected ? 'true' : undefined}
                onClick={() => onSelectDate(cell.iso)}
                className={`h-11 rounded-xl border flex flex-col items-center justify-center tabular text-sm font-semibold cursor-pointer ${
                  isSelected
                    ? 'bg-[#3AE6F5] border-[#3AE6F5] text-black glow-cyan'
                    : isToday
                    ? 'bg-[#15151D] border-[#2FB1BE] text-[#3AE6F5]'
                    : 'bg-[#000000] border-[#24242E] text-[#F2F2F5] hover:bg-[#15151D]'
                }`}
              >
                <span>{cell.day}</span>
                {hasMatches && (
                  <span
                    className={`w-1.5 h-1.5 rounded-full mt-0.5 ${
                      isSelected ? 'bg-black' : 'bg-[#3AE6F5]'
                    }`}
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-4 pt-4 border-t border-[#24242E] flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 text-xs text-[#9A9AA8]">
            <span className="w-2 h-2 rounded-full bg-[#3AE6F5]" aria-hidden="true" />
            <span>Matchday</span>
          </span>
          <button
            type="button"
            data-nav-focusable="true"
            onClick={() => onSelectDate(todayISO)}
            className="min-h-[40px] px-4 rounded-xl bg-[#15151D] border border-[#24242E] text-xs font-semibold text-[#3AE6F5] cursor-pointer"
          >
            Jump to Today
          </button>
        </div>
      </div>
    </div>
  );
};
