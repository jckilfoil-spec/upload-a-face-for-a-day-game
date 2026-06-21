/**
 * Analytics call sites — INERT.
 *
 * This game collects NOTHING and sends NOTHING. There is no analytics provider
 * wired in (PostHog and the Tally feedback widget were both removed to keep the
 * game COPPA-clean for kids/family).
 *
 * The inline `<script>` in `index.html` sets `window.track` to a permanent
 * no-op. It is never replaced with a real tracker, so every `track(...)` call
 * below is a safe no-op. This typed module is kept only so the existing call
 * sites in `src/` compile and stay framework-agnostic; if a future build ever
 * wants real analytics, this is the single seam to wire it through.
 *
 * Do NOT re-introduce a network beacon here without an explicit decision —
 * the privacy guarantee in `public/privacy.html` depends on this staying inert.
 */

declare global {
  interface Window {
    track?: (event: string, props?: Record<string, unknown>) => void;
    __currentScreen?: { name: string; enteredAt: number };
    __levelAttempts?: Record<string, number>;
  }
}

/** Every event we emit. Mirror of the matrix in HANDOFF.md (OneDrive copy). */
export type AnalyticsEvent =
  | 'screen_viewed'
  | 'game_started'
  | 'game_finished'
  | 'level_started'
  | 'level_completed'
  | 'level_failed'
  | 'level_abandoned'
  | 'character_created'
  | 'character_updated'
  | 'character_deleted'
  | 'back_to_menu'
  | 'feedback_button_clicked'
  | 'feedback_submitted'
  | 'share_link_copied'
  | 'share_native_used';

/** Forwards to window.track, which is a permanent no-op — nothing is sent anywhere. */
export function track(event: AnalyticsEvent, props?: Record<string, unknown>): void {
  if (typeof window !== 'undefined' && typeof window.track === 'function') {
    window.track(event, props);
  }
}

/** Record a screen transition. Returns the previous screen + ms spent on it,
 *  for use as `screen_viewed` event properties. Updates the global `__currentScreen`. */
export function recordScreenTransition(name: string): {
  previous_screen: string | null;
  time_on_previous_screen_ms: number;
} {
  const now = Date.now();
  const prev = (typeof window !== 'undefined' && window.__currentScreen) || null;
  const result = {
    previous_screen: prev?.name ?? null,
    time_on_previous_screen_ms: prev ? now - prev.enteredAt : 0,
  };
  if (typeof window !== 'undefined') {
    window.__currentScreen = { name, enteredAt: now };
  }
  return result;
}

/** Bump the per-session attempt counter for a given map. Returns the new count. */
export function bumpAttempt(map: string): number {
  if (typeof window === 'undefined') return 1;
  if (!window.__levelAttempts) window.__levelAttempts = {};
  const next = (window.__levelAttempts[map] ?? 0) + 1;
  window.__levelAttempts[map] = next;
  return next;
}

/** Read current attempt count without incrementing. Defaults to 1. */
export function currentAttempt(map: string): number {
  if (typeof window === 'undefined') return 1;
  return window.__levelAttempts?.[map] ?? 1;
}
