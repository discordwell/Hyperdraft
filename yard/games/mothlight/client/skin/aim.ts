// What a card in the air says of the place it is held over, by the one light of the game: over what takes it the light is
// on it and on that place; over the water, or anywhere it can be put down unspent, it is only a card in the hand; over
// what it can't be played on its light is out. No word is needed.

import type { CSSProperties } from "react";

const LAMP = "255, 207, 120";

const BARE = { borderStyle: "none", borderWidth: 0 } as const;

/** A place while a card can go to it: lamplight lying on the water there, and the light full on it once the card is over it. */
export const lightOn = (place: string, lit: boolean): CSSProperties =>
  place === "stage"
    ? { ...BARE, borderRadius: 0, background: `radial-gradient(58% 46% at 50% 74%, rgba(${LAMP}, ${lit ? 0.36 : 0.15}), rgba(${LAMP}, ${lit ? 0.14 : 0.05}) 62%, transparent)` }
    : {
        ...BARE,
        borderRadius: 44,
        background: lit
          ? `radial-gradient(52% 11% at 50% 74%, rgba(255, 244, 214, 0.6), rgba(${LAMP}, 0.42) 55%, transparent), radial-gradient(64% 60% at 50% 58%, rgba(${LAMP}, 0.42), rgba(${LAMP}, 0.14) 62%, transparent)`
          : `radial-gradient(50% 10% at 50% 74%, rgba(${LAMP}, 0.62), rgba(${LAMP}, 0.26) 60%, transparent)`,
        boxShadow: lit ? `inset 0 0 26px 2px rgba(${LAMP}, 0.85), 0 0 46px 4px rgba(${LAMP}, 0.5)` : "none",
        transition: "box-shadow 90ms",
      };

/** `--grab-x`, `--grab-y`: where on the card the hand has it (aim.tsx). Over a foe it hangs beside the pointer, so what it would do there is read. */
export const AIM_CSS = `
[data-drag-ghost] > * { transition: translate 130ms cubic-bezier(0.2, 0.8, 0.3, 1), scale 110ms cubic-bezier(0.3, 1.5, 0.5, 1), rotate 110ms ease-out, filter 80ms linear; }
[data-drag-ghost] .card { transition: box-shadow 80ms linear; }
[data-region="fight"][data-aim="none"] [data-drag-ghost] .card { box-shadow: 0 0 18px 1px rgba(${LAMP}, 0.22), 0 14px 26px rgba(4, 10, 30, 0.55); }
[data-region="fight"][data-aim="right"] [data-drag-ghost] { opacity: 1 !important; }
[data-region="fight"][data-aim="right"] [data-drag-ghost] > * { scale: 1.05; rotate: 3deg; }
[data-region="fight"][data-aim="right"] [data-drag-ghost]:not([data-drag-over="stage"]) > * { scale: 0.9; rotate: 9deg; translate: calc(var(--grab-x) - 100% - 12px) calc(var(--grab-y) - 56%); }
[data-region="fight"][data-aim="right"] [data-drag-ghost] .card { box-shadow: 0 0 0 3px rgb(${LAMP}), 0 0 60px 14px rgba(${LAMP}, 0.8); }
[data-region="fight"][data-aim="wrong"] [data-drag-ghost] > * { scale: 0.92; rotate: -5deg; filter: saturate(0.3) brightness(0.5); }
[data-region="fight"][data-aim="wrong"] [data-drag-ghost] .card { box-shadow: 0 10px 18px rgba(4, 10, 30, 0.6); }
`;
