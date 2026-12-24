// Every choice the engine can wait on has a way to answer it, on the page, in the text game and from the sim's players
// (the owner, 2026-12-20, on the hosted Beast: "the card with scry mechanic doesn't work and instead soft-locked my
// game"). The class of that fault: the engine waits on a choice that a game's screen gives no way to answer. Core pauses
// an effect on four choices (state.ts `Choice`): a look at the draw pile (`scryPlace`, the `scry` op), a card of the
// hand put back on top (`topdeck`), cards of the hand used up (`exhaustFromHand`) and cards of a list a module's word
// opens (`fromList`, mechanic.ts `picks`: no operation of core's asks for it). For each one the pack's cards
// and relics can raise, this raises it in a fight as the pack deals it (a card played from the hand; a relic's choice
// set on the fight, as no play raises it), then reads:
//
// - the page: the game's own client drawn through the shell's Page (sweep.tsx `renderState`) carries the control of
//   every legal answer where the page's gesture for it says (app/gesture.ts `gestureFor`: the shell's shared look for a
//   look, the game's gesture table for the rest), all of it, or the choice has no screen;
// - the text game: the screen the protocol prints names the choice and lists an answer its parser takes;
// - the sim: the reference player (the search bot, which reasons its order) and the greedy policy each give an answer
//   the engine takes;
// - the pile: once a look or a put-back is answered, the draw pile's count on the page counts the cards it left on top
//   (core's window) with the rest. Regression (the check of Beast's look, 2026-12-20): every client counted the unseen
//   cards alone, so the cards Sneak Peek kept on top were counted nowhere and a pile of five read 0.
//
// It lives beside the sweep: it builds the pack's states with the engine, which nothing the shell sends to a page
// imports. A client's own test reads it, and so does the shell's over every game it draws (test/choice-screens.test.ts).

import type { CardDef, CaseDef, Game, GameState, LegalAction } from "../../core/src/index.ts";
import { createLog, encSim, legalAction, legalActions, mechFirstPick, modulesOf, observe, step } from "../../core/src/index.ts";
import { encounterState, greedyPolicy, rand } from "../../sim/src/bot.ts";
import { SearchBot } from "../../sim/src/bots.ts";
import { publicModel } from "../../sim/src/model.ts";
import { actionNames, parseCommand } from "../../protocol/src/names.ts";
import { renderObservation } from "../../protocol/src/text.ts";
import type { GameClient, GameShape, StateOf } from "../src/game.ts";
import type { Gesture } from "../src/page.ts";
import { ATTR } from "../src/page.ts";
import { gestureFor } from "../src/app/gesture.ts";
import { SORT, chassisOf } from "../src/ui/sort.ts";
import { placesOf, renderState } from "./sweep.tsx";
import type { Answered, ChoiceFinding, ChoiceKind, ChoicesOut, Raisers } from "./choices-types.ts";

export type { Answered, ChoiceFinding, ChoiceKind, ChoicesOut, Raisers } from "./choices-types.ts";

/** Each operation that pauses an effect, by the choice it makes the engine wait on. */
export const PAUSES = { scry: "scryPlace", topdeck: "topdeck", exhaustFromHand: "exhaustFromHand" } as const satisfies Readonly<Record<string, ChoiceKind>>;

/** Every `op` named anywhere inside a value (a card's faces, a relic's triggers). */
function opsIn(x: unknown, out: Set<string> = new Set()): Set<string> {
  if (Array.isArray(x)) for (const v of x) opsIn(v, out);
  else if (typeof x === "object" && x !== null) {
    const op = (x as { op?: unknown }).op;
    if (typeof op === "string") out.add(op);
    for (const v of Object.values(x)) opsIn(v, out);
  }
  return out;
}

/** The choices the pack's cards and relics can make the engine wait on, each with what raises it. */
export function choicesOf(game: Game): ReadonlyMap<ChoiceKind, Raisers> {
  const found = new Map<ChoiceKind, { cards: string[]; relics: string[] }>();
  const add = (ops: Set<string>, id: string, kind: "cards" | "relics") => {
    for (const [op, choice] of Object.entries(PAUSES)) {
      if (!ops.has(op)) continue;
      const r = found.get(choice) ?? { cards: [], relics: [] };
      r[kind].push(id);
      found.set(choice, r);
    }
  };
  for (const c of Object.values(game.content.cards) as CardDef[]) if (c.type !== "junk") add(opsIn([c.base, c.upgraded]), c.id, "cards");
  for (const r of Object.values(game.content.relics)) add(opsIn(r), r.id, "relics");
  const lists = listCards(game);
  if (lists.length > 0) found.set("fromList", { cards: lists, relics: [] });
  return found;
}

/** The cards that open a list to pick from as they are played: only the module that has them can say which. */
function listCards(game: Game): string[] {
  const place = modulesOf(game).some((m) => m.picks !== undefined) ? placesOf(game)[0] : undefined;
  if (place === undefined) return [];
  return (Object.values(game.content.cards) as CardDef[]).filter((c) => {
    const s = c.type === "junk" ? null : fightOf(game, place, c.id, false);
    if (s === null || s.screen.screen !== "encounter") return false;
    return mechFirstPick(encSim({ game, state: s, log: createLog(false) }), s.screen.enc.piles.hand[0]!.uid) !== null;
  }).map((c) => c.id);
}

const SIZE: readonly [number, number] = [1440, 900];

/** A fight at `place` whose deck is ten of `card` at its face, as the pack deals it, or null where the pack opens none. */
function fightOf(game: Game, place: CaseDef, card: string, upgraded: boolean): GameState | null {
  try {
    const s = encounterState(game, { caseId: place.id, difficulty: "regular", soured: false, deck: Array.from({ length: 10 }, () => ({ card: card as never, upgraded })), relics: [], flags: [], hp: game.content.economy.maxHp }, 1);
    return s.screen.screen === "encounter" ? s : null;
  } catch {
    return null;
  }
}

const pendingOf = (s: GameState): ChoiceKind | null => (s.screen.screen === "encounter" ? ((s.screen.enc.pending?.choice.choice as ChoiceKind | undefined) ?? null) : null);

/** A fight where playing `card` from the hand leaves the engine waiting on `choice`, or null. */
function raisedByCard(game: Game, card: string, choice: ChoiceKind): GameState | null {
  for (const place of placesOf(game)) {
    for (const upgraded of [false, true]) {
      const s = fightOf(game, place, card, upgraded);
      if (s === null) continue;
      const plays = legalActions(game, s).filter((l) => l.action.t === "play");
      for (const l of plays.slice(0, 4)) {
        const r = step(game, s, l.action);
        if (r.ok && pendingOf(r.state) === choice) return r.state;
      }
    }
  }
  return null;
}

/** A fight with `choice` set on it as a relic's trigger sets it (nothing to resume below it), or null. */
function raisedOnFight(game: Game, choice: Exclude<ChoiceKind, "fromList">): GameState | null {
  const anyCard = (Object.values(game.content.cards) as CardDef[]).find((c) => c.type !== "junk");
  if (anyCard === undefined) return null;
  for (const place of placesOf(game)) {
    const s = fightOf(game, place, anyCard.id, false);
    if (s === null || s.screen.screen !== "encounter") continue;
    const enc = s.screen.enc;
    if (choice === "scryPlace") {
      const revealed = enc.piles.unseen.splice(0, 3);
      if (revealed.length === 0) continue;
      enc.pending = { choice: { choice, revealed, shuffledAt: null }, stack: [] };
    } else {
      if (enc.piles.hand.length === 0) continue;
      enc.pending = { choice: { choice, remaining: 1 }, stack: [] };
    }
    return s;
  }
  return null;
}

/** Whether some opening tag of the markup carries every `[attr="value"]` of a selector the shell's `sel` makes. */
export function onMarkup(markup: string, selector: string): boolean {
  const want = [...selector.matchAll(/\[([\w-]+)="([^"]*)"\]/g)].map((x) => `${x[1]}="${x[2]!.replaceAll("&", "&amp;").replaceAll('"', "&quot;")}"`);
  if (want.length === 0) return false;
  return [...markup.matchAll(/<[a-zA-Z][^>]*>/g)].some((t) => want.every((a) => t[0].includes(a)));
}

/**
 * What of a gesture's later steps only the press before it brings: the places a card of a look goes to, once one is up, and
 * the button that takes the card picked off a list. Regression (2026-12-24): since the places come with the card taken up
 * (ui/Sort.tsx), every look was read as one with no answer.
 */
const BROUGHT = [`[${SORT.placeAttr}=`, `[${ATTR.actionKey}=`];

/** The controls a gesture presses or drags that stand there before it is begun, each a selector, or null for a key (no control on the page). */
function controlsOf(g: Gesture): string[] | null {
  switch (g.kind) {
    case "click":
      return [g.at];
    case "drag":
      return [g.from, g.to];
    case "key":
      return null;
    case "steps": {
      const all = g.steps.map(controlsOf);
      return all.some((c) => c === null) ? null : all.flatMap((c, i) => (i === 0 ? c! : c!.filter((at) => !BROUGHT.some((x) => at.startsWith(x)))));
    }
  }
}

function pageReads<G extends GameShape>(client: GameClient<G>, state: StateOf<G>): Answered {
  let markup: string;
  try {
    markup = renderState(client, state, SIZE);
  } catch (e) {
    return { ok: "no", why: `the page threw: ${e instanceof Error ? e.message : String(e)}` };
  }
  const obs = client.engine.observe(state);
  const legal = client.engine.legal(obs);
  if (legal.length === 0) return { ok: "no", why: "the engine lists no answer" };
  const missing: string[] = [];
  for (const l of legal) {
    const g = gestureFor(client, l.key as string, legal, obs);
    const at = g === null ? null : controlsOf(g);
    if (at === null) missing.push(`${l.key as string}: ${g === null ? "no gesture" : "a key, with no control"}`);
    else {
      const gone = at.filter((sel) => !onMarkup(markup, sel));
      if (gone.length > 0) missing.push(`${l.key as string}: ${gone.join(", ")} not drawn`);
    }
  }
  if (missing.length === 0) return { ok: "answers", why: `all ${legal.length} answers have their controls drawn` };
  return { ok: missing.length === legal.length ? "no" : "partly", why: `${missing.length} of ${legal.length} answers have no control on the page (the first: ${missing[0]})` };
}

/** The whole number a page shows for an engine value (page.ts `ATTR.valueOf`: its text's first whole number), or null. */
export function valueOnMarkup(markup: string, field: string): number | null {
  const open = new RegExp(`<([a-zA-Z][\\w-]*)[^>]*\\sdata-value-of="${field}"[^>]*>`).exec(markup);
  if (open === null) return null;
  const from = open.index + open[0].length;
  const to = markup.indexOf(`</${open[1]!}>`, from);
  const text = markup.slice(from, to < 0 ? undefined : to).replace(/<[^>]*>/g, " ");
  const m = /\d+/.exec(text);
  return m === null ? null : Number(m[0]);
}

/** The choices whose answer leaves cards on top of the draw pile. */
const ON_PILE: ReadonlySet<ChoiceKind> = new Set(["scryPlace", "topdeck"]);

function pileReads<G extends GameShape>(client: GameClient<G>, state: StateOf<G>, choice: ChoiceKind): Answered | null {
  if (!ON_PILE.has(choice)) return null;
  const engine = client.engine;
  const first = engine.legal(engine.observe(state))[0];
  if (first === undefined) return null;
  const r = engine.step(state, first.key);
  if (!r.ok) return { ok: "no", why: `the client's engine refused the answer it lists first, ${first.key as string}` };
  const after = engine.observe(r.state);
  const chassis = (chassisOf(client, after) ?? after) as { readonly screen?: { readonly view?: unknown; readonly window?: unknown; readonly unseenCount?: unknown } } | null;
  const sc = chassis?.screen;
  if (sc?.view !== "encounter" || !Array.isArray(sc.window) || typeof sc.unseenCount !== "number") return null;
  const holds = sc.window.length + sc.unseenCount;
  const shown = valueOnMarkup(renderState(client, r.state, SIZE), "draw");
  if (shown === null) return null;
  return shown === holds ? { ok: "answers", why: `after ${first.key as string} the draw pile reads ${shown}, ${sc.window.length} of them on top` } : { ok: "no", why: `after ${first.key as string} the draw pile reads ${shown} while it holds ${holds}, ${sc.window.length} of them kept on top` };
}

function textReads(game: Game, s: GameState, choice: ChoiceKind): Answered {
  const o = observe(game, s);
  const screen = renderObservation(o);
  const asks = o.screen.view === "encounter" && o.screen.pending !== null && o.screen.pending.choice !== "scryPlace" ? o.screen.pending.list : undefined;
  const said = choice === "scryPlace" ? /scry/i.test(screen) : choice === "fromList" ? asks !== undefined && screen.includes(asks.title) : /hand/i.test(screen);
  const named = actionNames(o);
  if (named.length === 0) return { ok: "no", why: "the text game lists no answer" };
  const p = parseCommand("1", named, o, game);
  if (!p.ok) return { ok: "no", why: `the text game's parser refuses its own first answer: ${p.error}` };
  if (legalAction(game, s, p.legal.key) === null) return { ok: "no", why: `the text game's answer ${p.legal.key} is refused by the engine` };
  return said ? { ok: "answers", why: `prints the choice and takes "1" (${p.legal.key})` } : { ok: "partly", why: "takes an answer but its screen names no choice" };
}

function simReads(game: Game, s: GameState): Answered {
  const takes = (key: string) => {
    const l = legalAction(game, s, key);
    return l !== null && step(game, s, l.action).ok;
  };
  const o = observe(game, s);
  let reference: string;
  try {
    reference = new SearchBot(game).decide(o, publicModel(game, s)).key as string;
  } catch (e) {
    return { ok: "no", why: `the reference player threw: ${e instanceof Error ? e.message : String(e)}` };
  }
  const legal: readonly LegalAction[] = legalActions(game, s);
  const greedy = greedyPolicy(rand(1), legal, s, game).key as string;
  const bad = [takes(reference) ? null : `the reference player's ${reference}`, takes(greedy) ? null : `the greedy policy's ${greedy}`].filter((x) => x !== null);
  return bad.length === 0 ? { ok: "answers", why: `the reference player answers ${reference}, the greedy policy ${greedy}` } : { ok: "no", why: `${bad.join(" and ")} is refused` };
}

/** A fight that waits on a choice, read on the page, the text game and the sim: a choice a module raises by its own word is read here from the state a test plays to. */
export function answersOn<G extends GameShape>(client: GameClient<G>, game: Game, s: GameState, choice: ChoiceKind, from: string): ChoiceFinding {
  const engine = client.engine;
  const enter = engine.pack === undefined ? (p: unknown) => p as StateOf<G> : (engine.pack.enter ?? null);
  let page: Answered;
  let pile: Answered | null = null;
  if (enter === null) page = { ok: "blind", why: "the client's engine keeps a state of its own and names no way in from the pack's (PackBridge.enter)" };
  else {
    try {
      const held = enter(s);
      page = pageReads(client, held);
      pile = pileReads(client, held, choice);
    } catch (e) {
      page = { ok: "no", why: `the client's engine could not hold the waiting fight: ${e instanceof Error ? e.message : String(e)}` };
    }
  }
  return { choice, from, page, text: textReads(game, s, choice), sim: simReads(game, s), pile };
}

/**
 * Every choice the pack's cards and relics can make the engine wait on, raised and read on the page, the text game and
 * the sim. `every`: each choice core has, too, set on a fight where nothing of the pack raises it yet, so a client that
 * would lock on the first card to raise it is read before that card is made.
 */
export function choiceScreens<G extends GameShape>(client: GameClient<G>, game: Game, opts: { readonly every?: boolean } = {}): ChoicesOut {
  const unreached: { choice: ChoiceKind; why: string }[] = [];
  const findings: ChoiceFinding[] = [];
  const raisers = new Map(choicesOf(game));
  if (opts.every === true) for (const choice of Object.values(PAUSES)) if (!raisers.has(choice)) raisers.set(choice, { cards: [], relics: [] });
  for (const [choice, by] of raisers) {
    let raised: { s: GameState; from: string } | null = null;
    for (const card of by.cards) {
      const s = raisedByCard(game, card, choice);
      if (s !== null) {
        raised = { s, from: `card ${card}` };
        break;
      }
    }
    if (raised === null && choice !== "fromList" && (by.relics.length > 0 || by.cards.length === 0)) {
      const s = raisedOnFight(game, choice);
      if (s !== null) raised = { s, from: by.relics.length > 0 ? `relic ${by.relics[0]}` : "none" };
    }
    if (raised === null) {
      unreached.push({ choice, why: `no fight the pack deals reached it (cards ${by.cards.join(", ") || "none"}; relics ${by.relics.join(", ") || "none"})` });
      continue;
    }
    findings.push(answersOn(client, game, raised.s, choice, raised.from));
  }
  return { blind: null, unreached, findings };
}
