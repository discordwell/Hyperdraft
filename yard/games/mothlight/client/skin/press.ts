// How a control answers a pointer that comes to it, whatever it is made of: at once, a little up and a little brighter.
// How it goes down under the hand is press.ts's.

/** What answers so: every control but a card of the hand and a foe that is aimed at, which have a way of their own, and a copy's edge, which is a line. */
export const ANSWERS = ":not([data-hand-card] *, [data-own-touch], [data-control=aim-at], [data-control=play-here], .edge)";
/** What comes up in its own way already, or stands among others that make room for it. */
const OWN_WAY = ":has([data-card]), [data-ready], .thing, .road-stop, .boat-thing, .string-quay button, .room-pick, .deal-mark, .deal-open";
const LIVE = `:root button${ANSWERS}:not(:disabled, [aria-disabled=true], [data-why-not])`;

export const PRESS_CSS = `
@media (hover: hover) {
  ${LIVE}:hover, ${LIVE}:hover * { transition-duration: 70ms; }
  ${LIVE}:hover:not(${OWN_WAY}) { translate: 0 -2px; filter: brightness(1.12); }
}
/* Held, and the pointer gone from it: it has come up, and letting go does nothing. */
:root button:active:not(:hover, [data-ready], :has([data-card])) { translate: none; filter: none; }
`;
