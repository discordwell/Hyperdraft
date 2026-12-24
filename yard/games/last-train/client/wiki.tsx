// What Last Train gives the shell's in-game wiki (packages/shell/src/game.ts `WikiParts`, `GameClient.upgradesOf`): its
// cards' faces as its own pages draw them (`cardFace`), the cards each becomes (`upgradesFor`), the hand and the table in
// words for a refused action's Why (`why`), and the wiki page of everything on its screens with a meaning, by the words
// its tooltip opens with (`thingPage`), so a new tooltip needs no page of its own, and what heads an event's page (`pageDrawn`). (The owner, LN496, 2026-12-19:
// "hovering over something should bring up a tooltip and clicking should bring up the wiki".)
//
// The words a player reads are the game's terms (../wiki/terms.ts) and the engine's; here, "carriage" and "activate"
// (LN216, LN217, 2026-12-13).

import type { CSSProperties, ReactNode } from "react";
import type { CardDef, CardFaceView, EnemyDef, EnemyView } from "../../../packages/core/src/index.ts";
import { cardLabel, topTier, wordsOf } from "../../../packages/core/src/index.ts";
import type { CardFace, PlateModel, Rect, WhyState } from "../../../packages/shell/src/game.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { CardOf } from "../../../packages/shell/src/ui/card/page.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { openWhy } from "../../../packages/shell/src/wiki/store.ts";
import type { CompiledTerm } from "../../../packages/wiki/src/registry.ts";
import { compileTerms } from "../../../packages/wiki/src/registry.ts";
import { findHits, nameMatchers } from "../../../packages/wiki/src/match.ts";
import { game } from "../content/index.ts";
import { trainTuning } from "../mechanics/train/tuning.ts";
import type { TrainCount } from "../mechanics/train/carriages.ts";
import { withCount } from "./train-said.tsx";
import { eventPage } from "../wiki/pages.ts";
import { HAPPENINGS } from "../wiki/road.ts";
import { terms } from "../wiki/terms.ts";
import type { SignName } from "./foe-signs.ts";
import { layPrice } from "./gives.ts";
import { SIGN_SAYS, TRAIT_SIGNS, moveSigns } from "./foe-signs.ts";
import { TAP, pressed } from "./phone/rect.tsx";
import { riderPage } from "../wiki/pages.ts";
import type { Riding } from "./road.tsx";
import { aspectDrawn } from "./staged.tsx";
import type { Aboard, FoePlace, Model, TrainLayout, Trouble } from "./shape.tsx";
import { faceOf, pageObs } from "./shape.tsx";
import type { HandCard, TrainCard } from "./table.tsx";
import { HER_CHANGE, HIS_HALF, LAMP_OUT, encounterOf, flatcarCards, laysOf, placeOf, playsOf, presentedHand, viewAt } from "./table.tsx";

// ---- cards ---------------------------------------------------------------------------------------------------------

const CARDS = game.content.cards as Readonly<Record<string, CardDef | undefined>>;

const faceAt = (def: CardDef, tier: number): CardFace => faceOf(viewAt(def, tier), 0);

/** A card held out by its kind (gift.tsx), as a found card starts. Null for a kind the pack lacks. */
export function offeredFace(kind: string): CardFaceView | null {
  const def = CARDS[kind];
  return def === undefined ? null : viewAt(def, 0);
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

/** `CardOf` for a carriage: the card as the run's deck holds it, better or not, else (a Cinder made in the fight) the pack's. */
export function CarriageCard(props: { readonly uid: number; readonly kind: string | null }) {
  const kept = pageObs(useSnap().model as Model)?.inner.run.deck.find((c) => (c.uid as unknown as number) === props.uid);
  return <CardOf face={kept !== undefined ? faceOf(kept) : props.kind === null ? null : cardFace(props.kind)} />;
}

// ---- pages ---------------------------------------------------------------------------------------------------------

const FOES = game.content.enemies as Readonly<Record<string, EnemyDef | undefined>>;

/** A foe's wiki page by its kind (`e:<kind>`); null for a kind the pack lacks. The shell gives no way to a page still held back (packages/shell/src/wiki/pages.ts `hasPage`). */
export const foePage = (kind: string): string | null => (FOES[kind] === undefined ? null : `e:${kind}`);

/** The signs of each of a foe's moves, for its page: the ones the fight draws over it. */
export function foeSigns(kind: string, hard = false): ReturnType<typeof moveSigns> {
  const def = FOES[kind];
  return def === undefined ? [] : moveSigns(game.content, def, hard);
}

/** A fitting's wiki page by its key (`r:<key>`); null for a key the pack lacks. */
export const trophyPage = (fitting: string): string | null => (fitting in game.content.relics ? `r:${fitting}` : null);

/** Where a stop of the road is explained, by its kind on the chart; what stands there has a page of its own (`standingPage`). */
export const roadPage = (kind: string | undefined): string => (kind === "pickup" ? "t:pick-up" : kind === "find" || kind === "wreck" ? "t:wreck" : "t:unknown");
/** The page of what stands at an Unknown stop, by its scene in the story, or the Devil's ("deal"); null for a stop where nothing does. */
export const standingPage = (key: string | null | undefined): string | null => (key == null ? null : eventPage(key));

/** What an event's page is headed with: the painting its own page in the run stands in. Null for a page that is no event's, or of one with none. */
export function pageDrawn(page: { readonly id: string }): { readonly sign: ReactNode } | null {
  const picture = HAPPENINGS.find((h) => eventPage(h.key) === page.id)?.picture ?? null;
  return picture === null ? null : { sign: <EventPicture of={picture} /> };
}
function EventPicture(props: { readonly of: string }) {
  const w = useForm() === "phone" ? 190 : 300;
  const h = Math.round((w * 9) / 16);
  return (
    <span data-wiki-picture={props.of} style={{ float: "right", margin: "0 0 8px 14px", width: w, height: h, borderRadius: 6, overflow: "hidden", border: "2px solid var(--game-ink-plum)" }}>
      <Art artKey={props.of} w={w} h={h} alt="" />
    </span>
  );
}

/** Where each kind of stop on the chart is explained, by the word the chart says for it. */
function stopPages(): Readonly<Record<string, string>> {
  const map = game.content.map;
  const pages = Object.entries(map?.kinds ?? {}).flatMap(([kind, { word, does }]): (readonly [string, string])[] => {
    switch (does.does) {
      case "fight":
        return [[word, does.tier === "elite" ? "t:hard-fight" : "t:fight"]];
      case "rest":
      case "study":
      case "either":
        return [[word, "t:water"]];
      case "fence":
        return [[word, "t:shop"]];
      case "event":
        return [[word, roadPage(kind)]];
      default:
        return [];
    }
  });
  return { ...Object.fromEntries(pages), ...(map === undefined ? {} : { [map.last.word]: "t:boss" }) };
}

/** The page of each sign of a foe's move, by what the sign is called. */
function signPages(): Readonly<Record<string, string>> {
  const pages: Readonly<Record<SignName, string>> = {
    hit: "t:intent",
    "car-hit": "u:train.car-hit",
    guard: "t:block",
    drag: "t:drag",
    board: "t:aboard",
    hook: "t:hook",
    pull: "t:knocked-loose",
    tip: "t:knocked-loose",
    cut: "t:knocked-loose",
    kick: "t:knocked-loose",
    light: "t:alight",
    build: "t:model",
    freeze: "t:sit-out",
    turn: "t:back-carriage",
    rob: "t:money",
    halve: "t:heat",
    ash: "t:ash-pan",
    cast: "t:train",
    arrive: "t:intent",
    bet: "e:riverboat_queen",
    "bet-block": "e:riverboat_queen",
    bottle: "e:medicine_show",
  };
  return Object.fromEntries(Object.entries(pages).map(([sign, page]) => [SIGN_SAYS[sign as SignName].title, page]));
}

/**
 * The page of a tooltip whose title says no term or thing by its name: the title up to its colon or its number. The
 * parts of a foe's intent go by their glyphs' names (glyphs.tsx).
 */
const TITLED: Readonly<Record<string, string>> = {
  ...stopPages(),
  ...(game.content.map?.unknown === undefined ? {} : { [game.content.map.unknown]: "t:unknown" }),
  [wordsOf(game).hero ?? ""]: "t:health",
  "End turn": "t:end-of-turn",
  "The lever": "t:end-of-turn",
  Paid: "t:money",
  Costs: "t:money",
  Sold: "t:shop",
  "Remove a card": "t:shop",
  "Remove it": "t:shop",
  "Sell a card": "t:shop",
  Map: "t:map",
  "What you owe": "t:bill-of-sale",
  "A carriage picked up": "t:pick-up",
  "No room for a carriage": "t:pick-up",
  Hidden: "t:smoke",
  "Rides on carriage": "t:berth",
  "Your carriages hit this one first": "t:aim",
  Acts: "t:intent",
  "Left behind": "t:intent",
  // The mark on a boss's bar (table.tsx `barMarkOf`): the house the Company Town's is about, and their own pages for the Queen's and the Devil's.
  [TRAIT_SIGNS.throws.title]: "e:company_house",
  [HER_CHANGE]: "e:riverboat_queen",
  [HIS_HALF]: "e:devil_table",
  [LAMP_OUT]: "e:devil_moon",
  "This turn too": "t:intent",
  "After that": "t:intent",
  Junk: "t:intent",
  ...signPages(),
};

/** What a title can name: the game's terms, then its cards, fittings and foes, each with its page. */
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
 * fitting, foe or term the title names ("Carriage 3: empty" is the carriage's, "Put Brace on carriage 2" is Brace's). Null
 * for a title that names none.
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
function FigureSaid(props: { readonly figure: string; readonly rect: Rect; readonly words: TipWords; readonly page: string | null; readonly acts?: boolean }) {
  const tip = useTip(props.words, { focusable: false, page: props.page, ...(props.acts === true ? { acts: true } : {}) });
  return <span {...tip} data-figure-said={props.figure} style={at(props.rect)} />;
}

/** What a rider aboard says of herself, wherever she is drawn: her name, and what she does for the train. */
export const riderTip = ({ key, name, text }: Aboard): readonly [TipWords, { readonly page: string }] => [{ title: name, line: text }, { page: `u:${riderPage(key)}` }];

/**
 * The place of each rider on the page: her figure, and on a phone a finger's size up from her feet, so that what she
 * stands on keeps its own, and no wider than the room between two of them.
 */
function riderRects(riding: readonly Riding[], phone: boolean): readonly Rect[] {
  return riding.map((r) => {
    const own = r.height * aspectDrawn(r.key);
    const apart = Math.min(...riding.filter((x) => x !== r && x.on === r.on).map((x) => Math.abs(x.feet.x - r.feet.x)));
    const w = phone ? Math.max(own, Math.min(TAP, apart)) : own;
    const h = phone ? Math.max(TAP, r.height) : r.height;
    return { x: r.feet.x - w / 2, y: r.feet.y - h, w, h };
  });
}

/**
 * What stands on the stage, each saying what it is when pointed at: the locomotive, the caboose, the riders on them and
 * each foe (as its plate says it). Drawn under every plate, chip and count, and only while no card is picked up, whose places those are.
 * `aimed`: the foe the sight is on while a press on another moves it there. Regression (a player's run on Hard,
 * 2026-12-23): a press on it, to be sure of the sight, opened its wiki page over the lever, which took the next pull.
 * Regression (a player's look, 2026-12-24): in a fight the riders on the caboose said nothing, and only the map's bar did.
 * `count`: the train's, which the caboose says. Regression (a player's run on Hard, 2026-12-23): Mabel's stop gave a
 * carriage, the fight after it had as many as the one before, and nothing in the fight said why: the Hangman had one.
 */
export function StageWords(props: { readonly l: TrainLayout; readonly foe: (uid: number) => EnemyView | undefined; readonly plateOf: (e: EnemyView, place: FoePlace) => PlateModel; readonly aimed: number | null; readonly count: TrainCount | undefined; readonly riding: readonly Riding[]; readonly aboard: readonly Aboard[] }) {
  const { l, riding } = props;
  const phone = useForm() === "phone";
  const box = (r: Rect): Rect => (phone ? pressed(r) : r);
  return (
    <>
      <FigureSaid figure="engine" rect={box(l.engine.box)} words={saysOf("locomotive")} page="t:locomotive" />
      <FigureSaid figure="caboose" rect={box(l.caboose.box)} words={withCount(saysOf("caboose"), props.count)} page="t:caboose" />
      {riderRects(riding, phone).map((rect, i) => {
        const who = props.aboard.find((a) => a.key === riding[i]!.key);
        if (who === undefined) return null;
        const [words, { page }] = riderTip(who);
        return <FigureSaid key={who.key} figure={`rider:${who.key}`} rect={rect} words={words} page={page} />;
      })}
      {l.foes.map((f) => {
        const e = props.foe(f.uid);
        return e === undefined ? null : <FigureSaid key={f.uid} figure={f.id} rect={box(f.box)} words={{ title: e.name, line: props.plateOf(e, f.place).tip ?? "" }} page={foePage(String(e.enemy))} acts={props.aimed === f.uid} />;
      })}
    </>
  );
}

// ---- a refused action's Why ----------------------------------------------------------------------------------------

/** The least a lay costs (the train's tuning). */
const LAY_LEAST = trainTuning(game).layFloor;

/** Why a hand card can be neither played nor laid now, as a person would say it: what it lacks, read off the page. */
export function refusal(m: Pick<Model, "obs" | "shown" | "view" | "legal">, card: Pick<HandCard, "name" | "type" | "cost" | "tierMark" | "text">): string {
  const name = cardLabel(card);
  const energy = pageObs(m)?.fight?.energy ?? 0;
  const lay = Number(layPrice(card.text) ?? Math.max(LAY_LEAST, card.cost ?? 0));
  const free = flatcarCards(m).some((f) => f.coupled === null && f.marked === null);
  const left = `you have ${energy === 0 ? "none" : energy} left`;
  if (card.type === "junk") return `${name} can't be played. ${energy < lay ? `Coupling it costs ${lay} energy, and ${left}.` : free ? "It can't be coupled now." : "It can be coupled, but you have no empty carriage."}`;
  const cost = card.cost ?? 0;
  if (energy < cost) return `${name} costs ${cost} energy, and ${left}.`;
  return `${name} can't be played or coupled now.`;
}

/**
 * A hand card's tooltip where it can go nowhere now: why, and a way on that asks the wiki about it. The words as they are
 * for one that can. Regression (the kit, 2026-12-22): it said "It can't be played or laid now." and not what it lacked.
 */
export function whyNot(m: Model, card: HandCard, words: TipWords): TipWords {
  if (playsOf(m.legal, card.uid).length + laysOf(m.legal, card.uid).length > 0) return words;
  const line = refusal(m, card);
  return { ...words, line, more: { label: "Why?", go: () => openWhy(line, `Play ${cardLabel(card)}`) } };
}

const SITS: Readonly<Record<"boarder" | "rest" | "drag", string>> = { boarder: "sits out, a foe stands on it", rest: "sits out the next time", drag: "sits out for Drag" };

/**
 * The fight as a refused action's Why sends it, in the game's words and only what the page shows: the hand, each carriage
 * and its card, Heat, Drag, energy, and each foe with its health, where it stands and its next move where it is read.
 */
export function why(m: Model): WhyState | null {
  const o = pageObs(m);
  const enc = encounterOf(o);
  const fight = o?.fight ?? null;
  if (enc === null || fight === null) return null;
  const hand = (presentedHand(m)?.hand ?? []).map((h) => (playsOf(m.legal, h.uid).length + laysOf(m.legal, h.uid).length > 0 ? cardLabel(h) : `${cardLabel(h)} (not now)`));
  const train = flatcarCards(m).map((f) => {
    const out = (c: TrainCard): string => (c.sits === null ? "" : `, ${SITS[c.sits]}`);
    const on = f.coupled === null ? null : `${f.coupled.name}${out(f.coupled)}`;
    const laid = f.marked === null ? null : `${f.marked.name}, coupled this turn${out(f.marked)}`;
    return `carriage ${f.flatcar}: ${[on, laid].filter((x) => x !== null).join("; ") || "empty"}`;
  });
  const foes = enc.enemies.map((e) => {
    const p = placeOf(e, m.view);
    const next = enc.intentsHidden || e.intentHidden === true ? null : (e.intent?.text ?? null);
    return { name: e.name, health: `${e.hp} of ${e.maxHp}`, ...(e.block > 0 ? { block: e.block } : {}), stands: p.at === "aboard" ? `aboard carriage ${p.flatcar}` : p.at, next: next ?? "hidden in the smoke" };
  });
  return { hand, table: { energy: fight.energy, heat: fight.train.heat, drag: fight.train.drag, highballCosts: fight.highballCost, train, foes } };
}
