// Last Train in the wiki every game is to have (packages/shell/src/wiki/frame/): its night, its lemon and its letters,
// what a foe looks at as a small train with those carriages lit, and a card as the carriage it makes in the train. It
// comes with the wiki and not before it (index.tsx).
//
// The colours are the first of two designs, which the owner has seen (2026-12-24): "yeah, solid". The deep plums are the
// book's own, darker than anything a fight draws: the page behind it is dimmed to them.

import type { CSSProperties, ReactNode } from "react";
import type { WikiFrame } from "../../../packages/shell/src/game.ts";
import type { PicLook } from "../../../packages/shell/src/wiki/frame/draw.ts";
import { Picture } from "../../../packages/shell/src/ui/Art.tsx";
import { FLAT_BOX, art, figureSheet, figureUrl, hasOwnCar } from "./art.tsx";
import { glyphs } from "./glyphs.tsx";
import { ART } from "./shape.tsx";
import { INK, PAINT, RARITY } from "./skin.tsx";

/** The Devil's raspberry in a lighter ink, for a number on the deep plum, and in a deeper one under white letters. */
const DEVIL = { light: "#F06AA2", deep: "#C42B68" } as const;
const BOOK = { leaf: "#33214A", deep: "#26173A", raise: "#46305F", veil: "#1D1030", stub: "#E2D7C3", ties: "#3A2751" } as const;

const CSS = `
.wk {
  --w-leaf: ${BOOK.leaf}; --w-deep: ${BOOK.deep}; --w-raise: ${BOOK.raise}; --w-line: ${INK.plumLight}; --w-ink: ${INK.bone}; --w-ink-2: ${INK.wash};
  --w-paper: ${INK.bone}; --w-paper-2: ${BOOK.stub}; --w-paper-ink: ${INK.plumDeep}; --w-hot: ${INK.lemon}; --w-hot-ink: ${INK.plumDeep};
  --w-bad: ${DEVIL.light}; --w-badge: ${DEVIL.deep}; --w-badge-ink: ${INK.white}; --w-link: ${INK.brim}; --w-veil: ${BOOK.veil}; --w-veil-o: .74;
  --w-common: ${RARITY.plain}; --w-starter: ${RARITY.plain}; --w-uncommon: ${RARITY.uncommon}; --w-rare: ${RARITY.rare}; --w-boss: ${DEVIL.light}; --w-special: ${RARITY.plain};
  --w-head-weight: 800; --w-head-space: .01em; --w-lean: -10deg;
}
.wk .lt-placed { container-type: inline-size; }
.wk .lt-train { display: flex; align-items: flex-end; justify-content: center; gap: .3cqw; padding: 8px 0 13px; overflow: hidden; background: linear-gradient(transparent calc(100% - 15px), ${INK.slate} 0 calc(100% - 10px), ${BOOK.ties} 0); }
.wk .lt-train > span { display: block; flex: none; }
.wk .lt-here { margin: 0 .5cqw; filter: drop-shadow(0 0 9px ${INK.lemon}88); }
.wk .lt-flat { opacity: .8; }
.wk .lt-eyes { display: block; width: 300px; max-width: 100%; height: auto; fill: ${INK.steel}55; color: ${INK.plumDeep}; }
[data-form="phone"].wk-root .lt-eyes { width: 200px; }

/* The shelf keeps one small, side-on rail in every tab. Cars use their painted rail, while the tall fittings and foes sit
   on the same little track so the column reads as one train when the labels are skimmed. */
.wk .lt-shelf-pic { position: relative; display: block; width: 100%; height: 100%; overflow: visible; }
.wk .lt-shelf-pic > img { position: absolute; display: block; max-width: none; object-fit: contain; object-position: 50% 100%; }
.wk .lt-shelf-car > img { inset: 0; width: 100%; height: 100%; }
.wk .lt-shelf-tall::before { content: ""; position: absolute; z-index: 0; left: 8%; right: 8%; bottom: 7px; height: 12px; border: 2px solid var(--w-line); border-radius: 2px; background: var(--w-raise); }
.wk .lt-shelf-tall > img { z-index: 1; left: 0; bottom: 8px; width: 100%; height: calc(100% - 8px); }
.wk .lt-shelf-track { position: absolute; left: 5%; right: 5%; bottom: 5px; height: 2px; border-radius: 2px; background: var(--w-line); box-shadow: 0 3px 0 var(--w-raise); }
.wk .lt-shelf-track, .wk .lt-shelf-wheel { z-index: 2; }
.wk .lt-shelf-wheel { position: absolute; bottom: 0; width: 10px; aspect-ratio: 1; border: 2px solid var(--w-ink); border-radius: 50%; background: var(--w-raise); box-shadow: inset 0 0 0 2px var(--w-line); }
.wk .lt-shelf-wheel-a { left: 17%; }
.wk .lt-shelf-wheel-b { right: 17%; }
.wk .lt-shelf-car .lt-shelf-track, .wk .lt-shelf-car .lt-shelf-wheel { display: none; }
.wk .lt-shelf-fitting > img { filter: drop-shadow(0 1px 0 var(--w-line)); }
.wk .lt-shelf-small .lt-shelf-wheel { width: 6px; border-width: 1px; box-shadow: inset 0 0 0 1px var(--w-line); }
.wk .lt-shelf-small .lt-shelf-track { bottom: 3px; height: 1px; box-shadow: 0 2px 0 var(--w-raise); }
.wk .lt-shelf-small.lt-shelf-tall::before { bottom: 5px; height: 8px; border-width: 1px; }
.wk .lt-shelf-small.lt-shelf-tall > img { bottom: 5px; height: calc(100% - 5px); }
@media (max-width: 520px) {
  .wk .lt-shelf-wheel { width: 6px; border-width: 1px; box-shadow: inset 0 0 0 1px var(--w-line); }
  .wk .lt-shelf-track { bottom: 3px; height: 1px; box-shadow: 0 2px 0 var(--w-raise); }
  .wk .lt-shelf-tall::before { bottom: 5px; height: 8px; border-width: 1px; }
  .wk .lt-shelf-tall > img { bottom: 5px; height: calc(100% - 5px); }
}
`;

// ---- what a foe looks at -----------------------------------------------------------------------------------------------

type Look = { readonly at: number; readonly ink?: string; readonly sign?: "hit" | "couple" };
const EVERY: readonly Look[] = [0, 1, 2, 3, 4].map((at) => ({ at }));
/**
 * The carriages of a train of five that each aim lights, counted from the locomotive. What is not a place in the train
 * stands on one of them with its own sign or paint: the hardest hitter, the newest, the first of a colour. His money and
 * his Heat are no carriage, and the words beside the train say them.
 */
const LOOKS: Readonly<Record<string, readonly Look[]>> = {
  front: [{ at: 0 }],
  third: [{ at: 2 }],
  middle: [{ at: 2 }],
  back: [{ at: 4 }],
  all: EVERY,
  order: EVERY,
  best: [{ at: 1, sign: "hit" }],
  newest: [{ at: 3, sign: "couple" }],
  blue: [{ at: 1, ink: PAINT.azure }],
  white: [{ at: 2, ink: PAINT.bone }],
  yellow: [{ at: 3, ink: PAINT.lemon }],
};

export function Eyes(props: { readonly aims: readonly string[] }) {
  const lit = new Map(props.aims.flatMap((a) => LOOKS[a] ?? []).map((l) => [l.at, l]));
  if (lit.size === 0) return null;
  return (
    <svg className="lt-eyes" viewBox="0 0 330 44" aria-hidden="true">
      <path d="M4 31h70V13H58V6H40v9H26V7h-9v9h-7Z" />
      <circle cx="16" cy="36" r="4.5" />
      {[31, 46, 62].map((x) => (
        <circle key={x} cx={x} cy="35" r="6" />
      ))}
      {EVERY.map(({ at }) => {
        const l = lit.get(at);
        return (
          <g key={at} transform={`translate(${84 + at * 46} 0)`} data-looks={l === undefined ? undefined : ""} {...(l === undefined ? {} : { fill: l.ink ?? INK.lemon })}>
            <rect x="2" y="10" width="38" height="21" rx="3" />
            {l?.sign !== undefined && <g transform="translate(12 11) scale(.78)" dangerouslySetInnerHTML={{ __html: glyphs[l.sign].svg }} />}
            <circle cx="11" cy="36" r="4.5" />
            <circle cx="31" cy="36" r="4.5" />
          </g>
        );
      })}
    </svg>
  );
}

// ---- a card in the train -----------------------------------------------------------------------------------------------

/** A vehicle by its figure's key, `w` hundredths of the train's width wide, its wheels on the rail. */
function Vehicle(props: { readonly of: string; readonly w: number; readonly className?: string }) {
  const url = figureUrl(props.of, "idle"), sheet = props.of === ART.flat ? FLAT_BOX : figureSheet(props.of, "idle");
  if (url === null || sheet === null) return null;
  const style: CSSProperties = { display: "block", width: "100%", height: "auto", aspectRatio: `${sheet.w} / ${sheet.h}` };
  return (
    <span className={props.className} style={{ width: `${props.w}cqw` }}>
      <Picture url={url} style={style} />
    </span>
  );
}

/** A loaded side-on car for the shelf. The two square subjects use the same short rail as the painted cars. */
function ShelfPicture(props: PicLook & { readonly otherwise: ReactNode }) {
  const id = props.pic.startsWith("section/") ? props.pic.slice("section/".length) : null;
  if (id === null) return props.otherwise;

  const car = (key: string): { readonly url: string; readonly kind: "car" } | null => {
    const url = figureUrl(key, "idle");
    return url === null ? null : { url, kind: "car" };
  };
  const tall = (key: string): { readonly url: string; readonly kind: "tall" } | null => {
    const url = key.startsWith("relic/") ? art.picture(key) : figureUrl(key, "idle");
    return url === null ? null : { url, kind: "tall" };
  };
  const choice = ({
    how: car(ART.engine),
    cards: car(ART.car("cowhand")),
    foes: tall(ART.foe("yard_bull")),
    relics: tall("relic/nose_ring"),
    events: car(ART.car("mail_car")),
    words: car(ART.car("semaphore")),
    hints: car(ART.car("coal_shovel")),
    plan: car(ART.caboose),
  } as const)[id as keyof typeof ART_SHELF] ?? null;
  if (choice === null) return props.otherwise;

  const isCar = choice.kind === "car";
  return (
    <span className={`lt-shelf-pic lt-shelf-${choice.kind}${props.w < 40 ? " lt-shelf-small" : ""}`} data-shelf-section={id}>
      <Picture url={choice.url} style={{ position: "absolute", display: "block", maxWidth: "none", ...(isCar ? { inset: 0 } : { left: 0, bottom: "8px" }), width: "100%", height: isCar ? "100%" : "calc(100% - 8px)", objectFit: "contain", objectPosition: "50% 100%" }} />
      {!isCar && (
        <>
          <span className="lt-shelf-track" aria-hidden="true" />
          <span className="lt-shelf-wheel lt-shelf-wheel-a" aria-hidden="true" />
          <span className="lt-shelf-wheel lt-shelf-wheel-b" aria-hidden="true" />
        </>
      )}
    </span>
  );
}

const ART_SHELF = { how: true, cards: true, foes: true, relics: true, events: true, words: true, hints: true, plan: true } as const;

/** The card as its carriage, between two flatcars that are still free. A card with no carriage of its own (junk) shows none. */
export function Placed(props: { readonly card: string }) {
  if (!hasOwnCar(props.card)) return null;
  return (
    <div className="lt-placed" aria-hidden="true">
      <div className="lt-train">
        <Vehicle of={ART.engine} w={31.5} />
        <Vehicle of={ART.flat} w={11.6} className="lt-flat" />
        <Vehicle of={ART.car(props.card)} w={25.2} className="lt-here" />
        <Vehicle of={ART.flat} w={11.6} className="lt-flat" />
        <Vehicle of={ART.caboose} w={16.2} />
      </div>
    </div>
  );
}

/** What stands large at both ends of every train, and the levers, which say their own names. */
const BARE = ["t:locomotive", "t:caboose", "t:end-of-turn", "t:highball", "t:wide-open"];

export const DRESS: WikiFrame = { css: CSS, Eyes, Placed, Pic: ShelfPicture, bare: BARE };
