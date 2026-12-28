// What a held card says of the places it can go to, by the one light of the game (the owner, 2026-12-24, brief 5.148: "we
// should show highlights of the acceptable positions"): lamplight lies on each that takes it; one that would fall to it has
// a ring round its light; on the place it is over now the light is full, and on the card, or on the arrow of one aimed.

import type { CSSProperties } from "react";

const LAMP = "255, 207, 120";

/** No frame, in the words `lightOn` has for it. Regression (2026-12-24): a foe's place said `border: none` beside them, React took that away with the light, and the next card for the sea had a white frame round every foe. */
export const BARE = { borderStyle: "none", borderWidth: 0 } as const;

/** A place while a card can go to it. `falls`: whoever stands there would fall to it. */
export const lightOn = (place: string, lit: boolean, falls = false): CSSProperties =>
  place === "stage"
    ? { ...BARE, borderRadius: 0, background: `radial-gradient(58% 46% at 50% 74%, rgba(${LAMP}, ${lit ? 0.36 : 0.15}), rgba(${LAMP}, ${lit ? 0.14 : 0.05}) 62%, transparent)` }
    : {
        ...BARE,
        borderRadius: 44,
        background: lit
          ? `radial-gradient(52% 11% at 50% 74%, rgba(255, 244, 214, 0.6), rgba(${LAMP}, 0.42) 55%, transparent), radial-gradient(64% 60% at 50% 58%, rgba(${LAMP}, 0.42), rgba(${LAMP}, 0.14) 62%, transparent)`
          : `radial-gradient(48% 9% at 50% 74%, rgba(255, 236, 190, 0.8), rgba(${LAMP}, 0.5) 50%, transparent), radial-gradient(62% 56% at 50% 60%, rgba(${LAMP}, 0.24), rgba(${LAMP}, 0.08) 62%, transparent)`,
        boxShadow: [...(falls ? [`inset 0 0 0 3px rgb(${LAMP})`] : []), lit ? `inset 0 0 26px 2px rgba(${LAMP}, 0.85), 0 0 46px 4px rgba(${LAMP}, 0.5)` : `inset 0 0 20px 1px rgba(${LAMP}, 0.42)`].join(", "),
        transition: "box-shadow 90ms",
      };

/** The arrow of a card that is aimed at a foe (packages/shell/src/ui/AimLayer.tsx): moonlight, and lamplight over one it can go to. */
export const ARROW = { ink: "rgb(206, 220, 250)", on: `rgb(${LAMP})` } as const;

/** The ring on the water round whom the foes will hit (lured.tsx); dashed while it is only what the card held would do. */
const LURED_CSS = `
.lured { position: absolute; box-sizing: border-box; border-radius: 50%; border: 3px solid rgb(${LAMP}); background: radial-gradient(closest-side, transparent 62%, rgba(${LAMP}, 0.5)); box-shadow: 0 0 22px 4px rgba(${LAMP}, 0.6), inset 0 0 14px 2px rgba(${LAMP}, 0.5); animation: lured 1.5s ease-in-out infinite alternate; }
.lured[data-would] { border-style: dashed; }
.ph .lured { border-width: 2px; }
[data-still-water] .lured { animation: none; }
@keyframes lured { from { scale: 1; opacity: 0.8; } to { scale: 1.07; opacity: 1; } }
`;

/** A card held over the sea that takes it, and over the hand, where it is only put back. */
export const AIM_CSS = `${LURED_CSS}
[data-drag-ghost] > * { transition: scale 110ms cubic-bezier(0.3, 1.5, 0.5, 1), rotate 110ms ease-out, translate 110ms ease-out; }
[data-drag-ghost] .card { transition: box-shadow 80ms linear; }
[data-region="fight"] [data-drag-ghost]:not([data-drag-over]) > * { translate: 0 -12px; }
[data-region="fight"] [data-drag-ghost] .card { box-shadow: 0 0 0 2px rgba(${LAMP}, 0.8), 0 0 22px 3px rgba(${LAMP}, 0.4), 0 14px 26px rgba(4, 10, 30, 0.55); }
[data-region="fight"] [data-drag-ghost][data-drag-over] { opacity: 1 !important; }
[data-region="fight"] [data-drag-ghost][data-drag-over] > * { scale: 1.05; rotate: 3deg; }
[data-region="fight"] [data-drag-ghost][data-drag-over] .card { box-shadow: 0 0 0 3px rgb(${LAMP}), 0 0 60px 14px rgba(${LAMP}, 0.8); }
`;
