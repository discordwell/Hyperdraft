// Executable examples as the wiki shows them. An encounter example runs
// through the real core (`runExample`) and is replayed once more here, action
// by action, so the page can show what each action did in the game's own
// narration (protocol's `narrate`). A run example's report keeps each action's
// states and events, so it is narrated from the run itself. Every caption
// sentence is written from a typed check, so the words under an example are
// exactly what the build verified.

import type { Action, CardDef, CardOffer, CaseId, Check, DeckEntry, EventBlock, Example, ExampleAction, ExampleFailure, Game, GameState, Json, MechAction, MechCheck, ModuleExample, RunAction, RunCheck, RunExample, RunExampleSetup, StatedCoin, StatedPick, StepCheck } from "@yard/core";
import { actionKey, actionText as renderAction, andList, buildExampleState, cardLabel, cardUid, cardsForSale, caseDef, caseSteps, cloneState, createLog, ensureMap, enemyUid, examplePayload, finishEndedEncounters, mapRulesOf, observe, payloadOfLabels, playSceneAct, runExample, runRunExample, standOnStop, statusNameIn, statusTableOf, step, sumSaid, tierMark, withVoice, wordsOf } from "@yard/core";
import { foeName, narrate } from "@yard/protocol";
import type { LeftOut } from "./left-out.ts";
import { disguised, midSentence } from "./left-out.ts";

/** An example the wiki shows: an encounter's (the first game's `Example` is a `ModuleExample` with no module check or action), or a run's. */
export type AnyExample = ModuleExample | RunExample;

/** A module check's moment in an example, as its sentence reads it: what the module shows then and keeps for the run, and the example's names. */
export type ExampleMoment = {
  /** What the module shows at that moment (its `observe`), or null outside a fight. */
  readonly shown: Json | null;
  /** The module's run state at that moment (`run.mech[id]`), or null. */
  readonly carried: Json | null;
  /** A card by its label, as the example names it: "Duck (Duck1)". */
  readonly card: (label: string) => string;
  /** A thing on the board by its uid, as the example labels it ("G1"), or null for one it does not. */
  readonly enemy: (uid: number) => string | null;
};

/**
 * A game's sentence for each module check of its examples, from its wiki data: what the check holds to, in the game's
 * words. Null leaves a module check unsaid on the page (the build checks it all the same), and a `can` check said as
 * every game's is.
 */
export type ExampleWords = (check: MechCheck, at: ExampleMoment) => string | null;

/** A pile a check reads. */
type PileId = Extract<Check, { readonly check: "pile" }>["pile"];

/**
 * How a game's examples name what they show, from its wiki data, beside its check sentences (W1 r1 p1, looker-rules F2,
 * looker-screen 1: delve's examples printed "{BraceA}@0,{PickA}@3", "#3 on 1", "WolfB" and "Your exhausted cards").
 * - `act`: its sentence for an act of its own module (an end of the turn on a payload, an answer to a module's choice),
 *   over the payload as typed and the module's name for it; null leaves those.
 * - `shown`: each thing named as the screens name it, never by the example's label: a card by its name, two of one card
 *   by number ("Brace 2"), the deck with each card's tier as the hand shows it; a foe by its name, with its number only
 *   beside a twin (Words.foeNumbers); the difficulty as one; the run's flags by what they mean; an end as "The fight is
 *   won."
 * - `piles`: a pile by the game's word for it ("Out of your hand and piles"), for a pile check.
 * Absent, the first game's way: labels beside names, the payload as typed.
 */
/** An act between fights: a stop of the map entered, or a scene of its rows. */
type BetweenAct = Extract<MechAction, { readonly do: "stop" | "scene" }>;

/** An act of a game's own module: an end of the turn on its payload, an answer to its choice, or an act between fights. */
export type ModuleAct = Extract<ExampleAction, { readonly payload: string }> | Extract<MechAction, { readonly do: "hub" }> | BetweenAct;

/**
 * How a game's examples name what they show (W1 r1 p1, looker-screen 1, looker-rules F2: the fourth game's pages printed
 * "End the turn with {PickA}@3" and "WolfB has 6 health"). Absent, an example reads as the first game's always have.
 */
export type ExampleStyle = {
  /** The game's sentence for an act of its module ("End the turn with Pick on block 4."), or null to print the act as typed. */
  readonly act?: (act: ModuleAct, at: ExampleMoment) => string | null;
  /** Things named as the screens name them: a card by its name and tier, a foe by its name, never an example's label. */
  readonly shown?: true;
  /** A pile's name in the game's words, where the chassis's word is not the game's (a game whose cards stand is not "exhausted"). */
  readonly piles?: Partial<Readonly<Record<PileId, string>>>;
  /** An example fought in the last act is told with its foe unnamed (left-out.ts), and stands open where that act's own pages fold away. */
  readonly unnamed?: true;
};

/** The module checks a game words for itself (`ExampleWords`); a `can` check is worded as every game's is. */
const MODULE_CHECKS: ReadonlySet<string> = new Set(["tier", "carried", "events", "observed", "forecast", "refused", "offered", "inDeck"]);
const isModuleCheck = (c: Check | RunCheck | MechCheck): c is Exclude<MechCheck, { readonly check: "can" }> => MODULE_CHECKS.has(c.check);
/** A `can` check on a module's own act or end of the turn ("hold", "burst"), which the game words for itself where it can. */
const onPayload = (c: Check | MechCheck): c is Extract<MechCheck, { readonly check: "can" }> => c.check === "can" && "do" in c && (c.do.do === "hub" || (c.do.do === "endTurn" && !("spend" in c.do)));

export function isRunExample(e: AnyExample): e is RunExample {
  return "kind" in e && e.kind === "run";
}

export type ShownStep =
  | { readonly kind: "act"; readonly text: string; readonly narration: readonly string[] }
  | { readonly kind: "check"; readonly when: "now" | "afterEnemyTurn"; readonly sentences: readonly string[]; readonly failed: readonly string[] };

export type ExampleView = {
  readonly example: AnyExample;
  readonly ok: boolean;
  readonly failures: readonly ExampleFailure[];
  /** Where it starts, as a heading: the case's name, or "Day 4 of Act 1". */
  readonly where: string;
  /** The act it is set in (an Act 3 case folds the example behind a spoiler); null where its foe goes unnamed, which leaves nothing to fold. */
  readonly act: number | null;
  /** Setup lines: HP, gold, deck, relics, flags, the board, the stated shuffles and picks. */
  readonly setup: readonly string[];
  readonly steps: readonly ShownStep[];
  /** The last check block's sentences: the example's result. */
  readonly caption: readonly string[];
  /** Card and relic ids the example uses. */
  readonly cards: ReadonlySet<string>;
  /** Card ids its actions name: played, spent, chosen, upgraded or removed (the rest of the deck only stands by). */
  readonly played: ReadonlySet<string>;
  readonly relics: ReadonlySet<string>;
  /** Every case the example plays. */
  readonly cases: ReadonlySet<CaseId>;
};

/** Label -> what the example calls the card: "Jab", "Duck (DuckA)", "Flurry+". */
type CardNames = (label: string) => string;

/** A card at its tier, as every screen names it ("Jab+"). */
function named(game: Game, c: CardOffer): string {
  const def = game.content.cards[c.card];
  return def === undefined ? c.card : cardLabel({ name: def.name, tierMark: tierMark(game, def, c.tier) });
}

function cardNamesOf(game: Game, deck: ReadonlyMap<string, DeckEntry>): CardNames {
  return (label) => {
    const entry = deck.get(label);
    if (entry === undefined) return label;
    const def: CardDef | undefined = game.content.cards[entry.card];
    const name = `${def?.name ?? entry.card}${entry.upgraded ? "+" : ""}`;
    return name.replace(/\s+/g, "") === label ? name : `${name} (${label})`;
  };
}

/**
 * Label -> the card as the screens name it (`ExampleStyle.shown`): its name, and, where the deck holds two of the card,
 * its number among them in deck order ("Brace 2"). Never its tier, which the steps change.
 */
function shownCardNames(game: Game, deck: readonly DeckEntry[]): CardNames {
  const byLabel = new Map<string, string>();
  const seen = new Map<string, number>();
  for (const d of deck) {
    const name = game.content.cards[d.card]?.name ?? d.card;
    const twins = deck.filter((x) => x.card === d.card).length;
    const k = (seen.get(d.card) ?? 0) + 1;
    seen.set(d.card, k);
    byLabel.set(d.label, twins > 1 ? `${name} ${k}` : name);
  }
  return (label) => byLabel.get(label) ?? label;
}

/** The deck as the hand shows it (`ExampleStyle.shown`): each card with its tier, a run of one card at one tier counted. */
function shownDeck(game: Game, deck: readonly DeckEntry[], state: GameState | null): string {
  const parts: { key: string; text: string; n: number }[] = [];
  deck.forEach((d, i) => {
    const def = game.content.cards[d.card];
    const tier = state?.run.deck[cardUid(i + 1)]?.tier;
    const text = def === undefined || tier === undefined ? (def?.name ?? d.card) : cardLabel({ name: def.name, tierMark: tierMark(game, def, tier) });
    const last = parts.at(-1);
    if (last !== undefined && last.key === text) last.n++;
    else parts.push({ key: text, text, n: 1 });
  });
  return parts.map((p) => (p.n === 1 ? p.text : `${p.text} ×${p.n}`)).join(", ");
}

/**
 * A foe's label -> its name as the screen shows it at that state (protocol `foeName`), else its kind's name; a foe that
 * has not come in yet by the kind whose moves hold the move it is said to pick (`acts`, label -> action id). Two foes
 * not yet in of one kind carry their numbers, as the screen numbers them once both stand.
 */
function shownFoeNames(game: Game, labels: Readonly<Record<string, number>>, state: GameState | null, acts: ReadonlyMap<string, string> = new Map()): (label: string) => string {
  const obs = state === null ? null : observe(game, state).screen;
  const standing = obs !== null && obs.view === "encounter" ? obs.enemies : [];
  const w = wordsOf(game);
  const enc = state?.screen.screen === "encounter" ? state.screen.enc : null;
  /** The kind's name of a foe not standing, or null where neither the fight nor its picked move says the kind. */
  const kindName = (label: string): string | null => {
    const uid = labels[label];
    const kind = uid === undefined ? undefined : enc?.enemies.find((x) => x.uid === enemyUid(uid))?.enemy;
    if (kind !== undefined) return game.content.enemies[kind]?.name ?? null;
    const act = acts.get(label);
    const def = act === undefined ? undefined : Object.values(game.content.enemies).find((e) => e.pattern.actions.some((a) => a.id === act));
    return def?.name ?? null;
  };
  const notIn = [...new Set([...Object.keys(labels), ...acts.keys()])].filter((l) => labels[l] === undefined || !standing.some((x) => x.uid === enemyUid(labels[l]!)));
  return (label) => {
    const uid = labels[label];
    const e = uid === undefined ? undefined : standing.find((x) => x.uid === enemyUid(uid));
    if (e !== undefined) return foeName(e, standing, w);
    const name = kindName(label);
    if (name === null) return label;
    const twin = notIn.some((l) => l !== label && kindName(l) === name);
    return twin && uid !== undefined ? `${name} ${enemyUid(uid)}` : name;
  };
}

const ORDINALS = ["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth"];
const ordinal = (i: number) => ORDINALS[i] ?? `number ${i + 1}`;

function leadTitle(game: Game, id: string): string {
  return game.content.leads[id as keyof typeof game.content.leads]?.title ?? id;
}

function caseName(game: Game, id: string): string {
  return game.content.cases[id as CaseId]?.name ?? id;
}

/**
 * An act this page has no sentence for: a game's module may add one to core's examples before its wiki stage writes
 * its words (the first: the acts between fights, a stop and a row scene). The page names it and goes on.
 */
const otherAct = (a: { readonly do: string }): string => `the act “${a.do}”`;

/** What an action does, as the page lists it. `before` is the state it was taken in, for what an offer showed; `foes` names a foe by its label. */
function actionText(game: Game, names: CardNames, a: ExampleAction | RunAction | MechAction, before: GameState | null, foes: (label: string) => string = (l) => l): string {
  switch (a.do) {
    case "hub":
      return `Answer the ${a.id}: ${a.payload}.`;
    case "play":
      return `Play ${names(a.card)}${a.target === null ? "" : ` on ${foes(a.target)}`}.`;
    case "endTurn": {
      if (!("spend" in a)) return `End the turn with ${a.payload}.`;
      const spent = a.spend.map(names);
      const what = spent.length === 0 ? "End the turn, spending nothing" : `End the turn, spending ${spent.join(" and ")}`;
      return `${what}${a.optionalFirst ? ", optional step first" : ""}.`;
    }
    case "scry":
      return a.keep.length === 0 ? "Answer the scry by discarding every card it shows." : `Answer the scry: the window becomes ${a.keep.map(names).join(", ")}, front first, and the other cards it shows go to the discard pile.`;
    case "follow": {
      const lead = game.content.leads[a.lead];
      const route = lead !== undefined && lead.target.kind === "split" && a.route !== undefined ? ` by its route “${lead.target.routes[a.route].name}”` : "";
      return `Follow the lead “${leadTitle(game, a.lead)}”${route}.`;
    }
    case "rest":
      return "Go off duty: Rest.";
    case "study":
      return "Go off duty: Study.";
    case "fence":
      return "Go off duty: visit the shop.";
    case "walkBeat":
      return "Walk the beat.";
    case "takeCard": {
      const s = before?.screen;
      const offer = s?.screen === "reward" && s.queue[0]?.choice === "card" ? s.queue[0].options[a.at] : undefined;
      const name = offer === undefined ? "" : ` (${named(game, offer)}${offer.partner === undefined ? "" : `, and ${named(game, offer.partner)} with it`})`;
      return `Take the ${ordinal(a.at)} card offered${name}.`;
    }
    case "skipCard":
      return "Skip the card.";
    case "takeRelic": {
      const s = before?.screen;
      const relic = s?.screen === "reward" && s.queue[0]?.choice === "bossRelic" ? s.queue[0].options[a.at] : undefined;
      return `Take the ${ordinal(a.at)} boss relic offered${relic === undefined ? "" : ` (${game.content.relics[relic]?.name ?? relic})`}.`;
    }
    case "buyCard": {
      const s = before?.screen;
      const slot = s?.screen === "fence" ? cardsForSale(s.stock)[a.at]?.slot : undefined;
      return `Buy the shop's ${ordinal(a.at)} card${slot === undefined ? "" : ` (${named(game, slot.offer)}, ${slot.price} gold)`}.`;
    }
    case "buyRelic": {
      const s = before?.screen;
      const slot = s?.screen === "fence" ? s.stock.relics[a.at] : undefined;
      return `Buy the shop's ${ordinal(a.at)} relic${slot === undefined ? "" : ` (${game.content.relics[slot.relic]?.name ?? slot.relic}, ${slot.price} gold)`}.`;
    }
    case "removeCard":
      return `Pay the shop to remove ${names(a.card)} from your deck.`;
    case "leaveFence":
      return "Leave the shop.";
    case "upgrade":
      return `Upgrade ${names(a.card)}.`;
    case "finishStudy":
      return "Finish studying.";
    case "choose":
      return `Choose ${names(a.card)}.`;
    case "doneChoosing":
      return "Choose no more cards.";
    default:
      return `${otherAct(a)}.`;
  }
}

/** What a "can" check asks about, as a verb phrase: "rest", "follow “The Gray Homburg”". */
function canPhrase(game: Game, names: CardNames, a: ExampleAction | RunAction | MechAction): string {
  switch (a.do) {
    case "hub":
      return `answer the ${a.id} with ${a.payload}`;
    case "play":
      return `play ${names(a.card)}`;
    case "endTurn":
      if (!("spend" in a)) return `end the turn with ${a.payload}`;
      return a.spend.length === 0 ? "end the turn" : `spend ${a.spend.map(names).join(" and ")}`;
    case "scry":
      return "answer the scry that way";
    case "follow":
      return `follow “${leadTitle(game, a.lead)}”`;
    case "rest":
      return "go off duty to Rest";
    case "study":
      return "go off duty to Study";
    case "fence":
      return "go off duty to the shop";
    case "walkBeat":
      return "walk the beat";
    case "takeCard":
      return `take the ${ordinal(a.at)} card offered`;
    case "skipCard":
      return "skip the card";
    case "takeRelic":
      return `take the ${ordinal(a.at)} relic offered`;
    case "buyCard":
      return `buy the shop's ${ordinal(a.at)} card`;
    case "buyRelic":
      return `buy the shop's ${ordinal(a.at)} relic`;
    case "removeCard":
      return `pay to remove ${names(a.card)}`;
    case "leaveFence":
      return "leave the shop";
    case "upgrade":
      return `upgrade ${names(a.card)}`;
    case "finishStudy":
      return "finish studying";
    case "choose":
      return `choose ${names(a.card)}`;
    case "doneChoosing":
      return "choose no more cards";
    default:
      return otherAct(a);
  }
}

function stepCheckText(c: StepCheck): string {
  return c === "done" ? "done" : c === "open" ? "not yet done" : `${c[0]} of ${c[1]}`;
}

const list = (xs: readonly string[]) => (xs.length <= 1 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);

/** One check as a sentence. `caseId` is the case the check is read in, for step names. */
export function checkSentence(game: Game, names: CardNames, caseId: CaseId | null, check: Check | RunCheck | Extract<MechCheck, { readonly check: "can" }>, foes: (label: string) => string = (l) => l, style: ExampleStyle = {}): string {
  const who = (unit: string) => (unit === "player" ? "You have" : `${foes(unit)} has`);
  // The game's words for health and money, where it states them (a thing's "nerve left", "prize money"); else the first game's.
  const w = wordsOf(game);
  switch (check.check) {
    case "case": {
      const steps = caseId === null ? [] : caseSteps(caseDef(game.content, caseId));
      const parts = check.steps.map((c, i) => `${steps[i]?.name ?? `step ${i + 1}`} ${stepCheckText(c)}`);
      return `The case reads: ${parts.join("; ")}.`;
    }
    case "hp":
      return `You have ${check.is} ${w.heroHealth ?? w.health ?? "HP"}.`;
    case "block":
      return `You have ${check.is} Block.`;
    case "drunk":
      return `Your Drunk is ${check.is}.`;
    case "energy":
      // A game with no energy says so, never "You have 0 energy." (W1 r2, looker-rules F12).
      return game.content.economy.energy === 0 && check.is === 0 ? "There is no energy: every card is free." : `You have ${check.is} energy.`;
    case "gold":
      return `You have ${sumSaid(w, check.is)}.`;
    case "enemies":
      return check.are.length === 0 ? "No enemy is on the board." : `On the board, left to right: ${check.are.map(foes).join(", ")}.`;
    case "paired":
      return check.are.length === 0 ? "No card in your hand is Paired." : `${list(check.are.map(names))} ${check.are.length === 1 ? "is" : "are"} Paired.`;
    case "hand":
      return check.is.length === 0 ? "Your hand is empty." : `Your hand, left to right: ${check.is.map(names).join(", ")}.`;
    case "ended":
      if (style.shown === true) return check.result === "loss" ? "The fight is lost." : "The fight is won.";
      if (check.result === "loss") return "The encounter ends in a loss.";
      return check.way === undefined ? "The encounter ends in victory." : check.way === "cracked" ? "The case is cracked: the encounter ends in victory." : "The case is passed by fighting: the encounter ends in victory, with the same rewards.";
    case "turn":
      return `It is turn ${check.is}.`;
    case "status":
      return `${who(check.unit)} ${check.is === 0 ? "no" : check.is} ${statusNameIn(statusTableOf(game), check.status)}.`;
    case "intent":
      return check.is === "none" ? `${check.actor === "scene" ? "The Scene" : foes(check.actor)} shows no intent.` : `${check.actor === "scene" ? "The Scene" : foes(check.actor)} shows “${check.is}”.`;
    case "incoming":
      return check.afterBlock === undefined ? `Incoming is ${check.is}.` : `Incoming is ${check.is}, ${check.afterBlock} after your Block.`;
    case "enemyHp":
      return `${foes(check.enemy)} has ${check.is} ${w.health ?? "HP"}.`;
    case "enemyBlock":
      return `${foes(check.enemy)} has ${check.is === 0 ? "no" : check.is} Block.`;
    case "pile": {
      // The used-up pile by the game's word for it (W1 r1, looker-rules F13, LN356: "Your exhausted cards" in beast's examples).
      const own = style.piles?.[check.pile];
      if (own !== undefined) return `${own}: ${check.is.length === 0 ? "none" : check.is.map(names).join(", ")}.`;
      const pileName = { draw: "Your draw pile, top first", window: "Your window, front first", discard: "Your discard pile", exhausted: w.exhaust === undefined ? "Your exhausted cards" : `Your cards ${w.exhaust.toLowerCase()}`, habits: "Your Habits in play" }[check.pile];
      return check.is.length === 0 ? `${pileName.split(",")[0]} ${check.pile === "exhausted" || check.pile === "habits" ? "are none" : "is empty"}.` : `${pileName}: ${check.is.map(names).join(", ")}.`;
    }
    case "scry": {
      const window = check.window.length === 0 ? "an empty window" : `your window, ${check.window.map(names).join(", ")}`;
      const shuffle = check.shuffledAt === undefined || check.shuffledAt === null ? "" : `, the discard pile shuffled in before its ${ordinal(check.shuffledAt)} card`;
      return `The scry shows ${window}, then the cards it revealed: ${check.revealed.map(names).join(", ")}${shuffle}.`;
    }
    case "canPlay":
      return `${names(check.card)} ${check.is ? "can" : "cannot"} be played.`;
    case "canSpend":
      return `${names(check.card)} ${check.is ? "can" : "cannot"} be spent.`;
    case "spendLimit":
      return `You may spend ${check.is} ${check.is === 1 ? "card" : "cards"} this turn.`;
    case "misses":
      return check.are.length === 0 ? "No card in your hand will miss." : `${list(check.are.map(names))} ${check.are.length === 1 ? "misses" : "miss"} if played this turn.`;
    case "dead":
      return check.are.length === 0 ? "No card in your hand has dead symbols." : `${list(check.are.map(names))} ${check.are.length === 1 ? "has" : "have"} dead symbols this turn.`;
    case "debuff":
      return check.is === null ? "No Drunk debuff shows under you." : `Under you the debuff reads “${check.is}”.`;
    case "nextDrunk":
      return check.is === null ? "The screen says nothing of next turn's Drunk." : `The screen shows “${check.is}”.`;
    case "tell":
      return check.is === null ? "No wave comes in at the end of this enemy turn." : `The Scene's tell: “${check.is}” at the end of this enemy turn.`;
    case "line": {
      if (check.is === null) return "No line of story is on the screen.";
      const at = check.is.indexOf(": ");
      return at < 0 ? `The screen says “${check.is}”.` : `${check.is.slice(0, at)} says “${check.is.slice(at + 2)}”.`;
    }
    case "people":
      return check.are.length === 0 ? "No one stands in the picture outside the fight." : `In the picture and out of the fight: ${list(check.are)}.`;
    case "meter":
      return `The rival's meter has ${check.is} ${check.is === 1 ? "box" : "boxes"} filled.`;
    case "optional":
      return `The optional step is ${check.is === "done" ? "filled" : check.is === "open" ? "not filled" : `at ${check.is[0]} of ${check.is[1]}`}.`;
    case "cast":
      return check.is === null ? `${check.enemy} shows no character's name.` : `${check.enemy} is shown as ${check.is}.`;
    case "nextTurn":
      return check.are.length === 0 ? "The screen shows nothing waiting for next turn." : `The screen shows ${check.are.map((x) => `“${x}”`).join(" and ")}.`;
    case "day":
      return `It is day ${check.is}.`;
    case "screen":
      return {
        board: "The board is shown.",
        encounter: "A case is being played.",
        reward: "The reward screen is shown.",
        fence: "You are at the shop.",
        study: "The Study screen is shown.",
        won: "The run is won.",
        lost: "The run is lost.",
      }[check.is];
    case "playing":
      return check.case === "street" ? "You are playing a street case." : `You are playing ${caseName(game, check.case)}.`;
    case "board":
      return check.leads.length === 0 ? "The board holds no leads." : `The board holds, in arrival order: ${check.leads.map((l) => `“${leadTitle(game, l)}”`).join(", ")}.`;
    case "lead": {
      const parts: string[] = [];
      if (check.soured !== undefined) parts.push(check.soured ? "has soured" : "has not soured");
      if (check.lastDay !== undefined) parts.push(`is open until day ${check.lastDay}`);
      if (check.hints !== undefined) parts.push(`hints ${list([...check.hints])}`);
      if (check.reward !== undefined) parts.push(`pays ${check.reward}`);
      if (check.cold !== undefined) parts.push(check.cold === "never goes cold" ? "never goes cold" : check.cold === "vanishes" || check.cold === "sours" ? `${check.cold} if it goes cold` : `if it goes cold: ${check.cold}`);
      // An elite's lead by the game's word for its tag (Words.eliteLead; ask T5-wiki-hint): the first game's red pencil is
      // a ring drawn round it; another game's word is a tag.
      if (check.redPencil !== undefined) {
        const tag = wordsOf(game).eliteLead ?? "red pencil";
        parts.push(tag === "red pencil" ? (check.redPencil ? "carries a red pencil ring" : "has no red pencil ring") : check.redPencil ? `is tagged ${tag}` : `is not tagged ${tag}`);
      }
      if (check.shows !== undefined) parts.push(`shows “${check.shows}” in its text`);
      return `“${leadTitle(game, check.lead)}” ${list(parts)}.`;
    }
    case "offDuty":
      return `You have ${check.is} off-duty ${check.is === 1 ? "action" : "actions"} left this act.`;
    case "can":
      return `You ${check.is ? "can" : "cannot"} ${canPhrase(game, names, check.do)}.`;
    case "flags":
      return check.are.length === 0 ? "No flag is set." : `Flags set: ${check.are.map((f) => (game.content.flags[f]?.meaning ?? f).replace(/\.$/, "")).join("; ")}.`;
    case "relics":
      return `You have ${check.count} ${check.count === 1 ? "relic" : "relics"}.`;
    case "deck":
      return `Your deck holds ${check.size} cards.`;
    case "card":
      return check.inDeck ? `${names(check.card)} is in your deck${check.upgraded === undefined ? "" : check.upgraded ? ", upgraded" : ", not upgraded"}.` : `${names(check.card)} is not in your deck.`;
    case "offer":
      return `You are offered ${check.cards} different cards${check.rarity === undefined ? "" : `, all ${check.rarity}`}${check.rarities === undefined ? "" : ` (${list([...check.rarities])})`}${check.upgraded === undefined ? "" : `, ${check.upgraded} of them upgraded`}.`;
    case "relicOffer":
      return `You are offered ${check.relics} different ${check.rarity} relics.`;
    case "fence":
      return `The shop sells ${check.cards} cards (${check.halfPrice} at half price) and ${check.relics} relics, each priced by its rarity, and a removal for ${check.removal} gold.`;
    case "study":
      return `${check.left} ${check.left === 1 ? "upgrade is" : "upgrades are"} left to make.`;
    case "pity":
      return `The rare pity bonus is ${check.is} points.`;
    case "kit":
      return check.pieces.length === 0 ? "The kit is empty." : `The kit holds ${andList(check.pieces)}.`;
  }
}

function toAction(ex: ModuleExample, a: ExampleAction | MechAction): Action {
  const card = (label: string) => {
    const i = ex.setup.deck.findIndex((d) => d.label === label);
    if (i < 0) throw new Error(`unknown card label ${label}`);
    return cardUid(i + 1);
  };
  const enemy = (label: string) => {
    const n = ex.setup.enemies[label];
    if (n === undefined) throw new Error(`unknown enemy label ${label}`);
    return enemyUid(n);
  };
  switch (a.do) {
    case "play":
      return { t: "play", card: card(a.card), target: a.target === null ? null : enemy(a.target) };
    case "endTurn":
      return { t: "endTurn", payload: examplePayload(a, card) };
    case "scry":
      return { t: "scryPlace", window: a.keep.map(card) };
    case "hub":
      return { t: "mech", id: a.id, payload: payloadOfLabels(a.payload, card) };
    case "choose":
      return { t: "chooseCard", card: card(a.card) };
    default:
      // A game's module may add an act this page cannot play as one step (core's between-fight acts): the page
      // keeps the act's sentence and stops playing, as it does for any step the engine refuses.
      throw new Error(`the page plays no step for ${(a as { readonly do: string }).do}`);
  }
}

/**
 * An act between fights, on a copy of the run, as core's example runner plays it (core examples/run.ts `betweenFights`):
 * a stop of the map entered, or a scene of its rows played. The runner has checked it already; an act it refuses throws.
 */
function playBetween(game: Game, state: GameState, a: BetweenAct): { readonly state: GameState; readonly events: readonly EventBlock[] } {
  const sim = { game, state: cloneState(state), log: createLog(true) };
  sim.log.open("day", a.do);
  if (a.do === "stop") standOnStop(sim, a.kind);
  else {
    const scene = mapRulesOf(game)?.scenes?.find((x) => x.id === a.id);
    if (scene === undefined) throw new Error(`the map has no row scene ${a.id}`);
    ensureMap(sim).scenes = [scene.id];
    playSceneAct(sim, scene);
  }
  sim.log.close();
  finishEndedEncounters(sim);
  return { state: sim.state, events: sim.log.take() };
}

/** A stated pick as the game shows that intent: the Scene's from its case, an enemy's from the first pattern that has the action. */
function pickedText(game: Game, caseId: CaseId, actor: string, action: string): string {
  const scene = game.content.cases[caseId]?.scene.pattern;
  const patterns = actor === "scene" ? (scene === null || scene === undefined ? [] : [scene]) : Object.values(game.content.enemies).map((e) => e.pattern);
  for (const p of patterns) {
    const def = p.actions.find((a) => a.id === action);
    if (def !== undefined) return renderAction(withVoice({ game, combat: null }, "it"), def, actor === "scene" ? "scene" : "enemy");
  }
  return action;
}

function rollLines(game: Game, caseId: CaseId, shuffles: readonly (readonly string[])[], picks: readonly StatedPick[], coins: readonly StatedCoin[] = [], card: (label: string) => string = (l) => l, foe: (label: string) => string = (l) => l): string[] {
  const lines: string[] = [];
  shuffles.forEach((order, i) => lines.push(`Shuffle ${i + 1}, top card first: ${order.map(card).join(", ")}.`));
  for (const p of picks) lines.push(`${p.actor === "scene" ? "The Scene" : foe(p.actor)} picks “${pickedText(game, caseId, p.actor, p.action)}” for turn ${p.turn}.`);
  // Rule 178: a coin names the turn its wave falls on.
  for (const c of coins) {
    const turn = caseDef(game.content, caseId).waves[c.wave]?.turn;
    const on = Array.isArray(turn) ? `turn ${c.later ? turn[1] : turn[0]}` : c.later ? "its later turn" : "its earlier turn";
    lines.push(`The coin for wave ${c.wave + 2} falls on ${on}.`);
  }
  return lines;
}

function flagText(game: Game, flags: readonly string[]): string {
  return flags.map((f) => (game.content.flags[f as keyof typeof game.content.flags]?.meaning ?? f).replace(/\.$/, "")).join("; ");
}

function failedAt(failures: readonly ExampleFailure[], at: number): string[] {
  return failures.filter((f) => f.at === at).map((f) => (f.check === null ? f.actual : `expected ${JSON.stringify(f.check)}, found ${f.actual}`));
}

/** An example whose enemies act on its first turn (core ExampleSetup.acting) says why. */
const ACTING = "Its enemies have been in the room a turn, so they act on this one.";

function encounterSetupLines(game: Game, names: CardNames, ex: ModuleExample, shown: { readonly start: GameState | null; readonly foes: (label: string) => string } | null = null): string[] {
  const s = ex.setup;
  const w = wordsOf(game);
  const level = s.difficulty === "hard" ? "Hard" : "Regular";
  const health = `${s.hp} ${w.heroHealth ?? w.health ?? "HP"}, ${sumSaid(w, s.gold)}`;
  if (shown !== null) {
    // As the screens say it (ExampleStyle.shown): the difficulty named as one, the deck as the hand shows it, a
    // keepsake by the game's word for it, the run's flags by what they mean.
    const lines = [`${level} difficulty: ${health}.`, `Deck: ${shownDeck(game, s.deck, shown.start)}.`];
    if (s.relics.length > 0) lines.push(`${cap(w.relic ?? "relic")}s: ${s.relics.map((r) => game.content.relics[r]?.name ?? r).join(", ")}.`);
    for (const f of s.flags) lines.push(game.content.flags[f as keyof typeof game.content.flags]?.meaning ?? f);
    lines.push(...rollLines(game, s.case, s.shuffles, s.picks, s.coins, names, shown.foes));
    return lines;
  }
  const lines = [`${level}. ${health}.`];
  lines.push(`Deck: ${s.deck.map((d) => names(d.label)).join(", ")}.`);
  if (s.relics.length > 0) lines.push(`Relics: ${s.relics.map((r) => game.content.relics[r]?.name ?? r).join(", ")}.`);
  if (s.flags.length > 0) lines.push(`Flags set: ${flagText(game, s.flags)}.`);
  if (s.acting === true && game.content.cases[s.case]?.enemies.length !== 0) lines.push(ACTING);
  lines.push(...rollLines(game, s.case, s.shuffles, s.picks, s.coins));
  return lines;
}

const cap = (x: string): string => x.charAt(0).toUpperCase() + x.slice(1);

/** An encounter example, checked on the game (`real`) and told in it, or in the same game under a disguise (`game`; left-out.ts). */
function viewEncounterExample(real: Game, ex: ModuleExample, words: ExampleWords | null, style: ExampleStyle = {}, game: Game = real): ExampleView {
  const deck = new Map(ex.setup.deck.map((d) => [d.label, d] as const));
  const dealt = style.shown === true ? shownCardNames(game, ex.setup.deck) : cardNamesOf(game, deck);
  // A card made in the fight has no label: the script names it by its uid ("#14"), the screens by its name.
  const made = new Map<string, string>();
  const names: CardNames = (label) => (style.shown === true ? made.get(label) : undefined) ?? dealt(label);
  const noteMade = (s: GameState): void => {
    for (const c of Object.values(s.run.deck)) made.set(`#${c.uid}`, named(game, c));
  };
  const report = runExample(real, ex);
  const steps: ShownStep[] = [];
  let state: GameState | null = null;
  try {
    state = buildExampleState(game, ex.setup);
  } catch {
    state = null;
  }
  const start = state;
  // A foe as the screen names it at the moment (ExampleStyle.shown), else by the example's label.
  const foes = (): ((label: string) => string) => (style.shown === true ? shownFoeNames(game, ex.setup.enemies, state) : (l: string) => l);
  const labelOf = new Map(Object.entries(ex.setup.enemies).map(([label, n]) => [enemyUid(n) as number, label] as const));
  /** A module check's sentence at the replay's moment: the game's words, or none. */
  const said = (c: MechCheck): string | null => {
    if (words === null) return null;
    // A forecast or a refusal is the defining module's; every other module check names its module.
    const id: string = "id" in c ? c.id : game.rules.mechanics.defining.id;
    return words(c, moment(id));
  };
  /** The moment a module check or act reads: what the module shows and keeps, and the example's names. */
  const moment = (id: string): ExampleMoment => {
    const screen = state === null ? null : observe(game, state).screen;
    const shown = screen !== null && screen.view === "encounter" ? (screen.mech?.[id] ?? null) : null;
    const carried = state?.run.mech?.[id] ?? null;
    const named = foes();
    return { shown, carried, card: names, enemy: (uid) => (style.shown === true ? (labelOf.has(uid) ? named(labelOf.get(uid)!) : null) : (labelOf.get(uid) ?? null)) };
  };
  /** A check as the page tells it: under a disguise an intent is the one the disguised foe shows, never the check's own words. */
  const told = <C extends Check | MechCheck>(c: C): C => {
    if (game === real || c.check !== "intent" || c.is === "none") return c;
    const screen = state === null ? null : observe(game, state).screen;
    const uid = ex.setup.enemies[c.actor];
    const shown = screen !== null && screen.view === "encounter" && uid !== undefined ? screen.enemies.find((e) => e.uid === enemyUid(uid))?.intent : null;
    return { ...c, is: shown?.text ?? "none" };
  };
  ex.script.forEach((s, at) => {
    if ("act" in s) {
      let narration: string[] = [];
      let text = actionText(game, names, s.act, null, foes());
      // The game's own sentence for its module's act (ExampleStyle.act), over the payload as typed.
      const act = s.act;
      const own = style.act !== undefined && (act.do === "hub" || act.do === "stop" || act.do === "scene" || (act.do === "endTurn" && "payload" in act)) ? style.act(act, moment(act.do === "hub" ? act.id : game.rules.mechanics.defining.id)) : null;
      if (own !== null) text = own;
      if (state !== null && (act.do === "stop" || act.do === "scene")) {
        try {
          const moved = playBetween(game, state, act);
          narration = narrate(moved.events, observe(game, state), observe(game, moved.state), { content: game.content });
          state = moved.state;
        } catch {
          state = null;
        }
      } else if (state !== null) {
        try {
          const before = observe(game, state);
          const action = toAction(ex, s.act);
          // An end of the turn by a module's payload ("press", "hold") is named as the screen names it then.
          const named = s.act.do === "endTurn" && !("spend" in s.act) ? before.endTurnNames?.[actionKey(action)] : undefined;
          if (named !== undefined && own === null) text = `${named}.`;
          const result = step(game, state, action);
          if (result.ok) {
            narration = narrate(result.events, before, observe(game, result.state), { content: game.content });
            state = result.state;
            noteMade(state);
          } else state = null;
        } catch {
          state = null;
        }
      }
      steps.push({ kind: "act", text, narration });
    } else {
      const checks = "expect" in s ? s.expect : s.afterEnemyTurn;
      const named = foes();
      const sentences = checks.flatMap((check) => {
        const c = told(check);
        const line = isModuleCheck(c) ? said(c) : onPayload(c) ? (said(c) ?? checkSentence(game, names, ex.setup.case, c, named, style)) : checkSentence(game, names, ex.setup.case, c, named, style);
        return line === null ? [] : [line];
      });
      const failed = failedAt(report.failures, at);
      // A check step none of whose checks the game says is left off the page (the build ran it all the same): it printed
      // an empty "Now" (W1 r1 p1, looker-rules F2, looker-screen 1).
      if (sentences.length > 0 || failed.length > 0) steps.push({ kind: "check", when: "expect" in s ? "now" : "afterEnemyTurn", sentences, failed });
    }
  });
  const lastCheck = [...steps].reverse().find((x) => x.kind === "check");
  return {
    example: ex,
    ok: report.ok,
    failures: report.failures,
    where: caseName(game, ex.setup.case),
    act: game.content.cases[ex.setup.case]?.act ?? 1,
    setup: encounterSetupLines(game, names, ex, style.shown === true ? { start, foes: shownFoeNames(game, ex.setup.enemies, start, new Map(ex.setup.picks.map((p) => [p.actor, p.action] as const))) } : null),
    steps,
    caption: lastCheck?.kind === "check" ? lastCheck.sentences : [],
    cards: new Set(ex.setup.deck.map((d) => d.card)),
    played: playedCards(ex.script, (label) => deck.get(label)?.card),
    relics: new Set(ex.setup.relics),
    cases: new Set([ex.setup.case]),
  };
}

function runSetupLines(game: Game, names: CardNames, setup: RunExampleSetup, deck: readonly DeckEntry[], start: GameState | null, startEvents: readonly EventBlock[]): string[] {
  const lines: string[] = [];
  const run = start?.run;
  const s = setup.start;
  const hard = setup.difficulty === "hard" ? "Hard" : "Regular";
  const act = `Act ${setup.act ?? 1}`;
  const where =
    s.at === "board"
      ? `day ${s.day} of ${act}, on the board`
      : s.at === "morning"
        ? `the morning of day ${s.day} of ${act}`
        : s.day === 1
          ? `day 1 of ${act}, the cold open: ${caseName(game, s.case)}`
          : s.day === game.content.economy.daysPerAct
            ? `day ${s.day} of ${act}, the boss: ${caseName(game, s.case)}`
            : `day ${s.day} of ${act}, following a lead into ${caseName(game, s.case)}${s.soured ? ", soured" : ""}`;
  lines.push(`${hard}. It is ${where}.`);
  if (s.at === "case" && s.acting === true && game.content.cases[s.case]?.enemies.length !== 0) lines.push(ACTING);
  if (setup.coldOpen !== undefined) lines.push(`The run's cold open is named: ${caseName(game, setup.coldOpen)}.`);
  if (setup.profile !== undefined) {
    const seen = setup.profile.coldOpensSeen.map((c) => caseName(game, c));
    lines.push(`Profile: ${setup.profile.runsPlayed} ${setup.profile.runsPlayed === 1 ? "run" : "runs"} finished; cold opens seen: ${seen.length === 0 ? "none" : seen.join(", ")}.`);
  }
  if (run !== undefined) lines.push(`${run.hp} HP, ${run.gold} gold.`);
  if (setup.deck === undefined) {
    // The starting deck by count ("2 Jab"); its cards are labelled by name, numbered when repeated (Jab1, Jab2).
    const counts = new Map<string, number>();
    for (const d of deck) {
      const name = game.content.cards[d.card]?.name ?? d.card;
      counts.set(name, (counts.get(name) ?? 0) + 1);
    }
    lines.push(`Deck: the starting deck: ${[...counts].map(([n, k]) => (k === 1 ? n : `${k} ${n}`)).join(", ")}. Repeated cards are told apart by number, as Jab1 and Jab2.`);
  } else lines.push(`Deck: ${deck.map((d) => names(d.label)).join(", ")}.`);
  if ((setup.relics ?? []).length > 0) lines.push(`Relics: ${setup.relics!.map((r) => game.content.relics[r]?.name ?? r).join(", ")}.`);
  if ((setup.flags ?? []).length > 0) lines.push(`Flags set: ${flagText(game, setup.flags!)}.`);
  if (setup.kit !== undefined) lines.push(setup.kit.length === 0 ? "The kit is empty." : `The kit: ${setup.kit.map((p) => p.name).join(", ")}.`);
  const board = setup.board ?? [];
  if (s.at !== "case" || board.length > 0) {
    const label = s.at === "morning" ? "Leads left from the day before" : "The board";
    lines.push(board.length === 0 ? `${label}: none.` : `${label}: ${board.map((l) => `“${leadTitle(game, l.lead)}”${l.soured ? " (soured)" : ""}, open until day ${l.lastDay}`).join("; ")}.`);
  }
  if (setup.unoffered !== undefined) {
    lines.push(setup.unoffered.length === 0 ? "Every lead of the act's pool has been offered already." : `Leads of the act's pool not yet offered: ${setup.unoffered.map((l) => `“${leadTitle(game, l)}”`).join(", ")}; the rest have been offered already.`);
  }
  if ((setup.closed ?? []).length > 0) lines.push(`Cases closed: ${setup.closed!.map((c) => caseName(game, c)).join(", ")}.`);
  if (setup.offDutyLeft !== undefined) lines.push(`Off-duty actions left this act: ${setup.offDutyLeft}.`);
  if ((setup.removals ?? 0) > 0) lines.push(`Removals bought this run: ${setup.removals}.`);
  for (const e of setup.encounters ?? []) {
    const rolls = rollLines(game, e.case, e.shuffles, e.picks, e.coins);
    if (rolls.length > 0) lines.push(`In ${caseName(game, e.case)}${e.day === null ? "" : ` on day ${e.day}`}: ${rolls.map((r) => r.replace(/\.$/, "")).join("; ")}.`);
  }
  if (start !== null && startEvents.length > 0) {
    const obs = observe(game, start);
    const said = narrate(startEvents, obs, obs, { content: game.content });
    if (said.length > 0) lines.push(`As it starts: ${said.join(" ")}`);
  }
  return lines;
}

function viewRunExample(game: Game, ex: RunExample): ExampleView {
  const report = runRunExample(game, ex);
  const names = cardNamesOf(game, report.cards);
  const deck = [...report.cards.values()].slice(0, ex.setup.deck?.length ?? report.cards.size);
  const byAt = new Map(report.trace.map((t) => [t.at, t] as const));
  const steps: ShownStep[] = [];
  const cases = new Set<CaseId>();
  const start = report.start?.state ?? null;
  const playingIn = (st: GameState | null): CaseId | null => (st?.screen.screen === "encounter" ? st.screen.enc.caseId : null);
  const first = playingIn(start);
  if (first !== null) cases.add(first);
  let current: CaseId | null = first;
  ex.script.forEach((s, at) => {
    if ("act" in s) {
      const t = byAt.get(at);
      const narration = t === undefined ? [] : narrate(t.events, observe(game, t.before), observe(game, t.after), { content: game.content });
      if (t !== undefined) {
        current = playingIn(t.after) ?? playingIn(t.before) ?? current;
        const now = playingIn(t.after);
        if (now !== null) cases.add(now);
      }
      steps.push({ kind: "act", text: actionText(game, names, s.act, t?.before ?? null), narration });
    } else {
      const checks = "expect" in s ? s.expect : s.afterEnemyTurn;
      steps.push({ kind: "check", when: "expect" in s ? "now" : "afterEnemyTurn", sentences: checks.map((c) => checkSentence(game, names, current, c)), failed: failedAt(report.failures, at) });
    }
  });
  const lastCheck = [...steps].reverse().find((x) => x.kind === "check");
  const s = ex.setup.start;
  const act = Math.max(1, ...[...cases].map((c): number => game.content.cases[c]?.act ?? 1));
  return {
    example: ex,
    ok: report.ok,
    failures: report.failures,
    where: s.at === "case" ? caseName(game, s.case) : `Day ${s.day} of Act ${ex.setup.act ?? 1}`,
    act,
    setup: runSetupLines(game, names, ex.setup, ex.setup.deck ?? deck, start, report.start?.events ?? []),
    steps,
    caption: lastCheck?.kind === "check" ? lastCheck.sentences : [],
    cards: new Set([...report.cards.values()].map((d) => d.card)),
    played: playedCards(ex.script, (label) => report.cards.get(label)?.card),
    relics: new Set(ex.setup.relics ?? []),
    cases,
  };
}

/** The cards a script's actions name, by their labels: played, spent, chosen, upgraded or removed. */
function playedCards(script: readonly (ModuleExample["script"][number] | RunExample["script"][number])[], card: (label: string) => string | undefined): Set<string> {
  const out = new Set<string>();
  for (const s of script) {
    if (!("act" in s)) continue;
    const a = s.act;
    const labels = a.do === "endTurn" ? ("spend" in a ? a.spend : []) : a.do === "play" || a.do === "choose" || a.do === "upgrade" || a.do === "removeCard" ? [a.card] : [];
    for (const l of labels) {
      const id = card(l);
      if (id !== undefined) out.add(id);
    }
  }
  return out;
}

/**
 * The game's narration names a flag by its id ("Flag set: *cufflink*: ..."); the page gives only what it means. Read
 * over the whole line, wherever the flag stands in it: split at each sentence, a meaning of two sentences ("Word is out
 * that you're looking for Dot. Cases have more enemies now.") was put back whole and its second sentence said again
 * (4d item 4, the morning of day 5 and the full board of day 6).
 */
function withFlagMeanings(game: Game, line: string): string {
  return line.replace(/Flag set: \*(\w+)\*(: |\.)/g, (all, id: string, after: string) => {
    const meaning = game.content.flags[id as keyof typeof game.content.flags]?.meaning;
    if (meaning === undefined) return all;
    return after === ": " ? "Flag set: " : `Flag set: ${meaning.replace(/\.$/, "")}.`;
  });
}

/**
 * An example as the wiki shows it. `out`: the act whose foes its examples don't name (left-out.ts), so an example of a
 * fight there is told with its foe unnamed, never by its name or its moves'.
 */
export function viewExample(game: Game, ex: AnyExample, words: ExampleWords | null = null, style: ExampleStyle = {}, out: LeftOut | null = null): ExampleView {
  const as = out === null || isRunExample(ex) ? game : disguised(game, out, ex.setup.case);
  const v = isRunExample(ex) ? viewRunExample(game, ex) : viewEncounterExample(game, ex, words, style, as);
  const line = (l: string): string => (as === game ? withFlagMeanings(game, l) : midSentence(withFlagMeanings(game, l)));
  const said = v.steps.map((st): ShownStep => (st.kind === "act" ? { ...st, text: as === game ? st.text : midSentence(st.text), narration: st.narration.map(line) } : as === game ? st : { ...st, sentences: st.sentences.map(midSentence) }));
  return { ...v, ...(as === game ? {} : { act: null, cases: new Set() }), steps: said, setup: v.setup.map(line), caption: as === game ? v.caption : v.caption.map(midSentence) };
}
