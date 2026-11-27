import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  Maximize,
  Minimize,
  Pause,
  PictureInPicture2,
  Play,
  Radio,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  formatLocalKickoff,
  getCompetitionById,
  getCompetitionRoundLabel,
  getServersForMatch,
  isLiveMatchStatus,
} from '../data/footballData';
import type { ScoreFlashState } from '../hooks/useLiveMatches';
import type { Match, ServerOption } from '../types/football';
import { TeamCrest } from './Crests';
import { ErrorState } from './States';

interface PlayerScreenProps {
  match: Match;
  server: ServerOption;
  scoreFlash: ScoreFlashState | null;
  onSelectServer: (server: ServerOption) => void;
  onBack: () => void;
  onMinimizeToPip?: (match: Match, server: ServerOption) => void;
  onExposeHandlers: (handlers: {
    togglePlay: () => void;
    showScoreBar: () => void;
    showControls: () => void;
  }) => void;
}

interface SimPlayer {
  x: number;
  y: number;
  vx: number;
  vy: number;
  team: 'home' | 'away';
  baseX: number;
  baseY: number;
}

export const PlayerScreen: React.FC<PlayerScreenProps> = ({
  match,
  server,
  scoreFlash,
  onSelectServer,
  onBack,
  onMinimizeToPip,
  onExposeHandlers,
}) => {
  const competition = getCompetitionById(match.competition_id);
  const servers = getServersForMatch(match);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoBoxRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(80);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [scoreBarForcedVisible, setScoreBarForcedVisible] = useState(false);
  const [serverMenuOpen, setServerMenuOpen] = useState(false);

  useEffect(() => {
    if (!serverMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Backspace') {
        e.preventDefault();
        e.stopPropagation();
        setServerMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [serverMenuOpen]);
  const [isTvDpadMode, setIsTvDpadMode] = useState(
    () => typeof document !== 'undefined' && document.body.dataset.inputMode === 'dpad'
  );

  const [streamStatus, setStreamStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [liveBufferPct, setLiveBufferPct] = useState(100);
  const [goalFlashSide, setGoalFlashSide] = useState<'home' | 'away' | null>(null);

  const hideTimerRef = useRef<number | null>(null);
  const scoreRevealTimerRef = useRef<number | null>(null);
  const goalFlashTimerRef = useRef<number | null>(null);
  const attemptCountsRef = useRef<Record<string, number>>({});
  const controlsVisibleRef = useRef(controlsVisible);
  controlsVisibleRef.current = controlsVisible;

  useEffect(() => {
    const onKey = () => setIsTvDpadMode(document.body.dataset.inputMode === 'dpad');
    const onPtr = () => setIsTvDpadMode(false);
    window.addEventListener('keydown', onKey, { passive: true });
    window.addEventListener('pointerdown', onPtr, { passive: true });
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onPtr);
    };
  }, []);

  const revealControls = useCallback(() => {
    setControlsVisible(true);
    if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    if (isPlaying && !serverMenuOpen && streamStatus === 'ready') {
      hideTimerRef.current = window.setTimeout(() => {
        setControlsVisible(false);
      }, 3000);
    }
  }, [isPlaying, serverMenuOpen, streamStatus]);

  useEffect(() => {
    revealControls();
    return () => {
      if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    };
  }, [revealControls]);

  const revealScoreBarOnly = useCallback(() => {
    setScoreBarForcedVisible(true);
    if (scoreRevealTimerRef.current) window.clearTimeout(scoreRevealTimerRef.current);
    scoreRevealTimerRef.current = window.setTimeout(() => {
      setScoreBarForcedVisible(false);
    }, 5000);
  }, []);

  useEffect(() => {
    if (scoreFlash && scoreFlash.matchId === match.id) {
      revealScoreBarOnly();
      setGoalFlashSide(scoreFlash.side);
      if (goalFlashTimerRef.current) window.clearTimeout(goalFlashTimerRef.current);
      goalFlashTimerRef.current = window.setTimeout(() => {
        setGoalFlashSide(null);
      }, 2200);
    }
    return () => {
      if (goalFlashTimerRef.current) window.clearTimeout(goalFlashTimerRef.current);
    };
  }, [scoreFlash, match.id, revealScoreBarOnly]);

  useEffect(() => {
    return () => {
      if (scoreRevealTimerRef.current) window.clearTimeout(scoreRevealTimerRef.current);
    };
  }, []);

  const connectStream = useCallback(() => {
    setStreamStatus('loading');
    setLiveBufferPct(100);
    setIsPlaying(true);

    const params =
      typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
    const forcedState = params?.get('state');

    if (forcedState === 'player-loading') {
      return () => {};
    }

    const attemptKey = `${match.id}-${server.id}`;
    const nextAttempt = (attemptCountsRef.current[attemptKey] ?? 0) + 1;
    attemptCountsRef.current[attemptKey] = nextAttempt;

    const timer = window.setTimeout(() => {
      const shouldFailChecking = server.status === 'checking' && nextAttempt === 1;
      const shouldFailForced =
        forcedState === 'player-error' && server.id === 1 && nextAttempt === 1;

      if (server.status === 'unavailable' || shouldFailChecking || shouldFailForced) {
        setStreamStatus('error');
      } else {
        setStreamStatus('ready');
      }
    }, 620);

    return () => window.clearTimeout(timer);
  }, [match.id, server]);

  useEffect(() => {
    const cleanup = connectStream();
    return cleanup;
  }, [connectStream]);

  const togglePlay = useCallback(() => {
    setIsPlaying((prev) => {
      const next = !prev;
      if (!next) setLiveBufferPct(92);
      return next;
    });
    revealControls();
  }, [revealControls]);

  useEffect(() => {
    onExposeHandlers({
      togglePlay,
      showScoreBar: () => {
        if (controlsVisibleRef.current) {
          revealControls();
        } else {
          revealScoreBarOnly();
        }
      },
      showControls: revealControls,
    });
  }, [onExposeHandlers, togglePlay, revealControls, revealScoreBarOnly]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = 1280;
    const height = 720;
    canvas.width = width;
    canvas.height = height;

    const players: SimPlayer[] = [];
    for (let i = 0; i < 11; i++) {
      const col = i === 0 ? 0.08 : 0.18 + ((i - 1) % 4) * 0.16;
      const row = i === 0 ? 0.5 : 0.2 + Math.floor((i - 1) / 3) * 0.28;
      players.push({
        x: col,
        y: row,
        baseX: col,
        baseY: row,
        vx: (Math.random() - 0.5) * 0.002,
        vy: (Math.random() - 0.5) * 0.002,
        team: 'home',
      });
    }
    for (let i = 0; i < 11; i++) {
      const col = i === 0 ? 0.92 : 0.82 - ((i - 1) % 4) * 0.16;
      const row = i === 0 ? 0.5 : 0.22 + Math.floor((i - 1) / 3) * 0.26;
      players.push({
        x: col,
        y: row,
        baseX: col,
        baseY: row,
        vx: (Math.random() - 0.5) * 0.002,
        vy: (Math.random() - 0.5) * 0.002,
        team: 'away',
      });
    }

    let ballX = 0.5;
    let ballY = 0.5;
    let ballVx = 0.0042;
    let ballVy = 0.0029;
    let animId = 0;

    const videoEl = videoRef.current;
    if (videoEl && typeof canvas.captureStream === 'function') {
      try {
        const stream = canvas.captureStream(30);
        videoEl.srcObject = stream;
        videoEl.muted = true;
        videoEl.play().catch(() => {});
      } catch {
        // Ignore captureStream issues
      }
    }

    const drawFrame = () => {
      if (isPlaying && streamStatus === 'ready') {
        ballX += ballVx;
        ballY += ballVy;
        if (ballX < 0.08 || ballX > 0.92) ballVx *= -1;
        if (ballY < 0.12 || ballY > 0.88) ballVy *= -1;

        for (const p of players) {
          const pullX = (ballX - p.x) * 0.004 + (p.baseX - p.x) * 0.012;
          const pullY = (ballY - p.y) * 0.004 + (p.baseY - p.y) * 0.012;
          p.vx = (p.vx + pullX) * 0.96;
          p.vy = (p.vy + pullY) * 0.96;
          p.x = Math.max(0.06, Math.min(0.94, p.x + p.vx));
          p.y = Math.max(0.1, Math.min(0.9, p.y + p.vy));
        }
      }

      const zoom = server.id === 2 ? 1.1 : 1.0;
      const panX = (ballX - 0.5) * (server.id === 1 ? 55 : 110);
      const panY = (ballY - 0.5) * (server.id === 1 ? 22 : 50);

      ctx.fillStyle = '#040608';
      ctx.fillRect(0, 0, width, height);

      const flood = ctx.createRadialGradient(
        width / 2,
        height * 0.1,
        40,
        width / 2,
        height * 0.5,
        760
      );
      flood.addColorStop(0, 'rgba(47, 177, 190, 0.12)');
      flood.addColorStop(0.5, 'rgba(11, 28, 18, 0.35)');
      flood.addColorStop(1, 'rgba(0, 0, 0, 0.95)');
      ctx.fillStyle = flood;
      ctx.fillRect(0, 0, width, height);

      ctx.save();
      ctx.translate(width / 2 - panX, height / 2 - panY);
      ctx.scale(zoom, zoom);
      ctx.translate(-width / 2, -height / 2);

      const px = 120;
      const py = 125;
      const pw = 1040;
      const ph = 510;

      ctx.fillStyle = '#0B2818';
      ctx.fillRect(px, py, pw, ph);

      const stripeCount = 12;
      const sw = pw / stripeCount;
      for (let i = 0; i < stripeCount; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.08)';
        ctx.fillRect(px + i * sw, py, sw, ph);
      }

      ctx.strokeStyle = 'rgba(242, 242, 245, 0.52)';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(px, py, pw, ph);

      ctx.beginPath();
      ctx.moveTo(px + pw / 2, py);
      ctx.lineTo(px + pw / 2, py + ph);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(px + pw / 2, py + ph / 2, 74, 0, Math.PI * 2);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(px + pw / 2, py + ph / 2, 4, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(242, 242, 245, 0.7)';
      ctx.fill();

      ctx.strokeRect(px, py + ph * 0.22, 132, ph * 0.56);
      ctx.strokeRect(px + pw - 132, py + ph * 0.22, 132, ph * 0.56);
      ctx.strokeRect(px, py + ph * 0.36, 48, ph * 0.28);
      ctx.strokeRect(px + pw - 48, py + ph * 0.36, 48, ph * 0.28);

      for (const p of players) {
        const sx = px + p.x * pw;
        const sy = py + p.y * ph;
        const color = p.team === 'home' ? match.home_team.color : match.away_team.color;

        ctx.beginPath();
        ctx.ellipse(sx, sy + 7, 8, 4, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.fill();

        ctx.beginPath();
        ctx.arc(sx, sy, 8.5, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#0B0B10';
        ctx.stroke();
      }

      const bx = px + ballX * pw;
      const by = py + ballY * ph;
      ctx.beginPath();
      ctx.arc(bx, by, 10, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(58, 230, 245, 0.22)';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(bx, by, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = '#F2F2F5';
      ctx.fill();

      ctx.restore();

      const vig = ctx.createRadialGradient(
        width / 2,
        height / 2,
        320,
        width / 2,
        height / 2,
        760
      );
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(0,0,0,0.65)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, width, height);

      ctx.fillStyle = 'rgba(242, 242, 245, 0.26)';
      ctx.font = '700 15px Ubuntu, sans-serif';
      ctx.fillText('BLENDY SPORTS', width - 170, height - 24);

      animId = window.requestAnimationFrame(drawFrame);
    };

    animId = window.requestAnimationFrame(drawFrame);
    return () => window.cancelAnimationFrame(animId);
  }, [isPlaying, streamStatus, server.id, match.home_team.color, match.away_team.color]);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const handleJumpLive = () => {
    setLiveBufferPct(100);
    setIsPlaying(true);
    revealControls();
  };

  const handlePip = async () => {
    revealControls();
    const videoEl = videoRef.current;
    if (videoEl && document.pictureInPictureEnabled && videoEl.readyState >= 2) {
      try {
        if (document.pictureInPictureElement) {
          await document.exitPictureInPicture();
        } else {
          await videoEl.requestPictureInPicture();
        }
        return;
      } catch {
        // Fallback to docked mini-player
      }
    }
    if (onMinimizeToPip) {
      onMinimizeToPip(match, server);
    }
  };

  const handleFullscreen = async () => {
    revealControls();
    const targetEl = videoBoxRef.current ?? containerRef.current;
    if (!targetEl) return;
    try {
      if (!document.fullscreenElement) {
        await targetEl.requestFullscreen();
        if (screen.orientation && 'lock' in screen.orientation) {
          try {
            await (screen.orientation as { lock: (o: string) => Promise<void> }).lock('landscape');
          } catch {
            // Orientation lock unsupported
          }
        }
      } else {
        await document.exitFullscreen();
      }
    } catch {
      setIsFullscreen((prev) => !prev);
    }
  };

  const alternateServer = servers.find((s) => s.id !== server.id) ?? servers[0];
  const isLiveMatch = isLiveMatchStatus(match.status);
  const clockLabel =
    match.status === 'halftime'
      ? 'HT'
      : match.status === 'penalties'
      ? 'PENS'
      : match.clock;
  const showScoreBar = controlsVisible || scoreBarForcedVisible || streamStatus !== 'ready';
  const showBottomControls = controlsVisible && streamStatus === 'ready';

  return (
    <div
      ref={containerRef}
      data-player-stage="true"
      className="fixed inset-0 z-50 bg-black flex flex-col md:block landscape:block overflow-y-auto md:overflow-hidden landscape:overflow-hidden select-none"
    >
      {/* Video Viewport: 16:9 top block on Mobile Portrait; Full-bleed on Mobile Landscape & Desktop/TV */}
      <div
        ref={videoBoxRef}
        onPointerMove={revealControls}
        onClick={() => {
          if (streamStatus === 'ready') revealControls();
        }}
        className={`relative w-full bg-black flex flex-col justify-between shrink-0 ${
          isFullscreen
            ? 'h-full fixed inset-0 z-50'
            : 'aspect-video md:aspect-auto md:h-full md:w-full landscape:aspect-auto landscape:h-full landscape:w-full'
        }`}
      >
        <canvas
          ref={canvasRef}
          className={`absolute inset-0 w-full h-full object-contain transition-opacity duration-200 ${
            streamStatus === 'ready' ? 'opacity-100' : 'opacity-20'
          }`}
          aria-label={`${match.home_team.name} vs ${match.away_team.name} live video`}
        />
        <video ref={videoRef} playsInline muted className="sr-only" aria-hidden="true" />

        {/* Loading Overlay: Dark frame, spinner, "Connecting to Server 1…" */}
        {streamStatus === 'loading' && (
          <div className="absolute inset-0 z-20 bg-black/85 flex flex-col items-center justify-center gap-3 px-4 text-center">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full border-2 border-[#24242E] border-t-[#3AE6F5] animate-spin glow-cyan" />
            <p className="font-display font-bold text-sm sm:text-lg text-[#F2F2F5]">
              Connecting to {server.label}…
            </p>
          </div>
        )}

        {/* Server-Error Overlay: "This server isn't responding", Try Server 2 + Retry */}
        {streamStatus === 'error' && (
          <div className="absolute inset-0 z-30 bg-black/92 flex items-center justify-center p-2.5 sm:p-4">
            <div className="w-full max-w-md">
              <ErrorState
                compact
                title="This server isn't responding"
                message={`${server.label} timed out while opening the feed.`}
                onRetry={() => {
                  if (alternateServer && alternateServer.id !== server.id) {
                    onSelectServer(alternateServer);
                  } else {
                    connectStream();
                  }
                }}
                retryLabel={
                  alternateServer && alternateServer.id !== server.id
                    ? `Try ${alternateServer.label}`
                    : 'Retry'
                }
                onSecondaryAction={connectStream}
                secondaryLabel="Retry"
              />
            </div>
          </div>
        )}

        {/* Top Score Bar (Always keeps Close button above overlays when visible) */}
        <header
          className={`relative z-40 bg-gradient-to-b from-black/90 via-black/55 to-transparent px-3 sm:px-6 pt-2.5 sm:pt-4 pb-6 transition-opacity duration-200 ${
            showScoreBar ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
            <div className="flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-[#0B0B10]/95 border border-[#24242E] min-w-0">
              <div className="flex items-center gap-1.5 min-w-0">
                <TeamCrest team={match.home_team} size={22} />
                <span className="font-display font-bold text-xs sm:text-sm text-[#F2F2F5] truncate">
                  {match.home_team.short}
                </span>
              </div>

              <div className="flex items-center gap-2 px-1.5 shrink-0 tabular">
                {isLiveMatch ? (
                  <>
                    <span className="font-display font-bold text-sm sm:text-lg text-[#F2F2F5]">
                      <span className={goalFlashSide === 'home' ? 'animate-score-flash' : ''}>
                        {match.home_score}
                      </span>
                      <span className="mx-1 text-[#9A9AA8]">–</span>
                      <span className={goalFlashSide === 'away' ? 'animate-score-flash' : ''}>
                        {match.away_score}
                      </span>
                    </span>
                    <span className="text-[11px] sm:text-xs font-bold text-[#E0243A] inline-flex items-center gap-1">
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-[#E0243A] animate-pulse"
                        aria-hidden="true"
                      />
                      <span>{clockLabel || 'LIVE'}</span>
                    </span>
                  </>
                ) : (
                  <span className="font-display font-bold text-xs sm:text-sm text-[#F2F2F5]">
                    {formatLocalKickoff(match.match_time)}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5 min-w-0">
                <span className="font-display font-bold text-xs sm:text-sm text-[#F2F2F5] truncate">
                  {match.away_team.short}
                </span>
                <TeamCrest team={match.away_team} size={22} />
              </div>
            </div>

            <button
              type="button"
              data-nav-focusable="true"
              data-nav-no-scale="true"
              onClick={(e) => {
                e.stopPropagation();
                onBack();
              }}
              aria-label="Close player"
              className="min-h-[40px] min-w-[40px] sm:min-h-[44px] sm:min-w-[44px] rounded-xl bg-[#0B0B10]/95 border border-[#24242E] flex items-center justify-center text-[#F2F2F5] cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Bottom Thin Control Bar (Visible only when stream ready & controls revealed) */}
        <footer
          onFocus={revealControls}
          onClick={(e) => e.stopPropagation()}
          className={`relative z-20 bg-gradient-to-t from-black/95 via-black/75 to-transparent px-2.5 sm:px-6 pt-8 pb-2.5 sm:pb-5 transition-opacity duration-200 ${
            showBottomControls ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          <div className="max-w-7xl mx-auto rounded-2xl bg-[#0B0B10]/95 border border-[#24242E] overflow-hidden">
            <div className="w-full h-1 bg-[#15151D]">
              <div
                className="h-full brand-gradient transition-all duration-300"
                style={{ width: `${liveBufferPct}%` }}
              />
            </div>

            <div className="px-2 sm:px-4 py-1.5 sm:py-2 flex items-center justify-between gap-1.5">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  data-nav-focusable="true"
                  data-nav-no-scale="true"
                  data-nav-default="true"
                  onClick={togglePlay}
                  aria-label={isPlaying ? 'Pause' : 'Play'}
                  className="min-h-[40px] min-w-[40px] sm:min-h-[44px] sm:min-w-[44px] rounded-xl bg-[#15151D] border border-[#24242E] flex items-center justify-center text-[#F2F2F5] cursor-pointer"
                >
                  {isPlaying ? (
                    <Pause className="w-4 h-4" />
                  ) : (
                    <Play className="w-4 h-4 fill-current" />
                  )}
                </button>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    data-nav-focusable="true"
                    data-nav-no-scale="true"
                    onClick={() => {
                      setIsMuted((prev) => !prev);
                      revealControls();
                    }}
                    aria-label={isMuted || volume === 0 ? 'Unmute' : 'Mute'}
                    className="min-h-[40px] min-w-[40px] sm:min-h-[44px] sm:min-w-[44px] rounded-xl bg-[#15151D] border border-[#24242E] flex items-center justify-center text-[#F2F2F5] cursor-pointer"
                  >
                    {isMuted || volume === 0 ? (
                      <VolumeX className="w-4 h-4 text-[#9A9AA8]" />
                    ) : (
                      <Volume2 className="w-4 h-4" />
                    )}
                  </button>

                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={isMuted ? 0 : volume}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setVolume(val);
                      setIsMuted(val === 0);
                      revealControls();
                    }}
                    aria-label="Volume"
                    className="hidden sm:block w-20 accent-[#3AE6F5] cursor-pointer"
                  />
                </div>

                <button
                  type="button"
                  data-nav-focusable="true"
                  data-nav-no-scale="true"
                  onClick={handleJumpLive}
                  className={`min-h-[40px] sm:min-h-[44px] px-2.5 sm:px-3 rounded-xl border inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                    liveBufferPct === 100
                      ? 'bg-[#15151D] border-[#E0243A] text-[#F2F2F5] glow-red'
                      : 'bg-[#15151D] border-[#24242E] text-[#9A9AA8]'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      liveBufferPct === 100 ? 'bg-[#E0243A] animate-pulse' : 'bg-[#9A9AA8]'
                    }`}
                    aria-hidden="true"
                  />
                  <span>LIVE</span>
                </button>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  data-nav-focusable="true"
                  data-nav-no-scale="true"
                  onClick={() => setServerMenuOpen((prev) => !prev)}
                  className="min-h-[40px] sm:min-h-[44px] px-2.5 sm:px-3.5 rounded-xl bg-[#15151D] border border-[#24242E] inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#F2F2F5] cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Radio className="w-3.5 h-3.5 text-[#FF3DF0]" />
                  <span>{server.label}</span>
                </button>

                {!isTvDpadMode && (
                  <button
                    type="button"
                    data-nav-focusable="true"
                    data-nav-no-scale="true"
                    onClick={handlePip}
                    aria-label="Picture in picture"
                    className="min-h-[40px] min-w-[40px] sm:min-h-[44px] sm:min-w-[44px] rounded-xl bg-[#15151D] border border-[#24242E] flex items-center justify-center text-[#F2F2F5] cursor-pointer"
                  >
                    <PictureInPicture2 className="w-4 h-4" />
                  </button>
                )}

                <button
                  type="button"
                  data-nav-focusable="true"
                  data-nav-no-scale="true"
                  onClick={handleFullscreen}
                  aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
                  className="min-h-[40px] min-w-[40px] sm:min-h-[44px] sm:min-w-[44px] rounded-xl bg-[#15151D] border border-[#24242E] flex items-center justify-center text-[#F2F2F5] cursor-pointer"
                >
                  {isFullscreen ? (
                    <Minimize className="w-4 h-4" />
                  ) : (
                    <Maximize className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </footer>
      </div>

      {/* Mobile Portrait Below-Video Panel (hidden in landscape & fullscreen) */}
      {!isFullscreen && (
        <div className="md:hidden landscape:hidden flex-1 bg-black px-4 py-5 space-y-5">
          <div className="rounded-2xl border border-[#24242E] bg-[#0B0B10] p-4 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-xs text-[#9A9AA8]">
                {competition.name} · {getCompetitionRoundLabel(competition, match.round)}
              </div>
              <div className="font-display font-bold text-base text-[#F2F2F5] mt-0.5 truncate">
                {match.home_team.name} vs {match.away_team.name}
              </div>
            </div>
            {isLiveMatch && (
              <span className="font-display font-bold text-lg text-[#F2F2F5] tabular shrink-0">
                {match.home_score} – {match.away_score}
              </span>
            )}
          </div>

          <div className="space-y-2.5">
            <h2 className="font-display text-sm font-bold text-[#9A9AA8]">Switch server</h2>
            <div className="space-y-2">
              {servers.map((srv) => {
                const active = srv.id === server.id;
                return (
                  <button
                    key={srv.id}
                    type="button"
                    onClick={() => onSelectServer(srv)}
                    className={`w-full min-h-[52px] px-4 py-3 rounded-xl border flex items-center justify-between cursor-pointer ${
                      active
                        ? 'bg-[#15151D] border-[#2FB1BE] text-[#3AE6F5] glow-cyan'
                        : 'bg-[#0B0B10] border-[#24242E] text-[#F2F2F5]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="font-display font-bold text-sm">{srv.label}</span>
                      {srv.badge && (
                        <span
                          className={`px-2 py-0.5 rounded text-[11px] font-semibold uppercase ${
                            srv.badge === 'HD'
                              ? 'bg-[#B82FAA]/20 border border-[#B82FAA] text-[#FF3DF0]'
                              : 'bg-[#15151D] border border-[#24242E] text-[#9A9AA8]'
                          }`}
                        >
                          {srv.badge}
                        </span>
                      )}
                    </div>
                    {active && <Check className="w-4 h-4 text-[#3AE6F5]" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Server Switcher Sheet Overlay */}
      {serverMenuOpen && (
        <div
          data-nav-scope="modal"
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
          onClick={() => setServerMenuOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-[#0B0B10] border border-[#24242E] p-5 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-1">
              <h3 className="font-display text-base sm:text-lg font-bold text-[#F2F2F5]">
                Switch server
              </h3>
              <button
                type="button"
                data-nav-focusable="true"
                onClick={() => setServerMenuOpen(false)}
                className="min-h-[40px] px-3 rounded-xl bg-[#15151D] border border-[#24242E] text-xs font-medium text-[#9A9AA8] hover:text-[#F2F2F5] cursor-pointer"
              >
                Close
              </button>
            </div>

            {servers.map((srv) => {
              const active = srv.id === server.id;
              return (
                <button
                  key={srv.id}
                  type="button"
                  data-nav-focusable="true"
                  data-nav-default={active ? 'true' : undefined}
                  onClick={() => {
                    onSelectServer(srv);
                    setServerMenuOpen(false);
                  }}
                  className={`w-full min-h-[52px] px-4 py-3 rounded-xl border flex items-center justify-between gap-3 cursor-pointer ${
                    active
                      ? 'bg-[#15151D] border-[#2FB1BE] text-[#3AE6F5] glow-cyan'
                      : 'bg-[#000000] border-[#24242E] text-[#F2F2F5] hover:bg-[#15151D]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="font-display font-bold text-sm">{srv.label}</span>
                    {srv.badge && (
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-semibold uppercase ${
                          srv.badge === 'HD'
                            ? 'bg-[#B82FAA]/20 border border-[#B82FAA] text-[#FF3DF0]'
                            : 'bg-[#15151D] border border-[#24242E] text-[#9A9AA8]'
                        }`}
                      >
                        {srv.badge}
                      </span>
                    )}
                  </div>
                  {active && <Check className="w-4 h-4 text-[#3AE6F5]" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
