// Delve's pages (packages/shell/src/game.ts `Views`): the run layer between fights (the act's map over the voxel run's
// section, grid.tsx, with the forge beside it), the fight (fight.tsx, over the stage table.tsx stands), the reward (a
// card for the deck or a relic, and the forge; the run's first choice is drawn on it too), a night at the bunk (bunk.tsx), an event
// (`EventPage`: its choices, then what came of the one taken), the trader (the core's Fence), the ending, and the deck
// drawers. The run bar (bar.tsx) is on every page. A card
// is drawn as the fight draws it (table.tsx `faceOf`: its width as blocks and its tier on the face, its sentence a
// tooltip). Every legal action has one control on its page; one a page draws no part for is a plain button with its
// name (`Leftover`). The title and the difficulty page are the mine entrance (skin/theatre.tsx `Descent`), and nothing is played over a page:
// the story's interruptions were taken out at the owner's ask (2026-12-13, through Codex).
//
// A1 r2 (2026-12-12, LN162): the run opens on the first morning's choice and travels the act's map, whose stops hold a
// rest, Keld's bench and Tansy's trade beside the fights. How these pages look is G2's; they are built from the shell's
// parts and say what the engine does.
//
// G2 (the pages unit, 2026-12-12; run/results/G2/r1/p0/architect.md): every card a page draws stands in a peek
// (peek.tsx `Peekable`); the run page says the place by its name and keeps the rest of its words in tooltips (L60); the
// forge lists every raise the deck could take here, those the ore does not reach greyed with what they lack; the rest is
// the house's bunk (`HOUSE_ART`), never the map; a keepsake offered can be left where the engine lets it be; the ending
// names what took Wren and how deep she got when she falls, and after a won run shows the run's counts, then the
// credits, then the title.

import type { CSSProperties, ComponentType, ReactNode } from "react";
import { createElement } from "react";
import type { CardFaceView, CardView, FenceView, HubView, Json, Observation, RelicId, RunState } from "../../../packages/core/src/index.ts";
import { cardsForSale } from "../../../packages/core/src/index.ts";
import type { ActionKey, Legal, Route, Size, ViewProps, Views } from "../../../packages/shell/src/game.ts";
import { saysAttrs } from "../../../packages/shell/src/page.ts";
import { Title } from "../../../packages/shell/src/app/Title.tsx";
import { NewRun } from "../../../packages/shell/src/app/NewRun.tsx";
import { Descent, RewardRoom, TraderRoom, minePhoneStyle, mineStyle } from "./skin/theatre.tsx";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { ActionButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { AgainButton, ChooseButton, QUIET, useEndingOffer } from "../../../packages/shell/src/ui/Again.tsx";
import { DealOffer, RunDeal } from "../../../packages/shell/src/ui/Deals.tsx";
import { DEALS_DRESS } from "./deals.tsx";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { Card, Still } from "./card.tsx";
import { Glyph, useGlyphTitle } from "../../../packages/shell/src/ui/Glyph.tsx";
import { ThingOffer, offerWidth } from "../../../packages/shell/src/ui/Offer.tsx";
import { EndLine } from "../../../packages/shell/src/ui/Past.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { Words } from "../../../packages/shell/src/ui/Words.tsx";
import { whyMore } from "./things.tsx";
import { MOUNTAIN } from "../bible/story.ts";
import { PLACE_NAMES } from "../content/fights.ts";
import { TIER_NAMES } from "../mechanics/types.ts";
import { look, portraitArt } from "./art.tsx";
import { OreCount, TopBar, kitDoes, metalInk, metalName } from "./bar.tsx";
import { KIT_FLAGS } from "../content/kit.ts";
import { DIG_ON_KEY, DigOnButton } from "./digon.tsx";
import { Rest, atBunk, nightKeys, nightsAt } from "./bunk.tsx";
import { Fight, fightKeys } from "./fight.tsx";
import { ActMap, HARDER, RunSection, Tag, layerOf, mapGlyphs, placeOfAct, stopsOpen } from "./grid.tsx";
import { OfferedPair, deskPair } from "./pair.tsx";
import { Peekable, inDrawer } from "./peek.tsx";
import { RUN } from "./skin.tsx";
import type { DelveObs, GlyphName, Model, Msg, Next, OrePay, RunCounts, Shape } from "./shape.tsx";
import { CONTROL, COUNTS, DRAWER, HOUSE_ART, VALUE, ZONE, actWord, keepsakeArt } from "./shape.tsx";
import { WaitsAhead } from "./waits.tsx";
import { Stats, runCounts } from "./stats.tsx";
import { courseTuning } from "../mechanics/course/tuning.ts";
import { forgeMenu, forgePrice } from "../mechanics/course/forge.ts";
import { GO_ON } from "../mechanics/course/events.ts";
import type { EventChoiceView } from "./event.ts";
import { HAND_WIDEST, faceFor, faceOf, playedGame, sceneOf } from "./table.tsx";
import { useSaid } from "./phone/words.tsx";
import { PhoneRest, PhoneReward, PhoneRun, PhoneEvent, PhoneTrader } from "./phone/views.tsx";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";

type Props = ViewProps<Shape>;

/** The run bar's height, on every page. */
export const BAR = 36;
export const PAD = 16;
export const CARD = { w: 152, h: 212 } as const;

/** The page's observation: the one presented (a step's first, until a cut). */
export const pageObs = (m: Model): DelveObs | null => m.shown ?? m.obs;

/**
 * A button that is a card: no frame of its own, and its words set as a card sets them anywhere else, a two-line title
 * at the left (T7 r3 fixer, 2026-12-09, looker-screen 4: a button centres its text, so "RAISE THE FOLD" stood centred
 * on the reward and left in the hand and the drawer). A laid card's button (course.tsx `LaidCard`) does the same.
 */
export const CARD_BUTTON: CSSProperties = { padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none", textAlign: "left" };
const bare = CARD_BUTTON;

/** A card offered as a reward: pressing it takes it into the deck. Its sentence is its tooltip; its next tier, its peek. */
export function OfferedCard(props: { readonly face: CardFaceView; readonly uid: number; readonly k: ActionKey | null; readonly o: Observation; readonly size?: { readonly w: number; readonly h: number } }) {
  const f = faceOf(props.face, props.uid, props.o);
  const tip = useSaid(f.said);
  const names = useSnap().shell.settings.labels;
  // A phone's reward draws its cards at the room's read face (phone/views.tsx); the desk's at `CARD`.
  const at = props.size ?? CARD;
  return (
    <Peekable card={props.face} uid={props.uid} o={props.o} w={at.w} h={at.h}>
      <ActionButton actionKey={props.k} tip={tip} style={bare}>
        <Card face={faceFor(f.face, names)} w={at.w} h={at.h} zone={ZONE.reward} tips kindWord={false} />
      </ActionButton>
    </Peekable>
  );
}

/**
 * A card of the deck, in the drawer, with its next tier on its peek. A drawer marks no card as come in after a shuffle,
 * nor any other difference that no longer matters to play (B5.15-shuffle-marks): the drawer's cards are drawn alike.
 */
function DeckCard(props: { readonly card: CardView; readonly o: Observation }) {
  const f = faceOf(props.card, props.card.uid, props.o);
  const tip = useSaid(f.said);
  const names = useSnap().shell.settings.labels;
  return (
    <Peekable card={props.card} uid={props.card.uid as unknown as number} o={props.o} w={CARD.w} h={CARD.h}>
      <span {...tip} style={{ display: "inline-flex" }}>
        <Card face={faceFor(f.face, names)} w={CARD.w} h={CARD.h} zone={ZONE.deck} tips kindWord={false} />
      </span>
    </Peekable>
  );
}

// ---- the forge ---------------------------------------------------------------------------------------------------

/** One of the forge's offers as the page draws it: the deck's card, the tier it goes to, and what it costs. */
export type ForgeOffer = {
  readonly key: ActionKey;
  /** The card raised, or null when the offer names none the deck holds (it is then drawn as a button with its name). */
  readonly card: CardView | null;
  readonly hub: HubView;
  /** The price as ore of a metal, or null when the module words it otherwise. */
  readonly ore: { readonly metal: number; readonly n: number } | null;
};

/** The forge's offers legal now, in the module's order (best first), from the page's screen (`BoardView.hub`, `RewardView.hub`). */
export function forgeOffers(o: DelveObs | null, legal: readonly Legal<Shape>[]): readonly ForgeOffer[] {
  const s = o?.inner.screen;
  if (o === null || s === undefined || (s.view !== "board" && s.view !== "reward")) return [];
  const now = new Map(legal.map((l) => [l.key as string, l.key]));
  return (s.hub ?? []).flatMap((h): ForgeOffer[] => {
    const key = now.get(h.key);
    // A night at the bunk (`instead`) is the bunk's page's to draw (bunk.tsx), and dig on its own control's (digon.tsx):
    // neither is a tile of the forge.
    if (key === undefined || h.instead === true || h.key === DIG_ON_KEY) return [];
    // The course's payload is `raise:<uid>` and its price "<n> <metal> ore" (course/forge.ts forgeMenu).
    const uid = /raise:(\d+)$/.exec(h.key)?.[1];
    const card = uid === undefined ? null : (o.inner.run.deck.find((c) => c.uid === Number(uid)) ?? null);
    const price = /^(\d+) (.+) ore$/.exec(h.price);
    const metal = price === null ? -1 : (TIER_NAMES as readonly string[]).indexOf(price[2]!);
    return [{ key, card, hub: h, ore: price === null || metal < 0 ? null : { metal, n: Number(price[1]) } }];
  });
}

/**
 * A forge tile: the card's picture, its name under it, then the tier it goes to and the price, each a glyph and its
 * number. What it will read is its tooltip, and its raised face its peek. The name is the owner's side's word
 * (2026-12-22, over G2's of 2026-12-12, which left it to the tooltip): a player could not tell a tile's card by its
 * sign, and up to three pairs of tiles wore one.
 */
const TILE = { w: 150, h: 100, pic: { w: 148, h: 52 } } as const;
/** On a phone the picture stands at the left, its name and marks beside it: a finger's column shows two tiles whole. */
const PHONE_TILE = { w: 150, h: 60, pic: { w: 60, h: 44 } } as const;
type TileBox = typeof TILE | typeof PHONE_TILE;

/** The top of the ladder, roots-metal: a raise to it is the ladder's jump (LN10; screens.json, Smithing). */
export const TOP_TIER = TIER_NAMES.length - 1;

/** What a forge tile's words read from: its card, and the forge's own name, price and words for the raise (core `HubOffer`). */
type RaiseWords = { readonly card: CardView | null; readonly hub: { readonly name: string; readonly price: string; readonly gives?: string } };

/**
 * A forge offer's words: what it costs, then what the card will read (T7 r7 fixer, 2026-12-10, looker-first-timer F5:
 * the hover said nothing of the 3 ore, which only the screen reader's label named).
 */
export function offerWords(offer: RaiseWords): { readonly title: string; readonly line: string } {
  const c = offer.card;
  const cost = `It costs ${offer.hub.price}.`;
  // A raise to the top of the ladder says so: it is the ladder's jump (screens.json, Smithing).
  const top = c !== null && c.tier + 1 === TOP_TIER ? ` ${metalName(TOP_TIER).replace(/^./, (a) => a.toUpperCase())} is the top of the ladder.` : "";
  return {
    title: c === null ? offer.hub.name : `Forge ${c.name} to ${metalName(c.tier + 1)}`,
    line: `${offer.hub.gives === undefined ? cost : `${cost} Then it will read: ${offer.hub.gives}`}${top}`,
  };
}

/** A glyph on a forge tile, its name beside it with Names on, as a card face's glyphs take theirs. */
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

/** A tile's look: its box, and a raise to the top of the ladder ringed in that metal's ink. */
const tileLook = (to: number | null, box: TileBox): CSSProperties => ({
  width: box.w,
  height: box.h,
  boxSizing: "border-box",
  padding: box === TILE ? 0 : "0 2px 0 6px",
  overflow: "hidden",
  border: to === TOP_TIER ? `var(--stroke) solid ${metalInk(TOP_TIER) ?? "var(--focus)"}` : "var(--stroke-hair) solid var(--line)",
  borderRadius: 0,
  display: "flex",
  flexDirection: box === TILE ? "column" : "row",
  alignItems: "center",
  gap: box === TILE ? 3 : 6,
});

/** A tile's picture and its card's name, with what stands under the name. */
function TileCard(props: { readonly card: CardView; readonly o: Observation; readonly box: TileBox; readonly children: ReactNode }) {
  const { card: c, box } = props;
  const sign = <Glyph name={faceOf(c, c.uid, props.o).face.glyph ?? "card"} size={36} />;
  const name = <span data-tile-name="" className="small" style={{ fontSize: box === TILE && c.name.length < 20 ? 13 : 12, lineHeight: 1.1, ...(box === TILE ? { whiteSpace: "nowrap" } : {}) }}>{c.name}</span>;
  return (
    <>
      <span style={{ display: "grid", placeItems: "center", width: box.pic.w, height: box.pic.h, flex: "none" }}>
        <Still card={c.card} w={box.pic.w} h={box.pic.h} sign={sign} />
      </span>
      <span className="col" style={{ gap: box === TILE ? 4 : 2, minWidth: 0, alignItems: box === TILE ? "center" : "flex-start", textAlign: box === TILE ? "center" : "left" }}>
        {name}
        <span className="display" style={{ display: "flex", alignItems: "center", gap: box === TILE ? 14 : 8, fontSize: "var(--fs-md)", lineHeight: 1.05 }}>{props.children}</span>
      </span>
    </>
  );
}

/** What a tile draws: the card, and the tier it goes to beside the ore it takes. */
function TileBody(props: { readonly card: CardView; readonly o: Observation; readonly to: number; readonly ore: { readonly metal: number; readonly n: number } | null; readonly price: string; readonly named: boolean; readonly box: TileBox }) {
  // With Names on, the first tile names its tier and ore marks; the rest draw them bare, their names in their tooltips
  // (G2 r2, looker-screen 11: "Tier" and "Ore" under each of five tiles were ten of the run page's 25 to 27 words at
  // rest, where its budget is 24, and named the same two marks five times over; L60).
  const labels = useSnap().shell.settings.labels && props.named;
  return (
    <TileCard card={props.card} o={props.o} box={props.box}>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }} {...(props.to === TOP_TIER ? { "data-top-tier": "" } : {})}>
        <TileGlyph name="tier" size={18} labels={labels} />
        <span>{props.to}</span>
      </span>
      {props.ore === null ? (
        <span className="small">{props.price}</span>
      ) : (
        <TileGlyph name="ore" size={18} labels={labels}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
            <OreCount metal={props.ore.metal} n={props.ore.n} />
          </span>
        </TileGlyph>
      )}
    </TileCard>
  );
}

/** One offer: pressing it pays the ore and raises the card a tier. Its raised face is its peek. */
function ForgeButton(props: { readonly offer: ForgeOffer; readonly o: Observation; readonly named: boolean; readonly box: TileBox }) {
  const { offer } = props;
  const c = offer.card;
  const words = offerWords(offer);
  const tip = useSaid(words);
  if (c === null)
    return (
      <ActionButton actionKey={offer.key} tip={tip}>
        {offer.hub.name}
      </ActionButton>
    );
  return (
    <Peekable card={c} uid={c.uid as unknown as number} o={props.o} w={props.box.w} h={props.box.h} face={CARD} note={words}>
      {/* The tile has no fill of its own, so its words take the page's light ink, not the button's, which is for mustard
          (T7 r9 integrator, 2026-12-11: the voxel skin's dark button ink drew the forge's names on the dark page unread). */}
      <ActionButton actionKey={offer.key} tip={tip} style={{ ...bare, ...tileLook(c.tier + 1, props.box), color: "var(--paper)" }}>
        <TileBody card={c} o={props.o} to={c.tier + 1} ore={offer.ore} price={offer.hub.price} named={props.named} box={props.box} />
      </ActionButton>
    </Peekable>
  );
}

/**
 * A raise the ore held does not reach: drawn greyed and as no control, what it lacks in its tooltip (screens.json,
 * Crafting table: "greys out what is short of material, says what is missing"), its raised face its peek.
 */
function ShortTile(props: { readonly raise: ForgeRaise; readonly o: DelveObs; readonly named: boolean; readonly box: TileBox }) {
  const { card: c, ore } = props.raise;
  const words = offerWords(props.raise);
  const have = ore === null ? 0 : (props.o.ore[String(ore.metal)] ?? 0);
  const lacks = ore === null ? "" : `You need ${ore.n - have} more ${metalName(ore.metal)} ore for it. `;
  const said = { title: words.title, line: `${lacks}${words.line}` };
  const tip = useSaid(said);
  return (
    <Peekable card={c} uid={c.uid as unknown as number} o={props.o.inner} w={props.box.w} h={props.box.h} face={CARD} note={said}>
      <span {...tip} role="img" aria-label={`${words.title}: ${lacks.trim()}`} data-raise-short={c.uid} style={{ ...tileLook(c.tier + 1, props.box), opacity: 0.5, borderStyle: "dashed" }}>
        <TileBody card={c} o={props.o.inner} to={c.tier + 1} ore={ore} price={props.raise.hub.price} named={props.named} box={props.box} />
      </span>
    </Peekable>
  );
}

/** The card the forge just raised, in the forge's row: as its tile was, with the tier it stands at now. */
function RaisedTile(props: { readonly card: CardView; readonly o: Observation; readonly box: TileBox }) {
  const c = props.card;
  const f = faceOf(c, c.uid, props.o);
  const tip = useSaid({ title: `${c.name}, raised to ${metalName(c.tier)}`, line: `It reads now: ${f.said.line}` });
  return (
    <Peekable card={c} uid={c.uid as unknown as number} o={props.o} w={props.box.w} h={props.box.h} face={CARD}>
      <span {...tip} role="img" aria-label={`${c.name}, raised to ${metalName(c.tier)}`} data-raised={c.uid} className="display" style={{ ...tileLook(c.tier, props.box), border: "var(--stroke) dashed var(--focus)" }}>
        <TileCard card={c} o={props.o} box={props.box}>
          <Glyph name="tier" size={18} />
          <span>{c.tier}</span>
        </TileCard>
      </span>
    </Peekable>
  );
}

/** A raise the forge here could make, the ore held or not: the card, the forge's own words for it, and its price as ore of a metal. */
export type ForgeRaise = RaiseWords & { readonly card: CardView; readonly ore: { readonly metal: number; readonly n: number } | null };

/** A price "<n> <metal> ore" (course/forge.ts `forgeMenu`) as ore of a metal; null when the module words it otherwise. */
function oreOfPrice(price: string): { readonly metal: number; readonly n: number } | null {
  const m = /^(\d+) (.+) ore$/.exec(price);
  const metal = m === null ? -1 : (TIER_NAMES as readonly string[]).indexOf(m[2]!);
  return m === null || metal < 0 ? null : { metal, n: Number(m[1]) };
}

/**
 * Every raise the forge here could make of the deck with ore enough (screens.json, Crafting table: it "lists ... every
 * raise, greys out what is short of material, says what is missing"): the course's own menu (course/forge.ts
 * `forgeMenu`) asked with a raise's price of every metal the act's place reaches, so the page keeps no rule of which
 * card can go higher, or with what (B5.29-page-says). The menu reads the run's deck alone (its `raisable` and `payWith`),
 * which the observation holds whole. Those the ore held reaches are the forge's legal offers (`forgeOffers`).
 */
export function forgeRaises(o: DelveObs): readonly ForgeRaise[] {
  const played = playedGame(o.inner);
  const t = courseTuning(played);
  const top = t.seamMetal[Math.max(1, o.inner.run.act) - 1];
  if (top === undefined) return [];
  const metals = [...new Set(t.seamMetal)].filter((m) => m <= top).sort((a, b) => a - b);
  const deck = Object.fromEntries(o.inner.run.deck.map((c) => [c.uid, { uid: c.uid, card: c.card, tier: c.tier, lifetime: "run", origin: String(c.uid) }]));
  const run = { deck } as unknown as RunState;
  const raisesWith = (ore: Readonly<Record<string, number>>): readonly ForgeRaise[] =>
    forgeMenu(played, run, { ore } as Json).flatMap((h): ForgeRaise[] => {
      const uid = /^raise:(\d+)$/.exec(h.payload)?.[1];
      const card = uid === undefined ? undefined : o.inner.run.deck.find((c) => c.uid === Number(uid));
      return card === undefined ? [] : [{ card, hub: h, ore: oreOfPrice(h.price) }];
    });
  // Each card's raise in each metal alone, as the module prices it (it takes the lowest metal past the card's tier that
  // the ore held pays for, course/forge.ts `payWith`).
  const byMetal = metals.map((m) => ({ m, raises: raisesWith({ [String(m)]: forgePrice(t, m) }) }));
  const have = (m: number): number => o.ore[String(m)] ?? 0;
  // A card's raise as the page draws it: in the metal nearest in reach (the least ore still lacking) of those the run can
  // pay in here, this place's seam's or one held; the lower metal on a tie, as the module takes it. Regression (G2 r2,
  // looker-first-timer F1): asked with ore of every metal, the module priced every raise in the lowest metal, so in Act
  // 2, holding lake-iron and no bluesilver, a short tile said "You need 3 more bluesilver ore" for a raise the reward then
  // charged 4 lake-iron for, and the Salt's seam gives no bluesilver.
  const nearest = (uid: CardView["uid"]): ForgeRaise | undefined => {
    let best: { readonly r: ForgeRaise; readonly lacks: number } | undefined;
    for (const { m, raises } of byMetal) {
      if (m !== top && have(m) === 0) continue;
      const r = raises.find((x) => x.card.uid === uid);
      const lacks = r?.ore === null || r === undefined ? Infinity : Math.max(0, r.ore.n - have(m));
      if (r !== undefined && (best === undefined || lacks < best.lacks)) best = { r, lacks };
    }
    return best?.r;
  };
  // In the module's order (best first), as asked with ore of every metal.
  return raisesWith(Object.fromEntries(metals.map((m) => [String(m), forgePrice(t, m)]))).map((r) => nearest(r.card.uid) ?? r);
}

/** A tile of the forge: a raise the ore reaches (its offer, a control) or one it does not (short, no control). */
export type ForgeTile = { readonly open: ForgeOffer } | { readonly short: ForgeRaise };

/**
 * The forge's tiles, in the module's order (best first): each raise the forge here could make, its legal offer where
 * the ore reaches it and short where it does not; then any legal offer the list lacks, so every one has its control.
 */
export function forgeTiles(o: DelveObs | null, legal: readonly Legal<Shape>[]): readonly ForgeTile[] {
  if (o === null || (o.inner.screen.view !== "board" && o.inner.screen.view !== "reward")) return [];
  const offers = forgeOffers(o, legal);
  const byUid = new Map(offers.flatMap((f) => (f.card === null ? [] : [[f.card.uid as unknown as number, f] as const])));
  const listed = new Set<ForgeOffer>();
  const tiles = forgeRaises(o).map((r): ForgeTile => {
    const open = byUid.get(r.card.uid as unknown as number);
    if (open === undefined) return { short: r };
    listed.add(open);
    return { open };
  });
  return [...tiles, ...offers.filter((f) => !listed.has(f)).map((f) => ({ open: f }))];
}

/**
 * The forge (the course's act between fights): its mark, the card it raised on this page, and each raise a tile, `cols`
 * to a row, in a box that scrolls past `maxH`. A page gives it a fixed count of columns, so a new window size never moves
 * a tile to another row, and a height that follows the window's, so the page never jumps by a row (the owner's B5.13:
 * resizing never pops or jumps). It stays while it shows a raise, though no offer is left.
 */
export function Forge(props: { readonly tiles: readonly ForgeTile[]; readonly raised: CardView | null; readonly at?: number | undefined; readonly o: DelveObs; readonly cols: number; readonly maxH: number; readonly kept: number; readonly short?: string | null; readonly phone?: boolean }) {
  const box: TileBox = props.phone === true ? PHONE_TILE : TILE;
  // How high the forge raises a card here: the place's metal (synthesis 2.13; T7 r4 fixer, 2026-12-09,
  // looker-first-timer F8: after one raise Drive Home was no longer offered, and nothing said bluesilver is as high as
  // the Fell's forge goes).
  const tip = useTip({ title: "The forge", line: forgeWords(props.o.inner) });
  const open = props.tiles.filter((t) => "open" in t).length;
  // The tiles the forge keeps room for: as many as it held before a raise on this page, so a raise that leaves fewer
  // moves nothing on the page (T7 r3 fixer, 2026-12-09, looker-screen 3: once ore ran short only the raised tile was
  // left, the forge narrowed to one column, and the run page's dig grid moved 97 px under the pointer).
  const tiles = Math.max(props.tiles.length + (props.raised === null ? 0 : 1), props.kept);
  const cols = Math.max(1, Math.min(tiles, props.cols));
  const rows = Math.ceil(tiles / cols);
  return (
    <div data-region="forge" className="col" style={{ background: props.cols === FORGE_COLS.reward ? "var(--plate)" : undefined, gap: 8, alignItems: "center", flex: "none" }}>
      <span {...tip} role="img" aria-label="The forge" className="row" style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
        <Glyph name="forge" size={30} />
        {open === 0 && props.short != null ? (
          // With nothing on offer the forge says why, in place of its invitation: after a raise that left too little ore
          // for another it still read "Raise a card with ore." over the raised tile alone, with nothing to say why no raise
          // was offered (T7 r11 fixer, 2026-12-11, looker-rules 7; it said why only while no tile stood).
          <span data-forge-short="" className="small">
            <Words text={props.short} />
          </span>
        ) : (
          <span className="small">
            <Words text={FORGE_LINE} />
          </span>
        )}
      </span>
      <div data-forge-tiles={tiles} style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, ${box.w}px)`, gap: 10, minHeight: Math.min(rows * box.h + (rows - 1) * 10, Math.max(box.h + 4, props.maxH)), alignContent: "start", maxHeight: Math.max(box.h + 4, props.maxH), overflowY: "auto", overflowX: "hidden", padding: 2 }}>
        {/* The card raised on this page stands where its tile stood (G2 r2, looker-first-timer F10: it jumped to first). */}
        {[
          ...props.tiles.map((t, i) => ("open" in t ? <ForgeButton key={t.open.key} offer={t.open} o={props.o.inner} named={i === 0} box={box} /> : <ShortTile key={`short:${t.short.card.uid}`} raise={t.short} o={props.o} named={i === 0} box={box} />)),
        ].toSpliced(Math.min(props.at ?? 0, props.tiles.length), 0, ...(props.raised === null ? [] : [<RaisedTile key={`raised:${props.raised.uid}`} card={props.raised} o={props.o.inner} box={box} />]))}
      </div>
    </div>
  );
}

/** How high the forge raises a card in the run's act: its place's metal, as a tier (course tuning `seamMetal`). */
export const forgeTop = (o: Observation): number => courseTuning(playedGame(o)).seamMetal[Math.max(1, o.run.act) - 1] ?? 0;

/** The forge's words: where ore comes from, and how high it raises a card here. */
export function forgeWords(o: Observation): string {
  const top = forgeTop(o);
  return `Ore comes from the seam you dig in a fight. A raised card stays raised for the rest of the run.${top === 0 ? "" : ` Here the forge raises a card as high as ${metalName(top)}.`}`;
}

/**
 * Why the forge offers nothing now, in a line under its mark: the ore a raise takes here, or that no card can go higher
 * here. The forge stands on every page after a fight won, so its absence never goes unsaid (T7 r5
 * fixer, 2026-12-09, looker-first-timer F5: the forge's row was on the reward page when the ore covered a raise and gone
 * when it did not, and nothing said a raise takes 3 ore).
 */
export function forgeShort(o: DelveObs): string | null {
  const t = courseTuning(playedGame(o.inner));
  const top = t.seamMetal[Math.max(1, o.inner.run.act) - 1];
  if (top === undefined) return null;
  const price = forgePrice(t, top);
  const have = o.ore[top] ?? 0;
  if (have >= price) return "No card in your deck can go higher here.";
  // The ore held is the run bar's to show, beside it (T7 r9 p1 fixer, 2026-12-11, looker-rules 10; L60). A price is named
  // only where every raise the forge lists takes it; where they take ore of different metals, each tile says its own.
  // Regression (G2 r2, looker-screen 9, looker-first-timer F1): in Act 3 the line said "A raise here takes 6 roots-metal
  // ore." over a tile that raised a Brace for 3 bluesilver.
  const prices = new Set(forgeRaises(o).map((r) => (r.ore === null ? r.hub.price : `${r.ore.n} ${metalName(r.ore.metal)} ore`)));
  const one = prices.size === 1 ? [...prices][0]! : prices.size === 0 ? `${price} ${metalName(top)} ore` : null;
  return one === null ? "Your ore is short of every raise here." : `A raise here takes ${one}.`;
}

/** The card the forge raised on this page, as the deck holds it now; null when none was, or it is not yet the raised tier. */
export function raisedCard(m: Model, o: DelveObs): CardView | null {
  const r = m.raised;
  const c = r === null ? undefined : o.inner.run.deck.find((x) => (x.uid as unknown as number) === r.uid);
  return c === undefined || c.tier !== r!.tier ? null : c;
}

/** The height of the reward's line that the fight was won. */
const WON_H = 32;
/** Dig on's height in that row, which is as tall while the face stands open (digon.tsx). */
const DIG_ON_H = 56;
/** The height of the reward's line that names the fight it opens. */
const NEXT_H = 24;
/** The height of a row of relics offered (the shell's `ThingOffer`: its picture, name and words). */
const RELIC_H = 300;
/** The height of a keeper's thing taken, as the reward of the fight that gave it shows it (`KitTaken`). */
const KIT_TAKEN_H = 56;

/** The heal after a fight won, on its reward (T7 r6 fixer, 2026-12-09, looker-first-timer F10), as its tooltip says it. */
export const healedWords = (n: number): string => `You get back ${n} health.`;

/**
 * The fight a reward's choice opens, in few words, its tooltip (`nextTip`) saying the rest: the act's end, the act's last
 * fight by name, any other as the next fight (T7 r7 fixer, 2026-12-10, looker-first-timer F7, F8: "Salt-Eels starts as
 * soon as you take a card or skip" read as a broken sentence, and it was the only word that Act 1 was over). T7 r11
 * fixer (2026-12-11, looker-screen 3): as whole sentences the reward before the Great Tor held 46 words at rest and the
 * one at the act's end 49, against the reward's own 30 (facts.tsx `budgets`), and the act's end said two heals in a row;
 * the heal the act's end gives back is now a mark by the health glyph beside these words (`NextFight`).
 */
export function nextWords(next: Next): string {
  if (next.act !== null) return `Act ${actWord(next.act - 1)} is over.`;
  // The act's boss is "Next:" too, marked by the boss's tag beside it (`NextFight`). Regression (G2 r2,
  // looker-first-timer F3): "Last fight: The Great Tor" under "You won the fight." read as the fight just won.
  if (next.boss) return `Next: ${next.name}`;
  // LN117 (2026-12-11, the maintainer): a fight the run goes straight on to, with no run page between, is named here,
  // in few words, and its tags and tooltip say the rest.
  return `Next: ${next.name}`;
}

/** The tooltip of that line: when the next fight starts, what the act's end gives back, and for a harder fight that it is and what it pays, as its way on the run page says it. */
export function nextTip(next: Next): { readonly title: string; readonly line: string } {
  const when = "starts as soon as you take a card or skip";
  if (next.act !== null) {
    const heal = next.heal ?? 0;
    return { title: `Act ${actWord(next.act)}`, line: `It ${when}${heal > 0 ? `, and you get back ${heal} more health` : ""}.` };
  }
  // A rest the run comes to on the way (the bunk's row before a boss) is said with the fight it leads to (A1 r2, LN162).
  const rest = (next.heal ?? 0) > 0 ? ` You rest on the way and get back ${next.heal} health.` : "";
  if (next.boss) return { title: next.name, line: `The last fight of this act. It ${when}.${rest}` };
  const pays = next.harder == null ? "" : ` Win it for ${next.harder.says} on top of what you dig.`;
  return { title: next.name, line: `${next.harder === undefined ? "It" : "A harder fight. It"} ${when}.${rest}${pays}` };
}

/**
 * What a harder fight paid, as its reward's tooltip says it (LN117 (1), 2026-12-11, the maintainer: its ore is "named on
 * the reward and on its way before it is taken"; LN45 (3), the owner: "if you're fighting tougher enemies, you get
 * something for it"). At rest the reward draws the ore's number by its glyph (`Gain`).
 */
export const paidWords = (ore: string): string => `The harder fight paid ${ore} on top of what you dug.`;

/** The gold a fight won put in the run, as its mark on the reward says it. */
export const wonGoldWords = (n: number): string => `The fight paid ${n} gold.`;

/** The ore a fight won dug, as its mark on the reward says it. */
export const dugWords = (n: number, metal: number): string => `You dug ${n} ${metalName(metal)} ore in the fight.`;

/** The word on the tag beside the act's boss a reward's choice opens: the map's word for its stop. */
const BOSS_TAG = "Boss";

/** The tags of the harder fight a reward's choice opens: the word the run page marks its way with, and its ore by the glyph and a number. */
function HarderTags(props: { readonly pay: OrePay | null }) {
  return (
    <>
      <Tag ring="var(--hot)" attrs={{ "data-harder": "" }}>
        {HARDER}
      </Tag>
      {props.pay !== null && (
        <>
          {" "}
          <Tag glyph="ore" ring="var(--hot)" metal={props.pay.metal} attrs={{ "data-pay": String(props.pay.n) }}>
            {`+${props.pay.n}`}
          </Tag>
        </>
      )}
    </>
  );
}

/**
 * Something the reward gives, drawn as the run bar draws what it counts: the glyph (ore in its metal's ink) and "+N", with
 * no ring and no word, its sentence a tooltip. T7 r11 fixer (2026-12-11, looker-screen 2, 3): a harder fight's pay stood
 * alone on a line as "Harder" and "+3" in the rose-ringed tags, over "Next: Bear in the Hill", the pair that marks the
 * next fight harder, so it read as Bear in the Hill's mark; and the heals were sentences, two in a row at an act's end.
 */
export function Gain(props: { readonly glyph: GlyphName; readonly n: number; readonly says: { readonly title: string; readonly line: string }; readonly metal?: number; readonly attrs: Readonly<Record<string, string>>; readonly size: number; readonly font: string; readonly quiet?: boolean }) {
  const tip = useTip(props.says);
  const ink = props.metal === undefined ? undefined : metalInk(props.metal);
  const fill = ink === undefined ? {} : ({ "--ore-fill": ink, "--ore-vein": "var(--game-ink-paper)" } as CSSProperties);
  return (
    <span {...tip} {...props.attrs} role="img" aria-label={props.says.line} aria-hidden={props.quiet === true || undefined} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 3, fontSize: props.font, ...fill, ...(props.quiet === true ? { pointerEvents: "none" } : {}) }}>
      <Glyph name={props.glyph} size={props.size} />
      <span>{`+${props.n}`}</span>
    </span>
  );
}

/** The reward's line for the fight its choice opens at once, with a harder fight's tags where the run page would have marked its way, and the act's end's heal. */
export function NextFight(props: { readonly next: Next; readonly px?: number }) {
  const tip = useTip(nextTip(props.next));
  const heal = props.next.heal ?? 0;
  // On a phone the heal's tag says the line's own words and takes no press: the line, a finger's height, takes it (verify-r1).
  const phone = useForm() === "phone";
  return (
    <span {...tip} data-next-fight="" className="row" style={{ gap: 8, alignItems: "center", justifyContent: "center", fontSize: props.px ?? "var(--fs-md)", lineHeight: props.px === undefined ? `${NEXT_H}px` : 1.3, textAlign: "center" }}>
      <span>{nextWords(props.next)}</span>
      {props.next.boss && props.next.act === null && (
        <Tag glyph="boss" ring="var(--hot)" attrs={{ "data-boss-next": "" }}>
          {BOSS_TAG}
        </Tag>
      )}
      {props.next.harder !== undefined && <HarderTags pay={props.next.harder} />}
      {heal > 0 && <Gain glyph="health" n={heal} size={20} font="var(--fs-md)" says={nextTip(props.next)} attrs={{ "data-act-heal": String(heal) }} quiet={phone} />}
    </span>
  );
}

/**
 * The reward's line over the cards offered. T7 r11 fixer (2026-12-11, looker-screen 3): "Take a card for your deck." held
 * three words the page shows (the cards, and Skip beside them) on every reward, the reward over its 30 at rest.
 */
export const TAKE_LINE = "Take a card.";

/**
 * The run's first page teaches the rule before the first choice (the owner's lines, 2026-12-13, through Codex; G4.wire:
 * teach an unusual rule up front, with a reminder by its control, which the first fight's hints are): who sends what
 * comes, then how Work fires the course. The story line counts as story and the rule as rules text, read when wanted, as
 * a card's own text is; neither counts among the page's words at rest.
 */
export const OPENING_STORY = "The King sent his miners to tear down your house.";
export const OPENING_RULE = "Work activates cards from left to right. Put a pick on the last block to mine ore.";

/** The run page's line under the place's name: what the player does here, and why. */
export const RUN_LINE = "Choose your way down to the king.";

/**
 * The forge's line. A1 r2 (2026-12-12, LN162): no reward's choice opens the next fight at once while the forge has a
 * raise to offer, since the map keeps its run page open for it (core run/days.ts `startDay`), so the forge's warning
 * that the next fight comes first went with the lead board's forced day.
 */
export const FORGE_LINE = "Raise a card with ore.";

/** The forge's columns beside the run layer's grid, and under the reward's cards: each fits at 1024 by 768. */
const FORGE_COLS = { run: 2, reward: 5 } as const;
/** The forge's width at a count of columns: its tiles, their gaps and its box's padding. */
const forgeWidth = (cols: number): number => cols * TILE.w + (cols - 1) * 10 + 4;

// ---- what a page draws, and the legal actions it leaves to `Leftover` ---------------------------------------------

/** The legal actions a page draws no part for: every one but those whose keys it draws. */
export function leftOver(legal: readonly Legal<Shape>[], drawn: readonly (ActionKey | null)[]): readonly Legal<Shape>[] {
  const has = new Set(drawn.filter((k): k is ActionKey => k !== null));
  return legal.filter((l) => !has.has(l.key));
}

/**
 * The run layer's page: the map's stops open now, the forge's offers, the bunk's nights while one is to spend (null
 * where none is), and any other legal action, each read from the
 * presented page's own observation, so the page holds still while a step it took plays (its controls are live only at
 * rest).
 */
export function runParts(m: Model) {
  const o = pageObs(m);
  const legal = o?.legal ?? [];
  const layer = layerOf(m);
  const stops = stopsOpen(legal);
  const forge = forgeOffers(o, legal);
  const nights = nightsAt(o);
  return { layer, stops, forge, nights, tiles: forgeTiles(o, legal), rest: leftOver(legal, [...Object.values(stops), ...forge.map((f) => f.key), ...nightKeys(nights)]) };
}

/**
 * The reward page: the cards offered (each its take's key), the skip, a relic offered (a boss's, or a harder fight's,
 * each its take's key, as the client template draws them), the leave where the engine lets a relic offered be left (a
 * find's, core `leaveRelic`), the forge's offers, and any other legal action.
 */
export function rewardParts(m: Model) {
  const o = pageObs(m);
  const legal = o?.legal ?? [];
  const s = o?.inner.screen;
  const choice = s?.view === "reward" ? s.choice : null;
  const inner = legal.flatMap((l) => (l.action.t === "inner" ? [{ key: l.key, a: l.action.action }] : []));
  const take = (card: string) => inner.find((x) => x.a.t === "takeCard" && x.a.card === card)?.key ?? null;
  const keep = (relic: RelicId) => inner.find((x) => x.a.t === "takeRelic" && x.a.relic === relic)?.key ?? null;
  // A card's partner (pair.tsx) is numbered on from the cards, so each has a peek of its own.
  const cards =
    choice?.choice === "card"
      ? choice.options.map((f, i) => ({ face: f, key: take(f.card), uid: 1000 + i, partner: f.partner === undefined ? null : { face: f.partner, uid: 1000 + choice.options.length + i }, says: f.says ?? "" }))
      : [];
  const relics = choice !== null && choice !== undefined && choice.choice !== "card" ? choice.options.map((r) => ({ ...r, key: keep(r.relic) })) : [];
  const skip = inner.find((x) => x.a.t === "skipCard")?.key ?? null;
  const leave = inner.find((x) => x.a.t === "leaveRelic")?.key ?? null;
  const forge = forgeOffers(o, legal);
  const dig = legal.find((l) => l.key === DIG_ON_KEY)?.key ?? null;
  return { cards, relics, skip, leave, forge, dig, tiles: forgeTiles(o, legal), rest: leftOver(legal, [...cards.map((c) => c.key), ...relics.map((r) => r.key), skip, leave, ...forge.map((f) => f.key), dig]) };
}

/** Each legal action no part of the page draws, as a button with the engine's name for it. */
export function Leftover(props: { readonly legal: readonly Legal<Shape>[] }) {
  const store = useStore();
  if (props.legal.length === 0) return null;
  return (
    <div className="row" style={{ justifyContent: "center", gap: 10, flexWrap: "wrap" }}>
      {props.legal.map((l) => (
        <ActionButton key={l.key} actionKey={l.key}>
          {store.nameOf(l.key)}
        </ActionButton>
      ))}
    </div>
  );
}

// ---- the pages ------------------------------------------------------------------------------------------------

/** A page: the run bar across the top, the body under it. */
export function Page(props: Props & { readonly region: string; readonly body?: CSSProperties; readonly children: ReactNode }) {
  const { w } = props.box.size;
  // On a phone the run bar stands a finger's height (the shell's PHONE.bar), and the page under it.
  const bar = props.box.form === "phone" ? PHONE.bar : BAR;
  return (
    <>
      <TopBar model={props.model} send={props.send} rect={{ x: 0, y: 0, w, h: bar }} />
      <div data-region={props.region} className="col" style={{ position: "absolute", left: 0, right: 0, top: bar, bottom: 0, alignItems: "center", justifyContent: "center", gap: 16, padding: PAD, boxSizing: "border-box", ...props.body }}>
        {props.children}
      </div>
    </>
  );
}

/** The narrowest the act's map is drawn beside the forge: under it, the forge keeps one column. */
const MAP_LEAST = 520;

/** The forge's columns on the run page, and the room it keeps at the page's right: two while the map keeps its least width, else one. */
export function runForge(room: Size): { readonly cols: number; readonly clear: number } {
  const clear = (cols: number): number => forgeWidth(cols) + 2 * RUN_SLAB + 2 * PAD;
  return room.w - clear(FORGE_COLS.run) - PAD >= MAP_LEAST ? { cols: FORGE_COLS.run, clear: clear(FORGE_COLS.run) } : { cols: 1, clear: clear(1) };
}

/** The padding of the slabs the run page's words and forge stand on over the section. */
export const RUN_SLAB = 10;
/** The height the place's name keeps over the map. */
const RUN_HEAD = 52;
/**
 * The slabs are the section's own shut stone, a block of the place and no grey panel over it (T7 r9 integrator,
 * 2026-12-11: on the dark panel the forge alone took 9 to 15% of the page out of strong colour).
 */
export const ON_SLAB: CSSProperties = { background: RUN.shut[1], color: "var(--paper)", border: "var(--stroke) solid var(--ink)", borderRadius: 0, padding: RUN_SLAB };

/** Where the act's map stands on the run page: under the place's name, left of the forge, inside the page's padding. */
export function mapBox(room: Size): { readonly x: number; readonly y: number; readonly w: number; readonly h: number } {
  const f = runForge(room);
  return { x: PAD, y: RUN_HEAD, w: Math.max(1, room.w - f.clear - PAD), h: Math.max(1, room.h - RUN_HEAD - PAD) };
}

/**
 * The run layer: the act's place by name and what the digging is for, the act's map (grid.tsx `ActMap`: the shell's
 * RunMap, the stops open now its controls, the harder way marked with its ore) over the voxel run's section, and the
 * forge on a slab at its right. The words and the forge stand on slabs, since the section's sky and rock are light and
 * busy (T7 r9 integrator, 2026-12-11).
 */
function Run(props: Props) {
  const o = pageObs(props.model);
  const { layer, stops, tiles, rest } = runParts(props.model);
  if (o === null) return <Page {...props} region="run">{null}</Page>;
  const act = o.inner.run.act;
  const { w, h } = props.box.size;
  const room = { w, h: h - BAR };
  const f = runForge(room);
  const box = mapBox(room);
  return (
    <Page {...props} region="run" body={{ padding: 0 }}>
      <RunSection act={act} room={room} clear={f.clear} />
      <RunHead act={act} x={box.x + box.w / 2} />
      {layer.map !== undefined && <ActMap map={layer.map} open={stops} w={box.w} h={box.h} hero={o.inner.words?.hero ?? "Wren"} atBoss={o.atBoss} ledge={RUN.shut[1]} style={{ position: "absolute", left: box.x, top: box.y }} />}
      <div style={{ position: "absolute", right: PAD, top: 0, bottom: 0, display: "flex", alignItems: "center" }}>
        <div style={ON_SLAB}>
          <Forge tiles={tiles} raised={raisedCard(props.model, o)} at={props.model.raised?.at} o={o} cols={f.cols} maxH={room.h - 2 * PAD - 2 * RUN_SLAB} kept={props.model.raised?.offers ?? 0} short={forgeShort(o)} />
        </div>
      </div>
      {rest.length > 0 && (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: PAD }}>
          <Leftover legal={rest} />
        </div>
      )}
    </Page>
  );
}

/**
 * The place's name on a slab over the map, what the digging is for its tooltip (T7 r9 p1 fixer, 2026-12-11,
 * looker-first-timer F7, put the line on the page it is done). G2 (2026-12-12, L60): the line stood at rest under the
 * name, seven of the run page's 31 words where its budget is 24, saying what the map under it shows. A rest just taken
 * is said on the run bar, on whatever page it went on to (bar.tsx `Rested`).
 */
export function RunHead(props: { readonly act: number; readonly x: number }) {
  const place = PLACE_NAMES[placeOfAct(props.act)];
  const tip = useTip({ title: place, line: RUN_LINE }, { focusable: false });
  return (
    <div {...tip} data-run-line={RUN_LINE} className="col" style={{ position: "absolute", top: PAD / 2, left: props.x, transform: "translateX(-50%)", alignItems: "center", whiteSpace: "nowrap", ...ON_SLAB, padding: `4px ${RUN_SLAB * 1.5}px` }}>
      <h2 className="display" style={{ margin: 0, fontSize: "var(--fs-lg)" }}>
        {place}
      </h2>
    </div>
  );
}

/** The reward: a card for the deck (or none), and the forge, which leaves the card's choice open. */
/**
 * What a reward page offers: the run's own first choice (core `RewardView.opening`, LN122, LN123), or a fight's reward.
 * Only a fight's says it was won. A4 r3 (2026-12-19; LN469): Keld's bench, a prize stop's choice, is an event's page now.
 */
export type RewardKind = "opening" | "fight";

/** The kind of the reward a page shows, from its observation: the opening by its mark. */
export function rewardKind(o: Observation): RewardKind {
  return o.screen.view === "reward" && o.screen.opening === true ? "opening" : "fight";
}

/** The heading of a reward page: the fight won, or the run's own first choice in the game's words. */
export function rewardHeading(kind: RewardKind, o: Observation): string | null {
  // A title the words end on a colon, which brings on the text game's list of cards, ends on a full stop on the page,
  // where the cards stand under it (G2 r2, looker-rules 7: "TAKE ONE BEFORE THEY REACH YOUR DOOR:" introduced nothing;
  // ask G2-opening-colon).
  if (kind === "opening") return (o.words?.opening ?? "Take one.").replace(/:\s*$/, ".");
  return "You won the fight.";
}

function Reward(props: Props) {
  const o = pageObs(props.model);
  const { cards, relics, skip, leave, forge, dig, tiles, rest } = rewardParts(props.model);
  // Every control has a tooltip (T7 r2 fixer, 2026-12-09, looker-rules 8: Skip had none).
  const skipTip = useTip({ title: "Skip", line: "Take no card. Your deck stays as it is." });
  // One keepsake offered is left, not "none of them" (G2 r1 p1, looker-first-timer F7).
  const leaveTip = useTip({ title: "Skip", line: (rewardParts(props.model).relics.length) === 1 ? "Leave it where it is." : "Take none of them." });
  if (o === null) return <Page {...props} region="reward">{null}</Page>;
  const { w, h } = props.box.size;
  const pairBox = deskPair(w);
  const cardsH = cards.length === 0 ? 0 : cards.some((c) => c.partner !== null) ? pairBox.size.h : CARD.h;
  // What the forge's rows may take: the page under the bar, less the win's line, the heading, the cards or the relics,
  // the skip, the forge's mark and the gaps.
  const next = o.next ?? null;
  const kind = rewardKind(o.inner);
  const healed = kind === "fight" ? (props.model.healed ?? 0) : 0;
  const paid = kind === "fight" ? (o.paid ?? null) : null;
  // The gold and the ore the fight put in the run, a harder fight's pay drawn on its own mark (`paid`).
  const gained = kind === "fight" ? (props.model.gained ?? null) : null;
  const dug = (gained?.ore ?? []).flatMap((x) => {
    const n = x.n - (paid !== null && paid.metal === x.metal ? paid.n : 0);
    return n > 0 ? [{ metal: x.metal, n }] : [];
  });
  // The forge stands on every page after a fight won; before the first fight, with nothing to raise, it says nothing.
  const forged = kind !== "opening" || forge.length > 0;
  const wonH = o.face === undefined ? WON_H : DIG_ON_H;
  const left = h - BAR - 2 * PAD - wonH - (next === null ? 0 : NEXT_H + 16) - (o.kit === undefined ? 0 : KIT_TAKEN_H + 16) - 28 - cardsH - (relics.length > 0 ? RELIC_H : 0) - (skip !== null || leave !== null ? 44 : 0) - 38 - 5 * 16 - (rest.length > 0 ? 56 : 0);
  const heading = rewardHeading(kind, o.inner);
  return (
    <Page {...props} region="reward" body={{ isolation: "isolate" }}>
      <RewardRoom />
      {/* The page follows every fight won, and says so: the fight's page cut away from the last foe's fall, and no word on any page said the fight was won (T7 r5 fixer, 2026-12-09, looker-first-timer F5). The run's first choice and the bench's say what they are (A1 r2, LN123). */}
      <span className="row" style={{ gap: 14, alignItems: "center", justifyContent: "center", height: wonH }}>
        {heading !== null && (
          <h2 {...{ [kind === "fight" ? "data-won" : "data-reward-of"]: kind === "fight" ? "" : kind }} className="display" style={{ margin: 0, fontSize: "var(--fs-xl)", lineHeight: `${WON_H}px` }}>
            {heading}
          </h2>
        )}
        {/* What the fight gave, as marks beside the words that it was won: the health got back, and a harder fight's ore. */}
        {healed > 0 && <Gain glyph="health" n={healed} size={26} font="var(--fs-xl)" says={{ title: "Health", line: healedWords(healed) }} attrs={{ "data-healed": String(healed) }} />}
        {gained !== null && gained.gold > 0 && <Gain glyph="gold" n={gained.gold} size={26} font="var(--fs-xl)" says={{ title: "Gold", line: wonGoldWords(gained.gold) }} attrs={{ "data-won-gold": String(gained.gold) }} />}
        {dug.map((x) => (
          <Gain key={x.metal} glyph="ore" n={x.n} size={26} font="var(--fs-xl)" metal={x.metal} says={{ title: "Ore", line: dugWords(x.n, x.metal) }} attrs={{ "data-dug": String(x.n), "data-dug-metal": String(x.metal) }} />
        ))}
        {paid !== null && <Gain glyph="ore" n={paid.n} size={26} font="var(--fs-xl)" metal={paid.metal} says={{ title: "A harder fight", line: paidWords(paid.says) }} attrs={{ "data-harder-paid": "", "data-pay": String(paid.n) }} />}
        {/* 2026-12-22 (dig on): the face still open, with who waits for it; past a boss's fight, only who waits. */}
        {o.face !== undefined ? <DigOnButton face={o.face} k={dig} h={DIG_ON_H} /> : kind === "fight" && o.atBoss !== undefined && <WaitsAhead at={o.atBoss} h={WON_H} />}
      </span>
      {next !== null && <NextFight next={next} />}
      {o.kit !== undefined && <KitTaken flag={o.kit} />}
      {kind === "opening" && (
        <div data-opening-lines="" style={{ textAlign: "center", fontSize: "var(--fs-lg)" }}>
          <span data-words="story">{OPENING_STORY}</span>
          <br />
          <span data-words="rules">
            <Words text={OPENING_RULE} />
          </span>
        </div>
      )}
      {cards.length > 0 && kind === "fight" && (
        <span className="display" style={{ fontSize: "var(--fs-lg)" }}>
          {TAKE_LINE}
        </span>
      )}
      {cards.length > 0 && (
        <div className="row" data-zone={ZONE.reward} data-glide="" style={{ position: "relative", justifyContent: "center", gap: 18 }}>
          {cards.map(({ partner, ...c }) =>
            partner === null ? <OfferedCard key={c.uid} face={c.face} uid={c.uid} k={c.key} o={o.inner} /> : <OfferedPair key={c.uid} pair={{ ...c, partner }} o={o.inner} box={pairBox} />,
          )}
        </div>
      )}
      {/* A relic offered (a boss's, or a harder fight's once one pays it): its picture, name and what it does, the button that takes it, as the client template draws it. */}
      {relics.length > 0 && (
        <div data-region="options" className="row" style={{ gap: 18, alignItems: "stretch", justifyContent: "center", flexWrap: "nowrap" }}>
          {/* A4 r2 (2026-12-18; LN449): "Work" keeps one meaning, the turn's act, so a keepsake is kept, not "works". */}
          {relics.map((r) => (
            <ThingOffer key={r.relic} thing={{ picture: `relic/${r.relic}`, name: r.name, text: r.text }} actionKey={r.key} width={offerWidth(relics.length)} take={{ title: `Take ${r.name}`, line: "You keep it for the rest of the run." }} moveOn="relic" />
          ))}
        </div>
      )}
      {skip !== null && (
        <ActionButton actionKey={skip} moveOn="skip" tip={skipTip}>
          Skip
        </ActionButton>
      )}
      {/* "Or none" is a choice where the engine lets a keepsake offered be left (screens.json, Combat rewards and
          Treasure: "taken or left"); a boss's three wait on the core (ask G2-keepsake-leave). */}
      {leave !== null && (
        <ActionButton actionKey={leave} moveOn="skip" tip={leaveTip}>
          Skip
        </ActionButton>
      )}
      {forged && <Forge tiles={tiles} raised={raisedCard(props.model, o)} at={props.model.raised?.at} o={o} cols={FORGE_COLS.reward} maxH={left} kept={props.model.raised?.offers ?? 0} short={forgeShort(o)} />}
      <Leftover legal={rest} />
    </Page>
  );
}

/**
 * One of the King's keepers' things, on the reward of the fight that gave it (A4 r3, 2026-12-19; LN470, LN481): its
 * picture from the keepsakes' voxel models, its name, and what it does in his fight. It is Wren's now: never a control.
 * Its two lines are story and rules words (shell Offer.tsx's way), so the reward's words at rest stay its own.
 */
function KitTaken(props: { readonly flag: string }) {
  const name = KIT_FLAGS.find((f) => f.id === props.flag)?.name ?? props.flag;
  return (
    <div data-kit-taken={props.flag} className="row" style={{ gap: 14, alignItems: "center", justifyContent: "center", height: KIT_TAKEN_H }}>
      <span role="img" aria-label={name} style={{ display: "inline-flex", flex: "none", width: KIT_TAKEN_H, height: KIT_TAKEN_H }}>
        <Art artKey={keepsakeArt(props.flag)} w={KIT_TAKEN_H} h={KIT_TAKEN_H} fit="contain" />
      </span>
      <span className="col" style={{ gap: 2, alignItems: "flex-start" }}>
        <span data-words="story" className="display" style={{ fontSize: "var(--fs-lg)" }}>{`You took ${name.replace(/^The /, "the ")}.`}</span>
        <span data-words="rules">
          <Words text={kitDoes(props.flag)} />
        </span>
      </span>
    </div>
  );
}

export const ENDING = { won: "Your house is still standing.", lost: "The King’s miners got through." } as const;

/** The ending's one press to the next run, won or lost (ui/Again.tsx says the difficulty after it, 2026-12-22). */
export const AGAIN_WORDS = "Defend the house again";

/** How the ending draws each of the run's counts (shape.tsx `RunCounts`): its glyph, its name, and what it says of the run. */
const COUNT_LOOK: { readonly [K in (typeof COUNTS)[number]]: { readonly glyph: GlyphName; readonly title: string; readonly line: (n: number) => string } } = {
  fights: { glyph: "fight", title: "Fights won", line: (n) => `You won ${n} ${n === 1 ? "fight" : "fights"}.` },
  harder: { glyph: "elite", title: "Harder fights won", line: (n) => `${n} of them ${n === 1 ? "was a harder fight" : "were harder fights"}.` },
  keepers: { glyph: "kit", title: "Keepers beaten", line: (n) => `You beat ${n} of the King's keepers.` },
  act: { glyph: "depth", title: "The act you reached", line: (n) => `You reached act ${actWord(n)}.` },
  row: { glyph: "on", title: "How far down", line: (n) => `You got ${n} ${n === 1 ? "row" : "rows"} down its map.` },
  dug: { glyph: "ore", title: "Ore dug", line: (n) => `You dug ${n} ore.` },
};

/** One of the run's counts: its glyph and its number, what it is its tooltip. */
function Count(props: { readonly name: (typeof COUNTS)[number]; readonly n: number }) {
  const look = COUNT_LOOK[props.name];
  const tip = useTip({ title: look.title, line: look.line(props.n) });
  return (
    <span {...tip} role="img" aria-label={look.line(props.n)} data-count={props.name} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "var(--fs-xl)" }}>
      <Glyph name={look.glyph} size={30} />
      <span data-value-of={VALUE.count(props.name)}>{props.n}</span>
    </span>
  );
}

/** The run's counts as a row of glyphs and numbers, those the observation holds (a null count is not drawn). */
export function Counts(props: { readonly o: DelveObs; readonly only?: readonly (typeof COUNTS)[number][] }) {
  const counts = runCounts(props.o);
  return (
    <div data-region="run-counts" className="row" style={{ gap: 28, justifyContent: "center", alignItems: "center", flexWrap: "wrap" }}>
      {(props.only ?? COUNTS).flatMap((name) => {
        const n = counts[name];
        return n === null ? [] : [<Count key={name} name={name} n={n} />];
      })}
    </div>
  );
}

/**
 * The fight Wren fell in, by the pack's record of the run's last fight (engine.tsx `fellIn`): its name, and the kind of
 * the map's stop she fell at for its glyph; null when the run was not lost in a fight. Regression (G2 r1 p1,
 * looker-first-timer F1): read off the map's stop, an act's boss (its map's last stop, which has no name) was never named.
 */
export function tookWren(o: DelveObs): NonNullable<DelveObs["fell"]> | null {
  return o.fell ?? null;
}

/**
 * What took Wren: the foe whose hit took her last health, by its picture and its name, the fight she fell in its tooltip;
 * where no foe's hit did, the fight, by its stop's glyph. Regression (G2 r2, looker-rules 5): the page named only the
 * fight, "THE ICE CAVE", which names no foe (screens.json, Death and victory: "Death names what took Wren").
 */
/** The size of the picture of the foe that took Wren, on the lost ending. */
const TOOK_PX = 64;

export function Took(props: { readonly took: NonNullable<DelveObs["fell"]> }) {
  const by = props.took.by;
  const tip = useTip(by === undefined ? { title: props.took.name, line: "The fight you fell in." } : { title: by.name, line: `It took you down in ${props.took.name}.` });
  const name = by?.name ?? props.took.name;
  return (
    <span {...tip} role="img" aria-label={by === undefined ? `You fell at ${props.took.name}` : `${by.name} took you down in ${props.took.name}`} data-took={by?.enemy ?? ""} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: "var(--fs-xl)" }}>
      {/* The foe's picture in a box of its own size: drawn bare, the picture took its own size and pushed Back to the title past the window's foot at 1024 by 768 (screen.clipping). */}
      {by === undefined ? <Glyph name={mapGlyphs()[props.took.kind] ?? "fight"} size={30} /> : (
        <span style={{ position: "relative", display: "inline-block", width: TOOK_PX, height: TOOK_PX, overflow: "hidden", flex: "none" }}>
          <Art artKey={portraitArt(by.enemy)} w={TOOK_PX} h={TOOK_PX} fit="contain" />
        </span>
      )}
      <span>{name}</span>
    </span>
  );
}

/** How deep Wren got: the act and the row of its map, each a number by the depth's glyph; the place by name its tooltip. */
function Depth(props: { readonly o: DelveObs }) {
  const { act, row } = runCounts(props.o);
  const place = PLACE_NAMES[placeOfAct(act)];
  const tip = useTip({ title: place, line: `Act ${actWord(act)}, ${row} ${row === 1 ? "row" : "rows"} down.` });
  return (
    <span {...tip} role="img" aria-label={`${place}: act ${actWord(act)}, ${row} ${row === 1 ? "row" : "rows"} down`} data-depth="" className="display" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "var(--fs-xl)" }}>
      <Glyph name="depth" size={30} />
      <span data-value-of={VALUE.count("act")}>{act}</span>
      <span aria-hidden="true">·</span>
      <span data-value-of={VALUE.count("row")}>{row}</span>
    </span>
  );
}

/** A picture filling the page under the bar, behind what the page draws on it. */
export function Backdrop(props: { readonly artKey: string; readonly box: Props["box"] }) {
  const { w, h } = props.box.size;
  return (
    <div aria-hidden="true" data-region="backdrop" style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <Art artKey={props.artKey} w={w} h={h - BAR} fit="cover" />
    </div>
  );
}

/** The credits of a won run (screens.json, Winning: "The Last Block, then the credits, then the title"). */
export const CREDITS = ["Made with Claude.", "Thank you for playing."] as const;

/**
 * The run's end: won or lost, and the way back to the title, with a tooltip as every control of the game's has (T7 r9
 * fixer, 2026-12-11, the verifier's finding 2: it was the one control of delve's pages with none).
 *
 * G2 (2026-12-12): a lost run names the fight Wren fell in and how deep she got, over the place she fell (screens.json,
 * Death and victory; Death and respawn). A won run shows the run's counts by the house, then the credits, then the
 * title. Its last line is the owner's (2026-12-13, through Codex): "Your house is still standing." or "The King's miners
 * got through.", with no pictures played before it. Each page starts the next run in one press (AGAIN_WORDS); the
 * page that says how hard, the credits and the title stand quieter under it.
 */
function Ending(props: Props) {
  const m = props.model;
  const o = pageObs(m);
  const store = useStore();
  const won = o?.inner.screen.view === "over" && o.inner.screen.result === "won";
  const tip = useTip({ title: "Back to the title", line: "Leave the ending." });
  const creditsTip = useTip({ title: "Credits", line: "Who made the game." });
  const offer = useEndingOffer(won, o?.inner.run.difficulty ?? "regular");
  if (o === null) return <Page {...props} region="ending">{null}</Page>;
  const phone = props.box.form === "phone";
  // On a phone the wagers take the page's middle, and every way on stands in one row under them.
  const tight: CSSProperties = offer && phone ? { fontSize: 12, padding: "0 9px", letterSpacing: 0 } : {};
  // The way on after a loss says its wager's whole name, in smaller letters where a phone's slab would be too narrow for it.
  const named: CSSProperties = phone && !offer && store.deal() !== null ? { fontSize: 16, letterSpacing: 0 } : tight;
  const toTitle = (
    <button type="button" {...tip} data-control={CONTROL.toTitle} data-move-on="title" style={{ ...QUIET, ...tight }} onClick={() => props.send({ kind: "title" })}>
      Back to the title
    </button>
  );
  const ways = (more: ReactNode = null) => (
    <div className={offer && phone ? "row" : "col"} style={{ gap: phone ? 10 : 14, alignItems: "center", justifyContent: "center" }}>
      <AgainButton label={AGAIN_WORDS} difficulty={o.inner.run.difficulty} send={props.send} noDeal={offer} style={named} />
      <div className="row" style={{ gap: 10, justifyContent: "center" }}>
        <ChooseButton send={props.send} deals={!offer} style={tight} />
        {more}
        {toTitle}
      </div>
    </div>
  );
  const heading = (words: string, attrs: Readonly<Record<string, string>> = {}) => (
    <h1 {...attrs} className="display" style={{ margin: 0, fontSize: offer && phone ? "var(--fs-lg)" : "var(--fs-title)", textAlign: "center", maxWidth: "min(90vw, 960px)" }}>
      {words}
    </h1>
  );
  // What the run did to his wins in a row, under how it ended (the owner, 2026-12-22: "I want to try streaking on these runs.").
  const streak = <EndLine style={{ fontSize: phone ? "var(--fs-md)" : "var(--fs-lg)", textAlign: "center" }} />;
  const slab: CSSProperties = { ...ON_SLAB, padding: "24px 32px", display: "flex", flexDirection: "column", alignItems: "center", gap: 24, maxWidth: "min(92%, 1040px)", boxSizing: "border-box", position: "relative", ...(offer && phone ? { padding: 10, gap: 8, maxWidth: "100%" } : {}) };
  if (!won) {
    const took = tookWren(o);
    return (
      <Page {...props} region="ending" body={{ gap: 28 }}>
        <Backdrop artKey={look.backdrop(placeOfAct(o.inner.run.act))} box={props.box} />
        <div data-ending="lost" style={slab}>
          {heading(ENDING.lost)}
          {streak}
          <div className="row" style={{ gap: 32, alignItems: "center", justifyContent: "center", flexWrap: "wrap" }}>
            {took !== null && <Took took={took} />}
            <Depth o={o} />
          </div>
          {ways()}
        </div>
      </Page>
    );
  }
  if (m.credits === true)
    return (
      <Page {...props} region="ending" body={{ gap: 28 }}>
        <Backdrop artKey={HOUSE_ART} box={props.box} />
        <div data-ending="credits" style={slab}>
          {heading(store.game.words.title)}
          {CREDITS.map((line) => (
            <p key={line} className="display" style={{ margin: 0, fontSize: "var(--fs-lg)", textAlign: "center" }}>
              {line}
            </p>
          ))}
          {ways()}
        </div>
      </Page>
    );
  return (
    <Page {...props} region="ending" body={{ gap: 28 }}>
      <Backdrop artKey={HOUSE_ART} box={props.box} />
      <div data-ending="won" style={slab}>
        {heading(ENDING.won)}
        {streak}
        {/* The King's next wagers, after a win on Hard; a phone has no room for the run's counts beside them. */}
        {!(offer && phone) && (
          <div className="row" style={{ gap: 28, alignItems: "center", justifyContent: "center", flexWrap: "wrap" }}>
            <Counts o={o} />
            <RunDeal />
          </div>
        )}
        {offer && <DealOffer send={props.send} none={false} style={{ alignSelf: "stretch", minHeight: phone ? 140 : 250 }} />}
        {ways(
          // The credits are the title page's too: a phone's one row of ways under the wagers leaves them there.
          offer && phone ? null : (
            <button type="button" {...creditsTip} data-control={CONTROL.credits} data-move-on="credits" style={QUIET} onClick={() => props.send({ kind: "local", msg: { t: "credits" } })}>
              Credits
            </button>
          ),
        )}
      </div>
    </Page>
  );
}

/** The deck drawer: every card the run holds, as the fight draws it (its width and its tier on its face). */
function Deck(props: Props) {
  const o = props.model.obs;
  if (o === null) return null;
  return (
    <>
      <RunDeal />
      <CardList cards={o.inner.run.deck} o={o.inner} />
    </>
  );
}

/**
 * A drawer's cards, two to a row; a line when it holds none. They scroll in the drawer's own box, whose strip says more
 * is below (the shell's ScrollMore). Regression (delve-wiki, 2026-12-21; chromium at 932 by 430, Names on, the deck
 * opened in a fight): in a box of their own inside the drawer's, the drawer's box never overflowed while a card's words
 * crossed its foot, and ScrollMore's room at the foot flipped every render (React's error 185): the page went blank.
 * On a desk that box of their own cut a card across its middle over an empty band, with nothing to say the list went
 * on (the owner's fresh player at 1728 by 934, 2026-12-22).
 */
function CardList(props: { readonly cards: readonly CardView[]; readonly o: Observation; readonly none?: string }) {
  if (props.cards.length === 0 && props.none !== undefined)
    return (
      <p data-drawer-empty="" className="small" style={{ textAlign: "center", marginTop: 16 }}>
        {props.none}
      </p>
    );
  return (
    <div data-zone={ZONE.deck} style={{ display: "grid", gridTemplateColumns: `repeat(2, ${CARD.w}px)`, gap: 8, marginTop: 8, justifyContent: "center", paddingBottom: 4 }}>
      {props.cards.map((c) => (
        <DeckCard key={c.uid} card={c} o={props.o} />
      ))}
    </div>
  );
}

/** The order a pile's cards are shown in: by name, then tier, so the draw pile's order is never read from it. */
const byName = (a: CardView, b: CardView): number => a.name.localeCompare(b.name) || a.tier - b.tier;

/**
 * The cards in the draw pile, by name: the deck less the hand, the discard pile and what is out of the fight (the pack
 * shows the draw pile as a count; T7 r6 fixer, 2026-12-09, looker-first-timer F10). Empty off a fight.
 */
export function drawPileOf(o: Observation): readonly CardView[] {
  const e = o.screen.view === "encounter" ? o.screen : null;
  if (e === null) return [];
  const away = new Set<unknown>([...e.hand.map((h) => h.uid), ...e.discard.map((c) => c.uid), ...e.exhausted.map((c) => c.uid)]);
  return o.run.deck.filter((c) => !away.has(c.uid)).sort(byName);
}

/** The discard pile's cards, by name; empty off a fight. */
export function discardOf(o: Observation): readonly CardView[] {
  return o.screen.view === "encounter" ? [...o.screen.discard].sort(byName) : [];
}

/** The draw pile's drawer: its cards, in no order a draw could be read from. */
function DrawPile(props: Props) {
  const o = props.model.obs;
  return o === null ? null : <CardList cards={drawPileOf(o.inner)} o={o.inner} none="No cards are left to draw." />;
}

/** The discard pile's drawer. */
function DiscardPile(props: Props) {
  const o = props.model.obs;
  return o === null ? null : <CardList cards={discardOf(o.inner)} o={o.inner} none="No cards are in the discard pile." />;
}

// ---- a rest, the trader, and what the run plays over a page ------------------------------------------------------

/** A card drawn small, as the trader's deck is: its removal's choice. */
export const SMALL = { w: 96, h: 134 } as const;

/**
 * The size a small card is laid out at before it is drawn at `SMALL`: with Names on, a hand card's at its widest
 * (table.tsx `HAND_WIDEST`), as the fight lays out every card it draws, so a face's marks and their names fit as they do
 * in the hand (G2 r2, LN191: laid out at 96 px, Temper's and Raise the Fold's names took three and four lines, and a
 * face whose words stood at the edge of the shell's last two picture steps never came to rest, which blanks the page).
 */
export function smallLayout(names: boolean): { readonly w: number; readonly h: number } {
  return names ? { w: HAND_WIDEST, h: Math.round(HAND_WIDEST * 1.4) } : SMALL;
}

/** A card laid out at `layout` and drawn at `size`: scaled down from its top left, its box the drawn card's. */
export function SmallCard(props: { readonly layout: { readonly w: number; readonly h: number }; readonly size?: { readonly w: number; readonly h: number }; readonly children: ReactNode }) {
  const size = props.size ?? SMALL;
  if (props.layout.w === size.w) return <>{props.children}</>;
  const k = Math.round((size.w / props.layout.w) * 1000) / 1000;
  return (
    <span style={{ position: "relative", display: "block", width: size.w, height: size.h }}>
      <span style={{ position: "absolute", left: 0, top: 0, width: props.layout.w, height: props.layout.h, transform: `scale(${k})`, transformOrigin: "0 0" }}>{props.children}</span>
    </span>
  );
}

/**
 * The people who keep the stops between fights, by the art run's id of their bust (G1: `bust.<id>`), each with their
 * name and what they do there, a tooltip (screens.json: Merchant, "Tansy, at the house's door"; Rest site, "Keld's
 * forge"). Regression (G2 r1 p1, looker-rules 3): the trader and the bench were plain lists with no one at them, and the
 * cast stage's busts of both were drawn on no page.
 */
export const HOSTS = {
  // A4 r4 fixer (2026-12-20; L102): her keepsakes are on her counter beside her cards (economy `fence.relics`).
  trader: { name: "Tansy", line: "She sells cards and keepsakes for gold at your door, and for gold she takes a card out of your deck." },
  // A4 r3 (2026-12-19; LN469): her bench is an event now, and what she makes there costs.
  smith: { name: "Keld", line: "She makes things from stone and metal, and what she makes costs." },
  // ADDENDUM-18 (2026-12-20; LN671): the mountain by its name (bible/story.ts `MOUNTAIN`); a tooltip stands alone.
  surveyor: { name: "Marl", line: `He maps the ground under ${MOUNTAIN}, and leaves his marks for whoever comes after.` },
} as const;
export type Host = keyof typeof HOSTS;

/**
 * A host's bust as the first thing of the row they stand by, at that row's height: a picture, never a control.
 * Regression (seen on the pages, 2026-12-22): it hung beside the event's picture, a card's height tall outside the row's
 * box, and covered the first words of the story under them (Keld's Cottage, at 1728 by 934).
 */
function HostBust(props: { readonly who: Host; readonly size: number }) {
  const h = HOSTS[props.who];
  const tip = useTip({ title: h.name, line: h.line }, { focusable: false });
  const { size } = props;
  return (
    <span {...tip} role="img" aria-label={h.name} data-host={props.who} style={{ flex: "none", alignSelf: "flex-start", width: size, height: size, borderRadius: "var(--radius-card)", overflow: "hidden", background: RUN.shut[1], border: "var(--stroke) solid var(--ink)", boxSizing: "border-box" }}>
      <Art artKey={`bust/${props.who}`} w={size} h={size} fit="contain" />
    </span>
  );
}

/**
 * A card the trader sells or a card of the deck she takes out: pressing it buys or removes it; its price under it, a
 * card she takes out marked with the removal's glyph before its gold (G2 r1 p1, looker-screen 2, looker-first-timer F2:
 * the deck's cards stood over the same gold price as her stock, a Pick at 75 read as a Pick for sale, and one press took
 * it out). What pressing it does is drawn as claims the gate holds to the engine's step (page.ts `Says`,
 * B5.29-page-says): the price costs that much gold, and a card taken out leaves the deck.
 *
 * A card she sells is drawn as what it is now (`stock`). Bought on this visit, it stands faded under the deck's glyph,
 * with no price under it; past the gold's reach, its face is dimmed (its price reads as any other's), and its tooltip says
 * the gold it costs and the gold there is. Regression (G2 r2, looker-rules 1, looker-first-timer F7: a card bought stood
 * in her row at its price, faded as a card the gold did not reach was, and only its hover said "Sold."; looker-screen 10:
 * a card the gold did not reach was drawn at full ink and its tooltip said "Buy it for 75 gold."). `size`: drawn at that
 * size, laid out at a card's (her shelves, which the window's width sets). `full`: its price before her half price
 * (ADDENDUM-12, 2026-12-19; LN538), drawn struck out before its price, the card marked "Half price".
 */
export function TradeCard(props: { readonly face: CardFaceView; readonly uid: number; readonly k: ActionKey | null; readonly o: Observation; readonly price: number; readonly zone: string; readonly line: string; readonly small?: boolean; readonly size?: Size; readonly leaves?: boolean; readonly stock?: Stock; readonly full?: number | undefined }) {
  const f = faceOf(props.face, props.uid, props.o);
  const tip = useSaid({ title: f.said.title, line: `${props.line} ${f.said.line}`, ...whyMore(props.stock === "short", props.line, `Buy ${f.said.title}`) });
  const names = useSnap().shell.settings.labels;
  const phone = useForm() === "phone";
  const size = props.small === true ? SMALL : (props.size ?? CARD);
  // A phone's trader lays her cards out at the room's read face (phone/views.tsx), its words at their own sizes; the
  // desk's shelves draw a card's layout at their size.
  const layout = props.small === true ? smallLayout(names) : phone && props.size !== undefined ? props.size : CARD;
  const stock = props.stock ?? "open";
  const on = props.k === null ? null : [props.k as string];
  const leaves = on !== null && props.leaves === true ? saysAttrs({ what: "leaves", of: `card:${props.uid}`, n: null, on }) : {};
  const costs = on === null ? {} : saysAttrs({ what: "costs", of: VALUE.gold, n: props.price, on });
  return (
    <span className="col" data-stock={stock === "open" ? undefined : stock} style={{ alignItems: "center", gap: 4 }} {...leaves}>
      <Peekable card={props.face} uid={props.uid} o={props.o} w={size.w} h={size.h} face={layout}>
        <ActionButton actionKey={props.k} tip={tip} style={bare}>
          <span style={{ position: "relative", display: "block" }}>
            <span style={{ display: "block", opacity: STOCK_INK[stock] }}>
              <SmallCard layout={layout} size={size}>
                <Card face={faceFor(f.face, names)} w={layout.w} h={layout.h} zone={props.zone} tips kindWord={false} />
              </SmallCard>
            </span>
            {stock === "sold" && <SoldMark glyph="deck" />}
            {props.full !== undefined && stock !== "sold" && <HalfMark />}
          </span>
        </ActionButton>
      </Peekable>
      <WarePrice price={props.price} stock={stock} out={props.leaves === true} full={props.full} claims={costs} />
    </span>
  );
}

/**
 * What the trader's page says stands on a tag of the place's shut stone, as the run page's words stand on slabs over its
 * section (ADDENDUM-15 item 1, 2026-12-20). Behind her shelves her scene's bluffs and yard stand as light as 2.2 to 1
 * against the paper ink (test/legible.ts), and words on them could not be read.
 */
const ON_TAG: CSSProperties = { background: RUN.shut[1], color: "var(--paper)", padding: "1px 8px" };

/**
 * A ware's price under it, on its tag: the gold glyph and the price, a card she takes out the removal's glyph before it,
 * a half price the full one struck out before it. A ware the gold does not reach says so by its face, dimmed and no
 * control, and its tooltip; its price reads as any other's. A ware bought keeps its price's room, so nothing in her row
 * moves (B5.13). Regression (ADDENDUM-15 item 1): a price out of reach stood in the removal's dark rose at three
 * quarters, 1.2 to 1 on the page, and the full price struck out at 4.4 to 1.
 */
export function WarePrice(props: { readonly price: number; readonly stock: Stock; readonly claims: Readonly<Record<string, string>>; readonly out?: boolean; readonly full?: number | undefined }) {
  const { price, stock, out, full } = props;
  return (
    <span className="display" {...props.claims} {...(out === true ? { "data-price-out": "" } : {})} style={{ display: "inline-flex", alignItems: "center", gap: 3, fontSize: "var(--fs-md)", ...ON_TAG, visibility: stock === "sold" ? "hidden" : undefined }}>
      {out === true && <Glyph name="out" size={18} />}
      <Glyph name="gold" size={18} />
      {full !== undefined && <s data-full-price="">{full}</s>}
      <span>{price}</span>
    </span>
  );
}

/**
 * How her half price's slip stands over a card, in px: its height, and how much of it lies on the card's frame. The rest
 * rises over the card, into the room each page keeps there (the desk's `SLIP_ROOM`, a phone's phone/pages.ts `WARE_CAP`).
 */
export const HALF_SLIP = { h: 20, on: 4 } as const;
/** The room the desk keeps over her first shelf for that slip, beside the page's own gap, in px. */
const SLIP_ROOM = 8;

/**
 * Over a card at her half price (ADDENDUM-12, 2026-12-19; LN538): the words, on a slip over its top edge. A picture,
 * never a control. Regression (a player at the hosted copy, 2026-12-22): the slip hung 10 px over the edge, whatever its
 * height, so its foot lay on the card's name.
 */
function HalfMark() {
  return (
    <span data-half-price="" className="display" style={{ position: "absolute", left: "50%", bottom: `calc(100% - ${HALF_SLIP.on}px)`, height: HALF_SLIP.h, boxSizing: "border-box", transform: "translateX(-50%)", display: "grid", placeItems: "center", whiteSpace: "nowrap", padding: "0 8px", borderRadius: 999, background: "var(--paper)", border: "var(--stroke) solid var(--hot)", fontSize: "var(--fs-sm)", lineHeight: 1, pointerEvents: "none" }}>
      Half price
    </span>
  );
}

/** What a card she sells is now: for sale, bought on this visit, or past what the gold reaches. */
export type Stock = "open" | "sold" | "short";

/** How strongly a card she sells is inked, by what it is now. */
export const STOCK_INK: Readonly<Record<Stock, number>> = { open: 1, sold: 0.4, short: 0.6 };

/** An ink let through to what is under it, by `n` of 1. */
const thin = (ink: string, n: number): string => (n === 1 ? ink : `color-mix(in srgb, ${ink} ${Math.round(n * 100)}%, transparent)`);

/**
 * How a ware that is no card (a keepsake, her removal's offer) is inked: its paper, its frame and its picture as a
 * card's are, and its words whole until it is sold, so the name of a keepsake the gold does not reach reads. Its button
 * takes no dimming of the shell's own (`button`: theme/css.ts dims a disabled button that holds no card). Regression (a
 * player at the hosted copy, 2026-12-22): both dimmed it, to a quarter of its ink, and its name could not be read.
 */
export function wareInk(stock: Stock) {
  const n = STOCK_INK[stock];
  return {
    button: { opacity: 1 },
    paper: (line: "solid" | "dashed", ink: string) => ({ border: `var(--stroke) ${line} ${thin(ink, n)}`, background: thin("var(--paper)", n) }),
    picture: { opacity: n },
    words: { opacity: stock === "sold" ? n : 1 },
  } as const;
}

/**
 * The tooltip's first line on a ware she sells, by what it is now: a card, or a keepsake (`thing`). `full`: a card at her
 * half price, its price before it (ADDENDUM-12, 2026-12-19; LN538).
 */
export function stockLine(stock: Stock, price: number, gold: number, thing: "card" | "keepsake" = "card", full?: number): string {
  if (stock === "sold") return thing === "card" ? "You bought it. It's in your deck now." : "You bought it. You keep it for the rest of the run.";
  if (stock === "short") return `It costs ${price} gold, and you have ${gold}.`;
  return full === undefined ? `Buy it for ${price} gold.` : `Half price: buy it for ${price} gold, not ${full}.`;
}

/** A glyph over a ware bought on this visit: the deck's over a card, now in the deck; a keepsake's over a keepsake; the removal's over her removal, used. A picture, never a control. */
export function SoldMark(props: { readonly glyph: "deck" | "relic" | "out" }) {
  return (
    <span aria-hidden="true" data-sold-mark="" style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", pointerEvents: "none" }}>
      <span style={{ display: "grid", placeItems: "center", width: 52, height: 52, borderRadius: "50%", background: "var(--paper)", border: "var(--stroke) solid var(--ink)" }}>
        <Glyph name={props.glyph} size={34} />
      </span>
    </span>
  );
}

/** A keepsake she sells, as the Fence's view holds it. */
type KeepsakeForSale = FenceView["relics"][number];

/**
 * A keepsake she sells (ADDENDUM-12, 2026-12-19; LN538, LN541): its picture and name, a card's size, the whole of it the
 * button that buys it, its price under it as a card's is, and what it does in its tooltip (as Spire's shop holds its
 * relics). Drawn whether or not the gold reaches it: out of reach, dimmed (its price reads as any other's), and its
 * tooltip says the gold it costs and the gold there is; bought, faded under the keepsake's glyph. Regression: only a
 * keepsake the gold reached was drawn, as a plain button with the engine's name for it.
 */
function KeepsakeWare(props: { readonly relic: KeepsakeForSale; readonly k: ActionKey | null; readonly gold: number; readonly size: Size }) {
  const r = props.relic;
  const stock: Stock = r.sold ? "sold" : props.k === null ? "short" : "open";
  const tip = useTip({ title: r.name, line: `${stockLine(stock, r.price, props.gold, "keepsake")} ${r.text}`, ...whyMore(stock === "short", stockLine(stock, r.price, props.gold, "keepsake"), `Buy ${r.name}`) });
  const costs = props.k === null ? {} : saysAttrs({ what: "costs", of: VALUE.gold, n: r.price, on: [props.k as string] });
  const pic = Math.round(props.size.w * 0.62);
  const ink = wareInk(stock);
  return (
    <span className="col" data-keepsake-ware={r.relic} data-stock={stock === "open" ? undefined : stock} style={{ alignItems: "center", gap: 4 }}>
      <ActionButton actionKey={props.k} tip={tip} style={{ ...bare, ...ink.button }}>
        <span style={{ position: "relative", display: "block", width: props.size.w, height: props.size.h }}>
          <span className="col" style={{ width: "100%", height: "100%", boxSizing: "border-box", alignItems: "center", justifyContent: "center", gap: 8, padding: 8, borderRadius: "var(--radius-card)", ...ink.paper("solid", "var(--ink)") }}>
            <span aria-hidden="true" style={{ width: pic, height: pic, flex: "none", borderRadius: "var(--radius)", overflow: "hidden", ...ink.picture }}>
              <Art artKey={keepsakeArt(r.relic)} w={pic} h={pic} fit="contain" />
            </span>
            <span className="display" style={{ fontSize: "var(--fs-md)", lineHeight: 1.15, textAlign: "center", ...ink.words }}>
              {r.name}
            </span>
          </span>
          {stock === "sold" && <SoldMark glyph="relic" />}
        </span>
      </ActionButton>
      <WarePrice price={r.price} stock={stock} claims={costs} />
    </span>
  );
}

/**
 * The trader's words: what she does on this visit, true now. A1 r2 (2026-12-12, verifier finding 4): after a removal the
 * page still said she would take one out. While the gold does not reach the removal no card of the deck is drawn for it,
 * so the line names its price. Regression (G2 r1 p1, looker-rules 7): with no card in reach the line still said to buy
 * one; it says only what the gold does, and nothing when the gold does nothing here.
 */
export function traderLine(fence: { readonly removalUsed: boolean; readonly removalPrice: number }, removals: number, buyable = 1, keepsakes = 0): string | null {
  // ADDENDUM-12 (2026-12-19; LN538): her keepsakes are drawn with her cards; where the gold reaches a keepsake and no
  // card, the line says the keepsake, and "one" never stands for a card it does not name.
  const what = buyable > 0 ? "a card" : keepsakes > 0 ? "a keepsake" : null;
  const one = what === "a card" ? "one" : "a card";
  if (fence.removalUsed) return what === null ? null : `Buy ${what} with gold.`;
  // A4 r4 fixer (2026-12-20; LN34, B5.21-words): beside her two shelves, her keepsakes and her removal's offer, her line
  // holds the page inside its words at rest (facts.tsx `budgets.service`): the prices under her wares say it is gold.
  if (removals > 0) return what === null ? "Pay to take a card out of your deck." : `Buy ${what}, or pay to take ${one} out of your deck.`;
  return what === null ? `Taking a card out of your deck costs ${fence.removalPrice} gold.` : `Buy ${what}. Taking ${one} out of your deck costs ${fence.removalPrice} gold.`;
}

/** The gap between the cards of the trader's removal row, in px. */
const REMOVE_GAP = 8;

/** The most cards a line of the trader's removal row holds: nine stand inside the narrowest window of the grid. */
export const REMOVE_LINE = 9;

/**
 * The width of the trader's removal row for `n` cards, in px: a set count of cards a line, the lines as even as they go
 * (11 cards: 6 and 5), so the window's width never decides where a line breaks. Regression (G2 integrator, 2026-12-12,
 * `screen.resize-sweep`): the row wrapped by the window's width, and a resize past 1050 px moved a card a whole line.
 */
export function removeRowWidth(n: number): number {
  const cols = Math.ceil(n / Math.ceil(Math.max(1, n) / REMOVE_LINE));
  return cols * SMALL.w + (cols - 1) * REMOVE_GAP + 1;
}

/** The ring round the trader's removal row: dashed, in the removal glyph's rose, drawn outside its box so nothing moves. */
const REMOVE_RING: CSSProperties = { outline: "var(--stroke) dashed var(--hot)", outlineOffset: 6, borderRadius: 8 };

/** The removal's mark on its row's ring, at the top-left corner, so it stands in the window at the row's widest: the glyph, what it does in its tooltip. */
function RemoveMark(props: { readonly price: number }) {
  const tip = useTip({ title: "Take a card out", line: `Tansy takes the card you press out of your deck, for ${props.price} gold. Once a visit.` }, { focusable: false });
  return (
    <span {...tip} role="img" aria-label="Take a card out" data-remove-mark="" style={{ position: "absolute", left: -24, top: -24, zIndex: 1, display: "grid", placeItems: "center", width: 32, height: 32, borderRadius: "50%", background: "var(--paper)", border: "var(--stroke) solid var(--hot)" }}>
      <Glyph name="out" size={22} />
    </span>
  );
}

/** What the card the trader just took out says. */
export const goneWords = (name: string): { readonly title: string; readonly line: string } => ({ title: `${name} is out`, line: `Tansy took ${name} out of your deck.` });

/** A card just taken out of the deck, drawn small and faded, the removal's glyph over it: the trader's, in the removal row's place, or what `says`. */
export function GoneCard(props: { readonly card: CardView; readonly o: Observation; readonly says?: { readonly title: string; readonly line: string } }) {
  const c = props.card;
  const f = faceOf(c, c.uid, props.o);
  const names = useSnap().shell.settings.labels;
  const tip = useTip(props.says ?? goneWords(c.name), { focusable: false });
  return (
    <span {...tip} role="img" aria-label={`${c.name} is out of your deck`} data-removed={String(c.uid)} style={{ position: "relative", display: "block", width: SMALL.w, height: SMALL.h, ...REMOVE_RING }}>
      <span style={{ display: "block", opacity: 0.45 }}>
        <SmallCard layout={smallLayout(names)}>
          <Card face={faceFor(f.face, names)} w={smallLayout(names).w} h={smallLayout(names).h} zone="removed" kindWord={false} />
        </SmallCard>
      </span>
      <span aria-hidden="true" style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center" }}>
        <span style={{ display: "grid", placeItems: "center", width: 44, height: 44, borderRadius: "50%", background: "var(--paper)", border: "var(--stroke) solid var(--hot)" }}>
          <Glyph name="out" size={30} />
        </span>
      </span>
    </span>
  );
}

/** The gap between the wares of one of the trader's shelves, in px. */
const WARE_GAP = 14;
/** The gap between the trader's groups in a row (her bust and her cards; her own shelf and her keepsakes), in px. */
const GROUP_GAP = 36;
/** The height a ware's price line keeps under it, its gap included, in px. */
const WARE_PRICE = 30;
/** The height her own shelf's caption keeps over it, in px. */
const OWN_CAPTION = 24;
/** The room the trader's line and her way out keep over and under her two rows, their gaps and her slip's room included, in px. */
const TRADER_REST = 36 + 44 + 3 * 12 + SLIP_ROOM;

/** What the trader lays out: her first shelf's cards, her own shelf's, her keepsakes, and whether her removal's offer stands. */
type Wares = { readonly first: number; readonly own: number; readonly keepsakes: number; readonly removal: boolean };

/** Her two rows, each its wares and the gaps between them: the first her first shelf (her bust beside it), the second her own shelf, her keepsakes and her removal. */
function shelfRows(n: Wares): { readonly first: { readonly count: number; readonly gaps: number }; readonly second: { readonly count: number; readonly gaps: number } } {
  const row = (count: number, groups: number) => ({ count, gaps: Math.max(0, count - groups) * WARE_GAP + Math.max(0, groups - 1) * GROUP_GAP });
  const removal = n.removal ? 1 : 0;
  return { first: row(n.first, 1), second: row(n.own + n.keepsakes + removal, (n.own > 0 ? 1 : 0) + (n.keepsakes > 0 ? 1 : 0) + removal) };
}

/** The width her wider row takes at ware size `size`, in px: her bust and first shelf, or her second row. Her scene's door and cart stand outside it (ADDENDUM-13 item 3). */
export function shelvesWidth(size: Size, n: Wares): number {
  const { first, second } = shelfRows(n);
  return Math.max(size.h + GROUP_GAP + first.count * size.w + first.gaps, second.count * size.w + second.gaps);
}

/**
 * The size the trader draws her wares at (ADDENDUM-12, 2026-12-19; LN538): a card's, or smaller where the window does
 * not hold both her rows at it. Her first row is her bust (square, a ware's height) and her first shelf; her second, her
 * own shelf, her keepsakes and her removal's offer (LN539), each group its wares side by side. Both rows and her line and
 * way out stand in the page.
 */
export function wareSize(box: Size, n: Wares): Size {
  const k = CARD.h / CARD.w;
  const w = box.w - 2 * PAD;
  const h = box.h - BAR - 2 * PAD;
  const { first, second } = shelfRows(n);
  const byFirst = (w - GROUP_GAP - first.gaps) / (first.count + k);
  const bySecond = second.count === 0 ? Infinity : (w - second.gaps) / second.count;
  const byHeight = (h - TRADER_REST - 2 * WARE_PRICE - (n.own > 0 ? OWN_CAPTION : 0)) / (2 * k);
  const cw = Math.floor(Math.min(CARD.w, byFirst, bySecond, byHeight));
  return { w: cw, h: Math.round(cw * k) };
}

/** Her own shelf's caption (ADDENDUM-12, 2026-12-19; LN538): the words over it, what they mean in its tooltip. */
function OwnCaption() {
  const tip = useTip({ title: "Only at Tansy's", line: "Cards no fight gives you. Any deck can use them." }, { focusable: false });
  return (
    <span {...tip} className="display" data-own-caption="" style={{ fontSize: "var(--fs-md)", lineHeight: `${OWN_CAPTION - 4}px`, height: OWN_CAPTION - 4, ...ON_TAG, paddingTop: 0, paddingBottom: 0 }}>
      Only at Tansy's
    </span>
  );
}

/** What her removal's offer is now: to be opened, past the gold's reach, used on this visit, or with no card to take. */
export type RemovalStock = "open" | "short" | "used" | "none";

/** The tooltip's line on her removal's offer, by what it is now (ADDENDUM-12, 2026-12-19; LN539). */
export function removalLine(stock: RemovalStock, price: number, gold: number): string {
  if (stock === "used") return "Tansy takes one card out a visit, and she has.";
  if (stock === "short") return `It costs ${price} gold, and you have ${gold}.`;
  if (stock === "none") return "No card of your deck can come out.";
  return `Opens your deck. Press the card she takes out, for ${price} gold, or go back with nothing taken.`;
}

/** The message her removal's offer sends, and its deck's way back (ADDENDUM-12, 2026-12-19; LN539). */
export const OPEN_REMOVAL: Msg = { t: "removing", open: true };
export const SHUT_REMOVAL: Msg = { t: "removing", open: false };

/**
 * Her removal's offer (ADDENDUM-12, 2026-12-19; LN539): its glyph and its words at a ware's size, its price under it as a
 * ware's is. A press opens her deck over her page (`CONTROL.remove`); nothing is taken until a card of it is pressed.
 * Past the gold's reach it is dimmed, its price as any other's, and its tooltip says why; used on this visit, the card she took
 * out stands in its place (or, after a reload, which keeps no card, the offer faded under the removal's glyph).
 * Regression: her deck was drawn under her shelves at every visit, a press on any card of it took it out at once, and
 * there was no reading it without taking one.
 */
function RemovalOffer(props: { readonly stock: RemovalStock; readonly price: number; readonly gold: number; readonly size: Size; readonly gone: CardView | null; readonly o: Observation; readonly send: Props["send"] }) {
  const tip = useTip({ title: "Take a card out", line: removalLine(props.stock, props.price, props.gold), ...whyMore(props.stock === "short", removalLine(props.stock, props.price, props.gold), "Take a card out") });
  const glyph = Math.round(props.size.w * 0.42);
  if (props.stock === "used" && props.gone !== null)
    return (
      <span className="col" data-removal={props.stock} style={{ alignItems: "center", gap: 4 }}>
        <span style={{ display: "grid", placeItems: "center", width: props.size.w, height: props.size.h }}>
          <GoneCard card={props.gone} o={props.o} />
        </span>
        <span style={{ height: WARE_PRICE - 4 }} />
      </span>
    );
  const stock: Stock = props.stock === "open" ? "open" : props.stock === "used" ? "sold" : "short";
  const ink = wareInk(stock);
  return (
    <span className="col" data-removal={props.stock} style={{ alignItems: "center", gap: 4 }}>
      <UiButton control={CONTROL.remove} tip={tip} disabled={props.stock !== "open"} label="Take a card out" onClick={() => props.send({ kind: "local", msg: OPEN_REMOVAL })} style={{ ...bare, ...ink.button }}>
        <span style={{ position: "relative", display: "block", width: props.size.w, height: props.size.h }}>
          <span className="col" style={{ width: "100%", height: "100%", boxSizing: "border-box", alignItems: "center", justifyContent: "center", gap: 10, padding: 8, borderRadius: "var(--radius-card)", ...ink.paper("dashed", "var(--hot)") }}>
            <span aria-hidden="true" style={{ display: "grid", placeItems: "center", width: glyph, height: glyph, borderRadius: "50%", border: "var(--stroke) solid var(--hot)", ...ink.picture }}>
              <Glyph name="out" size={Math.round(glyph * 0.6)} />
            </span>
            <span className="display" style={{ fontSize: "var(--fs-md)", lineHeight: 1.15, textAlign: "center", ...ink.words }}>
              Take a card out
            </span>
          </span>
          {props.stock === "used" && <SoldMark glyph="out" />}
        </span>
      </UiButton>
      <WarePrice price={props.price} stock={props.stock === "short" ? "short" : props.stock === "used" ? "sold" : "open"} claims={{}} />
    </span>
  );
}

/**
 * Her deck opened over her page for her removal (ADDENDUM-12, 2026-12-19; LN539): what to do, each card the engine would
 * take out (its `removeCard` actions) at the removal's price in the removal's ring, and Back, which shuts it with no card
 * taken out and no gold spent, as Escape does (slice.tsx `cancel`). Her page stands under it, inert. Its words are in
 * the ink for paper. Regression (ADDENDUM-15 item 1, the Mac's browser check of the hosted b5251c643): on its paper they
 * kept the page's paper ink, and its heading and prices read 1 to 1. The paper is a sheet over her dimmed stall, not the
 * whole page (seen on the pages, 2026-12-22: her place turned plain white).
 */
function RemovalDeck(props: { readonly removable: readonly { readonly card: CardView; readonly key: ActionKey }[]; readonly price: number; readonly o: Observation; readonly send: Props["send"] }) {
  const backTip = useTip({ title: "Back", line: "Shut your deck. Nothing is taken out and no gold is spent." });
  return (
    <div data-region="removal" className="col" style={{ position: "absolute", inset: 0, zIndex: 2, alignItems: "center", justifyContent: "center", padding: PAD, boxSizing: "border-box", background: "color-mix(in srgb, var(--ground) 60%, transparent)" }}>
      <div className="col" style={{ alignItems: "center", gap: 24, padding: "20px 28px", background: "var(--paper)", color: "var(--on-paper)", border: "var(--stroke) solid var(--ink)", borderRadius: "var(--radius-card)" }}>
        <h2 className="display" style={{ margin: 0, fontSize: "var(--fs-xl)", lineHeight: 1.2 }}>
          {`Pick the card Tansy takes out of your deck, for ${props.price} gold.`}
        </h2>
        <div className="row" data-zone="remove" style={{ position: "relative", justifyContent: "center", gap: REMOVE_GAP, flexWrap: "wrap", width: removeRowWidth(props.removable.length), flex: "none", ...REMOVE_RING }}>
          <RemoveMark price={props.price} />
          {props.removable.map(({ card: c, key }) => (
            <TradeCard key={c.uid} face={c} uid={c.uid as unknown as number} k={key} o={props.o} price={props.price} zone="remove" line={`Take it out of your deck for ${props.price} gold.`} small leaves />
          ))}
        </div>
        <UiButton control={CONTROL.removeBack} tip={backTip} onClick={() => props.send({ kind: "local", msg: SHUT_REMOVAL })}>
          Back
        </UiButton>
      </div>
    </div>
  );
}

/**
 * Tansy at the door, the trader (the core's Fence, content/map.ts `door`): her bust by the cards she sells, each its
 * price in gold; her removal, each card the engine would take out (its `removeCard` actions) at the removal's price, in
 * a ring of their own with the removal's mark; once one is taken out, that card in the removal's place; and the way on. A card she sells that the gold does not reach is drawn with no control (LN28: gold's
 * use). Regression (A1 r2 verifier finding 2): every card of the deck was drawn for removal, Hard's Rubble among them,
 * which the engine never takes out (core run/fence.ts `removable`), so the page kept a rule of its own.
 *
 * ADDENDUM-12 (2026-12-19; LN538, LN541): her shelves are Spire's shop's. Her first row is her bust and five cards a
 * fight could offer, one at half price and marked so; her second, her own shelf of two cards no fight gives (core
 * `FenceView.secondShelf`, read with the first through `cardsForSale`), her three keepsakes, each drawn with its price
 * whether or not the gold reaches it, and her removal's offer. Every ware stands at the size `wareSize` sets. Her deck
 * is drawn for the removal only once its offer is pressed (LN539), over her page, with a way back (`RemovalDeck`).
 *
 * ADDENDUM-13 item 3 (2026-12-20): her page stands in her own place, the house's door and her handcart at night
 * (skin/theatre.tsx `TraderRoom`), drawn under her shelves with the door and the cart outside them.
 */
function Trader(props: Props) {
  const o = pageObs(props.model);
  const legal = props.model.legal;
  const leaveTip = useTip({ title: "Leave", line: "Go back to the map." });
  if (o === null || o.inner.screen.view !== "fence") return <Page {...props} region="fence">{null}</Page>;
  const fence = o.inner.screen;
  const gold = o.inner.run.gold;
  const inner = legal.flatMap((l) => (l.action.t === "inner" ? [{ key: l.key, a: l.action.action }] : []));
  const buy = (card: string) => inner.find((x) => x.a.t === "buyCard" && x.a.card === card)?.key ?? null;
  const keep = (relic: RelicId) => inner.find((x) => x.a.t === "buyRelic" && x.a.relic === relic)?.key ?? null;
  const removals = inner.flatMap((x) => (x.a.t === "removeCard" ? [{ key: x.key, uid: x.a.card as unknown as number }] : []));
  const removable = o.inner.run.deck.flatMap((c) => {
    const r = removals.find((x) => x.uid === (c.uid as unknown as number));
    return r === undefined ? [] : [{ card: c, key: r.key }];
  });
  const leave = inner.find((x) => x.a.t === "leaveFence")?.key ?? null;
  const forSale = cardsForSale(fence);
  const first = forSale.filter((c) => c.shelf === "first");
  const own = forSale.filter((c) => c.shelf === "second");
  const drawn = [...forSale.map((c) => buy(c.slot.card.card)), ...fence.relics.map((r) => keep(r.relic)), ...removable.map((r) => r.key), leave];
  const reach = forSale.filter((c) => !c.slot.sold && buy(c.slot.card.card) !== null).length;
  const line = traderLine(fence, removable.length, reach, fence.relics.filter((r) => !r.sold && keep(r.relic) !== null).length);
  const removal: RemovalStock = fence.removalUsed ? "used" : removable.length > 0 ? "open" : gold < fence.removalPrice ? "short" : "none";
  const opened = props.model.removing === true && removal === "open";
  const wares = { first: first.length, own: own.length, keepsakes: fence.relics.length, removal: true };
  const size = wareSize(props.box.size, wares);
  const prices = playedGame(o.inner).content.economy.cardPrice;
  const card = (c: (typeof forSale)[number], uid: number) => {
    const k = c.slot.sold ? null : buy(c.slot.card.card);
    const stock: Stock = c.slot.sold ? "sold" : k === null ? "short" : "open";
    const listed = (prices as Readonly<Record<string, number | undefined>>)[c.slot.card.rarity];
    const full = c.shelf === "first" && listed !== undefined && c.slot.price < listed ? listed : undefined;
    return <TradeCard key={`${c.shelf}:${c.slot.card.card}`} face={c.slot.card} uid={uid} k={k} o={o.inner} price={c.slot.price} zone="shop" line={stockLine(stock, c.slot.price, gold, "card", full)} stock={stock} size={size} full={full} />;
  };
  return (
    <Page {...props} region="fence" body={{ gap: 12, isolation: "isolate" }}>
      <TraderRoom clear={Math.min(1, shelvesWidth(size, wares) / props.box.size.w)} />
      <div className="col" inert={opened} aria-hidden={opened ? true : undefined} style={{ alignItems: "center", gap: 12 }}>
        {/* The line keeps its room when it says nothing, so nothing on the page moves (B5.13); its words stand on a tag. */}
        <h2 className="display" style={{ margin: 0, fontSize: "var(--fs-xl)", minHeight: "1.2em", lineHeight: 1.2, ...(line === null ? {} : { ...ON_TAG, padding: "0 12px" }) }}>
          {line}
        </h2>
        <div className="row" style={{ justifyContent: "center", alignItems: "flex-start", gap: GROUP_GAP, paddingTop: SLIP_ROOM }}>
          <HostBust who="trader" size={size.h} />
          {first.length > 0 && (
            <div className="row" data-zone="shop" style={{ gap: WARE_GAP }}>
              {first.map((c) => card(c, 3000 + c.index))}
            </div>
          )}
        </div>
        <div className="row" style={{ justifyContent: "center", alignItems: "flex-end", gap: GROUP_GAP }}>
          {own.length > 0 && (
            <div className="col" style={{ alignItems: "center", gap: 0 }}>
              <OwnCaption />
              <div className="row" data-zone="own" style={{ gap: WARE_GAP }}>
                {own.map((c) => card(c, 3100 + c.index))}
              </div>
            </div>
          )}
          {fence.relics.length > 0 && (
            <div className="row" data-zone="keepsakes" style={{ gap: WARE_GAP }}>
              {fence.relics.map((r) => (
                <KeepsakeWare key={r.relic} relic={r} k={r.sold ? null : keep(r.relic)} gold={gold} size={size} />
              ))}
            </div>
          )}
          <RemovalOffer stock={removal} price={fence.removalPrice} gold={gold} size={size} gone={props.model.removed ?? null} o={o.inner} send={props.send} />
        </div>
        {leave !== null && (
          <ActionButton actionKey={leave} moveOn="leave" tip={leaveTip}>
            Leave
          </ActionButton>
        )}
        <Leftover legal={leftOver(legal, drawn)} />
      </div>
      {opened && <RemovalDeck removable={removable} price={fence.removalPrice} o={o.inner} send={props.send} />}
    </Page>
  );
}

/** The size an event's picture is drawn at on its page: the voxel vignettes' own shape, two wide to one high. */
const EVENT_ART = { w: 312, h: 156 } as const;

/**
 * An event the run stands at (A4 r3, the author of act three, 2026-12-19; LN469, LN480; event.ts): its name, who keeps
 * it and its picture, its way in, and its choices, each a button with what it costs and what it gives, a gamble's every
 * way with its odds. A choice the run cannot pay stands greyed, with why. Once one is taken: what it did, and Go on.
 */
function EventPage(props: Props) {
  const o = pageObs(props.model);
  const legal = props.model.legal;
  const goTip = useTip({ title: "Go on", line: "Back to the map." });
  const ev = o?.event;
  if (o === null || ev === undefined) return <Page {...props} region="event">{null}</Page>;
  const mech = legal.flatMap((l) => (l.action.t === "inner" && l.action.action.t === "mech" ? [{ key: l.key, payload: l.action.action.payload }] : []));
  const keyOf = (payload: string): ActionKey | null => mech.find((x) => x.payload === payload)?.key ?? null;
  const on = keyOf(GO_ON);
  const drawn = ev.chose === null ? ev.choices.map((c) => keyOf(c.payload)) : [on];
  return (
    <Page {...props} region="event">
      <Backdrop artKey={look.backdrop(placeOfAct(o.inner.run.act))} box={props.box} />
      <div className="col" style={{ ...ON_SLAB, position: "relative", alignItems: "center", gap: 14, padding: "20px 32px 24px", width: "min(704px, 100%)", boxSizing: "border-box" }}>
        <h2 className="display" style={{ margin: 0, fontSize: "var(--fs-xl)", lineHeight: 1.2 }}>
          {ev.name}
        </h2>
        <div className="row" style={{ justifyContent: "center", gap: 14 }}>
          {ev.host !== null && <HostBust who={ev.host} size={EVENT_ART.h} />}
          <span role="img" aria-label={ev.name} data-event-art={ev.id} style={{ width: EVENT_ART.w, height: EVENT_ART.h, borderRadius: "var(--radius-card)", overflow: "hidden", background: RUN.shut[1], border: "var(--stroke) solid var(--ink)", boxSizing: "border-box" }}>
            <Art artKey={`event/${ev.id}`} w={EVENT_ART.w} h={EVENT_ART.h} fit="cover" />
          </span>
        </div>
        {ev.chose === null ? (
          <>
            <p data-words="story" style={{ margin: 0, maxWidth: 640, textAlign: "center", fontSize: "var(--fs-lg)" }}>
              {ev.opening.by === "narrator" ? ev.opening.text : `${ev.host === null ? "" : `${HOSTS[ev.host].name}: `}“${ev.opening.text}”`}
            </p>
            <div data-region="choices" className="col" style={{ gap: 10, alignItems: "stretch", width: "min(640px, 100%)" }}>
              {ev.choices.map((c) => (
                <EventChoiceButton key={c.payload} c={c} k={keyOf(c.payload)} />
              ))}
            </div>
          </>
        ) : (
          <>
            {/* A4 r3 integrator (2026-12-19): after a choice the page says what came of it, in place of the opening line,
                so the page holds its budget of words (the graphics loop's frame cache: 39 words over 30 with both). */}
            <p data-event-said="" data-words="story" className="display" style={{ margin: 0, maxWidth: 640, textAlign: "center", fontSize: "var(--fs-lg)" }}>
              {ev.said ?? ""}
            </p>
            <ActionButton actionKey={on} moveOn="leave" tip={goTip}>
              Go on
            </ActionButton>
          </>
        )}
        <Leftover legal={leftOver(legal, drawn)} />
      </div>
    </Page>
  );
}

/** What an event's choice does, in a sentence: its price and what it gives, or the gamble it is. */
export function choiceLine(c: EventChoiceView): string {
  if (c.walk) return "Leave it and go on.";
  if (c.bet) return c.price === "nothing" ? `A gamble: ${c.gives}.` : `Pay ${c.price} for a gamble: ${c.gives}.`;
  return `Pay ${c.price}, get ${c.gives}.`;
}

/**
 * One choice of an event: its words, and under them what it costs and gives, as rules words (read when wanted and not
 * counted at rest, as shell Offer.tsx says what a thing does); greyed with why where it cannot be paid.
 */
function EventChoiceButton(props: { readonly c: EventChoiceView; readonly k: ActionKey | null }) {
  const c = props.c;
  const line = choiceLine(c);
  const tip = useTip({ title: c.label, line: c.short === null ? line : `${line} ${c.short}` });
  return (
    <ActionButton actionKey={props.k} reason={c.short ?? undefined} tip={tip} {...(c.walk ? { moveOn: "leave" } : {})} attrs={{ "data-choice": c.payload }}>
      <span className="col" style={{ alignItems: "flex-start", gap: 2, textAlign: "left" }}>
        <span>{c.label}</span>
        {!c.walk && (
          <span data-words="rules" style={{ fontSize: "var(--fs-sm)" }}>
            <Words text={line} />
          </span>
        )}
      </span>
    </ActionButton>
  );
}

/**
 * Where the model says the page is: the presented observation's screen; the run page is the rest's while a night at the
 * bunk is still to spend, and while what one did stands (bunk.tsx). The trader is a service of the game's map (content/map.ts `door`), and so is an event the run stands at
 * (A4 r3, 2026-12-19; LN469: content/map.ts `bench`).
 */
export function route(m: Model): Route {
  if (pageObs(m)?.event !== undefined) return { view: "service", service: "event" };
  switch (pageObs(m)?.inner.screen.view) {
    case "encounter":
      return { view: "fight" };
    case "reward":
      return { view: "reward" };
    case "fence":
      return { view: "service", service: "fence" };
    case "over":
      return { view: "ending" };
    default:
      return atBunk(pageObs(m)) || m.rested > 0 || (m.spent ?? null) !== null ? { view: "rest" } : { view: "run" };
  }
}

/** A page drawn by the form of the box: the phone's own (phone/views.tsx) on a phone, the desk's elsewhere. */
const byForm =
  (desk: ComponentType<Props>, phone: ComponentType<Props>): ComponentType<Props> =>
  (props: Props) =>
    createElement(props.box.form === "phone" ? phone : desk, props);

/** The mine entrance (skin/theatre.tsx `Descent`), with a page of the shell's over its left half. */
function AtTheEntrance(props: { readonly children: ReactNode }) {
  const phone = useForm() === "phone";
  return <div className="mine-title">
    <style>{phone ? minePhoneStyle : mineStyle}</style>
    <Descent />
    <div style={{ position:"absolute", inset:"0 50% 0 0" }}>{props.children}</div>
  </div>;
}

export const views: Views<Shape> = {
  title: () => <AtTheEntrance><Title /></AtTheEntrance>,
  // ADDENDUM 10 item 6b (2026-12-19): the difficulty page is dressed as the title is, in the entrance's voxel scene and
  // its palette, with the shell's own choice of Regular or Hard over it.
  newRun: () => <AtTheEntrance><NewRun /></AtTheEntrance>,
  run: byForm(Run, PhoneRun),
  layer: layerOf,
  fight: Fight,
  reward: byForm(Reward, PhoneReward),
  rest: byForm(Rest, PhoneRest),
  services: { fence: byForm(Trader, PhoneTrader), event: byForm(EventPage, PhoneEvent) },
  ending: Ending,
  deals: DEALS_DRESS,
  // G2 (the architect, 2026-12-12): the statistics drawer is stats.tsx's, opened from the run bar (DRAWER.stats).
  drawers: { [DRAWER.deck]: inDrawer(Deck), [DRAWER.draw]: inDrawer(DrawPile), [DRAWER.discard]: inDrawer(DiscardPile), [DRAWER.stats]: inDrawer(Stats) },
  route,
  over: () => null,
  stage: sceneOf,
  keys: (e, m, send) => route(m).view === "fight" && fightKeys(e, m, send),
};
