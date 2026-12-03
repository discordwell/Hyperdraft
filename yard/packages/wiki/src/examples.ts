// Executable examples as the wiki shows them. Each example runs through the
// real core (`runExample`), and is replayed once more here, action by action,
// so the page can show what each action did in the game's own narration
// (protocol's `narrate`). Every caption sentence is written from a typed
// check, so the words under an example are exactly what the build verified.

import type { CardDef, Check, Example, ExampleAction, ExampleFailure, ExampleStep, Game, GameState, StepCheck } from "@yard/core";
import { actionText as renderAction, buildExampleState, caseDef, cardUid, enemyUid, observe, runExample, statusName, step, withVoice } from "@yard/core";
import type { Action } from "@yard/core";
import { narrate } from "@yard/protocol";

export type ShownStep =
  | { readonly kind: "act"; readonly text: string; readonly narration: readonly string[] }
  | { readonly kind: "check"; readonly when: "now" | "afterEnemyTurn"; readonly sentences: readonly string[]; readonly failed: readonly string[] };

export type ExampleView = {
  readonly example: Example;
  readonly ok: boolean;
  readonly failures: readonly ExampleFailure[];
  readonly caseName: string;
  /** Setup lines: HP, gold, deck, relics, flags, the stated shuffles and picks. */
  readonly setup: readonly string[];
  readonly steps: readonly ShownStep[];
  /** The last check block's sentences: the example's result. */
  readonly caption: readonly string[];
  /** Card and relic ids the example uses, and enemy ids its case brings. */
  readonly cards: ReadonlySet<string>;
  readonly relics: ReadonlySet<string>;
};

function cardName(game: Game, ex: Example, label: string): string {
  const entry = ex.setup.deck.find((d) => d.label === label);
  if (entry === undefined) return label;
  const def: CardDef | undefined = game.content.cards[entry.card];
  const name = `${def?.name ?? entry.card}${entry.upgraded ? "+" : ""}`;
  return name.replace(/\s+/g, "") === label ? name : `${name} (${label})`;
}

function actionText(game: Game, ex: Example, a: ExampleAction): string {
  switch (a.do) {
    case "play":
      return `Play ${cardName(game, ex, a.card)}${a.target === null ? "" : ` on ${a.target}`}.`;
    case "endTurn": {
      const spent = a.spend.map((l) => cardName(game, ex, l));
      const what = spent.length === 0 ? "End the turn, spending nothing" : `End the turn, spending ${spent.join(" and ")}`;
      return `${what}${a.optionalFirst ? ", optional step first" : ""}.`;
    }
    case "scry":
      return a.at === "discard" ? "Put the scried card into the discard pile." : `Put the scried card at place ${a.at + 1} of the window.`;
  }
}

function stepCheckText(c: StepCheck): string {
  return c === "done" ? "done" : `${c[0]} of ${c[1]}`;
}

/** One check as a sentence. */
export function checkSentence(game: Game, ex: Example, check: Check): string {
  const who = (unit: string) => (unit === "player" ? "You have" : `${unit} has`);
  const names = (labels: readonly string[]) => labels.map((l) => cardName(game, ex, l));
  const list = (xs: readonly string[]) => (xs.length <= 1 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);
  switch (check.check) {
    case "case": {
      const steps = caseDef(game.content, ex.setup.case).steps;
      const parts = check.steps.map((c, i) => `${steps[i]?.name ?? `step ${i + 1}`} ${stepCheckText(c)}`);
      return `The case reads: ${parts.join("; ")}.`;
    }
    case "hp":
      return `You have ${check.is} HP.`;
    case "block":
      return `You have ${check.is} Block.`;
    case "drunk":
      return `Your Drunk is ${check.is}.`;
    case "energy":
      return `You have ${check.is} energy.`;
    case "gold":
      return `You have ${check.is} gold.`;
    case "enemies":
      return check.are.length === 0 ? "No enemy is on the board." : `On the board, left to right: ${check.are.join(", ")}.`;
    case "paired":
      return check.are.length === 0 ? "No card in your hand is Paired." : `${list(names(check.are))} ${check.are.length === 1 ? "is" : "are"} Paired.`;
    case "hand":
      return check.is.length === 0 ? "Your hand is empty." : `Your hand, left to right: ${names(check.is).join(", ")}.`;
    case "ended":
      return check.result === "victory" ? "The encounter ends in victory." : "The encounter ends in a loss.";
    case "turn":
      return `It is turn ${check.is}.`;
    case "status":
      return `${who(check.unit)} ${check.is === 0 ? "no" : check.is} ${statusName(check.status)}.`;
    case "intent":
      return `${check.actor === "scene" ? "The Scene" : check.actor} shows “${check.is}”.`;
    case "incoming":
      return `Incoming is ${check.is}.`;
    case "enemyHp":
      return `${check.enemy} has ${check.is} HP.`;
    case "enemyBlock":
      return `${check.enemy} has ${check.is === 0 ? "no" : check.is} Block.`;
    case "pile": {
      const pileName = { draw: "Your draw pile, top first", window: "Your window, front first", discard: "Your discard pile", exhausted: "Your exhausted cards" }[check.pile];
      return check.is.length === 0 ? `${pileName.split(",")[0]} is empty.` : `${pileName}: ${names(check.is).join(", ")}.`;
    }
    case "canPlay":
      return `${cardName(game, ex, check.card)} ${check.is ? "can" : "cannot"} be played.`;
    case "spendLimit":
      return `You may spend ${check.is} ${check.is === 1 ? "card" : "cards"} this turn.`;
    case "meter":
      return `The rival's meter has ${check.is} ${check.is === 1 ? "box" : "boxes"} filled.`;
    case "optional":
      return `The optional step is ${check.is === "done" ? "filled" : `at ${check.is[0]} of ${check.is[1]}`}.`;
  }
}

function toAction(ex: Example, a: ExampleAction): Action {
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
      return { t: "endTurn", spend: a.spend.map(card).sort((x, y) => x - y), optionalFirst: a.optionalFirst };
    case "scry":
      return { t: "scryPlace", at: a.at };
  }
}

/** A stated pick as the game shows that intent: the Scene's from its case, an enemy's from the first pattern that has the action. */
function pickedText(game: Game, ex: Example, actor: string, action: string): string {
  const scene = game.content.cases[ex.setup.case]?.scene.pattern;
  const patterns = actor === "scene" ? (scene === null || scene === undefined ? [] : [scene]) : Object.values(game.content.enemies).map((e) => e.pattern);
  for (const p of patterns) {
    const def = p.actions.find((a) => a.id === action);
    if (def !== undefined) return renderAction(withVoice({ game, combat: null }, "it"), def, actor === "scene" ? "scene" : "enemy");
  }
  return action;
}

function setupLines(game: Game, ex: Example): string[] {
  const s = ex.setup;
  const lines = [`${s.difficulty === "hard" ? "Hard" : "Regular"}. ${s.hp} HP, ${s.gold} gold.`];
  lines.push(`Deck: ${s.deck.map((d) => cardName(game, ex, d.label)).join(", ")}.`);
  if (s.relics.length > 0) lines.push(`Relics: ${s.relics.map((r) => game.content.relics[r]?.name ?? r).join(", ")}.`);
  if (s.flags.length > 0) lines.push(`Flags set: ${s.flags.map((f) => game.content.flags[f]?.meaning ?? f).join("; ")}`);
  s.shuffles.forEach((order, i) => lines.push(`Shuffle ${i + 1}, top card first: ${order.join(", ")}.`));
  for (const p of s.picks) lines.push(`${p.actor === "scene" ? "The Scene" : p.actor} picks “${pickedText(game, ex, p.actor, p.action)}” for turn ${p.turn}.`);
  return lines;
}

function failedAt(failures: readonly ExampleFailure[], at: number): string[] {
  return failures.filter((f) => f.at === at).map((f) => (f.check === null ? f.actual : `expected ${JSON.stringify(f.check)}, found ${f.actual}`));
}

export function viewExample(game: Game, ex: Example): ExampleView {
  const report = runExample(game, ex);
  const steps: ShownStep[] = [];
  let state: GameState | null = null;
  try {
    state = buildExampleState(game, ex.setup);
  } catch {
    state = null;
  }
  ex.script.forEach((s: ExampleStep, at) => {
    if ("act" in s) {
      let narration: string[] = [];
      if (state !== null) {
        try {
          const before = observe(game, state);
          const result = step(game, state, toAction(ex, s.act));
          if (result.ok) {
            narration = narrate(result.events, before, observe(game, result.state));
            state = result.state;
          } else state = null;
        } catch {
          state = null;
        }
      }
      steps.push({ kind: "act", text: actionText(game, ex, s.act), narration });
    } else {
      const checks = "expect" in s ? s.expect : s.afterEnemyTurn;
      steps.push({
        kind: "check",
        when: "expect" in s ? "now" : "afterEnemyTurn",
        sentences: checks.map((c) => checkSentence(game, ex, c)),
        failed: failedAt(report.failures, at),
      });
    }
  });
  const lastCheck = [...steps].reverse().find((x) => x.kind === "check");
  return {
    example: ex,
    ok: report.ok,
    failures: report.failures,
    caseName: game.content.cases[ex.setup.case]?.name ?? ex.setup.case,
    setup: setupLines(game, ex),
    steps,
    caption: lastCheck?.kind === "check" ? lastCheck.sentences : [],
    cards: new Set(ex.setup.deck.map((d) => d.card)),
    relics: new Set(ex.setup.relics),
  };
}
