import React from 'react';
import { ArrowRight, RefreshCw, Tv, WifiOff } from 'lucide-react';

export const OfflineBanner: React.FC<{ onRetry: () => void }> = ({ onRetry }) => {
  return (
    <div
      role="status"
      className="w-full bg-[#15151D] border-b border-[#E0243A]/60 px-4 sm:px-6 lg:px-10 py-2.5"
    >
      <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 text-xs sm:text-sm font-medium text-[#F2F2F5]">
          <WifiOff className="w-4 h-4 text-[#E0243A] shrink-0" />
          <span>You&apos;re offline</span>
        </div>

        <button
          type="button"
          data-nav-focusable="true"
          onClick={onRetry}
          className="min-h-[36px] px-3.5 rounded-lg bg-[#0B0B10] border border-[#24242E] hover:border-[#3AE6F5] text-xs font-semibold text-[#3AE6F5] inline-flex items-center gap-1.5 cursor-pointer shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Retry</span>
        </button>
      </div>
    </div>
  );
};

export const LoadingMatchesSkeleton: React.FC<{ count?: number }> = ({ count = 3 }) => {
  return (
    <div className="flex gap-4 overflow-hidden" aria-label="Loading live matches">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="min-w-[290px] sm:min-w-[330px] rounded-2xl border border-[#24242E] bg-[#0B0B10] p-4 sm:p-5 animate-pulse shrink-0"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="h-5 w-5 rounded bg-[#15151D]" />
              <div className="h-3.5 w-28 rounded bg-[#15151D]" />
            </div>
            <div className="h-3.5 w-14 rounded bg-[#15151D]" />
          </div>
          <div className="flex items-center justify-between gap-4 py-2">
            <div className="flex flex-col items-center gap-2 w-24">
              <div className="h-10 w-10 rounded-xl bg-[#15151D]" />
              <div className="h-3.5 w-16 rounded bg-[#15151D]" />
            </div>
            <div className="h-8 w-16 rounded-lg bg-[#15151D]" />
            <div className="flex flex-col items-center gap-2 w-24">
              <div className="h-10 w-10 rounded-xl bg-[#15151D]" />
              <div className="h-3.5 w-16 rounded bg-[#15151D]" />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-[#24242E] flex justify-end">
            <div className="h-8 w-20 rounded-xl bg-[#15151D]" />
          </div>
        </div>
      ))}
    </div>
  );
};

export const MatchListSkeleton: React.FC<{ count?: number }> = ({ count = 4 }) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3" aria-label="Loading match list">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-xl border border-[#24242E] bg-[#0B0B10] px-4 py-3.5 flex items-center justify-between gap-4 animate-pulse"
        >
          <div className="space-y-2.5 flex-1">
            <div className="flex items-center gap-2.5">
              <div className="h-6 w-6 rounded-md bg-[#15151D]" />
              <div className="h-3.5 w-32 rounded bg-[#15151D]" />
            </div>
            <div className="flex items-center gap-2.5">
              <div className="h-6 w-6 rounded-md bg-[#15151D]" />
              <div className="h-3.5 w-28 rounded bg-[#15151D]" />
            </div>
          </div>
          <div className="h-5 w-14 rounded bg-[#15151D]" />
        </div>
      ))}
    </div>
  );
};

export const MatchHeroSkeleton: React.FC = () => {
  return (
    <div
      className="rounded-2xl border border-[#24242E] bg-[#0B0B10] p-6 sm:p-10 animate-pulse"
      aria-label="Loading match details"
    >
      <div className="h-4 w-40 rounded bg-[#15151D] mx-auto mb-8" />
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-6">
        <div className="flex flex-col items-center gap-3">
          <div className="h-16 w-16 rounded-2xl bg-[#15151D]" />
          <div className="h-5 w-28 rounded bg-[#15151D]" />
        </div>
        <div className="flex flex-col items-center gap-2">
          <div className="h-5 w-16 rounded bg-[#15151D]" />
          <div className="h-12 w-24 rounded-xl bg-[#15151D]" />
        </div>
        <div className="flex flex-col items-center gap-3">
          <div className="h-16 w-16 rounded-2xl bg-[#15151D]" />
          <div className="h-5 w-28 rounded bg-[#15151D]" />
        </div>
      </div>
    </div>
  );
};

interface EmptyMatchesStateProps {
  title: string;
  subtitle?: string;
  nextMatchdayLabel?: string;
  onNextMatchday?: () => void;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyMatchesState: React.FC<EmptyMatchesStateProps> = ({
  title,
  subtitle,
  nextMatchdayLabel,
  onNextMatchday,
  actionLabel,
  onAction,
}) => {
  return (
    <div className="rounded-2xl border border-[#24242E] bg-[#0B0B10] px-6 py-10 sm:py-12 flex flex-col items-center text-center">
      <div className="w-12 h-12 rounded-2xl bg-[#15151D] border border-[#24242E] flex items-center justify-center mb-4 text-[#9A9AA8]">
        <Tv className="w-5 h-5" />
      </div>
      <h3 className="font-display text-lg sm:text-xl font-bold text-[#F2F2F5]">{title}</h3>
      {subtitle && <p className="mt-1.5 text-sm text-[#9A9AA8] max-w-md">{subtitle}</p>}

      {nextMatchdayLabel && onNextMatchday && (
        <button
          type="button"
          data-nav-focusable="true"
          onClick={onNextMatchday}
          className="mt-6 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#15151D] border border-[#2FB1BE] text-[#3AE6F5] font-semibold text-sm inline-flex items-center gap-2 glow-cyan whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>Next matchday: {nextMatchdayLabel}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      )}

      {actionLabel && onAction && (
        <button
          type="button"
          data-nav-focusable="true"
          onClick={onAction}
          className="mt-6 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#15151D] border border-[#24242E] text-[#F2F2F5] font-medium text-sm inline-flex items-center gap-2 hover:border-[#3AE6F5] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>{actionLabel}</span>
        </button>
      )}
    </div>
  );
};

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  retryLabel?: string;
  onSecondaryAction?: () => void;
  secondaryLabel?: string;
  compact?: boolean;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = "Couldn't load matches",
  message = 'There was a problem loading the latest fixtures.',
  onRetry,
  retryLabel = 'Retry',
  onSecondaryAction,
  secondaryLabel,
  compact = false,
}) => {
  return (
    <div
      role="alert"
      className={`rounded-2xl border border-[#E0243A]/60 bg-[#0B0B10] flex flex-col items-center text-center ${
        compact ? 'px-4 py-3.5 sm:px-6 sm:py-8' : 'px-6 py-10'
      }`}
    >
      <div
        className={`rounded-2xl bg-[#15151D] border border-[#E0243A]/50 flex items-center justify-center text-[#E0243A] ${
          compact ? 'w-8 h-8 sm:w-12 sm:h-12 mb-2 sm:mb-4' : 'w-12 h-12 mb-4'
        }`}
      >
        <WifiOff className={compact ? 'w-4 h-4 sm:w-5 sm:h-5' : 'w-5 h-5'} />
      </div>
      <h3
        className={`font-display font-bold text-[#F2F2F5] ${
          compact ? 'text-sm sm:text-xl' : 'text-lg sm:text-xl'
        }`}
      >
        {title}
      </h3>
      <p
        className={`text-[#9A9AA8] max-w-md ${
          compact ? 'mt-0.5 sm:mt-1.5 text-xs sm:text-sm' : 'mt-1.5 text-sm'
        }`}
      >
        {message}
      </p>

      <div
        className={`flex flex-wrap items-center justify-center gap-2 sm:gap-3 ${
          compact ? 'mt-3 sm:mt-6' : 'mt-6'
        }`}
      >
        {onRetry && (
          <button
            type="button"
            data-nav-focusable="true"
            data-nav-default="true"
            onClick={onRetry}
            className={`rounded-xl brand-gradient text-[#F2F2F5] font-semibold inline-flex items-center gap-1.5 sm:gap-2 glow-brand whitespace-nowrap shrink-0 cursor-pointer ${
              compact
                ? 'min-h-[36px] sm:min-h-[44px] px-3.5 sm:px-5 py-1.5 sm:py-2.5 text-xs sm:text-sm'
                : 'min-h-[44px] px-5 py-2.5 text-sm'
            }`}
          >
            <RefreshCw className={compact ? 'w-3.5 h-3.5 sm:w-4 sm:h-4' : 'w-4 h-4'} />
            <span>{retryLabel}</span>
          </button>
        )}

        {onSecondaryAction && secondaryLabel && (
          <button
            type="button"
            data-nav-focusable="true"
            onClick={onSecondaryAction}
            className={`rounded-xl bg-[#15151D] border border-[#24242E] text-[#F2F2F5] font-medium inline-flex items-center gap-1.5 sm:gap-2 hover:border-[#3AE6F5] whitespace-nowrap shrink-0 cursor-pointer ${
              compact
                ? 'min-h-[36px] sm:min-h-[44px] px-3.5 sm:px-5 py-1.5 sm:py-2.5 text-xs sm:text-sm'
                : 'min-h-[44px] px-5 py-2.5 text-sm'
            }`}
          >
            <span>{secondaryLabel}</span>
          </button>
        )}
      </div>
    </div>
  );
};
