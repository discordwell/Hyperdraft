// What Last Train gives the shell's in-game wiki (packages/shell/src/game.ts `WikiParts`, `GameClient.upgradesOf`): its
// cards' faces as its own pages draw them (`cardFace`), the cards each becomes (`upgradesFor`), the hand and the table in
// words for a refused action's Why (`why`), and the wiki page of everything on its screens with a meaning, by the words
// its tooltip opens with (`thingPage`), so a new tooltip needs no page of its own. (The owner, LN496, 2026-12-19:
// "hovering over something should bring up a tooltip and clicking should bring up the wiki".)
//
// The words a player reads are the game's terms (../wiki/terms.ts) and the engine's; here, "carriage" and "activate"
// (LN216, LN217, 2026-12-13).

import type { CSSProperties, ReactNode } from "react";
import { useLayoutEffect, useRef } from "react";
import type { CardDef, CardFaceView, EnemyView } from "../../../packages/core/src/index.ts";
import { cardTextAt, tierMark, topTier } from "../../../packages/core/src/index.ts";
import type { CardFace, PlateModel, Rect, WhyState } from "../../../packages/shell/src/game.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { setCardFace } from "../../../packages/shell/src/ui/card/faces.ts";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { openWhy } from "../../../packages/shell/src/wiki/store.ts";
import type { CompiledTerm } from "../../../packages/wiki/src/registry.ts";
import { compileTerms } from "../../../packages/wiki/src/registry.ts";
import { findHits, nameMatchers } from "../../../packages/wiki/src/match.ts";
import { game } from "../content/index.ts";
import { trainTuning } from "../mechanics/train/tuning.ts";
import { terms } from "../wiki/terms.ts";
import { pressed } from "./phone/rect.tsx";
import type { FoePlace, Model, TrainLayout, Trouble } from "./shape.tsx";
import { faceOf, pageObs } from "./shape.tsx";
import type { HandCard } from "./table.tsx";
import { encounterOf, flatcarCards, laysOf, placeOf, playsOf, presentedHand } from "./table.tsx";

// ---- cards ---------------------------------------------------------------------------------------------------------

const CARDS = game.content.cards as Readonly<Record<string, CardDef | undefined>>;

/** A card of the pack at a tier as no fight prints it: what an offer, the deck and the wiki show. */
function faceAt(def: CardDef, tier: number): CardFace {
  const at = def.type === "junk" ? null : tier > 0 ? def.upgraded : def.base;
  const text = cardTextAt({ game, combat: null }, def, tier);
  const face: CardFaceView = { card: def.id, name: def.name, type: def.type, rarity: def.rarity, cost: at?.cost ?? null, symbols: [], upgraded: tier > 0, tier, tierMark: tierMark(game, def, tier), text, upgrade: null };
  return faceOf(face, 0);
}

/** A card's face by its id, as an offer draws it: the wiki's page `c:<id>`. Null for an id the pack lacks. */
export function cardFace(id: string): CardFace | null {
  const def = CARDS[id];
  return def === undefined ? null : faceAt(def, 0);
}

/**
 * Each card a card can be made into, in order, as the pack makes it (the owner, LN528, 2026-12-19: "right clicking on a
 * card selection should show upgrades"): none for a card at its top or one that is never played; null for a face the
 * pack does not hold.
 */
export function upgradesFor(face: CardFace): readonly CardFace[] | null {
  const def = face.id === undefined ? undefined : CARDS[face.id];
  if (def === undefined) return null;
  if (def.type === "junk") return [];
  const from = face.tier ?? (face.upgraded ? 1 : 0);
  return Array.from({ length: Math.max(0, topTier(game) - from) }, (_, i) => faceAt(def, from + 1 + i));
}

/**
 * Put inside a card drawn small (a phone's name tab, a carriage's chip): it draws nothing, and names the card to the
 * shell (ui/card/faces.ts), so that the card held says its whole words and what it becomes, as a card drawn whole does.
 * Regression (LN528, 2026-12-22): on a phone a hand card held said how to play it, and neither what it does nor its
 * better card, on a desk and a phone a carriage held said neither.
 */
export function CardOf(props: { readonly face: CardFace | null }) {
  const ref = useRef<HTMLSpanElement>(null);
  const { face } = props;
  useLayoutEffect(() => {
    if (ref.current !== null) setCardFace(ref.current, face);
  });
  return face === null ? null : <span ref={ref} data-card={face.title} data-card-small="" hidden />;
}

/** `CardOf` for a carriage: the card as the run's deck holds it, better or not, else (a Cinder made in the fight) the pack's. */
export function CarriageCard(props: { readonly uid: number; readonly kind: string | null }) {
  const kept = pageObs(useSnap().model as Model)?.inner.run.deck.find((c) => (c.uid as unknown as number) === props.uid);
  return <CardOf face={kept !== undefined ? faceOf(kept) : props.kind === null ? null : cardFace(props.kind)} />;
}

// ---- pages ---------------------------------------------------------------------------------------------------------

const FOES = game.content.enemies as Readonly<Record<string, { readonly name: string; readonly acts: readonly number[] } | undefined>>;

/** The act whose foes the wiki keeps to itself (packages/wiki/src/ask.ts `hiddenAct`): the last of several. */
const HIDDEN_ACT = game.content.acts.length > 1 ? Math.max(...game.content.acts.map((a) => a.act)) : 0;

/** A foe's wiki page by its kind (`e:<kind>`); null for a kind the pack lacks and for a foe first met in the last act, which the wiki leaves out. */
export function foePage(kind: string): string | null {
  const def = FOES[kind];
  if (def === undefined) return null;
  return def.acts.length > 0 && Math.min(...def.acts) === HIDDEN_ACT ? null : `e:${kind}`;
}

/** A fitting's wiki page by its key (`r:<key>`); null for a key the pack lacks. */
export const trophyPage = (fitting: string): string | null => (fitting in game.content.relics ? `r:${fitting}` : null);

/** The attribute that names a thing's wiki page on its anchor (ui/Tip.tsx `pageOfOpen`), or none. */
export const thingAttr = (page: string | null): Readonly<Record<string, string>> => (page === null ? {} : { "data-thing": page });

/** Where each kind of stop on the chart is explained, by the word the chart says for it. */
function stopPages(): Readonly<Record<string, string>> {
  const map = game.content.map;
  const pages = Object.values(map?.kinds ?? {}).flatMap(({ word, does }): (readonly [string, string])[] => {
    switch (does.does) {
      case "fight":
        return [[word, does.tier === "elite" ? "t:hard-fight" : "u:train.foes"]];
      case "rest":
      case "study":
      case "either":
        return [[word, "t:water"]];
      case "fence":
        return [[word, "t:shop"]];
      case "prize":
        return [[word, "t:find"]];
      case "mech":
        return [[word, does.act === "offer" ? "t:the-offer" : "t:pick-up"]];
      default:
        return [];
    }
  });
  return { ...Object.fromEntries(pages), ...(map === undefined ? {} : { [map.last.word]: "u:train.foes" }) };
}

/**
 * The page of a tooltip whose title says no term or thing by its name: the title up to its colon or its number. The
 * parts of a foe's intent go by their glyphs' names (glyphs.tsx).
 */
const TITLED: Readonly<Record<string, string>> = {
  ...stopPages(),
  "End turn": "t:end-of-turn",
  Paid: "t:scrip",
  Costs: "t:scrip",
  Sold: "t:shop",
  "Remove a card": "t:shop",
  "A flatcar picked up": "t:pick-up",
  "No room for a flatcar": "t:pick-up",
  Hidden: "t:smoke",
  Hit: "t:intent",
  "Hits a car": "u:train.car-hit",
  Acts: "t:intent",
  Arrives: "t:intent",
  "Left behind": "t:intent",
  Boards: "t:aboard",
  Hook: "t:hook",
  Pull: "t:intent",
  Builds: "t:model",
  Junk: "t:intent",
};

/** What a title can name: the game's terms, then its cards, fittings and foes, each with its page (null: the wiki keeps it to itself). */
type Named = { readonly matchers: readonly RegExp[]; readonly page: string | null };
const thing = (name: string, page: string | null): Named => ({ matchers: nameMatchers(name), page });
const NAMED: readonly Named[] = [
  ...compileTerms(terms).terms.map((t: CompiledTerm): Named => ({ matchers: t.matchers, page: `t:${t.id}` })),
  ...Object.entries(CARDS).flatMap(([id, d]) => (d === undefined ? [] : [thing(d.name, `c:${id}`)])),
  ...Object.entries(game.content.relics).map(([id, d]) => thing(d.name, `r:${id}`)),
  ...Object.entries(FOES).flatMap(([id, d]) => (d === undefined ? [] : [thing(d.name, foePage(id))])),
];

/**
 * The wiki page of a thing on the game's screens by its tooltip's title: what `TITLED` says of it, else the first card,
 * fitting, foe or term the title names ("Flatcar 3: free" is the flatcar's, "Put Brace on flatcar 2" is Brace's). Null
 * for a title that names none, and for one that names a foe the wiki keeps to itself.
 */
export function thingPage(title: string): string | null {
  const titled = TITLED[title.replace(/(?:: .*| -?\d+)$/, "")];
  if (titled !== undefined) return titled;
  // A title opens with a capital where the term's own word has none ("Draw pile").
  const [as, low] = [title, `${title.charAt(0).toLowerCase()}${title.slice(1)}`].map((t) => findHits(NAMED, t)[0]);
  const hit = low !== undefined && low.start < (as?.start ?? Infinity) ? low : as;
  return hit?.term.page ?? null;
}

/** Where a foe stands, as its tooltip opens: the words the wiki's pages of the three places go by. */
const PLACE_SAID: Readonly<Record<Trouble, string>> = { ahead: "A foe ahead.", alongside: "A foe alongside.", aboard: "A foe aboard." };

/** A foe's plate with where it stands said first in its tooltip, so its place has a page a word away. */
export const placed = (plate: PlateModel, place: FoePlace): PlateModel => ({ ...plate, tip: `${PLACE_SAID[place.at]} ${plate.tip ?? ""}`.trim() });

/** The words of one of the game's terms as its tooltip says them: its name with a capital, and its short line. */
function saysOf(id: string): TipWords {
  const t = terms.terms.find((x) => x.id === id);
  if (t === undefined) throw new Error(`client/wiki.tsx: the wiki has no term ${id}`);
  return { title: `${t.name.charAt(0).toUpperCase()}${t.name.slice(1)}`, line: t.short };
}

/** A mark of the chart's key with what it means when pointed at: the trouble's own term. Plain for a mark of other words. */
export function MarkSaid(props: { readonly trouble: Trouble | null; readonly style: CSSProperties; readonly children: ReactNode }) {
  const tip = useTip(props.trouble === null ? { title: "", line: "" } : saysOf(props.trouble), { page: props.trouble === null ? null : `t:${props.trouble}` });
  return (
    <span {...(props.trouble === null ? {} : tip)} style={props.style}>
      {props.children}
    </span>
  );
}

/** A figure of the stage's place on the page, which draws nothing and says what the figure is when pointed at. */
function FigureSaid(props: { readonly figure: string; readonly rect: Rect; readonly words: TipWords; readonly page: string | null }) {
  const tip = useTip(props.words, { focusable: false, page: props.page });
  return <span {...tip} data-figure-said={props.figure} style={at(props.rect)} />;
}

/**
 * What stands on the stage, each saying what it is when pointed at: the locomotive, the caboose and each foe (as its
 * plate says it). Drawn under every plate, chip and count, and only while no card is picked up, whose places those are.
 */
export function StageWords(props: { readonly l: TrainLayout; readonly foe: (uid: number) => EnemyView | undefined; readonly plateOf: (e: EnemyView, place: FoePlace) => PlateModel }) {
  const { l } = props;
  const phone = useForm() === "phone";
  const box = (r: Rect): Rect => (phone ? pressed(r) : r);
  return (
    <>
      <FigureSaid figure="engine" rect={box(l.engine.box)} words={saysOf("locomotive")} page="t:locomotive" />
      <FigureSaid figure="caboose" rect={box(l.caboose.box)} words={saysOf("caboose")} page="t:caboose" />
      {l.foes.map((f) => {
        const e = props.foe(f.uid);
        return e === undefined ? null : <FigureSaid key={f.uid} figure={f.id} rect={box(f.box)} words={{ title: e.name, line: props.plateOf(e, f.place).tip ?? "" }} page={foePage(String(e.enemy))} />;
      })}
    </>
  );
}

// ---- a refused action's Why ----------------------------------------------------------------------------------------

/** The least a lay costs (the train's tuning). */
const LAY_LEAST = trainTuning(game).layFloor;

/** Why a hand card can be neither played nor laid now, as a person would say it: what it lacks, read off the page. */
export function refusal(m: Pick<Model, "obs" | "shown" | "view" | "legal">, card: Pick<HandCard, "name" | "type" | "cost">): string {
  const energy = pageObs(m)?.fight?.energy ?? 0;
  const lay = Math.max(LAY_LEAST, card.cost ?? 0);
  const free = flatcarCards(m).some((f) => f.coupled === null && f.marked === null);
  const left = `you have ${energy === 0 ? "none" : energy} left`;
  if (card.type === "junk") return `${card.name} can't be played. ${energy < lay ? `Laying it costs ${lay} energy, and ${left}.` : free ? "It can't be laid now." : "It can be laid, but you have no free flatcar."}`;
  const cost = card.cost ?? 0;
  if (energy < cost) return `${card.name} costs ${cost} energy, and ${left}.`;
  return `${card.name} can't be played or laid now.`;
}

/** A hand card's tooltip where it can go nowhere now: its way on asks the wiki why. The words as they are for one that can. */
export function useWhyNot(card: HandCard, words: TipWords): TipWords {
  const m = useSnap().model as Model;
  if (playsOf(m.legal, card.uid).length + laysOf(m.legal, card.uid).length > 0) return words;
  return { ...words, more: { label: "Why?", go: () => openWhy(refusal(m, card), `Play ${card.name}`) } };
}

const SITS: Readonly<Record<"boarder" | "drag", string>> = { boarder: "sits out, a foe stands on it", drag: "sits out for Drag" };

/**
 * The fight as a refused action's Why sends it, in the game's words and only what the page shows: the hand, each flatcar
 * and its carriage, Heat, Drag, energy, and each foe with its health, where it stands and its next move where it is read.
 */
export function why(m: Model): WhyState | null {
  const o = pageObs(m);
  const enc = encounterOf(o);
  const fight = o?.fight ?? null;
  if (enc === null || fight === null) return null;
  const hand = (presentedHand(m)?.hand ?? []).map((h) => (playsOf(m.legal, h.uid).length + laysOf(m.legal, h.uid).length > 0 ? h.name : `${h.name} (not now)`));
  const train = flatcarCards(m).map((f) => {
    const on = f.coupled === null ? null : `${f.coupled.name}${f.coupled.sits === null ? "" : `, ${SITS[f.coupled.sits]}`}`;
    const laid = f.marked === null ? null : `${f.marked.name}, laid this turn`;
    return `flatcar ${f.flatcar}: ${[on, laid].filter((x) => x !== null).join("; ") || "free"}`;
  });
  const foes = enc.enemies.map((e) => {
    const p = placeOf(e, m.view);
    const next = enc.intentsHidden || e.intentHidden === true ? null : (e.intent?.text ?? null);
    return { name: e.name, health: `${e.hp} of ${e.maxHp}`, ...(e.block > 0 ? { block: e.block } : {}), stands: p.at === "aboard" ? `aboard flatcar ${p.flatcar}` : p.at, next: next ?? "hidden in the smoke" };
  });
  return { hand, table: { energy: fight.energy, heat: fight.train.heat, drag: fight.train.drag, highballCosts: fight.highballCost, train, foes } };
}
