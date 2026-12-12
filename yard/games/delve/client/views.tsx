// Delve's pages (packages/shell/src/game.ts `Views`): the run layer between fights (the act's map over the voxel run's
// section, grid.tsx, with the forge beside it), the fight (fight.tsx, over the stage table.tsx stands), the reward (a
// card for the deck or a relic, and the forge; the run's first choice and the bench's are drawn on it too), a rest just
// taken, the trader (the core's Fence), the ending, the deck drawers, and what the run plays over any page (an act's
// seam, a row's scenes, a won run's ending) in the shell's scene panel. The run bar (bar.tsx) is on every page. A card
// is drawn as the fight draws it (table.tsx `faceOf`: its width as blocks and its tier on the face, its sentence a
// tooltip). Every legal action has one control on its page; one a page draws no part for is a plain button with its
// name (`Leftover`).
//
// A1 r2 (2026-12-12, LN162): the run opens on the first morning's choice and travels the act's map, whose stops hold a
// rest, Keld's bench and Tansy's trade beside the fights, and the story plays on it. How these pages look is G2's; they
// are built from the shell's parts and say what the engine does.

import type { CSSProperties, ReactNode } from "react";
import type { CardFaceView, CardView, HubView, Observation, RelicId } from "../../../packages/core/src/index.ts";
import type { ActionKey, Legal, Route, Size, ViewProps, Views } from "../../../packages/shell/src/game.ts";
import { SCENE_OVER, saysAttrs } from "../../../packages/shell/src/page.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { Title } from "../../../packages/shell/src/app/Title.tsx";
import { Descent, mineStyle } from "./skin/theatre.tsx";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import type { ScenePicture } from "../../../packages/shell/src/ui/Frame.tsx";
import { ScenePanel } from "../../../packages/shell/src/ui/Frame.tsx";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { Glyph, useGlyphTitle } from "../../../packages/shell/src/ui/Glyph.tsx";
import { ThingOffer, offerWidth } from "../../../packages/shell/src/ui/Offer.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { game } from "../content/index.ts";
import { PLACE_NAMES } from "../content/fights.ts";
import { TIER_NAMES } from "../mechanics/types.ts";
import { OreCount, TopBar, metalInk, metalName } from "./bar.tsx";
import { Fight, fightKeys } from "./fight.tsx";
import { ActMap, HARDER, RunSection, Tag, layerOf, placeOfAct, stopsOpen } from "./grid.tsx";
import { RUN } from "./skin.tsx";
import type { DelveObs, GlyphName, Model, Next, OrePay, Shape } from "./shape.tsx";
import { CONTROL, VALUE, ZONE, actWord } from "./shape.tsx";
import { courseTuning } from "../mechanics/course/tuning.ts";
import { forgePrice } from "../mechanics/course/forge.ts";
import { faceFor, faceOf, playedGame, sceneOf } from "./table.tsx";
import { pictureOf } from "./slice.tsx";

type Props = ViewProps<Shape>;

/** The run bar's height, on every page. */
export const BAR = 36;
const PAD = 16;
const CARD = { w: 152, h: 212 } as const;

/** The page's observation: the one presented (a step's first, until a cut). */
const pageObs = (m: Model): DelveObs | null => m.shown ?? m.obs;

/**
 * A button that is a card: no frame of its own, and its words set as a card sets them anywhere else, a two-line title
 * at the left (T7 r3 fixer, 2026-12-09, looker-screen 4: a button centres its text, so "RAISE THE FOLD" stood centred
 * on the reward and left in the hand and the drawer). A laid card's button (course.tsx `LaidCard`) does the same.
 */
export const CARD_BUTTON: CSSProperties = { padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none", textAlign: "left" };
const bare = CARD_BUTTON;

/** A card offered as a reward: pressing it takes it into the deck. Its sentence is its tooltip. */
function OfferedCard(props: { readonly face: CardFaceView; readonly uid: number; readonly k: ActionKey | null; readonly o: Observation }) {
  const f = faceOf(props.face, props.uid, props.o);
  const tip = useTip(f.said);
  const names = useSnap().shell.settings.labels;
  return (
    <ActionButton actionKey={props.k} tip={tip} style={bare}>
      <Card face={faceFor(f.face, names)} w={CARD.w} h={CARD.h} zone={ZONE.reward} tips kindWord={false} />
    </ActionButton>
  );
}

/** A card of the deck, in the drawer. */
function DeckCard(props: { readonly card: CardView; readonly o: Observation }) {
  const f = faceOf(props.card, props.card.uid, props.o);
  const tip = useTip(f.said);
  const names = useSnap().shell.settings.labels;
  return (
    <span {...tip} style={{ display: "inline-flex" }}>
      <Card face={faceFor(f.face, names)} w={CARD.w} h={CARD.h} zone={ZONE.deck} tips kindWord={false} />
    </span>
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
    if (key === undefined) return [];
    // The course's payload is `raise:<uid>` and its price "<n> <metal> ore" (course/forge.ts forgeMenu).
    const uid = /raise:(\d+)$/.exec(h.key)?.[1];
    const card = uid === undefined ? null : (o.inner.run.deck.find((c) => c.uid === Number(uid)) ?? null);
    const price = /^(\d+) (.+) ore$/.exec(h.price);
    const metal = price === null ? -1 : (TIER_NAMES as readonly string[]).indexOf(price[2]!);
    return [{ key, card, hub: h, ore: price === null || metal < 0 ? null : { metal, n: Number(price[1]) } }];
  });
}

/** A forge offer's tile: the card's glyph and name, the tier it goes to, and the price. Its new words are its tooltip. */
const TILE = { w: 184, h: 68 } as const;

/**
 * A forge offer's words: what it costs, then what the card will read (T7 r7 fixer, 2026-12-10, looker-first-timer F5:
 * the hover said nothing of the 3 ore, which only the screen reader's label named).
 */
export function offerWords(offer: Pick<ForgeOffer, "card" | "hub">): { readonly title: string; readonly line: string } {
  const c = offer.card;
  const cost = `It costs ${offer.hub.price}.`;
  return {
    title: c === null ? offer.hub.name : `Forge ${c.name} to ${metalName(c.tier + 1)}`,
    line: offer.hub.gives === undefined ? cost : `${cost} Then it will read: ${offer.hub.gives}`,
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

/** One offer: pressing it pays the ore and raises the card a tier. */
function ForgeButton(props: { readonly offer: ForgeOffer; readonly o: Observation }) {
  const { offer } = props;
  const c = offer.card;
  const to = c === null ? null : c.tier + 1;
  const labels = useSnap().shell.settings.labels;
  const tip = useTip(offerWords(offer));
  if (c === null || to === null)
    return (
      <ActionButton actionKey={offer.key} tip={tip}>
        {offer.hub.name}
      </ActionButton>
    );
  const glyph = faceOf(c, c.uid, props.o).face.glyph ?? "card";
  const ore = offer.ore;
  return (
    // The tile has no fill of its own, so its words take the page's light ink, not the button's, which is for mustard
    // (T7 r9 integrator, 2026-12-11: the voxel skin's dark button ink drew the forge's names on the dark page unread).
    <ActionButton actionKey={offer.key} tip={tip} style={{ ...bare, color: "var(--paper)", width: TILE.w, height: TILE.h, padding: "6px 8px", border: "var(--stroke-hair) solid var(--line)", display: "flex", alignItems: "center", gap: 8 }}>
      <Glyph name={glyph} size={30} />
      <span className="col" style={{ gap: 4, minWidth: 0, alignItems: "flex-start" }}>
        <span className="display" style={{ fontSize: "var(--fs-md)", lineHeight: 1.05, textAlign: "left" }}>
          {c.name}
        </span>
        <span className="display row" style={{ gap: labels ? 6 : 10, alignItems: "center", fontSize: "var(--fs-md)", flexWrap: "nowrap" }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
            <TileGlyph name="tier" size={18} labels={labels} />
            <span>{to}</span>
          </span>
          {ore === null ? (
            <span className="small">{offer.hub.price}</span>
          ) : (
            <TileGlyph name="ore" size={18} labels={labels}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
                <OreCount metal={ore.metal} n={ore.n} />
              </span>
            </TileGlyph>
          )}
        </span>
      </span>
    </ActionButton>
  );
}

/** The card the forge just raised, in the forge's row: its glyph and name, and the tier it stands at now. */
function RaisedTile(props: { readonly card: CardView; readonly o: Observation }) {
  const c = props.card;
  const f = faceOf(c, c.uid, props.o);
  const tip = useTip({ title: `${c.name}, raised to ${metalName(c.tier)}`, line: `It reads now: ${f.said.line}` });
  return (
    <span {...tip} role="img" aria-label={`${c.name}, raised to ${metalName(c.tier)}`} data-raised={c.uid} className="display" style={{ width: TILE.w, height: TILE.h, boxSizing: "border-box", padding: "6px 8px", border: "var(--stroke) dashed var(--focus)", borderRadius: "var(--radius)", display: "flex", alignItems: "center", gap: 8 }}>
      <Glyph name={f.face.glyph ?? "card"} size={30} />
      <span className="col" style={{ gap: 4, minWidth: 0, alignItems: "flex-start" }}>
        <span style={{ fontSize: "var(--fs-md)", lineHeight: 1.05, textAlign: "left" }}>{c.name}</span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 3, fontSize: "var(--fs-md)" }}>
          <Glyph name="tier" size={18} />
          <span>{c.tier}</span>
        </span>
      </span>
    </span>
  );
}

/**
 * The forge (the course's act between fights): its mark, the card it raised on this page, and each offer a tile, `cols`
 * to a row, in a box that scrolls past `maxH`. A page gives it a fixed count of columns, so a new window size never moves
 * a tile to another row, and a height that follows the window's, so the page never jumps by a row (the owner's B5.13:
 * resizing never pops or jumps). It stays while it shows a raise, though no offer is left.
 */
function Forge(props: { readonly offers: readonly ForgeOffer[]; readonly raised: CardView | null; readonly o: Observation; readonly cols: number; readonly maxH: number; readonly kept: number; readonly short?: string | null }) {
  // How high the forge raises a card here: the place's metal (synthesis 2.13; T7 r4 fixer, 2026-12-09,
  // looker-first-timer F8: after one raise Drive Home was no longer offered, and nothing said bluesilver is as high as
  // the Fell's forge goes).
  const tip = useTip({ title: "The forge", line: forgeWords(props.o) });
  // The tiles the forge keeps room for: as many as it held before a raise on this page, so a raise that leaves fewer
  // moves nothing on the page (T7 r3 fixer, 2026-12-09, looker-screen 3: once ore ran short only the raised tile was
  // left, the forge narrowed to one column, and the run page's dig grid moved 97 px under the pointer).
  const tiles = Math.max(props.offers.length + (props.raised === null ? 0 : 1), props.kept);
  const cols = Math.max(1, Math.min(tiles, props.cols));
  const rows = Math.ceil(tiles / cols);
  return (
    <div data-region="forge" className="col" style={{ gap: 8, alignItems: "center", flex: "none" }}>
      <span {...tip} role="img" aria-label="The forge" className="row" style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
        <Glyph name="forge" size={30} />
        {props.offers.length === 0 && props.short != null ? (
          // With nothing on offer the forge says why, in place of its invitation: after a raise that left too little ore
          // for another it still read "Raise a card with ore." over the raised tile alone, with nothing to say why no raise
          // was offered (T7 r11 fixer, 2026-12-11, looker-rules 7; it said why only while no tile stood).
          <span data-forge-short="" className="small">
            {props.short}
          </span>
        ) : (
          <span className="small">{FORGE_LINE}</span>
        )}
      </span>
      <div data-forge-tiles={tiles} style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, ${TILE.w}px)`, gap: 10, minHeight: Math.min(rows * TILE.h + (rows - 1) * 10, Math.max(TILE.h + 4, props.maxH)), alignContent: "start", maxHeight: Math.max(TILE.h + 4, props.maxH), overflowY: "auto", overflowX: "hidden", padding: 2 }}>
        {props.raised !== null && <RaisedTile card={props.raised} o={props.o} />}
        {props.offers.map((f) => (
          <ForgeButton key={f.key} offer={f} o={props.o} />
        ))}
      </div>
    </div>
  );
}

/** The forge's words: where ore comes from, and how high it raises a card in the run's act (its place's metal, course tuning `seamMetal`). */
export function forgeWords(o: Observation): string {
  const top = courseTuning(playedGame(o)).seamMetal[Math.max(1, o.run.act) - 1];
  return `Ore comes from the seam you dig in a fight. A raised card stays raised for the rest of the run.${top === undefined ? "" : ` Here the forge raises a card as high as ${metalName(top)}.`}`;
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
  // The ore held is the run bar's to show, beside it (T7 r9 p1 fixer, 2026-12-11, looker-rules 10; L60).
  return `A raise here takes ${price} ${metalName(top)} ore.`;
}

/** The card the forge raised on this page, as the deck holds it now; null when none was, or it is not yet the raised tier. */
function raisedCard(m: Model, o: DelveObs): CardView | null {
  const r = m.raised;
  const c = r === null ? undefined : o.inner.run.deck.find((x) => (x.uid as unknown as number) === r.uid);
  return c === undefined || c.tier !== r!.tier ? null : c;
}

/** The height of the reward's line that the fight was won. */
const WON_H = 32;
/** The height of the reward's line that names the fight it opens. */
const NEXT_H = 24;
/** The height of a row of relics offered (the shell's `ThingOffer`: its picture, name and words). */
const RELIC_H = 300;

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
  if (next.boss) return `Last fight: ${next.name}`;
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
function Gain(props: { readonly glyph: GlyphName; readonly n: number; readonly says: { readonly title: string; readonly line: string }; readonly metal?: number; readonly attrs: Readonly<Record<string, string>>; readonly size: number; readonly font: string }) {
  const tip = useTip(props.says);
  const ink = props.metal === undefined ? undefined : metalInk(props.metal);
  const fill = ink === undefined ? {} : ({ "--ore-fill": ink, "--ore-vein": "var(--game-ink-paper)" } as CSSProperties);
  return (
    <span {...tip} {...props.attrs} role="img" aria-label={props.says.line} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 3, fontSize: props.font, ...fill }}>
      <Glyph name={props.glyph} size={props.size} />
      <span>{`+${props.n}`}</span>
    </span>
  );
}

/** The reward's line for the fight its choice opens at once, with a harder fight's tags where the run page would have marked its way, and the act's end's heal. */
function NextFight(props: { readonly next: Next }) {
  const tip = useTip(nextTip(props.next));
  const heal = props.next.heal ?? 0;
  return (
    <span {...tip} data-next-fight="" className="row" style={{ gap: 8, alignItems: "center", justifyContent: "center", fontSize: "var(--fs-md)", lineHeight: `${NEXT_H}px`, textAlign: "center" }}>
      <span>{nextWords(props.next)}</span>
      {props.next.harder !== undefined && <HarderTags pay={props.next.harder} />}
      {heal > 0 && <Gain glyph="health" n={heal} size={20} font="var(--fs-md)" says={nextTip(props.next)} attrs={{ "data-act-heal": String(heal) }} />}
    </span>
  );
}

/**
 * The reward's line over the cards offered. T7 r11 fixer (2026-12-11, looker-screen 3): "Take a card for your deck." held
 * three words the page shows (the cards, and Skip beside them) on every reward, the reward over its 30 at rest.
 */
export const TAKE_LINE = "Take a card.";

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
function leftOver(legal: readonly Legal<Shape>[], drawn: readonly (ActionKey | null)[]): readonly Legal<Shape>[] {
  const has = new Set(drawn.filter((k): k is ActionKey => k !== null));
  return legal.filter((l) => !has.has(l.key));
}

/**
 * The run layer's page: the map's stops open now, the forge's offers, and any other legal action, each read from the
 * presented page's own observation, so the page holds still while a step it took plays (its controls are live only at
 * rest).
 */
export function runParts(m: Model) {
  const o = pageObs(m);
  const legal = o?.legal ?? [];
  const layer = layerOf(m);
  const stops = stopsOpen(legal);
  const forge = forgeOffers(o, legal);
  return { layer, stops, forge, rest: leftOver(legal, [...Object.values(stops), ...forge.map((f) => f.key)]) };
}

/**
 * The reward page: the cards offered (each its take's key), the skip, a relic offered (a boss's, or a harder fight's,
 * each its take's key, as the client template draws them), the forge's offers, and any other legal action.
 */
export function rewardParts(m: Model) {
  const o = pageObs(m);
  const legal = o?.legal ?? [];
  const s = o?.inner.screen;
  const choice = s?.view === "reward" ? s.choice : null;
  const inner = legal.flatMap((l) => (l.action.t === "inner" ? [{ key: l.key, a: l.action.action }] : []));
  const take = (card: string) => inner.find((x) => x.a.t === "takeCard" && x.a.card === card)?.key ?? null;
  const keep = (relic: RelicId) => inner.find((x) => x.a.t === "takeRelic" && x.a.relic === relic)?.key ?? null;
  const cards = choice?.choice === "card" ? choice.options.map((f, i) => ({ face: f, key: take(f.card), uid: 1000 + i })) : [];
  const relics = choice !== null && choice !== undefined && choice.choice !== "card" ? choice.options.map((r) => ({ ...r, key: keep(r.relic) })) : [];
  const skip = inner.find((x) => x.a.t === "skipCard")?.key ?? null;
  const forge = forgeOffers(o, legal);
  return { cards, relics, skip, forge, rest: leftOver(legal, [...cards.map((c) => c.key), ...relics.map((r) => r.key), skip, ...forge.map((f) => f.key)]) };
}

/** Each legal action no part of the page draws, as a button with the engine's name for it. */
function Leftover(props: { readonly legal: readonly Legal<Shape>[] }) {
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
function Page(props: Props & { readonly region: string; readonly body?: CSSProperties; readonly children: ReactNode }) {
  const { w } = props.box.size;
  return (
    <>
      <TopBar model={props.model} send={props.send} rect={{ x: 0, y: 0, w, h: BAR }} />
      <div data-region={props.region} className="col" style={{ position: "absolute", left: 0, right: 0, top: BAR, bottom: 0, alignItems: "center", justifyContent: "center", gap: 16, padding: PAD, boxSizing: "border-box", ...props.body }}>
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
const RUN_SLAB = 10;
/** The height the place's name and the run's line keep over the map. */
const RUN_HEAD = 64;
/**
 * The slabs are the section's own shut stone, a block of the place and no grey panel over it (T7 r9 integrator,
 * 2026-12-11: on the dark panel the forge alone took 9 to 15% of the page out of strong colour).
 */
const ON_SLAB: CSSProperties = { background: RUN.shut[1], color: "var(--paper)", border: "var(--stroke) solid var(--ink)", borderRadius: 8, padding: RUN_SLAB };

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
  const { layer, stops, forge, rest } = runParts(props.model);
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
      {layer.map !== undefined && <ActMap map={layer.map} open={stops} w={box.w} h={box.h} style={{ position: "absolute", left: box.x, top: box.y }} />}
      <div style={{ position: "absolute", right: PAD, top: 0, bottom: 0, display: "flex", alignItems: "center" }}>
        <div style={ON_SLAB}>
          <Forge offers={forge} raised={raisedCard(props.model, o)} o={o.inner} cols={f.cols} maxH={room.h - 2 * PAD - 2 * RUN_SLAB} kept={props.model.raised?.offers ?? 0} short={forgeShort(o)} />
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
 * The place's name and what the digging is for, on a slab over the map. A rest just taken is said on the run bar, on
 * whatever page it went on to (bar.tsx `Rested`).
 */
function RunHead(props: { readonly act: number; readonly x: number }) {
  return (
    <div className="col" style={{ position: "absolute", top: PAD / 2, left: props.x, transform: "translateX(-50%)", alignItems: "center", whiteSpace: "nowrap", ...ON_SLAB, padding: `4px ${RUN_SLAB * 1.5}px` }}>
      <span className="row" style={{ gap: 12, alignItems: "center" }}>
        <h2 className="display" style={{ margin: 0, fontSize: "var(--fs-lg)" }}>
          {PLACE_NAMES[placeOfAct(props.act)]}
        </h2>
      </span>
      {/* What the digging is for, on the page it is done (T7 r9 p1 fixer, 2026-12-11, looker-first-timer F7). */}
      <span className="small" data-run-line="">
        {RUN_LINE}
      </span>
    </div>
  );
}

/** The reward: a card for the deck (or none), and the forge, which leaves the card's choice open. */
/**
 * What a reward page offers: the run's own first choice (core `RewardView.opening`, LN122, LN123), the choice of a stop
 * of the map that gives one (Keld's bench, a prize), or a fight's reward. Only a fight's says it was won.
 */
export type RewardKind = "opening" | "prize" | "fight";

/** The kind of the reward a page shows, from its observation: the opening by its mark, a prize by the stop the run stands on. */
export function rewardKind(o: Observation): RewardKind {
  if (o.screen.view === "reward" && o.screen.opening === true) return "opening";
  const map = o.run.map;
  const here = map?.stops.find((s) => s.id === map.at);
  const does = here === undefined ? undefined : game.content.map?.kinds[here.kind]?.does.does;
  // A stop's choice stands on its own row's day; the reward of the fight that ended the day before is a fight's.
  return does === "prize" && here !== undefined && o.run.day === here.row + 1 ? "prize" : "fight";
}

/** The bench's heading: the stop's word for it, as the map names it. */
export const prizeWords = (o: Observation): string => {
  const map = o.run.map;
  const here = map?.stops.find((s) => s.id === map.at);
  return here === undefined ? "Take one." : `${map?.kinds[here.kind] ?? here.kind}: ${here.says === "" ? "take one." : `${here.says}.`}`;
};

/** The heading of a reward page: the fight won, the bench's choice, or the run's own first choice in the game's words. */
function rewardHeading(kind: RewardKind, o: Observation): string {
  if (kind === "opening") return o.words?.opening ?? "Take one.";
  if (kind === "prize") return prizeWords(o);
  return "You won the fight.";
}

function Reward(props: Props) {
  const o = pageObs(props.model);
  const { cards, relics, skip, forge, rest } = rewardParts(props.model);
  // Every control has a tooltip (T7 r2 fixer, 2026-12-09, looker-rules 8: Skip had none).
  const skipTip = useTip({ title: "Skip", line: "Take no card. Your deck stays as it is." });
  if (o === null) return <Page {...props} region="reward">{null}</Page>;
  const { h } = props.box.size;
  // What the forge's rows may take: the page under the bar, less the win's line, the heading, the cards or the relics,
  // the skip, the forge's mark and the gaps.
  const next = o.next ?? null;
  const kind = rewardKind(o.inner);
  const healed = kind === "fight" ? (props.model.healed ?? 0) : 0;
  const paid = kind === "fight" ? (o.paid ?? null) : null;
  // The forge stands on every page after a fight won; before the first fight, with nothing to raise, it says nothing.
  const forged = kind !== "opening" || forge.length > 0;
  const left = h - BAR - 2 * PAD - WON_H - (next === null ? 0 : NEXT_H + 16) - 28 - (cards.length > 0 ? CARD.h : 0) - (relics.length > 0 ? RELIC_H : 0) - (skip !== null ? 44 : 0) - 38 - 5 * 16 - (rest.length > 0 ? 56 : 0);
  return (
    <Page {...props} region="reward">
      {/* The page follows every fight won, and says so: the fight's page cut away from the last foe's fall, and no word on any page said the fight was won (T7 r5 fixer, 2026-12-09, looker-first-timer F5). The run's first choice and the bench's say what they are (A1 r2, LN123). */}
      <span className="row" style={{ gap: 14, alignItems: "center", justifyContent: "center", height: WON_H }}>
        <h2 {...{ [kind === "fight" ? "data-won" : "data-reward-of"]: kind === "fight" ? "" : kind }} className="display" style={{ margin: 0, fontSize: "var(--fs-xl)", lineHeight: `${WON_H}px` }}>
          {rewardHeading(kind, o.inner)}
        </h2>
        {/* What the fight gave, as marks beside the words that it was won: the health got back, and a harder fight's ore. */}
        {healed > 0 && <Gain glyph="health" n={healed} size={26} font="var(--fs-xl)" says={{ title: "Health", line: healedWords(healed) }} attrs={{ "data-healed": String(healed) }} />}
        {paid !== null && <Gain glyph="ore" n={paid.n} size={26} font="var(--fs-xl)" metal={paid.metal} says={{ title: "A harder fight", line: paidWords(paid.says) }} attrs={{ "data-harder-paid": "", "data-pay": String(paid.n) }} />}
      </span>
      {next !== null && <NextFight next={next} />}
      {cards.length > 0 && kind === "fight" && (
        <span className="display" style={{ fontSize: "var(--fs-lg)" }}>
          {TAKE_LINE}
        </span>
      )}
      {cards.length > 0 && (
        <div className="row" data-zone={ZONE.reward} data-glide="" style={{ justifyContent: "center", gap: 18 }}>
          {cards.map((c) => (
            <OfferedCard key={c.uid} face={c.face} uid={c.uid} k={c.key} o={o.inner} />
          ))}
        </div>
      )}
      {/* A relic offered (a boss's, or a harder fight's once one pays it): its picture, name and what it does, the button that takes it, as the client template draws it. */}
      {relics.length > 0 && (
        <div data-region="options" className="row" style={{ gap: 18, alignItems: "stretch", justifyContent: "center", flexWrap: "nowrap" }}>
          {relics.map((r) => (
            <ThingOffer key={r.relic} thing={{ picture: `relic/${r.relic}`, name: r.name, text: r.text }} actionKey={r.key} width={offerWidth(relics.length)} take={{ title: `Take ${r.name}`, line: "It works for the rest of the run." }} moveOn="relic" />
          ))}
        </div>
      )}
      {skip !== null && (
        <ActionButton actionKey={skip} moveOn="skip" tip={skipTip}>
          Skip
        </ActionButton>
      )}
      {forged && <Forge offers={forge} raised={raisedCard(props.model, o)} o={o.inner} cols={FORGE_COLS.reward} maxH={left} kept={props.model.raised?.offers ?? 0} short={forgeShort(o)} />}
      <Leftover legal={rest} />
    </Page>
  );
}

/**
 * The run's last line, in the story's own words (The King Below, story section 8: the ending's last line; the hook's
 * nightly climb): won, the King is beaten and the nights are quiet; lost, Wren falls and his things go on to her door.
 * The ending's pictures are the story layer's (A1, LN40).
 */
export const ENDING = { won: "That night, nothing comes up out of the ground.", lost: "You fall, and his things go on to your door." } as const;

/**
 * The run's end: won or lost, and the way back to the title, with a tooltip as every control of the game's has (T7 r9
 * fixer, 2026-12-11, the verifier's finding 2: it was the one control of delve's pages with none).
 */
function Ending(props: Props) {
  const o = pageObs(props.model);
  const won = o?.inner.screen.view === "over" && o.inner.screen.result === "won";
  const tip = useTip({ title: "Back to the title", line: "This run is over. Start a new one from there." });
  return (
    <Page {...props} region="ending" body={{ gap: 28 }}>
      <h1 className="display" style={{ margin: 0, fontSize: "var(--fs-title)", textAlign: "center", maxWidth: "min(90%, 960px)" }}>
        {won ? ENDING.won : ENDING.lost}
      </h1>
      <button type="button" {...tip} data-control={CONTROL.toTitle} data-move-on="title" onClick={() => props.send({ kind: "title" })}>
        Back to the title
      </button>
    </Page>
  );
}

/** The drawer's title row and the room kept under the cards' box, in px. */
const DRAWER_HEAD = 72;

/**
 * The deck drawer: every card the run holds, as the fight draws it (its width and its tier on its face). The cards scroll
 * in a box of their own that ends above the window's foot, so a card scrolled out of view is seen to be in a list that
 * goes on, not cut by the window (T7 integrator, 2026-12-09: screen.clipping on the drawer at every size).
 */
function Deck(props: Props) {
  const o = props.model.obs;
  if (o === null) return null;
  return <CardList cards={o.inner.run.deck} o={o.inner} />;
}

/** A drawer's cards, two to a row, in a box that scrolls and ends above the window's foot; a line when it holds none. */
function CardList(props: { readonly cards: readonly CardView[]; readonly o: Observation; readonly none?: string }) {
  if (props.cards.length === 0 && props.none !== undefined)
    return (
      <p data-drawer-empty="" className="small" style={{ textAlign: "center", marginTop: 16 }}>
        {props.none}
      </p>
    );
  return (
    <div data-zone={ZONE.deck} style={{ display: "grid", gridTemplateColumns: `repeat(2, ${CARD.w}px)`, gap: 8, marginTop: 8, justifyContent: "center", maxHeight: `calc(100% - ${DRAWER_HEAD}px)`, overflowY: "auto", overflowX: "hidden", paddingBottom: 4 }}>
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

/**
 * A rest just taken (a `travel` to the bunk, which mends and goes on at once): the run page it came to, its head saying
 * what the rest gave back. A rest that goes straight on into a fight is said on the reward before it (`nextTip`).
 */
function Rest(props: Props) {
  return <Run {...props} />;
}

/** A card drawn small, as the trader's deck is: its removal's choice. */
const SMALL = { w: 96, h: 134 } as const;

/**
 * A card the trader sells or a card of the deck she takes out: pressing it buys or removes it; its price under it. What
 * pressing it does is drawn as claims the gate holds to the engine's step (page.ts `Says`, B5.29-page-says): the price
 * costs that much gold, and a card taken out leaves the deck.
 */
function TradeCard(props: { readonly face: CardFaceView; readonly uid: number; readonly k: ActionKey | null; readonly o: Observation; readonly price: number; readonly zone: string; readonly line: string; readonly small?: boolean; readonly leaves?: boolean }) {
  const f = faceOf(props.face, props.uid, props.o);
  const tip = useTip({ title: f.said.title, line: `${props.line} ${f.said.line}` });
  const names = useSnap().shell.settings.labels;
  const size = props.small === true ? SMALL : CARD;
  const on = props.k === null ? null : [props.k as string];
  const leaves = on !== null && props.leaves === true ? saysAttrs({ what: "leaves", of: `card:${props.uid}`, n: null, on }) : {};
  const costs = on === null ? {} : saysAttrs({ what: "costs", of: VALUE.gold, n: props.price, on });
  return (
    <span className="col" style={{ alignItems: "center", gap: 4 }} {...leaves}>
      <ActionButton actionKey={props.k} tip={tip} style={bare}>
        <Card face={faceFor(f.face, names)} w={size.w} h={size.h} zone={props.zone} tips kindWord={false} />
      </ActionButton>
      <span className="display" {...costs} style={{ display: "inline-flex", alignItems: "center", gap: 3, fontSize: "var(--fs-md)", opacity: props.k === null ? 0.5 : 1 }}>
        <Glyph name="gold" size={18} />
        <span>{props.price}</span>
      </span>
    </span>
  );
}

/**
 * The trader's words: what she does on this visit, true now. A1 r2 (2026-12-12, verifier finding 4): after a removal the
 * page still said she would take one out. While the gold does not reach the removal no card of the deck is drawn for it,
 * so the line names its price.
 */
export function traderLine(fence: { readonly removalUsed: boolean; readonly removalPrice: number }, removals: number): string {
  if (fence.removalUsed) return "Buy a card with gold.";
  if (removals > 0) return "Buy a card with gold, or pay to take one out of your deck.";
  return `Buy a card with gold. Taking one out of your deck costs ${fence.removalPrice} gold.`;
}

/**
 * Tansy at the door, the trader (the core's Fence, content/map.ts `door`): the cards she sells, each its price in gold;
 * then, while the visit's removal is not used, each card the engine would take out (its `removeCard` actions) at the
 * removal's price; and the way on. A card she sells that the gold does not reach is drawn with no control (LN28: gold's
 * use). Regression (A1 r2 verifier finding 2): every card of the deck was drawn for removal, Hard's Rubble among them,
 * which the engine never takes out (core run/fence.ts `removable`), so the page kept a rule of its own.
 */
function Trader(props: Props) {
  const o = pageObs(props.model);
  const legal = props.model.legal;
  const leaveTip = useTip({ title: "Leave", line: "Go back to the map." });
  if (o === null || o.inner.screen.view !== "fence") return <Page {...props} region="fence">{null}</Page>;
  const fence = o.inner.screen;
  const inner = legal.flatMap((l) => (l.action.t === "inner" ? [{ key: l.key, a: l.action.action }] : []));
  const buy = (card: string) => inner.find((x) => x.a.t === "buyCard" && x.a.card === card)?.key ?? null;
  const removals = inner.flatMap((x) => (x.a.t === "removeCard" ? [{ key: x.key, uid: x.a.card as unknown as number }] : []));
  const removable = o.inner.run.deck.flatMap((c) => {
    const r = removals.find((x) => x.uid === (c.uid as unknown as number));
    return r === undefined ? [] : [{ card: c, key: r.key }];
  });
  const leave = inner.find((x) => x.a.t === "leaveFence")?.key ?? null;
  const drawn = [...fence.cards.map((c) => buy(c.card.card)), ...removable.map((r) => r.key), leave];
  return (
    <Page {...props} region="fence" body={{ gap: 12 }}>
      <h2 className="display" style={{ margin: 0, fontSize: "var(--fs-xl)" }}>
        {traderLine(fence, removable.length)}
      </h2>
      {fence.cards.length > 0 && (
        <div className="row" data-zone="shop" style={{ justifyContent: "center", gap: 18 }}>
          {fence.cards.map((c, i) => (
            <TradeCard key={c.card.card} face={c.card} uid={3000 + i} k={c.sold ? null : buy(c.card.card)} o={o.inner} price={c.price} zone="shop" line={c.sold ? "Sold." : `Buy it for ${c.price} gold.`} />
          ))}
        </div>
      )}
      {removable.length > 0 && (
        <div className="row" data-zone="remove" style={{ justifyContent: "center", gap: 8, flexWrap: "wrap", maxWidth: (SMALL.w + 8) * 10 }}>
          {removable.map(({ card: c, key }) => (
            <TradeCard key={c.uid} face={c} uid={c.uid as unknown as number} k={key} o={o.inner} price={fence.removalPrice} zone="remove" line={`Take it out of your deck for ${fence.removalPrice} gold.`} small leaves />
          ))}
        </div>
      )}
      {leave !== null && (
        <ActionButton actionKey={leave} moveOn="leave" tip={leaveTip}>
          Leave
        </ActionButton>
      )}
      <Leftover legal={leftOver(legal, drawn)} />
    </Page>
  );
}

/**
 * Every picture the run plays over the page now, in order: the act's seam the last step came through (the act's closing
 * and the next act's opening, `DelveState.seam`), the scenes of the map's row it came to (core `MapView.scenes`), and a
 * won run's ending (core `OverView.ending`), each as the presented page's observation holds it.
 */
export function playedNow(m: Model): readonly ScenePicture[] {
  const page = pageObs(m);
  const o = page?.inner ?? null;
  const seam = (page?.seam ?? []).map(pictureOf);
  const scenes = (o?.run.map?.scenes ?? []).flatMap((x) => x.panels.map(pictureOf));
  const ending = o?.screen.view === "over" ? o.screen.ending.map(pictureOf) : [];
  return [...seam, ...scenes, ...ending];
}

/** The window a picture the run plays is drawn in: the page under the run bar, inset. */
const sceneRect = (box: Props["box"]) => ({ x: PAD, y: BAR + PAD, w: box.size.w - 2 * PAD, h: box.size.h - BAR - 2 * PAD });

/**
 * What the run plays as a step comes to it, over the page the step left, one picture at a time (the shell's
 * ScenePanel): CONTINUE goes on, and after the last the page is the player's (LN162: the row scenes, each act's closing
 * and opening and the ending are drawn with the shell's ScenePanel).
 */
function Played(props: Props) {
  const m = props.model;
  const pictures = playedNow(m);
  const n = Math.min(m.scene, pictures.length - 1);
  const picture = pictures[n];
  if (picture === undefined) return null;
  return <ScenePanel at={{ rect: sceneRect(props.box), radius: 12 }} picture={picture} n={n} of={pictures.length} level={levelOf(m.shell.settings.motion)} onGo={() => props.send({ kind: "local", msg: { t: "scene" } })} />;
}

/**
 * Where the model says the page is: the presented observation's screen; the run page is the rest's while a rest just
 * taken stands. The trader is the one service of the game's map (content/map.ts `door`).
 */
export function route(m: Model): Route {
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
      return m.rested > 0 ? { view: "rest" } : { view: "run" };
  }
}

export const views: Views<Shape> = {
  title: ({ model }) => <div className="mine-title">
    <style>{mineStyle}</style>
    <Descent still={levelOf(model.shell.settings.motion) === "off"} />
    <div className="veil" />
    <div style={{ position:"absolute", inset:"0 50% 0 0" }}><Title /></div>
  </div>,
  run: Run,
  layer: layerOf,
  fight: Fight,
  reward: Reward,
  rest: Rest,
  services: { fence: Trader },
  ending: Ending,
  drawers: { deck: Deck, draw: DrawPile, discard: DiscardPile },
  route,
  // What the run plays now, until the player has gone on from its last picture (page.ts SCENE_OVER, `:<n>` from 1).
  over: (m) => (m.scene < playedNow(m).length ? { name: `${SCENE_OVER}:${m.scene + 1}`, view: Played } : null),
  stage: sceneOf,
  keys: (e, m, send) => route(m).view === "fight" && fightKeys(e, m, send),
};
