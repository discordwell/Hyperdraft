// All sound off and on again, on every page of the game: a tab of the corner (Corner.tsx), and a sign in the small row of the
// title (run/TitlePage.tsx). The owner, 2026-12-27: "if you're adding sound, it needs to have a mute button". Every game of
// ours has it on S, and here S stages a card (encounter/keys.ts), so it has no key.

import type { TipWords } from "./Tip.tsx";

export const soundTip = (sound: boolean, touch: boolean): TipWords => ({ page: null, title: `Sound is ${sound ? "on" : "off"}`, line: `${touch ? "Tap" : "Click"} it to turn it ${sound ? "off" : "on"}.` });

/** A loudspeaker as the other tabs are drawn; off, it is struck out in the red pencil. */
export const SpeakerSign = ({ sound }: { readonly sound: boolean }) => (
  <svg viewBox="0 0 32 28" aria-hidden="true">
    <path d="M3 10h6l8-7v22l-8-7H3z" fill="currentColor" stroke="currentColor" strokeWidth={2.4} strokeLinejoin="round" />
    {sound ? <path d="M21.5 9.5q3.6 4.5 0 9M25.6 5.2q7 8.8 0 17.6" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" /> : <path d="M3.5 2.5 28 25.5" stroke="var(--mark)" strokeWidth={4.4} strokeLinecap="round" />}
  </svg>
);
