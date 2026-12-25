// The fight's page. Its hand is the shell's (ui/hand/Hand.tsx: a press picks a card up and never spends it, LN4015); this
// page says which cards it holds and where each can go: the open sea, or a foe.

import type { CSSProperties, ReactNode } from "react";
import { useState } from "react";
import type { EncounterView, Observation } from "../../../packages/core/src/index.ts";
import { cardLabel } from "../../../packages/core/src/index.ts";
import type { ActionKey, Legal, PlateModel, ViewProps } from "../../../packages/shell/src/game.ts";
import type { Says } from "../../../packages/shell/src/page.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { Hand } from "../../../packages/shell/src/ui/hand/Hand.tsx";
import { layHand } from "../../../packages/shell/src/ui/hand/lay.ts";
import { useHandNow } from "../../../packages/shell/src/ui/hand/now.ts";
import { TurnEnds } from "../../../packages/shell/src/ui/hand/TurnEnds.tsx";
import type { HandCard, Way } from "../../../packages/shell/src/ui/hand/plays.ts";
import { TABLE } from "../../../packages/shell/src/ui/hand/plays.ts";
import { InPlay } from "../../../packages/shell/src/ui/InPlay.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { IntentRow } from "../../../packages/shell/src/ui/plate/IntentChips.tsx";
import { Plate } from "../../../packages/shell/src/ui/plate/Plate.tsx";
import { Captions } from "../../../packages/shell/src/ui/Caption.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { UndoButton } from "../../../packages/shell/src/ui/UndoButton.tsx";
import type { Dress } from "./dress.tsx";
import type { Shape } from "./engine.tsx";
import type { TurnEnd } from "./turn-end.ts";
import { leftBy } from "./turn-end.ts";
import type { Layout, Placed } from "./table.tsx";
import { Boat } from "./boat.tsx";
import { LightString } from "./string.tsx";
import type { WickView } from "../mechanics/wick.ts";
import { WICK_TUNING, wickOf } from "../mechanics/wick.ts";
import { Lights, SINKS, Swell } from "./afloat.tsx";
import { Lured, luredBy } from "./lured.tsx";
import { Burnt } from "./burnt.tsx";
import { Faint } from "./faint.tsx";
import { KeeperNames, NAME_H, isComing, namesOf } from "./keeper.tsx";
import { HandFull, handFullAt, OnOne, LostCard, lostToDark, numbers, winSaid } from "./lantern.tsx";
import { Marked, takenBy } from "./marked.tsx";
import { Lock, lockOn } from "./locks.tsx";
import { paceOf } from "./pace.ts";
import { Played, clearOf, standsOf } from "./flight.tsx";
import { Rises } from "./rises.tsx";
import { signAt, signOf } from "./sign.ts";
import { marksOf as numbersOf } from "./phone/marks.ts";
import { Token } from "./token.tsx";
import type { Sum } from "../mechanics/road.ts";
import { whyNot } from "./wiki.tsx";
import { ARROW, lightOn } from "./skin/aim.ts";
import type { After, Outcome } from "./outcome.tsx";
import { Loss, Mouths, afterAll, aloneOn, outcomeOf, sameFor, wonBy } from "./outcome.tsx";
import { END_W, HAND_WORDS, HERO, LOOK, encounterOf, enemyId, enemyPlate, faceOf, foesOn, handLay, heroPlate, intentOf, layoutOf, marksOf, onSwell, presentedHand, tellerOf } from "./table.tsx";

type Props = ViewProps<Shape>;

/** Every way a card of the hand can be played now: on the open sea, or at a foe. */
const waysOf = (legal: readonly Legal<Shape>[], uid: number): readonly Way[] =>
  legal.flatMap((l) => (l.action.t === "play" && l.action.card === uid ? [{ key: l.key, at: l.action.target === null ? TABLE : enemyId(l.action.target) }] : []));

/** Whether a card needs a foe: it is aimed at one with the arrow, and never carried (the owner, 2026-12-24). */
const aims = (ways: readonly Way[]): boolean => ways.length > 0 && ways.every((w) => w.at !== TABLE);

export function costSays(cost: number | null, ways: readonly { readonly key: ActionKey }[], enc: { readonly unused?: readonly string[] }): Says | null {
  if (cost === null || ways.length === 0 || enc.unused?.includes("energy") === true) return null;
  return { what: "costs", of: "energy", n: cost, on: ways.map((w) => w.key) };
}

export function endTurnKey(legal: readonly Legal<Shape>[]): ActionKey | null {
  return legal.find((l) => l.action.t === "endTurn" && l.action.payload === "")?.key ?? null;
}

function Counter(props: { readonly glyph: string; readonly n: number | null; readonly title: string; readonly line: string; readonly valueOf: string }) {
  const tip = useTip({ title: props.title, line: props.line });
  return (
    <span {...tip} role="img" aria-label={props.n === null ? props.title : `${props.title} ${props.n}`} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "var(--fs-xl)" }}>
      <Glyph name={props.glyph} size={26} />
      {props.n === null ? <span style={{ minWidth: "1.2em" }} /> : <span data-value-of={props.valueOf}>{props.n}</span>}
    </span>
  );
}

/** One thing the plays have left waiting: its words, and its signs. */
type Waits = { readonly line: string; readonly sums: readonly Sum[]; readonly now?: true };
/** What the plays of this turn have left standing, beside what waits for the next. */
function standing(w: WickView | null): Waits[] {
  const out: Waits[] = [], says = (line: string, ...sums: readonly Sum[]) => out.push({ line, sums, now: true });
  const sign = (of: Sum[0], n: number): Sum => (n > 1 ? [of, `\u00d7${n}`] : [of]);
  if (w === null) return out;
  if (w.twice > 0) says(w.twice === 1 ? "Your next card happens twice" : `Your next ${w.twice} cards happen twice`, ["hand", `${w.twice}`], ["twice", "\u00d72"]);
  if (w.third > 0) says(`${w.third === 1 ? "The next card" : w.third === 2 ? "The second card from now" : "The third card from now"} happens twice`, ["hand", ["1st", "2nd", "3rd"][w.third - 1]!], ["twice", "\u00d72"]);
  if (w.wave > 0) says(`Foes take ${w.wave === 1 ? "" : w.wave === 2 ? "twice " : `${w.wave} times `}what your Block stops`, ["guard"], sign("foe", w.wave));
  if (w.lured !== null) says("Foes hit whoever has the most Flame, you or one of them", ["hit"], ["flame"]);
  if (w.misses > 0) says(w.misses === 1 ? "The next hit on you misses" : `The next ${w.misses} hits on you miss`, ["hit"], ["dark", `\u00d7${w.misses}`]);
  if (w.raft > 0) says(w.raft === 1 ? "Your Block stays next turn" : `Your Block stays for ${w.raft} turns`, sign("later", w.raft), ["guard"]);
  return out;
}
export const waitsNow = (w: WickView | null): string[] => standing(w).map((x) => x.line);
const MARK_SIGN: Readonly<Record<string, Sum[0]>> = { guard: "guard", grit: "flame", bleeding: "bleeding", energy: "energy", draw: "draw", hit: "hit" };
/** A line of what comes with the next turn, by the numbers of its own words; one with none is only a thing to come. */
function comesSaid(line: string): Waits {
  const does = line.replace(/^Next turn[:,] /, ""), down = /^you go down to (\d+) energy/.exec(does)?.[1];
  if (down !== undefined) return { line, sums: [["later"], ["energy", down]] };
  return { line, sums: [["later"], ...numbersOf(does.replace(/^./, (c) => c.toUpperCase()).replace(/\.?$/, ".")).flatMap(({ glyph, n }): Sum[] => (MARK_SIGN[glyph] === undefined ? [] : [[MARK_SIGN[glyph]!, glyph === "hit" ? n : `+${n}`]]))] };
}

/** How many plates have room over the button; of the rest it is said how many they are. */
const PLATES = 4;
/** What the plays have left waiting, over the button. "1 Now" stood alone at the right, and nobody knew of what (a stranger, 2026-12-23): each says by its signs what it is. */
function Reminders({ enc }: { readonly enc: EncounterView }) {
  const all = [...standing(wickOf(enc)), ...enc.nextTurn.map(comesSaid)], shown = all.slice(0, all.length > PLATES ? PLATES - 1 : PLATES), more = all.slice(shown.length);
  if (all.length === 0) return null;
  const whole = (line: string): string => line.replace(/\.?$/, ".");
  return (
    <div data-region="to-come" className="tokens" style={{ justifyContent: "flex-end" }}>
      {shown.map((x, i) => <Token key={i} said={{ title: x.now ? "Now" : "Next turn", line: whole(x.line.replace(/^Next turn[:,] ./, (c) => c.at(-1)!.toUpperCase())), sums: x.sums }} size={19} lit={x.now === true} />)}
      {more.length > 0 && <Token said={{ title: "Still to come", line: more.map((x) => whole(x.line)).join(" "), sums: [["later", `+${more.length}`]] }} size={19} />}
    </div>
  );
}

function askOf(choice: { readonly choice: "topdeck" | "exhaustFromHand"; readonly remaining: number; readonly own?: { readonly ev: string } }): ReactNode {
  const top = choice.choice === "topdeck";
  return (
    <>
      {top ? "Pick" : choice.own?.ev === "burnUpTo" ? "Burn up to" : "Burn"} <span data-value-of="choice-left">{choice.remaining}</span>{top && " to draw next"}
    </>
  );
}

/** The health ending the turn now costs, on the button that ends it. */
function costSaid(end: TurnEnd, hp: number, unknown: boolean): { readonly short: string; readonly line: string } {
  const lost = Math.max(0, end.lost);
  const parts = [...(end.hits > 0 ? [`${end.hits} from attacks after Block`] : []), ...(end.bleeds > 0 ? [`${end.bleeds} from Bleeding`] : [])];
  const least = unknown ? "at least " : "";
  if (end.wins !== undefined) return { short: `You win${lost === 0 ? "" : ` • −${lost} health`}`, line: `The last foe falls ${lost === 0 ? "before it can act" : `after you lose ${lost} health`}.` };
  if (end.falls) return { short: "You will fall", line: `You lose ${least}${lost} health: ${parts.join(", ")}. You have ${hp}.` };
  return { short: lost === 0 ? (unknown ? "Attacks unknown" : "No damage") : `−${lost}${unknown ? " or more" : ""} health`, line: lost === 0 ? (unknown ? "Some attacks are unknown." : "No attack gets past your Block.") : `You lose ${least}${lost} health: ${parts.join(", ")}.` };
}

/** What ending the turn on this energy does with the wick, on the button (`short`; what 1 energy would give stands over it, lantern.tsx `OnOne`) and in its words. */
export function wickSaid(rule: WickView | null, { energy, statuses }: Pick<EncounterView, "energy" | "statuses">): { readonly lit: boolean; readonly out: boolean; readonly short: string; readonly line: string } {
  const ones = rule?.ones ?? [1], flame = rule?.spark ?? WICK_TUNING.spark, lit = ones.includes(energy);
  if (lit) return { lit, out: false, short: `Wick lit • +${flame} Flame`, line: `The wick lights. Gain ${flame} Flame.` };
  if (rule?.everyWin === true && (rule.lit > 0 || (statuses["grit"] ?? 0) > 0)) return { lit, out: true, short: "Your light goes out", line: `Your lantern goes out, and all your Flame. End with exactly ${numbers(ones)} energy to keep them.` };
  return { lit, out: false, short: "", line: `End with exactly ${numbers(ones)} energy for ${flame} Flame.` };
}

const turnSaid = ({ enc, hp, turnEnd }: Omit<After, "next">) => ({
  wins: turnEnd?.wins ?? null,
  takes: turnEnd?.takes ?? [],
  cost: costSaid(turnEnd ?? { lost: enc.incoming.lost, falls: enc.incoming.lost >= hp, hits: enc.incoming.afterBlock, bleeds: 0 }, hp, enc.incoming.unknown.length > 0),
  // What the lantern is left with stands over the button then, as it does for a card that would win (lantern.tsx `OnOne`).
  wick: turnEnd?.wins === undefined ? wickSaid(wickOf(enc), enc) : { ...wickSaid(wickOf(enc), enc), out: false, short: "", line: winSaid(wickOf(enc), turnEnd.wins.lantern, enc.energy) },
});

export type Ending = ReturnType<typeof turnSaid> & { /** The wick is seen to burn. */ readonly glows: boolean; /** They are the words of the cards held, `goes`, and not the turn's as it is. */ readonly would: boolean };
/**
 * What the button says of ending the turn: as the cards held would leave it, or as it is. A play let go of goes on being
 * said while it is seen to land: the button took its word back for half a second (filmed 2026-12-23).
 */
export function endingOf(m: Props["model"], enc: EncounterView, goes: readonly string[]): Ending {
  const o = m.shown ?? m.obs!, is = encounterOf(m.obs), here = { enc, hp: o.run.hp, turnEnd: o.turnEnd };
  // The fight is over and still to be seen: a last blow on its way and the foe going under. The button said what it had cost to end the turn (filmed 2026-12-25).
  const over = is === null && m.obs!.run.hp > 0 ? { ...here, turnEnd: { lost: 0, falls: false, hits: 0, bleeds: 0, wins: { lantern: leftBy(m.obs!.lantern) } } } : null;
  const now = turnSaid(over !== null ? over : is === null || is.turn !== enc.turn || is.pending !== null ? here : { enc: is, hp: m.obs!.run.hp, turnEnd: m.obs!.turnEnd });
  // A foe the card held would fell strikes no more: End turn went on naming its blow (filmed 2026-12-24).
  const wins = goes.length > 0 && goes.every((key) => outcomeOf(m.obs, key)?.wins === true), won = { lost: 0, falls: false, hits: 0, bleeds: 0, wins: { lantern: wonBy(goes.map((key) => outcomeOf(m.obs, key))) } };
  const then = wins ? { ...here, turnEnd: won } : afterAll(m.obs, goes), said = then === null ? now : turnSaid(then);
  return { ...said, glows: then === null && turnSaid(here).wick.lit, would: said.cost.short !== now.cost.short || said.wick.short !== now.wick.short };
}

/**
 * The energy the card in hand would leave, `goes` its plays; null where none is held, or it changes nothing. A judge of the
 * films, 2026-12-24: a held card said what it does to a foe and to the turn's end, and not what it leaves to spend.
 */
export function energyAfter(m: Pick<Props["model"], "obs" | "view">, uid: number | null, goes: readonly string[]): number | null {
  const is = encounterOf(m.obs), now = m.view?.encounter?.energy ?? null, card = is?.hand.find((h) => (h.uid as unknown as number) === uid);
  if (now === null || card?.cost == null || goes.length === 0) return null;
  const each = goes.map((key) => afterAll(m.obs, [key])?.enc.energy ?? now - card.cost!), [left] = each;
  return left === undefined || left < 0 || left === now || each.some((n) => n !== left) ? null : left;
}

/** Nothing but ending this turn is left to do. */
export function nothingLeft(m: Pick<Props["model"], "obs" | "legal">, enc: EncounterView): boolean {
  const is = encounterOf(m.obs);
  return is?.turn === enc.turn && is.pending === null && !m.legal.some((l) => l.action.t === "play");
}

/** How the button that ends the turn shows it. A lamp that is lit is no card's word: it burns where ending now lights the wick, and where nothing else is left to do. */
export const endShows = ({ glows, would }: Ending, action: ActionKey | null, ready: boolean): Readonly<Record<string, string>> => ({ ...(glows && action !== null ? { "data-lit": "" } : {}), ...(ready && action !== null ? { "data-ready": "" } : {}), ...(would ? { "data-would": "" } : {}) });

/** What ends the turn, whose words follow the card held (`goes`) until the pointer or the keys are on it (the shell's `TurnEnds`). */
export function Ends(props: { readonly m: Props["model"]; readonly enc: EncounterView; readonly goes: readonly string[]; readonly children: (says: Ending) => ReactNode }) {
  const says = endingOf(props.m, props.enc, props.goes);
  return <TurnEnds held={says.would}>{(counts) => props.children(counts || !says.would ? says : endingOf(props.m, props.enc, []))}</TurnEnds>;
}

function EndTurn({ says, says: { cost, wick }, action, ready, dress }: { readonly says: Ending; readonly ready: boolean; readonly action: ActionKey | null; readonly dress: Dress | null }) {
  const tip = useTip({ title: "End turn", line: `${cost.line} ${wick.line}` });
  return (
    <ActionButton actionKey={action} moveOn="end-turn" control="end-turn" tip={tip} className="turn-ends" attrs={endShows(says, action, ready)}>
      {dress?.endTurn}
      <b>End turn</b>
      <small data-region="turn-cost">{cost.short}</small>
      {dress?.endTurn === undefined && wick.short !== "" && <small data-region="turn-wick" data-lit={wick.lit ? "" : undefined} data-out={wick.out ? "" : undefined}>{wick.short}</small>}
    </ActionButton>
  );
}

/** A foe itself, over its plate: pointed at, it says what its plate says, and the wiki lights it whole. It takes no press. */
function Body({ at: f, plate, name }: { readonly at: Placed; readonly plate: PlateModel; readonly name: string }) {
  const tip = useTip({ title: name, line: plate.tip ?? `Health ${plate.hp} of ${plate.maxHp}.` }, { focusable: false, ...(plate.page === undefined ? {} : { page: plate.page }) });
  const w = Math.min(f.plate.w, f.height * 1.1);
  return <div {...tip} data-body-of={f.id} aria-hidden="true" style={at({ x: f.feet.x - w / 2, y: f.feet.y - f.height, w, h: f.height })} />;
}

/** How large a card that does something to the foes is while it is carried over them, in hand cards: at a hand card's size it hid one whole. */
const CARRIED = 0.68;

/** How large the sign over a foe is, about: two numbers side by side. */
const SIGN = { w: 110, h: 30 } as const;

export const framedOf = (dress: Dress | null, box: Props["box"]): Layout["window"] | null => dress?.frame.window(box) ?? null;

export function Fight(props: Props & { readonly dress?: Dress | null }) {
  const { model: m, send, box } = props;
  const shown = useHandNow((n) => n?.uid ?? null) ?? m.aim;
  const dragged = useHandNow((n) => n?.by === "drag");
  const heldKey = useHandNow((n) => n?.key ?? null);
  const aimedAt = useHandNow((n) => n?.over ?? null);
  /** Where the arrow is drawn: over the water and whoever stands in it, under every number of the page. */
  const [under, setUnder] = useState<HTMLElement | null>(null);
  const dress = props.dress ?? null;
  const o = m.shown ?? m.obs;
  const enc = encounterOf(o);
  if (o === null || enc === null) return null;
  const v = m.view?.encounter ?? null;
  const enemies = foesOn(m);
  const l = layoutOf(box, enemies, framedOf(dress, box));
  const caption = dress?.caption?.(m) ?? null;
  const placed = (id: string) => l.figures.find((f) => f.id === id)!;
  // What the card in hand would do: where it is held now; or, picked up or read, what it does with no foe to choose, and
  // to each foe it can be played at. One with no foe to choose goes on saying it from its row to where it is let go: End
  // turn took its word back on the way (filmed 2026-12-24).
  const every = shown === null ? [] : waysOf(m.legal, shown), ways = dragged ? every.filter((w) => w.at === TABLE) : every;
  const tried = outcomeOf(m.obs, heldKey ?? ways.find((w) => w.at === TABLE)?.key ?? null);
  const alone = (at: string): Outcome | null => outcomeOf(m.obs, every.find((w) => w.at === at)?.key ?? null);
  const onFoe = (uid: number): Outcome | null => tried ?? (dragged || shown === m.aim ? alone(enemyId(uid)) : null);
  const falls = (at: string): boolean => enemies.some((e) => enemyId(e.uid) === at && alone(at)?.foes[e.uid]?.falls === true);
  // One that would go to every foe lights them as one place.
  const wide = shown !== null && wickOf(enc)?.beams.includes(shown) === true;
  // The turn's end as it would leave it: said on the button that ends it, before the card is let go of.
  const goes = heldKey !== null ? [heldKey] : shown === m.aim || ways.some((w) => w.at === TABLE) ? ways.map((w) => w.key) : [];
  const then = heldKey === null && goes.length > 1 ? null : afterAll(m.obs, goes), lured = luredBy(enc, then);
  const will = dragged || shown === m.aim ? energyAfter(m, shown, dragged ? waysOf(m.legal, shown ?? -1).map((w) => w.key) : goes) : null;
  const ending = endingOf(m, enc, goes);
  const yours = tried ?? sameFor(goes.map((key) => outcomeOf(m.obs, key)));
  const end = endTurnKey(m.legal);
  const hp = m.view?.hp ?? o.run.hp;
  const held = presentedHand(m)!;
  const hero = placed(HERO);
  const choice = enc.pending !== null && enc.pending.choice !== "scryPlace" ? enc.pending : null;
  const done = m.legal.find((x) => x.action.t === "doneChoosing")?.key ?? null;
  const cards = held.hand.map((h): HandCard => {
    const ways = choice === null ? waysOf(m.legal, h.uid) : [];
    const answer = m.legal.find((x) => x.action.t === "chooseCard" && x.action.card === h.uid)?.key ?? null;
    const lock = lockOn(m, h.uid), took = takenBy(ending, h.uid);
    return { uid: h.uid, face: faceOf(h), aims: aims(ways), ...(lock === null && took === null ? {} : { over: (seen: number) => <><Lock on={lock} size={40} seen={seen} /><Marked by={took} size={30} seen={seen} /></> }), ways, says: costSays(h.cost, ways, enc), ...(choice !== null ? { answer } : ways.length > 0 ? {} : h.waits && h.playable ? { waits: true } : { tip: whyNot(m, h) }) };
  });
  const laidAs = (n: number) => { const card = handLay(l.window.h, n); return { card, spots: layHand(n, l.hand.w, card) }; };
  // The empty place of a card lost to the dark is there where all the others keep their words beside it: of nine cards in a small window it left only the names (2026-12-25).
  const missing = cards.length > 0 && lostToDark(enc, wickOf(enc)) ? laidAs(cards.length + 1) : null, lost = missing?.spots[0]!.narrow === false, { card, spots: flat } = lost ? missing! : laidAs(cards.length), spots = onSwell(flat);
  const stands = standsOf(held.hand, spots, l.hand), lamp = { x: hero.feet.x + hero.height * 0.42, y: hero.feet.y - hero.height * 0.36 }, clear = clearOf(hero, enemies.map((e) => placed(enemyId(e.uid))));
  const places = enemies.map((e) => {
    const f = placed(enemyId(e.uid));
    return { name: enemyId(e.uid), says: e.name, rect: { x: f.plate.x, y: f.intent.y, w: f.plate.w, h: f.plate.y + f.plate.h - f.intent.y } };
  });
  return (
    <div data-region="fight" data-won={m.won ? "" : undefined} data-waits={m.waits ? "" : undefined} data-comes={m.comes?.hides ? "" : undefined} data-still-water={paceOf(m) === 0 ? "" : undefined} style={{ position: "absolute", inset: 0, "--sinks": `${SINKS.desk}px` } as CSSProperties}>
      <Faint hp={hp} most={o.run.maxHp} />
      <LightString box={box} o={o} gust={m.gust} flares={m.flares} />
      <div ref={setUnder} data-arrow-in="" style={{ position: "absolute", inset: 0, pointerEvents: "none" }} />
      <Boat box={box} send={send} gold={o.run.gold} piles={held} />
      {held.inPlay.length > 0 && <InPlay faces={held.inPlay} fired={m.fired} phone={false} zone="habits" style={{ position: "absolute", left: l.inPlay.x, top: l.inPlay.y, width: l.inPlay.w }} />}
      <Plate plate={heroPlate(o, enc, v, hp)} name="You" rect={hero.plate} clear />
      {yours !== null && <Loss at={hero} lost={yours.you === 0 ? null : yours.you} gets={yours.gets} />}
      {lured !== null && <Lured lured={lured} at={l.figures.find((f) => f.id === lured.id)} />}
      {enemies.map((e) => {
        const f = placed(enemyId(e.uid));
        const marks = marksOf(tellerOf(m, e.uid), e.uid), plate = enemyPlate(e, v, enc.intentsHidden, marks, wickOf(enc)?.missing[e.uid]);
        const would = onFoe(e.uid);
        const taken = tried === null ? aloneOn(would, e.uid) : tried.foes[e.uid];
        // Its move as the play would leave it, ringed like the card's targets where it is not the move it has now.
        const next = would?.next[e.uid];
        const then = next == null ? plate.intent : intentOf(next, enc.intentsHidden, plate.page, would?.marks[e.uid] ?? marks, would?.missing[e.uid]);
        const turns = JSON.stringify(then) !== JSON.stringify(plate.intent), sign = signAt(f, plate, e.enemy, l.stage.y + SIGN.h + 6);
        return (
          <div key={e.uid} data-foe="" data-coming={isComing(m, e.uid)}>
            <Body at={f} plate={plate} name={e.name} />
            {/* What it is about to do stays in sight while anything is explained. */}
            <span data-tip-clear="" style={at({ x: sign.x - SIGN.w / 2, y: sign.y - SIGN.h, ...SIGN })} />
            <IntentRow figure={plate.figure} intent={then} u={1} style={{ ...signOf(m.acted, plate.figure, plate.hp), position: "absolute", left: sign.x, top: sign.y, transform: "translate(-50%, -100%)", zIndex: "var(--z-live)", ...(turns ? { outline: "3px solid var(--focus)", outlineOffset: 2, borderRadius: 8 } : {}) }} />
            <Plate plate={plate} name={e.name} rect={f.plate} clear />
            {taken !== undefined && <Loss at={f} arrow={aimedAt === f.id ? box.size.w : null} over={namesOf(enemies).includes(e) ? NAME_H.desk : 0} carried={dragged} {...taken} />}
          </div>
        );
      })}
      <KeeperNames m={m} foes={enemies} plates={(id) => placed(id).plate} />
      <Mouths foes={enemies.map((e) => ({ id: enemyId(e.uid), at: placed(enemyId(e.uid)), marks: enemyPlate(e, v, enc.intentsHidden, marksOf(tellerOf(m, e.uid), e.uid)).statuses }))} />
      {caption !== null && <Captions lines={[caption]} style={{ position: "absolute", left: l.window.x + 16, width: l.window.w - 32, top: l.window.y + 12 }} />}
      {dress === null && <div aria-hidden="true" className="glade" style={{ top: lamp.y, "--lamp-x": `${lamp.x}px` } as CSSProperties} />}
      <div
        data-region="band"
        style={
          dress === null
            ? { position: "absolute", left: 0, right: 0, top: l.bandTop, bottom: 0 }
            : { position: "absolute", left: l.window.x, width: l.window.w, top: l.bandTop, height: l.window.y + l.window.h - l.bandTop, background: "var(--ink)", borderTop: "var(--stroke-hair) solid var(--line)", borderBottomLeftRadius: dress.frame.radius, borderBottomRightRadius: dress.frame.radius }
        }
      >
        {/* Undo and the lantern stand over the button, inside its width, so a hand of ten cards never covers them; what is wider reaches in from the window's edge, and never out over it. */}
        <div data-region="turn-column" style={{ position: "absolute", right: 20, bottom: 24, width: END_W, display: "grid", gridTemplateColumns: "100%", justifyItems: "stretch", gap: 10 }}>
          <Reminders enc={enc} />
          <div style={{ display: "flex", alignItems: "end", justifyContent: "space-between", minHeight: 48, justifySelf: "end", minWidth: "100%", gap: 8 }}>
            <UndoButton />
            {choice === null && <OnOne act={o.run.act} wick={wickOf(enc)} energy={v?.energy ?? enc.energy} would={wonBy(enemies.map((e) => onFoe(e.uid))) ?? ending.wins?.lantern ?? null} />}
          </div>
          {done !== null ? (
            <ActionButton actionKey={done} moveOn="done" control="done-choosing" className="turn-ends">
              <b>Done</b>
            </ActionButton>
          ) : choice !== null ? null : <Ends m={m} enc={enc} goes={goes}>{(says) => <EndTurn says={says} action={end} ready={nothingLeft(m, enc)} dress={dress} />}</Ends>}
        </div>
      </div>
      {/* No sign's explanation lies over the cards. Regression (a newcomer on Hard, 2026-12-24): the last boss's covered three of the hand it was read for. */}
      {spots.length > 0 && <span data-tip-clear="others" aria-hidden="true" style={{ ...at({ x: l.hand.x + spots[0]!.x, y: l.hand.y, w: spots.at(-1)!.x + spots.at(-1)!.w - spots[0]!.x, h: l.hand.h }), pointerEvents: "none" }} />}
      {lost && <LostCard rect={{ ...spots.at(-1)!, x: l.hand.x + spots.at(-1)!.x, y: l.hand.y + spots.at(-1)!.y }} />}
      {enc.unused?.includes("energy") !== true && <Lights n={v === null || v.turn === 0 ? null : v.energy} will={will} owed={then?.next ?? null} turn={v?.turn ?? 0} catches={!m.waits && wickSaid(wickOf(enc), { energy: v?.energy ?? enc.energy, statuses: enc.statuses }).lit} at={{ x: 20, y: l.hand.y - 40 }} played={m.played} stands={stands} pace={paceOf(m)} line="Pays for the cards you play this turn." />}
      <Burnt uids={m.burnt} o={o} x={24} y={l.stage.y + l.stage.h - 6} />
      <Played played={m.played} stands={stands} lamp={lamp} clear={clear} pace={paceOf(m)} />
      <HandFull hand={cards.length} crowded={m.crowded} x={handFullAt(l)} y={l.hand.y - 8} pace={paceOf(m)} />
      {/* Before the hand: it says when each card goes under, and the hand, as it measures itself, sets them going. */}
      <Swell pace={paceOf(m)} />
      <Hand
        cards={cards}
        up={m.aim}
        onUp={(card) => send({ kind: "local", msg: card === null ? { t: "drop" } : { t: "aim", card } })}
        row={l.hand}
        spots={spots.slice(0, cards.length)}
        {...HAND_WORDS}
        look={LOOK}
        askAt={{ x: l.hand.x, y: l.hand.y - 26, w: l.hand.w }}
        table={{ rect: l.ground, says: "the sea" }}
        ask={choice === null ? undefined : askOf(choice)}
        places={[...places, { name: HERO, says: "Pip", rect: hero.plate }]}
        ring={(place, lit) => lightOn(place, lit || (wide && place !== TABLE && aimedAt !== null), falls(place))}
        heldOver={(place) => (place === TABLE && tried !== null && Object.keys(tried.foes).length > 0 ? { w: CARRIED * card.w, h: CARRIED * card.h } : null)}
        arrow={{ ...ARROW, in: under }}
        kindWord={(c) => c.face.kind === "power"}
      />
      <Rises played={m.played} replays={m.shown !== m.obs} stands={stands} clear={clear} pace={paceOf(m)} />
    </div>
  );
}
