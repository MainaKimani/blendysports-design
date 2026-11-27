import { useEffect, useRef } from 'react';

interface SpatialNavOptions {
  onBack?: () => void;
  routeKey: string;
  restoreFocusId?: string;
  isPlayerScreen?: boolean;
  onPlayerOk?: () => void;
  onPlayerUp?: () => void;
  onPlayerDown?: () => void;
}

function isElementVisible(el: HTMLElement): boolean {
  if (el.hasAttribute('disabled') || el.getAttribute('aria-disabled') === 'true') {
    return false;
  }
  const rect = el.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return false;
  const style = window.getComputedStyle(el);
  return style.visibility !== 'hidden' && style.display !== 'none';
}

function getActiveFocusablePool(): HTMLElement[] {
  const modalRoot = document.querySelector<HTMLElement>('[data-nav-scope="modal"]');
  const root: ParentNode = modalRoot ?? document;
  const nodes = Array.from(root.querySelectorAll<HTMLElement>('[data-nav-focusable="true"]'));
  return nodes.filter(isElementVisible);
}

function clearDpadFocusAttribute() {
  document.querySelectorAll<HTMLElement>('[data-dpad-focused="true"]').forEach((node) => {
    node.removeAttribute('data-dpad-focused');
  });
}

export function setDpadFocus(el: HTMLElement | null) {
  clearDpadFocusAttribute();
  if (!el) return;
  el.setAttribute('data-dpad-focused', 'true');
  el.focus({ preventScroll: true });
  el.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
}

export function useSpatialNavigation({
  onBack,
  routeKey,
  restoreFocusId,
  isPlayerScreen = false,
  onPlayerOk,
  onPlayerUp,
  onPlayerDown,
}: SpatialNavOptions) {
  const onBackRef = useRef(onBack);
  onBackRef.current = onBack;

  const playerHandlersRef = useRef({ onPlayerOk, onPlayerUp, onPlayerDown, isPlayerScreen });
  playerHandlersRef.current = { onPlayerOk, onPlayerUp, onPlayerDown, isPlayerScreen };

  useEffect(() => {
    const handlePointerDown = () => {
      clearDpadFocusAttribute();
      document.body.dataset.inputMode = 'pointer';
    };
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    return () => window.removeEventListener('pointerdown', handlePointerDown);
  }, []);

  // Restore focus to originating card on Back, or focus [data-nav-default="true"] in TV/D-pad mode
  useEffect(() => {
    const hadDpad = document.body.dataset.inputMode === 'dpad';
    if (!hadDpad && !restoreFocusId) return;

    const timer = window.setTimeout(() => {
      const pool = getActiveFocusablePool();
      if (restoreFocusId) {
        const originEl = pool.find((el) => el.dataset.focusId === restoreFocusId);
        if (originEl) {
          setDpadFocus(originEl);
          return;
        }
      }

      if (!hadDpad) return;
      const preferred =
        pool.find((el) => el.dataset.navDefault === 'true') ??
        pool.find((el) => el.closest('main')) ??
        pool[0];
      if (preferred) {
        setDpadFocus(preferred);
      }
    }, 70);

    return () => window.clearTimeout(timer);
  }, [routeKey, restoreFocusId]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTextInput =
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);

      if (isTextInput && (target as HTMLInputElement).type !== 'range') {
        if (e.key === 'Escape') {
          if (onBackRef.current) {
            e.preventDefault();
            onBackRef.current();
          }
          return;
        }
        if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') {
          return;
        }
      }

      if (e.key === 'Escape' || e.key === 'Backspace') {
        if (onBackRef.current) {
          e.preventDefault();
          onBackRef.current();
        }
        return;
      }

      const { isPlayerScreen: inPlayer, onPlayerOk: okFn, onPlayerUp: upFn, onPlayerDown: downFn } =
        playerHandlersRef.current;

      // Player TV shortcuts: OK = play/pause when not on a specific button, Up = score bar, Down/Left/Right = controls
      if (inPlayer && !document.querySelector('[data-nav-scope="modal"]')) {
        if (e.key === 'ArrowUp') {
          upFn?.();
        } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          downFn?.();
        } else if (e.key === 'Enter' || e.key === ' ') {
          const active = document.activeElement as HTMLElement | null;
          if (!active || active === document.body || active.dataset.playerStage === 'true') {
            e.preventDefault();
            okFn?.();
            return;
          }
        }
      }

      if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        return;
      }

      e.preventDefault();
      document.body.dataset.inputMode = 'dpad';

      const pool = getActiveFocusablePool();
      if (pool.length === 0) return;

      const dpadEl = document.querySelector<HTMLElement>('[data-dpad-focused="true"]');
      const currentEl =
        (dpadEl && isElementVisible(dpadEl) ? dpadEl : null) ??
        (document.activeElement instanceof HTMLElement &&
        document.activeElement.dataset.navFocusable === 'true'
          ? document.activeElement
          : null);

      if (!currentEl || !pool.includes(currentEl)) {
        const firstMain =
          pool.find((el) => el.dataset.navDefault === 'true') ??
          pool.find((el) => el.closest('main')) ??
          pool[0];
        setDpadFocus(firstMain);
        return;
      }

      const curRect = currentEl.getBoundingClientRect();
      const curCx = curRect.left + curRect.width / 2;
      const curCy = curRect.top + curRect.height / 2;

      let bestCandidate: HTMLElement | null = null;
      let bestScore = Infinity;

      for (const candidate of pool) {
        if (candidate === currentEl) continue;
        const rect = candidate.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;

        const dx = cx - curCx;
        const dy = cy - curCy;

        let isValid = false;
        let along = 0;
        let perp = 0;

        if (e.key === 'ArrowRight') {
          isValid = dx > 4;
          along = dx;
          perp = Math.abs(dy);
        } else if (e.key === 'ArrowLeft') {
          isValid = dx < -4;
          along = -dx;
          perp = Math.abs(dy);
        } else if (e.key === 'ArrowDown') {
          isValid = dy > 4;
          along = dy;
          perp = Math.abs(dx);
        } else if (e.key === 'ArrowUp') {
          isValid = dy < -4;
          along = -dy;
          perp = Math.abs(dx);
        }

        if (!isValid) continue;

        const overlapX = Math.max(
          0,
          Math.min(curRect.right, rect.right) - Math.max(curRect.left, rect.left)
        );
        const overlapY = Math.max(
          0,
          Math.min(curRect.bottom, rect.bottom) - Math.max(curRect.top, rect.top)
        );

        const hasAxisOverlap =
          e.key === 'ArrowLeft' || e.key === 'ArrowRight' ? overlapY > 0 : overlapX > 0;

        const weightPerp = hasAxisOverlap ? 0.55 : 3.2;
        const score = along + perp * weightPerp;

        if (score < bestScore) {
          bestScore = score;
          bestCandidate = candidate;
        }
      }

      if (bestCandidate) {
        setDpadFocus(bestCandidate);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);
}
