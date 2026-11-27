import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Home as HomeIcon, Maximize2, Trophy, User, X } from 'lucide-react';
import { AllLeaguesScreen } from './components/AllLeaguesScreen';
import { BrandLogo } from './components/BrandLogo';
import { TeamCrest } from './components/Crests';
import { HomeScreen } from './components/HomeScreen';
import { LeagueScreen } from './components/LeagueScreen';
import { MatchScreen } from './components/MatchScreen';
import { PlayerScreen } from './components/PlayerScreen';
import { OfflineBanner } from './components/States';
import {
  getLocalDateISO,
  getMatchLocalDateISO,
  getServersForMatch,
  HOME_LEAGUE_TILES,
  isLiveMatchStatus,
} from './data/footballData';
import { useLiveMatches } from './hooks/useLiveMatches';
import { useSpatialNavigation } from './hooks/useSpatialNavigation';
import type { AppScreen, CompetitionId, Match, ServerOption } from './types/football';

export default function App() {
  const { matches, keyMomentsByMatch, scoreFlash } = useLiveMatches();

  const [history, setHistory] = useState<AppScreen[]>([{ name: 'home' }]);
  const [restoreFocusId, setRestoreFocusId] = useState<string | undefined>(undefined);
  const currentScreen = history[history.length - 1];

  const [isHomeLoading, setIsHomeLoading] = useState<boolean>(true);
  const [homeError, setHomeError] = useState<string | null>(null);
  const [forceNothingLive, setForceNothingLive] = useState<boolean>(false);
  const [isOffline, setIsOffline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );
  const [railExpanded, setRailExpanded] = useState<boolean>(false);
  const [pipSession, setPipSession] = useState<{ match: Match; server: ServerOption } | null>(null);

  const playerHandlersRef = useRef<{
    togglePlay: () => void;
    showScoreBar: () => void;
    showControls: () => void;
  } | null>(null);

  useEffect(() => {
    const onOffline = () => setIsOffline(true);
    const onOnline = () => setIsOffline(false);
    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);
    return () => {
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('online', onOnline);
    };
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const forcedState = params.get('state');

    if (forcedState === 'offline') {
      setIsOffline(true);
      setIsHomeLoading(false);
      return;
    }

    if (forcedState === 'loading') {
      setIsHomeLoading(true);
      setHomeError(null);
      return;
    }

    if (forcedState === 'error') {
      setIsHomeLoading(false);
      setHomeError('There was a problem loading the latest fixtures.');
      return;
    }

    if (forcedState === 'nothing-live') {
      setForceNothingLive(true);
    }

    const timer = window.setTimeout(() => {
      setIsHomeLoading(false);
    }, 300);

    return () => window.clearTimeout(timer);
  }, []);

  const retryHomeLoad = useCallback(() => {
    setHomeError(null);
    setIsHomeLoading(true);
    window.setTimeout(() => {
      setIsHomeLoading(false);
    }, 300);
  }, []);

  const retryOnline = useCallback(() => {
    if (navigator.onLine) {
      setIsOffline(false);
      retryHomeLoad();
    }
  }, [retryHomeLoad]);

  const navigateTo = useCallback((screen: AppScreen) => {
    setRestoreFocusId(undefined);
    setHistory((prev) => [...prev, screen]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigateRoot = useCallback((screen: AppScreen) => {
    setRestoreFocusId(undefined);
    setHistory([screen]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const goBack = useCallback(() => {
    setHistory((prev) => {
      if (prev.length <= 1) return prev;
      const popped = prev[prev.length - 1];
      setRestoreFocusId(popped.focusOriginId);
      return prev.slice(0, -1);
    });
  }, []);

  const routeKey = useMemo(() => {
    switch (currentScreen.name) {
      case 'home':
        return 'home';
      case 'all-leagues':
        return 'all-leagues';
      case 'league':
        return `league-${currentScreen.competitionId}`;
      case 'match':
        return `match-${currentScreen.matchId}`;
      case 'player':
        return `player-${currentScreen.matchId}-${currentScreen.serverId}`;
    }
  }, [currentScreen]);

  useSpatialNavigation({
    onBack: history.length > 1 ? goBack : undefined,
    routeKey,
    restoreFocusId,
    isPlayerScreen: currentScreen.name === 'player',
    onPlayerOk: () => playerHandlersRef.current?.togglePlay(),
    onPlayerUp: () => playerHandlersRef.current?.showScoreBar(),
    onPlayerDown: () => playerHandlersRef.current?.showControls(),
  });

  const todayISO = getLocalDateISO(0);

  const liveMatches = useMemo(() => {
    if (forceNothingLive) return [];
    return matches.filter((m) => isLiveMatchStatus(m.status));
  }, [matches, forceNothingLive]);

  const todayUpcomingMatches = useMemo(
    () =>
      matches
        .filter((m) => getMatchLocalDateISO(m.match_time) === todayISO && m.status === 'upcoming')
        .sort((a, b) => a.match_time - b.match_time),
    [matches, todayISO]
  );

  const todayFinishedMatches = useMemo(
    () =>
      matches
        .filter((m) => getMatchLocalDateISO(m.match_time) === todayISO && m.status === 'finished')
        .sort((a, b) => a.match_time - b.match_time),
    [matches, todayISO]
  );

  const handleSelectMatch = useCallback(
    (match: Match, focusId: string) => {
      navigateTo({ name: 'match', matchId: match.id, focusOriginId: focusId });
    },
    [navigateTo]
  );

  const handleSelectLeague = useCallback(
    (competitionId: CompetitionId, focusId: string) => {
      navigateTo({ name: 'league', competitionId, focusOriginId: focusId });
    },
    [navigateTo]
  );

  const handleOpenAllLeagues = useCallback(
    (focusId: string) => {
      navigateTo({ name: 'all-leagues', focusOriginId: focusId });
    },
    [navigateTo]
  );

  const handleWatchServer = useCallback(
    (match: Match, server: ServerOption, focusId: string) => {
      setPipSession(null);
      navigateTo({
        name: 'player',
        matchId: match.id,
        serverId: server.id,
        focusOriginId: focusId,
      });
    },
    [navigateTo]
  );

  const handleExposePlayerHandlers = useCallback(
    (handlers: { togglePlay: () => void; showScoreBar: () => void; showControls: () => void }) => {
      playerHandlersRef.current = handlers;
    },
    []
  );

  if (currentScreen.name === 'player') {
    const match = matches.find((m) => m.id === currentScreen.matchId);
    const servers = match ? getServersForMatch(match) : [];
    if (!match || !match.has_stream || servers.length === 0) {
      return (
        <div className="min-h-screen bg-black text-[#F2F2F5] flex items-center justify-center p-6">
          <button
            type="button"
            data-nav-focusable="true"
            onClick={goBack}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#15151D] border border-[#24242E] text-sm font-medium cursor-pointer"
          >
            Back to match
          </button>
        </div>
      );
    }

    const activeServer =
      servers.find((s) => s.id === currentScreen.serverId) ?? servers[0];

    return (
      <PlayerScreen
        match={match}
        server={activeServer}
        scoreFlash={scoreFlash}
        onSelectServer={(srv) => {
          setHistory((prev) => [
            ...prev.slice(0, -1),
            {
              name: 'player',
              matchId: match.id,
              serverId: srv.id,
              focusOriginId: currentScreen.focusOriginId,
            },
          ]);
        }}
        onBack={goBack}
        onMinimizeToPip={(m, srv) => {
          setPipSession({ match: m, server: srv });
          goBack();
        }}
        onExposeHandlers={handleExposePlayerHandlers}
      />
    );
  }

  const activeMatch =
    currentScreen.name === 'match'
      ? matches.find((m) => m.id === currentScreen.matchId)
      : undefined;

  const isHomeActive = currentScreen.name === 'home';
  const isLeaguesActive =
    currentScreen.name === 'all-leagues' || currentScreen.name === 'league';

  return (
    <div className="min-h-screen bg-black text-[#F2F2F5] flex flex-col">
      {isOffline && <OfflineBanner onRetry={retryOnline} />}

      <div className="flex-1 flex">
        {/* Desktop / TV Left Rail */}
        <aside
          aria-label="Primary navigation"
          onFocus={() => setRailExpanded(true)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
              setRailExpanded(false);
            }
          }}
          onMouseEnter={() => setRailExpanded(true)}
          onMouseLeave={() => setRailExpanded(false)}
          className={`hidden md:flex flex-col shrink-0 sticky top-0 h-screen bg-[#0B0B10] border-r border-[#24242E] z-30 transition-all duration-200 overflow-hidden ${
            railExpanded ? 'w-[220px]' : 'w-[76px]'
          }`}
        >
          <div className="h-16 px-4 flex items-center border-b border-[#24242E] shrink-0">
            <button
              type="button"
              data-nav-focusable="true"
              data-focus-id="rail-logo"
              onClick={() => navigateRoot({ name: 'home' })}
              aria-label="Blendy Sports Home"
              className="rounded-xl p-1 flex items-center cursor-pointer"
            >
              <BrandLogo size="sm" showWordmark={railExpanded} />
            </button>
          </div>

          <nav className="flex-1 p-3 space-y-2">
            <button
              type="button"
              data-nav-focusable="true"
              data-focus-id="rail-home"
              onClick={() => navigateRoot({ name: 'home' })}
              aria-label="Home"
              className={`w-full min-h-[48px] px-3 rounded-xl flex items-center gap-3.5 cursor-pointer border ${
                isHomeActive
                  ? 'bg-[#15151D] border-[#2FB1BE] text-[#3AE6F5]'
                  : 'border-transparent text-[#9A9AA8] hover:text-[#F2F2F5] hover:bg-[#15151D]'
              }`}
            >
              <HomeIcon className="w-5 h-5 shrink-0" />
              {railExpanded && (
                <span className="font-display font-bold text-sm whitespace-nowrap">Home</span>
              )}
            </button>

            <button
              type="button"
              data-nav-focusable="true"
              data-focus-id="rail-leagues"
              onClick={() => navigateTo({ name: 'all-leagues', focusOriginId: 'rail-leagues' })}
              aria-label="Leagues"
              className={`w-full min-h-[48px] px-3 rounded-xl flex items-center gap-3.5 cursor-pointer border ${
                isLeaguesActive
                  ? 'bg-[#15151D] border-[#B82FAA] text-[#FF3DF0]'
                  : 'border-transparent text-[#9A9AA8] hover:text-[#F2F2F5] hover:bg-[#15151D]'
              }`}
            >
              <Trophy className="w-5 h-5 shrink-0" />
              {railExpanded && (
                <span className="font-display font-bold text-sm whitespace-nowrap">Leagues</span>
              )}
            </button>

            <div
              aria-disabled="true"
              title="Account — Coming soon"
              className="w-full min-h-[48px] px-3 rounded-xl flex items-center gap-3.5 text-[#9A9AA8]/45 cursor-not-allowed select-none"
            >
              <User className="w-5 h-5 shrink-0" />
              {railExpanded && (
                <div className="min-w-0 text-left">
                  <div className="font-display font-bold text-sm leading-tight">Account</div>
                  <div className="text-[11px]">Coming soon</div>
                </div>
              )}
            </div>
          </nav>
        </aside>

        {/* Main Content Viewport */}
        <main className="flex-1 min-w-0 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-5 sm:pt-7 pb-20 md:pb-10">
          {currentScreen.name === 'home' && (
            <HomeScreen
              liveMatches={liveMatches}
              todayUpcomingMatches={todayUpcomingMatches}
              todayFinishedMatches={todayFinishedMatches}
              leagueTiles={HOME_LEAGUE_TILES}
              allMatches={matches}
              isLoading={isHomeLoading}
              error={homeError}
              scoreFlash={scoreFlash}
              onRetry={retryHomeLoad}
              onSelectMatch={handleSelectMatch}
              onSelectLeague={handleSelectLeague}
              onOpenAllLeagues={handleOpenAllLeagues}
            />
          )}

          {currentScreen.name === 'all-leagues' && (
            <AllLeaguesScreen onBack={goBack} onSelectLeague={handleSelectLeague} />
          )}

          {currentScreen.name === 'league' && (
            <LeagueScreen
              competitionId={currentScreen.competitionId}
              allMatches={matches}
              scoreFlash={scoreFlash}
              onBack={goBack}
              onSelectMatch={handleSelectMatch}
            />
          )}

          {currentScreen.name === 'match' && activeMatch && (
            <MatchScreen
              match={activeMatch}
              keyMoments={keyMomentsByMatch[activeMatch.id] ?? []}
              otherLiveMatches={liveMatches.filter((m) => m.id !== activeMatch.id)}
              scoreFlash={scoreFlash}
              onBack={goBack}
              onSelectLeague={handleSelectLeague}
              onSelectMatch={handleSelectMatch}
              onWatchServer={handleWatchServer}
            />
          )}
        </main>
      </div>

      {/* Mobile Portrait Bottom Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 h-14 bg-[#0B0B10]/95 backdrop-blur-md border-t border-[#24242E] grid grid-cols-3 items-center"
      >
        <button
          type="button"
          onClick={() => navigateRoot({ name: 'home' })}
          className={`h-full flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
            isHomeActive ? 'text-[#3AE6F5]' : 'text-[#9A9AA8]'
          }`}
        >
          <HomeIcon className="w-5 h-5" />
          <span className="text-[11px] font-medium">Home</span>
        </button>

        <button
          type="button"
          onClick={() => navigateTo({ name: 'all-leagues' })}
          className={`h-full flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
            isLeaguesActive ? 'text-[#FF3DF0]' : 'text-[#9A9AA8]'
          }`}
        >
          <Trophy className="w-5 h-5" />
          <span className="text-[11px] font-medium">Leagues</span>
        </button>

        <div
          aria-disabled="true"
          className="h-full flex flex-col items-center justify-center gap-0.5 text-[#9A9AA8]/45 select-none cursor-not-allowed"
        >
          <User className="w-5 h-5" />
          <span className="text-[10px] font-medium leading-none">Account · Coming soon</span>
        </div>
      </nav>

      {/* Docked Picture-in-Picture Fallback Mini-Player */}
      {pipSession && (
        <div
          role="region"
          aria-label="Mini player"
          className="fixed bottom-16 right-3 md:bottom-6 md:right-6 z-40 w-72 rounded-2xl bg-[#0B0B10] border border-[#2FB1BE] glow-cyan p-3 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <TeamCrest team={pipSession.match.home_team} size={28} />
            <div className="min-w-0">
              <div className="text-xs font-bold text-[#F2F2F5] truncate tabular">
                {pipSession.match.home_team.short}{' '}
                {isLiveMatchStatus(pipSession.match.status)
                  ? `${pipSession.match.home_score} – ${pipSession.match.away_score}`
                  : 'vs'}{' '}
                {pipSession.match.away_team.short}
              </div>
              <div className="text-[11px] text-[#3AE6F5] truncate">{pipSession.server.label}</div>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              data-nav-focusable="true"
              onClick={() => handleWatchServer(pipSession.match, pipSession.server, 'pip-expand')}
              aria-label="Expand player"
              className="min-h-[36px] min-w-[36px] rounded-lg bg-[#15151D] border border-[#24242E] flex items-center justify-center text-[#F2F2F5] cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              data-nav-focusable="true"
              onClick={() => setPipSession(null)}
              aria-label="Close mini player"
              className="min-h-[36px] min-w-[36px] rounded-lg bg-[#15151D] border border-[#24242E] flex items-center justify-center text-[#9A9AA8] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
