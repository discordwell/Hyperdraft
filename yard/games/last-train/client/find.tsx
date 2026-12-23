// Where fittings are found (a Find's, a hard fight's, a boss's): the act's land with the run's own train on its line, as the
// stage draws it (scene.tsx `landScene`), and nearer, on a siding, a carriage somebody left with the fittings standing on it. Each has a ticket hung on the
// carriage's side that says its name and what it does, and the two together are the control that takes it.
// Regression (played, 2026-12-22): it was the plainest page of the game, two panels on a flat ground under no title.

import type { CSSProperties } from "react";
import type { ActionKey, Rect } from "../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { RulesText } from "../../../packages/shell/src/ui/card/Card.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { EM } from "./phone/rect.tsx";
import { ART } from "./shape.tsx";
import { Filled, PLACE, RAIL, aspectDrawn } from "./staged.tsx";

/** The bare carriage's picture: how far down it a thing on its deck has its foot and a ticket on its side has its top, and the share of its length the deck runs. */
const DECK = { y: 0.09, side: 0.19, w: 0.9 } as const;
/** The track's band under a rail as the places paint it, as a share of the picture's height, and how much nearer the siding lies than the line. */
const BAND = 0.03;
const NEARER = 1.25;
/** Between two tickets, and the room the siding keeps over the window's foot. */
const GAP = 14;
const FOOT = 6;
/** The widest a ticket hangs, in px and of the area's width, and its words' sizes. */
const TICKET = { desk: { w: 330, of: 0.22, px: 16, name: 20, pad: 12 }, phone: { w: 330, of: 0, px: 14, name: 16, pad: 8 }, narrow: { w: 330, of: 0, px: 12, name: 16, pad: 6 } } as const;
/** A ticket's sizes on that form, `w` wide: three side by side on a small phone have theirs in the least type a rule is set in. */
export const ticketOf = (phone: boolean, w = Infinity): (typeof TICKET)[keyof typeof TICKET] => TICKET[!phone ? "desk" : w < 170 ? "narrow" : "phone"];
/** A fitting's name on a ticket `w` wide: its longest word whole, so "Superheater" stands smaller beside two others on a small phone. */
export function ticketName(name: string, w: number, phone: boolean): number {
  const t = ticketOf(phone, w);
  const longest = Math.max(...name.split(/\s+|(?<=-)/).map((x) => x.length));
  return Math.min(t.name, Math.floor((w - 2 * t.pad) / (longest * EM.caps)));
}
/**
 * The tallest a fitting stands, of the area's height, the widest, of its ticket's width, the air it keeps under the line, and the px it
 * stands at least, before the line where the ground is that low; `room`: how tall the page keeps the ground for one, of the area's height.
 */
const STAND = { tall: 0.28, wide: 0.8, air: 8, least: 44, room: 0.2 } as const;

export type FindLayout = {
  /** The height the act's place is painted at over the area. */
  readonly pictureH: number;
  readonly carriage: Rect;
  /** The siding's track under it. */
  readonly siding: Rect;
  /** A fitting's place each: its ticket's sides; `deck`, where its foot stands; `side`, its ticket's top; `stand`, the tallest it is drawn. */
  readonly things: readonly { readonly x: number; readonly w: number }[];
  readonly deck: number;
  readonly side: number;
  readonly stand: number;
};

/**
 * The page's parts in an area `w` by `h` whose land spreads `bleed` past its sides, `n` fittings, the line's row at `rail`.
 * `aside`: what the right side keeps for the way on beside the carriage: the carriage stands in the middle where that
 * leaves the room, else as far left as it must. `spread`: how much further right the land goes, under a column that is
 * no part of the area.
 */
export function findLayout(a: { readonly w: number; readonly h: number; readonly bleed?: number; readonly spread?: number; readonly n: number; readonly rail: number; readonly aside?: number; readonly phone: boolean }): FindLayout {
  const t = ticketOf(a.phone);
  const n = Math.max(1, a.n);
  const bleed = a.bleed ?? 0;
  const aside = a.aside ?? 0;
  const wide = a.w + (a.spread ?? 0) + 2 * bleed;
  const pictureH = Math.max(wide / PLACE, a.h);
  const band = BAND * NEARER * pictureH;
  const room = a.w - aside - 2 * GAP;
  const w = Math.min(Math.max(t.w, t.of * a.w), Math.floor((room * DECK.w - (n - 1) * GAP) / n));
  const deckW = n * w + (n - 1) * GAP;
  const long = deckW / DECK.w;
  const tall = long / aspectDrawn(ART.empty);
  const foot = a.h - FOOT - band;
  const carriage: Rect = { x: Math.max(GAP, Math.min((a.w - long) / 2, a.w - aside - GAP - long)), y: foot - tall, w: long, h: tall };
  const deck = carriage.y + DECK.y * tall;
  const x0 = carriage.x + (long - deckW) / 2;
  return {
    pictureH,
    carriage,
    siding: { x: -bleed, y: foot, w: wide, h: band },
    things: Array.from({ length: n }, (_, i) => ({ x: x0 + i * (w + GAP), w })),
    deck,
    side: carriage.y + DECK.side * tall,
    stand: Math.max(STAND.least, Math.min(STAND.tall * a.h, deck - a.rail - band - STAND.air)),
  };
}

/** The room that page keeps from the line's row down to the area's foot: the carriage, and over it the ground for a fitting to stand clear of the line. */
export function findUnder(a: Omit<Parameters<typeof findLayout>[0], "rail">): number {
  const l = findLayout({ ...a, rail: 0 });
  return a.h - l.deck + STAND.room * a.h + l.siding.h + STAND.air;
}

/**
 * How tall a fitting of that `aspect` stands on the deck over a ticket `w` wide: a wide one shorter, so all of them are
 * drawn at about one size. Regression (a player's look, 2026-12-22): at one height an Ash Pan was three Spark Arrestors wide.
 */
export const fittingH = (l: Pick<FindLayout, "stand">, w: number, aspect: number): number => Math.min(l.stand / Math.max(1, Math.sqrt(aspect)), (w * STAND.wide) / aspect);

export type Found = { readonly relic: string; readonly name: string; readonly text: string; readonly key: ActionKey | null; readonly take: { readonly title: string; readonly line: string } };

/** The siding on the act's land and the fittings on it, over the area it stands in (`findLayout`, of that area); `picture`: the act's place, whose own track the siding's is. */
export function FindPlace(props: { readonly l: FindLayout; readonly picture: string; readonly found: readonly Found[]; readonly phone: boolean }) {
  const { l } = props;
  const near = l.pictureH * NEARER;
  return (
    <>
      {/* The siding: the place's own track, nearer. */}
      <div aria-hidden="true" style={{ ...at(l.siding), overflow: "hidden" }}>
        <span style={{ position: "absolute", left: 0, top: -RAIL * near, width: near * PLACE, height: near }}>
          <Art artKey={props.picture} w={400} h={400} fit="fill" alt="" />
        </span>
      </div>
      <style>{CSS}</style>
      {/* The carriage is run in on it, with what it carries (going.ts). */}
      <div data-comes="along" style={{ position: "absolute", inset: 0 }}>
        <div aria-hidden="true" data-stood={ART.empty} style={at(l.carriage)}>
          <Filled art={ART.empty} />
        </div>
        <div data-region="options">
          {props.found.map((f, i) => (
            <Thing key={f.relic} f={f} l={l} at={l.things[i]!} phone={props.phone} />
          ))}
        </div>
      </div>
    </>
  );
}

const UNSEEN: CSSProperties = { position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap" };

/** The one pointed at lifts off the deck. */
const CSS = `
.found [data-stood]{transition:transform .12s}
.found:hover:not(:disabled) [data-stood]{transform:translateY(-6px)}
.found:hover:not(:disabled)>.ticket{outline:3px solid var(--focus)}
@media (prefers-reduced-motion:reduce){.found [data-stood]{transition:none}}
`;

/**
 * One fitting on the carriage: its picture on the deck and its ticket on the side under it, together the control that
 * takes it. A ticket with more words than the side has room for goes up over the deck, its fitting with it, as far as
 * they need. Regression (2026-12-23): of three on the smallest phone, the Salvage Hook's last word went under the page's foot.
 */
function Thing(props: { readonly f: Found; readonly l: FindLayout; readonly at: { readonly x: number; readonly w: number }; readonly phone: boolean }) {
  const { f, l } = props;
  const t = ticketOf(props.phone, props.at.w);
  const tip = useTip(f.take, { page: `r:${f.relic}` });
  const art = `relic/${f.relic}`;
  const aspect = aspectDrawn(art);
  const h = fittingH(l, props.at.w, aspect);
  const column: CSSProperties = { display: "flex", flexDirection: "column", alignItems: "stretch" };
  return (
    <div data-offer={art} style={{ position: "absolute", left: props.at.x, width: props.at.w, bottom: 2, minHeight: `calc(100% - ${2 + l.deck - h}px)`, pointerEvents: "none", ...column }}>
      <ActionButton actionKey={f.key} tip={tip} moveOn="relic" className="found" attrs={{ "data-at-once": "" }} style={{ ...column, width: "100%", flex: "1 0 auto", minWidth: 0, gap: 0, padding: 0, border: "none", background: "transparent", boxShadow: "none", textTransform: "none", whiteSpace: "normal", pointerEvents: "auto" }}>
        <span aria-hidden="true" style={{ position: "relative", display: "block", flex: "1 1 0", minHeight: 0, maxHeight: h + l.side - l.deck }}>
          <span data-stood={art} style={{ position: "absolute", left: (props.at.w - h * aspect) / 2, bottom: l.side - l.deck, width: h * aspect, height: h }}>
            <Filled art={art} />
          </span>
        </span>
        <span className="ticket" style={{ position: "relative", flex: "none", boxSizing: "border-box", padding: `${t.pad - 2}px ${t.pad}px`, borderRadius: 8, border: "2px solid var(--game-ink-plum)", background: "var(--paper)", color: "var(--on-paper)", textAlign: "center" }}>
          <span className="display" style={{ fontSize: ticketName(f.name, props.at.w, props.phone), lineHeight: 1.2 }}>
            {f.name}
          </span>
          {/* Read aloud, the name and what it does are two sentences, as the shell's own offer has them (ui/Offer.tsx). */}
          <span style={UNSEEN}>: </span>
          <span data-words="rules" style={{ display: "block", marginTop: 3, fontFamily: "var(--font-body)", letterSpacing: 0, fontSize: t.px, lineHeight: 1.3 }}>
            <RulesText text={f.text} size={t.px} tips={true} />
          </span>
        </span>
      </ActionButton>
    </div>
  );
}
