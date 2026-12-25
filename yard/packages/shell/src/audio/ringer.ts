// Apart from player.ts, for the page that stands before the script (app/early-sound.ts), which brings nothing of the app.

/**
 * Sound plays as the page's media, not as a ringtone: on iOS (Safari's `navigator.audioSession`, 16.4 and later) the
 * ringer switch then does not mute the game, its beds included (they play through the context). Elsewhere a no-op.
 */
export function playThroughRinger(nav: unknown = globalThis.navigator): void {
  const session = (nav as { audioSession?: { type: string } | null } | undefined)?.audioSession;
  if (session === undefined || session === null) return;
  try {
    session.type = "playback";
  } catch {
    // A browser that names the session and refuses the type plays as it did.
  }
}
