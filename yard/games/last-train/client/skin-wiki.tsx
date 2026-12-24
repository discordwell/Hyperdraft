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
import { FLAT_BOX, art, figureSheet, figureUrl, hasOwnCar, paintedId } from "./art.tsx";
import { Flaps } from "./board.tsx";
import { glyphs } from "./glyphs.tsx";
import { ART } from "./shape.tsx";
import { INK, PAINT, RARITY } from "./skin.tsx";

/** The Devil's raspberry in a lighter ink, for a number on the deep plum, and in a deeper one under white letters. */
const DEVIL = { light: "#F06AA2", deep: "#C42B68" } as const;
const BOOK = { leaf: "#33214A", deep: "#26173A", raise: "#46305F", veil: "#1D1030", stub: "#E2D7C3", ties: "#3A2751" } as const;
const SKY = art.picture("land/1-sky");
const SKY_CSS = SKY === null ? "" : `background: linear-gradient(180deg, color-mix(in srgb, var(--w-veil) 30%, transparent), color-mix(in srgb, var(--w-deep) 58%, transparent)), url("${SKY}") center / cover no-repeat;`;

const CSS = `
.wk {
  --w-leaf: ${BOOK.leaf}; --w-deep: ${BOOK.deep}; --w-raise: ${BOOK.raise}; --w-line: ${INK.plumLight}; --w-ink: ${INK.bone}; --w-ink-2: ${INK.wash};
  --w-paper: ${INK.bone}; --w-paper-2: ${BOOK.stub}; --w-paper-ink: ${INK.plumDeep}; --w-hot: ${INK.lemon}; --w-hot-ink: ${INK.plumDeep}; --w-sky-hot: ${PAINT.pink};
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

/* Shelf pictures use the 81 by 62 picture box as their coordinate grid. The shelf is 21.5px wider on each side. */
.wk .wk-rail { ${SKY_CSS}; padding-bottom: 0; }
.wk .wk-rail:not(:has(.lt-shelf-pic)) { background: var(--w-deep); }
/* Layers run in this order: dusk, selected glow, drawbar, load, flatcar, rail, then the name plate. */
.wk .lt-shelf-pic { position: relative; display: block; width: 100%; height: 100%; overflow: visible; isolation: isolate; }
.wk .lt-shelf-pic::before { content: ""; position: absolute; z-index: 0; top: 0; bottom: 0; left: -26.54%; right: -26.54%; opacity: 0; background: linear-gradient(180deg, transparent 16%, color-mix(in srgb, var(--w-sky-hot) 76%, transparent) 68%, color-mix(in srgb, var(--w-sky-hot) 92%, transparent) 100%); pointer-events: none; }
.wk .lt-shelf-pic::after { content: ""; position: absolute; z-index: 0; left: -26.54%; right: -26.54%; top: 100%; height: 34px; background: var(--w-deep); pointer-events: none; }
.wk .lt-shelf-drawbar { position: absolute; z-index: 1; left: -26.54%; right: -26.54%; top: 79.03%; height: 4.84%; box-sizing: border-box; background: linear-gradient(${INK.steel} 0 1px, ${INK.slate} 1px 100%); pointer-events: none; }
.wk .lt-shelf-engine .lt-shelf-drawbar { display: none; }
.wk .lt-shelf-caboose .lt-shelf-drawbar { left: -26.54%; right: 110.5%; }
.wk .lt-shelf-rail { position: absolute; z-index: 5; left: -26.54%; right: -26.54%; top: 100%; height: 3px; background: linear-gradient(${INK.steel} 0 1px, var(--w-line) 1px 2px, var(--w-raise) 2px 100%); pointer-events: none; }
.wk .lt-shelf-flatcar { position: absolute; z-index: 4; inset: 0; overflow: hidden; pointer-events: none; }
.wk .lt-shelf-flatcar > img { position: absolute; left: 4.94%; bottom: 0; width: 90.12%; height: auto; max-width: none; }
.wk .lt-shelf-pic > img { position: absolute; z-index: 3; display: block; max-width: none; object-fit: contain; object-position: 50% 100%; }
.wk .lt-shelf-cardload { position: absolute; z-index: 3; left: 29%; top: 2.42%; width: 42%; height: 72.58%; box-sizing: border-box; padding: 2px; border: 2px solid var(--w-line); border-radius: 3px; background: var(--w-paper); transform: rotate(2deg); }
.wk .lt-shelf-cardload > img { display: block; width: 100%; height: 100%; object-fit: cover; }
.wk .lt-shelf-cardcost { position: absolute; z-index: 1; left: 2px; top: 2px; display: grid; place-items: center; width: 9px; aspect-ratio: 1; border-radius: 50%; background: var(--w-hot); color: var(--w-hot-ink); font: 800 8px/1 var(--w-head); }
.wk .lt-shelf-cardback { position: absolute; z-index: 3; left: 22%; top: 5.65%; width: 42%; height: 69.35%; box-sizing: border-box; padding: 2px; border: 2px solid var(--w-line); border-radius: 3px; background: var(--w-paper); transform: rotate(-8deg); }
.wk .lt-shelf-cardback > img { display: block; width: 100%; height: 100%; object-fit: cover; }
.wk .lt-shelf-wordload { position: absolute; z-index: 3; left: 12.96%; top: 31.45%; width: 74.07%; height: 43.55%; display: grid; place-items: end center; box-sizing: border-box; }
.wk .lt-shelf-wordload .lt-flaps { display: flex; align-items: end; gap: calc(var(--u) * .09); }
.wk .lt-shelf-wordload .lt-flap { position: relative; display: grid; place-items: center; flex: none; box-sizing: border-box; width: var(--u); height: calc(var(--u) * 1.36); border: 1px solid ${INK.plum}; border-radius: calc(var(--u) * .09); background: linear-gradient(color-mix(in srgb, ${INK.white} 5.5%, ${INK.plumDeep}) 50%, ${INK.plumDeep} 50%); color: ${INK.bone}; font-family: var(--w-head); font-weight: 800; font-style: italic; font-size: calc(var(--u) * 1.12); line-height: 1; overflow: hidden; }
.wk .lt-shelf-wordload .lt-flap > i { grid-area: 1 / 1; font-style: inherit; }
.wk .lt-shelf-wordload .lt-flap[data-c]::before, .wk .lt-shelf-wordload .lt-flap > i::before { content: attr(data-c); }
.wk .wk-tab.wk-on .lt-shelf-pic { filter: none; }
.wk .wk-tab.wk-on .lt-shelf-pic::before { opacity: .92; }
.wk .wk-tab.wk-on .lt-shelf-pic > img,
.wk .wk-tab.wk-on .lt-shelf-flatcar > img,
.wk .wk-tab.wk-on .lt-shelf-cardload,
.wk .wk-tab.wk-on .lt-shelf-cardback,
.wk .wk-tab.wk-on .lt-shelf-wordload .lt-flap { filter: drop-shadow(0 0 7px var(--w-hot)); }
.wk .wk-tab.wk-on .wk-pic:has(.lt-shelf-pic) { transform: none; }
.wk .wk-tab:hover .wk-pic:has(.lt-shelf-pic) { transform: none; }
.wk .lt-shelf-small .lt-shelf-wordload { font-size: 9px; }
.wk .lt-shelf-small .lt-shelf-cardload, .wk .lt-shelf-small .lt-shelf-cardback { border-width: 1px; padding: 1px; }
.wk .lt-shelf-small .lt-shelf-cardcost { width: 6px; font-size: 6px; }
.wk .wk-tabs { background: none; }
.wk .wk-tab { flex: 1 1 0; overflow: visible; background: none; }
.wk .wk-tab:has(.lt-shelf-engine) { overflow: hidden; }
.wk .wk-tab b { position: relative; z-index: 2; margin-top: 3px; }
.wk .wk-tab.wk-on::before { z-index: 1; }
.wk .wk-tab:has(.wk-pic) .wk-pic:has(.lt-shelf-pic) { overflow: visible; }
[data-form="tall"] .wk-tabs { background: var(--w-deep); }
[data-form="tall"] .wk-tab { flex: 1 0 auto; overflow: visible; background: var(--w-deep); }
[data-form="phone"] .lt-shelf-pic::after { height: 17px; }
[data-form="desk"] .wk-rail { overflow: hidden; }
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

type ShelfArt =
  | { readonly kind: "engine"; readonly key: string }
  | { readonly kind: "card"; readonly key: string }
  | { readonly kind: "foe"; readonly key: string }
  | { readonly kind: "fitting"; readonly key: string }
  | { readonly kind: "event"; readonly key: string }
  | { readonly kind: "word" }
  | { readonly kind: "hint"; readonly key: string }
  | { readonly kind: "caboose"; readonly key: string };

/** The one table of shelf subjects. The six middle entries share the same painted flatcar below their load. */
const SHELF_ART = {
  how: { kind: "engine", key: ART.engine },
  cards: { kind: "card", key: "card/golden_calf" },
  foes: { kind: "foe", key: ART.foe("yard_bull") },
  relics: { kind: "fitting", key: "relic/nose_ring" },
  events: { kind: "event", key: "mail_van" },
  words: { kind: "word" },
  hints: { kind: "hint", key: "stoker" },
  plan: { kind: "caboose", key: ART.caboose },
} as const satisfies Readonly<Record<string, ShelfArt>>;
type ShelfSection = keyof typeof SHELF_ART;

function shelfUrl(key: string): string | null {
  return figureUrl(key, "idle") ?? art.picture(key);
}

function paintedStyle(key: string, w: number, h: number, x = 0, y = 0, anchor: "center" | "start" = "center", cx = w / 2): CSSProperties | null {
  const id = paintedId(key), sheet = id === null ? null : figureSheet(id, "idle");
  if (sheet === null) return null;
  const [l, t, r, b] = sheet.box, scale = Math.min(w / (r - l), h / (b - t));
  const left = anchor === "start" ? x - l * scale : cx - ((l + r) / 2) * scale;
  return { position: "absolute", width: sheet.w * scale, height: sheet.h * scale, left, top: y + h / 2 - ((t + b) / 2) * scale, maxWidth: "none" };
}

function Painted(props: { readonly keyName: string; readonly w: number; readonly h: number; readonly x?: number; readonly y?: number; readonly anchor?: "center" | "start"; readonly cx?: number }) {
  const url = shelfUrl(props.keyName), style = paintedStyle(props.keyName, props.w, props.h, props.x, props.y, props.anchor, props.cx);
  if (url === null) return null;
  if (style !== null) return <Picture url={url} style={style} />;
  if (props.keyName.startsWith("relic/")) return <Picture url={url} style={{ position: "absolute", left: "10%", top: `${props.y ?? 0}px`, width: "80%", height: `${props.h * (48 / 45)}px`, maxWidth: "none", objectFit: "contain" }} />;
  return null;
}

function Flatcar() {
  const url = figureUrl(ART.flat, "idle");
  return url === null ? null : <span className="lt-shelf-flatcar"><Picture url={url} style={{}} /></span>;
}

function ShelfRail() {
  return <span className="lt-shelf-rail" aria-hidden="true" />;
}

function ShelfDrawbar() {
  return <span className="lt-shelf-drawbar" aria-hidden="true" />;
}

/** A shelf subject over one shared painted flatcar. Unknown pictures remain the shell's own drawing. */
function ShelfPicture(props: PicLook & { readonly otherwise: ReactNode }) {
  const id = props.pic.startsWith("section/") ? props.pic.slice("section/".length) : null;
  if (id === null || !(id in SHELF_ART)) return props.otherwise;
  const shelf = SHELF_ART[id as ShelfSection];
  const compact = props.w < 40 ? " lt-shelf-small" : "";
  const frame = `lt-shelf-pic lt-shelf-${shelf.kind}${compact}`;
  if (shelf.kind === "word") {
    return (
      <span className={frame} data-shelf-section={id} aria-hidden="true">
        <ShelfDrawbar />
        <Flatcar />
        <span className="lt-shelf-wordload"><Flaps text="ABC" u={props.w * (20 / 81)} cells={3} /></span>
        <ShelfRail />
      </span>
    );
  }
  const url = shelfUrl(shelf.key);
  if (url === null) return props.otherwise;
  if (shelf.kind === "card") {
    return (
      <span className={frame} data-shelf-section={id} aria-hidden="true">
        <ShelfDrawbar />
        <Flatcar />
        <span className="lt-shelf-cardback"><Picture url={url} style={{}} /></span>
        <span className="lt-shelf-cardload"><Picture url={url} style={{}} /><span className="lt-shelf-cardcost">1</span></span>
        <ShelfRail />
      </span>
    );
  }
  if (shelf.kind === "engine" || shelf.kind === "caboose") {
    return (
      <span className={frame} data-shelf-section={id} aria-hidden="true">
        {shelf.kind === "engine" ? (
          <Painted keyName={shelf.key} w={props.w * 2.45} h={props.h} x={-props.w / 81} y={0} anchor="start" />
        ) : (
          <Painted keyName={shelf.key} w={props.w * 1.6} h={props.h * (52 / 62)} y={props.h * (10 / 62)} cx={props.w / 2} />
        )}
        {shelf.kind === "caboose" && <ShelfDrawbar />}
        <ShelfRail />
      </span>
    );
  }
  if (shelf.kind === "event") {
    return (
      <span className={frame} data-shelf-section={id} aria-hidden="true">
        <ShelfDrawbar />
        <Painted keyName={shelf.key} w={props.w * 1.6} h={props.h * (52 / 62)} y={props.h * (10 / 62)} cx={props.w / 2} />
        <ShelfRail />
      </span>
    );
  }
  return (
    <span className={frame} data-shelf-section={id} aria-hidden="true">
      <ShelfDrawbar />
      <Flatcar />
      <Painted keyName={shelf.key} w={props.w} h={props.h * (45 / 62)} y={props.h * (1.5 / 62)} cx={props.w / 2} />
      <ShelfRail />
    </span>
  );
}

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
