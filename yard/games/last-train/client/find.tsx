// Where fittings are found (a Find's, a hard fight's, a boss's): the act's place with the run's own train waiting on its
// line, and nearer, on a siding, a carriage somebody left with the fittings standing on it. Each has a ticket hung on the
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
import type { DrawnTrain } from "./road.tsx";
import { ART } from "./shape.tsx";
import { Filled, Front, PLACE, RAIL, aspectDrawn, findStaging } from "./staged.tsx";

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
/** The tallest a fitting stands, of the area's height, the widest, of its ticket's width, the air it keeps under the line, and the px it stands at least, before the line where the ground is that low. */
const STAND = { tall: 0.28, wide: 0.8, air: 8, least: 44 } as const;
/** The train on the line behind: its engine's height, of the picture's. */
const TRAIN = { most: 0.17, least: 0.07 } as const;
/** Who found them, on the ground before the carriage: his height of the carriage's, and the least of it worth standing him at. */
const FINDER = { art: "stoker", tall: 1.3, least: 0.85 } as const;

export type FindLayout = {
  /** Where the picture is cut, of what the window leaves over (staged.tsx `Staging.low`), and its height. */
  readonly low: number;
  readonly pictureH: number;
  /** The train on the line: its engine's height, of the picture's, and the part of the picture's width the area shows. */
  readonly train: { readonly h: number; readonly x: number; readonly w: number };
  readonly carriage: Rect;
  /** The siding's track under it. */
  readonly siding: Rect;
  /** A fitting's place each: its ticket's sides; `deck`, where its foot stands; `side`, its ticket's top; `stand`, the tallest it is drawn. */
  readonly things: readonly { readonly x: number; readonly w: number }[];
  readonly deck: number;
  readonly side: number;
  readonly stand: number;
  /** Who found them, where the ground before the carriage has the room. */
  readonly finder: Rect | null;
};

/**
 * The page's parts in an area `w` by `h` whose picture spreads `bleed` past its sides, `n` fittings, `head` px kept clear
 * at the top for the page's words. `aside`: what the right side keeps for the way on beside the carriage: the carriage
 * stands in the middle where that leaves the room, else as far left as it must. `spread`: how much further right the
 * picture goes, under a column that is no part of the area.
 */
export function findLayout(a: { readonly w: number; readonly h: number; readonly bleed?: number; readonly spread?: number; readonly n: number; readonly head: number; readonly aside?: number; readonly phone: boolean }): FindLayout {
  const t = ticketOf(a.phone);
  const n = Math.max(1, a.n);
  const bleed = a.bleed ?? 0;
  const aside = a.aside ?? 0;
  const wide = a.w + (a.spread ?? 0) + 2 * bleed;
  const pictureH = Math.max(wide / PLACE, a.h);
  const pictureW = pictureH * PLACE;
  const over = pictureH - a.h;
  const band = BAND * NEARER * pictureH;
  const room = a.w - aside - 2 * GAP;
  const w = Math.min(Math.max(t.w, t.of * a.w), Math.floor((room * DECK.w - (n - 1) * GAP) / n));
  const deckW = n * w + (n - 1) * GAP;
  const long = deckW / DECK.w;
  const tall = long / aspectDrawn(ART.empty);
  const foot = a.h - FOOT - band;
  const carriage: Rect = { x: Math.max(GAP, Math.min((a.w - long) / 2, a.w - aside - GAP - long)), y: foot - tall, w: long, h: tall };
  const deck = carriage.y + DECK.y * tall;
  // The line as high as the words over it let the train stand under them.
  const want = a.head + TRAIN.most * pictureH;
  const low = over < 1 ? 0 : Math.max(0, Math.min(1, (RAIL * pictureH - want) / over));
  const rail = RAIL * pictureH - low * over;
  // The picture is cut evenly from both its sides (`findStaging`), and the area is what is left of the column.
  const left = (pictureW - wide) / 2 + bleed;
  const x0 = carriage.x + (long - deckW) / 2;
  const before = Math.min(FINDER.tall * tall, (carriage.x - 2 * GAP) / aspectDrawn(FINDER.art));
  const finderW = before * aspectDrawn(FINDER.art);
  return {
    low,
    pictureH,
    train: { h: Math.max(TRAIN.least, Math.min(TRAIN.most, (rail - a.head) / pictureH)), x: left / pictureW, w: a.w / pictureW },
    carriage,
    siding: { x: -bleed, y: foot, w: wide, h: band },
    things: Array.from({ length: n }, (_, i) => ({ x: x0 + i * (w + GAP), w })),
    deck,
    side: carriage.y + DECK.side * tall,
    stand: Math.max(STAND.least, Math.min(STAND.tall * a.h, deck - rail - band - STAND.air)),
    finder: before < FINDER.least * tall ? null : { x: carriage.x - GAP - finderW, y: foot - before, w: finderW, h: before },
  };
}

/**
 * How tall a fitting of that `aspect` stands on the deck over a ticket `w` wide: a wide one shorter, so all of them are
 * drawn at about one size. Regression (a player's look, 2026-12-22): at one height an Ash Pan was three Spark Arrestors wide.
 */
export const fittingH = (l: Pick<FindLayout, "stand">, w: number, aspect: number): number => Math.min(l.stand / Math.max(1, Math.sqrt(aspect)), (w * STAND.wide) / aspect);

export type Found = { readonly relic: string; readonly name: string; readonly text: string; readonly key: ActionKey | null; readonly take: { readonly title: string; readonly line: string } };

/** The place, its siding and the fittings on it, filling the area it stands in (`findLayout`, of that area); `finder`: who says so is there too. */
export function FindPlace(props: { readonly l: FindLayout; readonly picture: string; readonly train: DrawnTrain; readonly found: readonly Found[]; readonly finder: boolean; readonly phone: boolean }) {
  const { l } = props;
  const near = l.pictureH * NEARER;
  return (
    <>
      <div style={{ position: "absolute", left: l.siding.x, width: l.siding.w, top: 0, bottom: 0 }}>
        <Front s={findStaging(props.picture, props.train, l.low, l.train)} />
      </div>
      {/* The siding: the place's own track, nearer. */}
      <div aria-hidden="true" style={{ ...at(l.siding), overflow: "hidden" }}>
        <span style={{ position: "absolute", left: 0, top: -RAIL * near, width: near * PLACE, height: near }}>
          <Art artKey={props.picture} w={400} h={400} fit="fill" alt="" />
        </span>
      </div>
      <div aria-hidden="true" data-stood={ART.empty} style={at(l.carriage)}>
        <Filled art={ART.empty} />
      </div>
      {props.finder && l.finder !== null && (
        <div aria-hidden="true" data-stood={FINDER.art} style={at(l.finder)}>
          <Filled art={FINDER.art} />
        </div>
      )}
      <style>{CSS}</style>
      <div data-region="options">
        {props.found.map((f, i) => (
          <Thing key={f.relic} f={f} l={l} at={l.things[i]!} phone={props.phone} />
        ))}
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
 * takes it. A ticket with more words than the side has room for goes up over the deck, its fitting with it.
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
    <div data-offer={art} style={{ position: "absolute", left: props.at.x, width: props.at.w, top: l.deck - h, bottom: 2, pointerEvents: "none", ...column }}>
      <ActionButton actionKey={f.key} tip={tip} moveOn="relic" className="found" style={{ ...column, width: "100%", minHeight: 0, minWidth: 0, gap: 0, padding: 0, border: "none", background: "transparent", boxShadow: "none", textTransform: "none", whiteSpace: "normal", pointerEvents: "auto" }}>
        <span aria-hidden="true" style={{ position: "relative", display: "block", flex: `0 1 ${h + l.side - l.deck}px`, minHeight: 0 }}>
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
