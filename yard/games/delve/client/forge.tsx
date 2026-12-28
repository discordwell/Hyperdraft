// The forge between fights, a list of cards (listed.tsx): each says what it does today run together with what one level more
// makes of it, and the one pointed at stands large beside the list as it is and as it would be. A press takes one up that
// costs ore, and its price is then the button that raises it. Which raises there are, and
// what each costs, views.tsx reads from the course.

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import type { CardView, Observation } from "../../../packages/core/src/index.ts";
import { useDesignBox, useForm } from "../../../packages/shell/src/app/box.ts";
import type { Size } from "../../../packages/shell/src/game.ts";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { listArrows, useTaken } from "../../../packages/shell/src/ui/CardList.tsx";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { Glyph, useGlyphTitle } from "../../../packages/shell/src/ui/Glyph.tsx";
import { ScrollMore } from "../../../packages/shell/src/ui/ScrollMore.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { OreCount, metalName } from "./bar.tsx";
import { BOARD, BOARD_ROUND } from "./blocks.ts";
import { frameCell, usePixels } from "./card.tsx";
import { overBelt } from "./frame/room.ts";
import { FORGED_W, Forged, PaneFace, paneFace } from "./bunk.tsx";
import { LISTED, LOW, STRIP, Strip, changed, markedNew, stripPic, useListed } from "./listed.tsx";
import type { Say } from "./listed.tsx";
import { useStirs } from "./keeps.tsx";
import { useFilms, usePace } from "./lively.ts";
import { Peekable, nextFace } from "./peek.tsx";
import { lineW, wrap } from "./phone/rect.tsx";
import { Raising, StruckSheet, struck } from "./raise.tsx";
import type { Stone } from "./raise.tsx";
import { sharesOf } from "./reads.ts";
import type { DelveObs, Raised } from "./shape.tsx";
import { SHELF, onPlank, shelved } from "./shelves.ts";
import { cardFrame } from "./skin.tsx";
import { faceOf, firesAtMetal } from "./table.tsx";
import { CARD, CARD_BUTTON, FREE, OTHERS_CLEAR, TOP_TIER, forgeLists, forgePrices, forgeStands, forgeWords, goUpWith, offerWords } from "./views.tsx";
import type { ForgeOffer, ForgeRaise, ForgeStand, ForgeTile, OrePrice } from "./views.tsx";
import { largeOf } from "./wide.ts";
import { widthOf } from "./plays.ts";

/** How wide a card of the forge is on a desk, beside the act's map and on a won fight's ledge, and the gap between two, in px. */
export const FORGE_W = 310;
const GAP = SHELF;
/** The room between the page's edge and a pane that stands at it. */
const EDGE = 4;
/** What a pane takes across beside its two faces and the hammer between them. */
const PANE_ROUND = 50;

/** How a page lays the forge's cards out: in columns of cards `w` wide, scrolling past `maxH`; `narrow`, a phone's column, each card's words under its picture; or a phone's one row `row` tall that shows `room` of itself, each card as wide as its words need in two lines, and never wider than that. */
export type ForgeLay = { readonly cols: number; readonly w: number; readonly maxH?: number; readonly narrow?: true; /** How many times as large as normal their letters are, where the page has only so much room for them (`onLedge`). */ readonly by?: number } | { readonly row: number; readonly room: number };

/** A raise, open or short of ore, as the list draws it. */
type Offered = ForgeOffer | ForgeRaise;

/** What a card of the row says: today's words run into the next level's, or, raised here, what it said and what it says now. */
function saysOf(t: ForgeStand, o: Observation): readonly Say[] {
  if ("made" in t) return changed(faceOf({ ...t.made, tier: t.from }, t.made.uid, o).face, faceOf(t.made, t.made.uid, o).face);
  const offer: Offered = "open" in t ? t.open : t.short;
  return offer.card === null ? [] : changed(faceOf(offer.card, offer.card.uid, o).face, raisedFace(offer, o).face);
}
const raisedFace = (offer: Offered, o: Observation) => {
  const c = offer.card!;
  return nextFace(c, c.uid as unknown as number, o, { tier: offer.to, text: offer.hub.gives ?? "" }) ?? faceOf(c, c.uid, o);
};
const nameOf = (t: ForgeStand): string => ("made" in t ? t.made.name : ("open" in t ? t.open.card?.name : t.short.card.name) ?? "");
/** How many cards it raises, or raised (views.tsx `goUpWith`). */
const manyOf = (t: ForgeStand, o: Observation): number => ("made" in t ? goUpWith(o, t.made) : "open" in t ? t.open.many : t.short.many);
/** Its name with that beside it, as its head stands. */
const headOf = (name: string, many: number): string => (many > 1 ? `${name} ×${many}` : name);
const tierOf = (t: ForgeStand): number => ("made" in t ? t.made.tier : ("open" in t ? t.open.card?.tier : t.short.card.tier) ?? 1);
/** The room a card's level and price take beside its name, one price or more. */
const TAKES_W = 96;
const textOf = (says: readonly Say[]): string => says.map((s) => s.words).join(" ");

/** The room a card's level and `ways` prices take beside its name and its pluses in a phone's row, and the names of both marks where Names is on. */
const lowTakesW = (ways: number, labels: boolean): number => 66 + 27 * Math.max(1, ways) + (labels ? 76 : 0);
/** The sizes a card's words are tried at in a phone's row, the largest first. */
const LOW_WORDS = [LOW.words, 13.5, 13, 12.5, 12] as const;
/**
 * A card in a phone's one row, which shows `room` px of itself: how wide it stands, and the size of its words, the largest
 * whose two lines it has room for there. Regression (a run played by finger at 667 by 331, 2026-12-24): each card stood as
 * wide as its words in one line, so a Chisel's or a Turf Wall's was wider than the row and its last words and its price
 * were in sight at no time. Words too long for two lines at the smallest size (Throw It a Bone at 667 by 331) leave out
 * what the raise does not change, a sentence at a time (`shorter`).
 */
export function inRow(says: readonly Say[], name: string, ways: number, room: number, labels = false): { readonly w: number; readonly words: number; readonly says: readonly Say[] } {
  // A number and the one it becomes stand as one word, "8→12", and the new one has a mark round it.
  const text = says.map((s, i) => (s.is === "raised" && says[i - 1]?.is === "today" ? `→${s.words.trimStart()}` : s.words)).join(""), marks = 4 * says.filter((s) => s.is === "raised").length;
  const round = LOW.pic + STRIP.round + marks, head = lineW(name, LOW.name, "display") + lowTakesW(ways, labels) + LOW.pic + STRIP.round;
  let w = 0, words: number = LOW.words;
  for (words of LOW_WORDS) {
    w = lineW(text, words) / 2;
    while (wrap(text, words, w).lines > 2) w += 4;
    if (w + round <= room) break;
  }
  const short = w + round <= room ? null : shorter(says);
  return short === null ? { w: Math.min(room, Math.ceil(Math.max(w + round, head))), words, says } : inRow(short, name, ways, room, labels);
}
/** The words without their last sentence, or else without their first, where the raise changes nothing in it; null where it changes something in both. */
function shorter(says: readonly Say[]): readonly Say[] | null {
  for (const [i, sentence] of [[says.length - 1, /(?<=\.)\s+[^.]+\.$/], [0, /^[^.]+\.\s+(?=[A-Z])/]] as const) {
    const s = says[i];
    if (s?.is === "both" && !s.strong && sentence.test(s.words)) return says.with(i, { ...s, words: s.words.replace(sentence, "") });
  }
  return null;
}

/** The least room the ledge keeps for a row, a card's name over three lines: as many rows stand at one height on every page after a fight, whatever their cards say. */
const LEDGE_ROW = 95;

/** The forge's cards on the ledge of a won fight, `room` wide: their columns, as even as they go, and about how tall their rows stand. What a raise made on this page adds does not count, so the ledge stays where it was. `by`: how many times as large as normal their letters stand for a player who has the text `larger`: so many, or as many as keep them within `most` px. */
export function onLedge(o: DelveObs, tiles: readonly ForgeTile[], raised: Raised | null, room: number, larger: number, most: number): { readonly cols: number; readonly w: number; readonly h: number; readonly by: number } {
  const stands = forgeStands(o, tiles, raised?.places), first = stands.slice(0, raised?.opened ?? stands.length);
  const fit = Math.max(1, Math.floor((room + GAP) / (FORGE_W + GAP))), cols = Math.max(1, Math.ceil(first.length / Math.max(1, Math.ceil(first.length / fit))));
  const inner = FORGE_W - STRIP.pic - STRIP.round;
  const says = first.map((t) => [headOf(nameOf(t), manyOf(t, o.inner)), textOf(saysOf(t, o.inner))] as const);
  const high = (by: number): number => {
    const px = STRIP.desk * by, tall = says.map(([name, text]) => Math.max(14 + (LEDGE_ROW - 14) * by, 14 + 20 * by * (lineW(name, px, "display") + TAKES_W * by > inner ? 2 : 1) + 20.2 * by * wrap(text, px, inner).lines));
    const rows = Array.from({ length: Math.ceil(tall.length / cols) }, (_, i) => Math.max(...tall.slice(i * cols, (i + 1) * cols)));
    return Math.ceil(rows.reduce((a, h) => a + h + GAP, 0) - GAP + 4);
  };
  const by = sharesOf(larger).find((x) => x === 1 || high(x) <= most)!;
  return { cols, w: FORGE_W, h: high(by), by };
}

/** A glyph beside a forge card's name, its own name after it with Names on, as a card face's glyphs take theirs. */
function TileGlyph(props: { readonly name: string; readonly size: number; readonly labels: boolean; readonly children?: ReactNode }) {
  const title = useGlyphTitle(props.name);
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
      {props.children ?? <Glyph name={props.name} size={props.size} />}
      {props.labels && (
        <span className="small" data-label-of={props.name} style={{ whiteSpace: "nowrap" }}>
          {title}
        </span>
      )}
    </span>
  );
}

/**
 * Beside a card's name, the level it fires at and the one it will, as its raised face says it, and the ore that takes.
 * Regression (a fresh player, 2026-12-23): of two Twin Cairns, one at 2 and one at 3, a tile said only what each would be,
 * so which was which took a hover. Every ore that may pay stands there, so the price does not change as more is dug; the one
 * it takes now stands out.
 */
function Takes(props: { /** It was raised on this page. */ readonly anew?: boolean | undefined; readonly now: number; readonly fires: number; readonly top: boolean; readonly ways: readonly (OrePrice & { readonly paid: boolean })[]; readonly price: string; readonly named: boolean; readonly narrow: boolean }) {
  // With Names on, the first card names its level and ore marks; the rest draw them bare (G2 r2, looker-screen 11).
  const labels = useSnap().shell.settings.labels && props.named;
  // A phone's column has a line for the level and one for its prices.
  const px = props.narrow ? 14 : 16;
  return (
    <span style={{ display: "inline-flex", flexWrap: "wrap", alignItems: "center", gap: "1px 8px" }}>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }} {...(props.top ? { "data-top-tier": "" } : {})}>
        <TileGlyph name="tier" size={px} labels={labels} />
        <span data-tile-tier={`${props.now}-${props.fires}`} style={{ whiteSpace: "nowrap" }}>
          <span {...(props.anew === true ? { "data-new-tier": "" } : {})}>{props.now}</span>
          <span aria-hidden="true" style={{ margin: "0 1px", fontFamily: "var(--font-body)" }}>→</span>
          {props.fires}
        </span>
      </span>
      {props.ways.length === 0 ? (
        <span className="small">{props.price}</span>
      ) : (
        <TileGlyph name="ore" size={px} labels={labels}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: props.narrow ? 4 : 6 }}>
            {props.ways.map((w) => (
              <span key={w.metal} data-tile-ore={`${w.metal}:${w.n}`} style={{ display: "inline-flex", alignItems: "center", gap: 2, ...(w.paid ? {} : { opacity: 0.5 }) }}>
                <OreCount metal={w.metal} n={w.n} size={px} />
              </span>
            ))}
          </span>
        </TileGlyph>
      )}
    </span>
  );
}

/** What a list gives each of its cards: how it is laid out, how many it raises, and the observation it is read against. */
type Placed = { /** It was raised on this page, and can go up again. */ readonly anew?: boolean; readonly o: Observation; readonly many: number; readonly says: readonly Say[]; readonly named: boolean; readonly w: number; readonly h: number; readonly narrow: boolean; readonly low?: number; readonly by?: number | undefined };
/** A card in the metal it is made of; a raise to the top of the ladder in that metal's. */
const inMetal = (c: CardView, to: number): CSSProperties => (to === TOP_TIER ? cardFrame(TOP_TIER) : {});
/** The edge of one raised on this page. */
const ANEW: CSSProperties = { borderColor: "var(--focus)" };

/** The ores a raise may take, and the one it takes now. For nothing it takes 0 of the ore it goes to (2026-12-23: "no ore" beside each of eight cards read as "you have none", the one time she may press them all). */
const waysOf = (offer: ForgeOffer) => (offer.hub.price === FREE ? [{ metal: offer.to, n: 0, paid: true }] : (offer.ways ?? (offer.ore === null ? [] : [offer.ore])).map((w) => ({ ...w, paid: w.metal === offer.ore?.metal })));
const takesOf = (offer: ForgeOffer, c: CardView, props: Placed) => <Takes anew={props.anew} now={firesAtMetal(c.card, c.tier, props.o)} fires={offer.fires} top={offer.to === TOP_TIER} ways={waysOf(offer)} price={offer.hub.price} named={props.named} narrow={props.narrow || props.low !== undefined} />;

/** How much wider a card of a phone's one row stands once it is taken up: its button has that room, and hides none of its words. */
const KEY_W = 104, KEY_ALL_W = 148;
/**
 * The button that pays for the card taken up, where its price stands. As asked, 2026-12-24: "only that button ... pays", in
 * place of the press on the card itself.
 */
function RaiseKey(props: Placed & { readonly offer: ForgeOffer }) {
  const { offer } = props, c = offer.card!, small = props.narrow || props.low !== undefined, at = useRef<HTMLSpanElement>(null);
  useEffect(() => void at.current?.querySelector?.("button")?.scrollIntoView?.({ block: "nearest", inline: "nearest" }), []);
  const key = (style: CSSProperties) => (
    <ActionButton pays actionKey={offer.key} control="raise" tip={null} style={{ position: "absolute", zIndex: 2, visibility: "visible", pointerEvents: "auto", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6, minHeight: small ? PHONE.tap : 30, padding: "0 10px", whiteSpace: "nowrap", fontSize: small ? 14 : "var(--fs-md)", ...style }}>
      <span className="display" style={props.narrow ? { fontSize: 13, lineHeight: 1 } : {}}>{props.many > 1 ? (props.narrow ? `All ${props.many}` : `Raise all ${props.many}`) : "Raise"}</span>
      {offer.ore === null && offer.hub.price !== FREE ? offer.hub.price : <OreCount metal={offer.ore?.metal ?? offer.to} n={offer.ore?.n ?? 0} size={small ? 16 : 18} />}
    </ActionButton>
  );
  // In a phone's column over the picture, its word over its price as every key there has it: the name and the words stay to be read.
  // On a desk over the price itself: the same card again, with nothing to be seen of it but the button. It ends with the price's own line, over none of what the card does.
  return (
    <span ref={at} style={{ position: "absolute", inset: 0, pointerEvents: "none", ...(small ? {} : { visibility: "hidden" }) }}>
      {small ? key(props.narrow ? { left: -2, top: -2, width: stripPic(true).w + 8, minHeight: Math.max(PHONE.tap, stripPic(true).h + 4), flexDirection: "column", gap: 1, padding: 0 } : { right: 6, top: "50%", translate: "0 -50%" }) : (
        <Strip card={c} o={props.o} says={props.says} goUp={props.many} by={props.by} aside={<span style={{ position: "relative", display: "inline-flex" }}>{takesOf(offer, c, props)}{key({ right: 0, bottom: -1 })}</span>} />
      )}
    </span>
  );
}

/**
 * One offer: a press takes it up. Its raised face is its peek. Regression (a player, 2026-12-28): one owed for nothing (views.tsx `FREE`) was raised by
 * that press, meant as a look at it, and the raise was gone.
 */
function ForgeButton(props: Placed & { readonly offer: ForgeOffer }) {
  const { offer, o } = props;
  const c = offer.card, words = offerWords(offer), tip = useListed(words);
  if (c === null)
    return (
      <ActionButton pays actionKey={offer.key} tip={tip}>
        {offer.hub.name}
      </ActionButton>
    );
  return (
    <Peekable card={c} uid={c.uid as unknown as number} o={o} w={props.w} h={props.h} grows face={CARD} note={words}>
      <ActionButton goods actionKey={offer.key} tip={tip} label={`${words.title}. ${words.line}${words.reads}`} style={{ ...CARD_BUTTON, display: "block", width: "100%", height: "100%" }}>
        <Strip card={c} o={o} says={props.says} goUp={props.many} narrow={props.narrow} low={props.low} by={props.by} style={{ ...inMetal(c, offer.to), ...(props.anew === true ? ANEW : {}) }} aside={takesOf(offer, c, props)} />
      </ActionButton>
    </Peekable>
  );
}

/** What a raise short of ore lacks, in words. */
const lacksOf = ({ ways }: ForgeRaise): string => (ways.length === 0 ? "" : `You need ${ways.map((w) => `${w.n - w.held} more ${metalName(w.metal)} ore`).join(" or ")} for it. `);

/**
 * A raise the ore held does not reach: drawn greyed and as no control, its words as plain as the others' (screens.json,
 * Crafting table: "greys out what is short of material, says what is missing"), its raised face its peek.
 */
function ShortTile(props: Placed & { readonly raise: ForgeRaise }) {
  const { raise, o } = props;
  const c = raise.card, words = offerWords(raise), lacks = lacksOf(raise);
  const said = { title: words.title, line: `${lacks}${words.line}` };
  const tip = useListed(said);
  return (
    <Peekable card={c} uid={c.uid as unknown as number} o={o} w={props.w} h={props.h} grows face={CARD} note={said}>
      <span {...tip} role="img" aria-label={`${said.title}. ${said.line}${words.reads}`} data-raise-short={c.uid} data-list-card="" style={{ display: "block", height: "100%" }}>
        <Strip card={c} o={o} says={props.says} goUp={props.many} narrow={props.narrow} low={props.low} by={props.by} dim={props.anew !== true} style={{ ...inMetal(c, raise.to), borderStyle: "dashed", ...(props.anew === true ? ANEW : {}) }} aside={<Takes anew={props.anew} now={firesAtMetal(c.card, c.tier, o)} fires={raise.fires} top={raise.to === TOP_TIER} ways={raise.ways.map((w) => ({ ...w, paid: true }))} price={raise.hub.price} named={props.named} narrow={props.narrow || props.low !== undefined} />} />
      </span>
    </Peekable>
  );
}

/** The card the forge just raised, in its place in the list: what it says now, with the level it stands at, in the room it took before. */
function RaisedTile(props: Placed & { readonly card: CardView; readonly from: number; /** What the card the last blow fell on answers with (raise.tsx `struck`). */ readonly attrs: Readonly<Record<string, string>>; readonly style: CSSProperties }) {
  const { card: c, o } = props, f = faceOf(c, c.uid, o), fires = firesAtMetal(c.card, c.tier, o);
  const said = props.many > 1 ? { title: `${props.many} copies of ${c.name}, raised to level ${c.tier}`, line: "They stay raised for the rest of the run." } : { title: `${c.name}, raised to level ${c.tier}`, line: "It stays raised for the rest of the run." };
  const tip = useListed(said), over: CSSProperties = { gridArea: "1/1" };
  return (
    <Peekable card={c} uid={c.uid as unknown as number} o={o} w={props.w} h={props.h} grows face={CARD}>
      <span {...tip} role="img" aria-label={`${said.title}. ${said.line} It reads now: ${f.said.line}`} data-raised={c.uid} data-list-card="" {...props.attrs} style={{ display: "block", height: "100%", ...props.style }}>
        <Strip
          card={c}
          o={o}
          says={props.says}
          goUp={props.many}
          done
          narrow={props.narrow}
          low={props.low}
          by={props.by}
          style={{ borderStyle: "dashed", ...ANEW }}
          aside={
            <span style={{ display: "grid", justifyItems: props.narrow ? "start" : "end" }}>
              <span aria-hidden="true" style={{ ...over, visibility: "hidden" }}><Takes now={props.from} fires={fires} top={false} ways={[{ metal: c.tier, n: 0, paid: true }]} price="" named={false} narrow={props.narrow || props.low !== undefined} /></span>
              <span style={{ ...over, display: "inline-flex", alignItems: "center", gap: 3 }}>
                <Glyph name="tier" size={props.narrow ? 14 : 16} />
                <span data-new-tier="">{fires}</span>
              </span>
            </span>
          }
        />
      </span>
    </Peekable>
  );
}

/** The two faces of a pane that may be `wide` px across: as large as beside any list (bunk.tsx `paneFace`), or as it has room for, and no smaller than a listed card. */
function faceWithin(full: Size, wide: number): Size {
  const w = Math.max(LISTED.w, Math.min(full.w, Math.floor((wide - FORGED_W - PANE_ROUND) / 2)));
  return { w, h: Math.round((w * LISTED.h) / LISTED.w) };
}

/** How many blocks the card of an offer takes. */
const blocksOf = ({ card }: Offered): number => (card === null ? 1 : widthOf(card.card));

/** The card pointed at, large, as it is and as the forge would make it with what is new on it marked, and what that costs under them. */
function Raises(props: { readonly offer: Offered; readonly o: Observation; readonly size: Size; readonly style: CSSProperties }) {
  const { offer, o, size } = props, c = offer.card;
  if (c === null) return null;
  const is = faceOf(c, c.uid, o), lacks = "key" in offer ? "" : lacksOf(offer);
  return (
    <div data-forge-pane={c.uid} aria-hidden="true" className="col" style={{ position: "absolute", zIndex: 5, pointerEvents: "none", ...BOARD, padding: 14, gap: 10, alignItems: "center", ...props.style }}>
      <div className="row" style={{ flexWrap: "nowrap" }}>
        <PaneFace faced={is} tier={c.tier} size={size} />
        <Forged style={{ width: FORGED_W, height: size.h }} />
        <PaneFace faced={markedNew(raisedFace(offer, o), is)} tier={offer.to} size={size} />
      </div>
      <span data-words="rules" style={{ maxWidth: 2 * size.w + FORGED_W, fontSize: "var(--fs-md)", lineHeight: 1.3, textAlign: "center", textWrap: "balance" }}>
        {`${lacks}${offerWords(offer).line}`}
      </span>
    </div>
  );
}

/** The forge's mark, and while the ore pays for no raise what one takes; the rest is said where it is pointed at (2026-12-23, as asked: on the page a sign and its number, no sentence beside it). */
function ForgeHead({ o, tiles, lists }: { readonly o: DelveObs; readonly tiles: readonly ForgeTile[]; readonly lists: boolean }) {
  const line = forgeWords(o, tiles), tip = useTip({ title: "The forge", line }), labels = useSnap().shell.settings.labels, px = usePixels(), phone = useForm() === "phone";
  // Act 3 has three prices, and a phone's column room for them only so small. Regression (a player by finger, 2026-12-28): the board ended behind the third ore, its number gone.
  const prices = lists ? [] : forgePrices(o), many = phone && prices.length > 2, size = many ? 15 : 20;
  return (
    <span {...tip} role="img" aria-label={`The forge. ${line}`} data-forge-head="" className="row" style={{ display: "inline-flex", alignItems: "center", gap: many ? 5 : 8, ...onPlank(frameCell(px, phone)) }}>
      <Glyph name="forge" size={many ? 24 : 30} />
      {prices.map((p, i) => (
        <TileGlyph key={p.metal} name="ore" size={size} labels={labels && i === 0 && !many}>
          <span className="display" data-forge-price={`${p.metal}:${p.n}`} style={{ display: "inline-flex", alignItems: "center", gap: many ? 2 : 3, fontSize: many ? 14 : "var(--fs-md)" }}>
            <OreCount metal={p.metal} n={p.n} size={size} />
          </span>
        </TileGlyph>
      ))}
    </span>
  );
}

/** The light round the card taken up. */
const UP: CSSProperties = { zIndex: 1, borderRadius: 8, outline: "4px solid var(--game-lit)", outlineOffset: -2 };

/**
 * The forge (the course's act between fights): its mark, and each raise a card of a list, the cards raised on this page in
 * their places (views.tsx `forgeStands`), laid out as the page says (`lay`), so no card moves as one is raised. `pane`: where
 * the one pointed at stands large, beside the list, or over it from the page's left edge `upTo` where the cards a fight offers begin, whose words it leaves in sight. It stays while it shows a raise, though no offer is left.
 */
export function Forge(props: { readonly tiles: readonly ForgeTile[]; readonly raised: Raised | null; readonly o: DelveObs; readonly lay: ForgeLay; readonly pane?: "left" | { readonly upTo: number }; readonly onPlate?: boolean; /** Its cards alone, in a room that needs no word for them (slabs.tsx). */ readonly bare?: boolean; /** Its top and its middle on the page, where it stands apart from the column. */ readonly at?: { readonly top: number; readonly mid: number }; /** Where Wren strikes what is raised, on a page with her at the stone. */ readonly stone?: Stone | null }) {
  const { raised, lay, o, pane } = props, pace = usePace(), films = useFilms(), box = useDesignBox(), { labels } = useSnap().shell.settings;
  const page = box?.size ?? { w: 1024, h: 768 }, large = paneFace(overBelt(page, "desk"));
  const stands = forgeStands(o, props.tiles, raised?.places);
  const list = useRef<HTMLDivElement>(null);
  useStirs();
  const [over, setOver] = useState<number | null>(null);
  const lists = forgeLists(props.tiles, raised);
  // The raise under way: its card is still on offer on the page as it is drawn, at the tier it goes to.
  const raising = stands.flatMap((s) => ("open" in s ? [s.open] : [])).find((f) => raised !== null && f.to === raised.tier && (f.card?.uid as unknown) === raised.uid);
  const row = "row" in lay, narrow = !row && lay.narrow === true;
  const taken = useTaken(o), upAt = stands.findIndex((s) => "open" in s && s.open.key === taken.up), shows = upAt >= 0 ? upAt : over;
  const pointed = pane === undefined || raising !== undefined || shows === null ? null : (stands[shows] ?? null);
  const shown: Offered | null = pointed === null || "made" in pointed ? null : "open" in pointed ? pointed.open : pointed.short;
  const placed = (t: ForgeStand, i: number): Placed => {
    const says = saysOf(t, o.inner), named = i === 0, many = manyOf(t, o.inner);
    const anew = t.from !== undefined;
    if (!row) return { anew, o: o.inner, many, says, named, w: lay.w, h: STRIP.least, narrow, by: lay.by };
    const { w, words, says: said } = inRow(says, headOf(`${nameOf(t)}${"+".repeat(tierOf(t) - 1)}`, many), "made" in t ? 1 : "open" in t ? (t.open.ways?.length ?? 1) : t.short.ways.length, lay.room, named && labels);
    return { anew, o: o.inner, many, says: said, named, w: w + (i === upAt ? (many > 1 ? KEY_ALL_W : KEY_W) : 0), h: lay.row, narrow, low: words };
  };
  const places = stands.map(placed);
  // A phone's one row stands on its ledge and has no room under it for a shelf.
  const shelves = row ? null : shelved(lay.cols, narrow);
  const grid: CSSProperties = row
    ? { gridAutoFlow: "column", gridTemplateColumns: places.map((p) => `${p.w}px`).join(" "), gridTemplateRows: `${lay.row}px` }
    : { gridTemplateColumns: `repeat(${lay.cols}, ${lay.w}px)`, gridAutoRows: "max-content", ...(lay.maxH === undefined ? {} : { overflowY: "auto", overflowX: "hidden" }) };
  return (
    <div data-region="forge" {...(props.onPlate === true ? OTHERS_CLEAR : {})} className="col" style={{ position: "relative", ...(props.onPlate === true ? BOARD_ROUND : {}), gap: GAP, alignItems: "center", flex: "none", ...(props.at === undefined ? {} : { position: "absolute", top: props.at.top, left: props.at.mid, transform: "translateX(-50%)" }) }}>
      {props.bare !== true && <ForgeHead o={o} tiles={props.tiles} lists={lists} />}
      <StruckSheet />
      {raised !== null && raising?.card != null && pace > 0 && (
        <Raising raised={raised} card={raising.card} to={{ tier: raising.to, text: raising.hub.gives ?? "" }} o={o} stone={props.stone ?? null} tile={() => list.current?.children[stands.findIndex((s) => "open" in s && s.open === raising)]} />
      )}
      {lists && <div data-forge-tiles={stands.length} className="col" style={{ gap: 0, ...(row || lay.maxH === undefined ? {} : { maxHeight: lay.maxH + SHELF }) }}>
        <div ref={list} {...shelves?.attrs} onKeyDown={listArrows} onPointerLeave={() => setOver(null)} onBlur={() => setOver(null)} style={{ display: "grid", gap: GAP, flex: "0 1 auto", minHeight: 0, alignContent: "start", padding: 2, ...shelves?.style, ...grid }}>
          {stands.map((t, i) => {
            const key = "made" in t ? `raised:${t.made.uid}:${t.from}` : "open" in t ? t.open.key : `short:${t.short.card.uid}`, at = places[i]!;
            const costs = "open" in t && t.open.card !== null, up = i === upAt, uid = "made" in t ? t.made.uid : "open" in t ? t.open.card?.uid : t.short.card.uid;
            const blow = struck(films && t.from !== undefined && raised?.uid === (uid as unknown as number), pace), anew = "made" in t ? {} : { ...blow.attrs };
            return (
              <div key={key} data-list-card="" onPointerEnter={() => setOver(i)} onFocus={() => setOver(i)} {...(costs ? taken.on(t.open.key) : {})} {...anew} style={{ position: "relative", minWidth: 0, ...blow.style, ...(up ? UP : {}) }}>
                {"made" in t ? (
                  <RaisedTile {...at} card={t.made} from={t.from} {...blow} />
                ) : "open" in t ? (
                  <ForgeButton {...at} offer={t.open} />
                ) : (
                  <ShortTile {...at} raise={t.short} />
                )}
                {up && costs && <RaiseKey {...at} offer={t.open} />}
              </div>
            );
          })}
        </div>
        {!row && lay.maxH !== undefined && <ScrollMore list={list} name="forge" bare />}
      </div>}
      {shown !== null && !row && pane !== undefined && (
        <Raises
          offer={shown}
          o={o.inner}
          size={pane === "left" ? largeOf(large, blocksOf(shown), large.w * 1.5) : largeOf(faceWithin(large, pane.upTo - EDGE), blocksOf(shown), (pane.upTo - EDGE - FORGED_W - PANE_ROUND) / 2)}
          style={pane === "left" ? { right: "calc(100% + 24px)", top: (lay.maxH ?? 0) / 2, transform: "translateY(-50%)" } : { bottom: "calc(100% + 16px)", left: `calc(50% - ${(props.at?.mid ?? page.w / 2) - EDGE}px)` }}
        />
      )}
    </div>
  );
}
