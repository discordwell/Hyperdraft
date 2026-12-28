// A lost fight looked back at: a card that asks something ("burn a card") in it, whose turn goes on past the question, and a
// device that is slow. The cards are made up here, on the probe's yard (content-probe, no game anyone plays), and every fight
// is made here too.

import { describe, expect, it } from "vitest";
import type { ActionCardDef, Game, GameState, Op } from "../../core/src/index.ts";
import { actionId, cardId, caseId, enemyId, indexById, legalAction, observe, step } from "../../core/src/index.ts";
import { probe1 } from "../../content-probe/src/index.ts";
import { spokenName } from "../../protocol/src/index.ts";
import type { ActionKey, Engine, GameShape } from "../../shell/src/engine.ts";
import type { FightKept } from "../../shell/src/lookback/kept.ts";
import type { Told } from "../../shell/src/lookback/talk.ts";
import { encounterState } from "../../sim/src/index.ts";
import { everyChange } from "../src/changes.ts";
import type { Rules } from "../src/fight.ts";
import { markOf, turnsOf } from "../src/fight.ts";
import { taken } from "../src/play.ts";
import type { Play } from "./in-node.ts";
import { askedInNode } from "./in-node.ts";

const asks: Op = { op: "exhaustFromHand", n: 1 };
const made = (id: string, name: string, effect: Op[]): ActionCardDef => ({ id: cardId(id), name, rarity: "common", archetype: "neutral", type: "skill", symbols: [], base: { cost: 0, keywords: [], effect }, upgraded: { cost: 0, keywords: [], effect } });
const { content } = probe1, ox = content.enemies[enemyId("m_ox")]!;
/** The probe with three cards that cost nothing: one that asks and gives little, one that asks and then holds the blow, and one that draws; and its ox with one blow of 9, every turn. */
const game: Game = {
  ...probe1,
  content: {
    ...content,
    name: "asks",
    cards: indexById([...Object.values(content.cards), made("x_wick", "Wick", [asks, { op: "block", amount: 1 }]), made("x_shutter", "Shutter", [asks, { op: "block", amount: 9 }]), made("x_look", "Spyglass", [{ op: "draw", n: 1 }])]),
    enemies: { ...content.enemies, [ox.id]: { ...ox, pattern: { ...ox.pattern, opener: [], then: { kind: "cycle", order: [actionId("o1")] } } } },
  },
};

/** The page's engine, as much of it as a look back asks for. */
const engine = {
  observe: (s: GameState) => observe(game, s),
  legal: (o: ReturnType<typeof observe>) => o.legal.flatMap((l) => (l.action.t === "endTurn" && l.action.payload !== "" ? [] : [{ key: l.key as string, action: l.action }])),
  step: (s: GameState, key: string) => {
    const l = legalAction(game, s, key), x = l === null ? null : step(game, s, l.action);
    return x?.ok === true ? { ok: true, state: x.state, action: l!.action, log: x.events } : { ok: false, reason: "no" };
  },
  name: (o: ReturnType<typeof observe>, key: string) => spokenName(o, key),
} as unknown as Engine<GameShape>;
const r: Rules<GameShape> = { engine, game };

const START = { strike: "b_hit", guard: "b_wall", dead: "z_dead" };
/** The fight with this deck, dealt so that the first hand holds the deck's first card, and none of `without`. */
function fightOf(hp: number, deck: readonly string[], without: string | null = null): GameState {
  for (let seed = 1; seed < 100; seed++) {
    const s = encounterState(game, { caseId: caseId("g_ox"), difficulty: "regular", soured: false, deck: deck.map((k) => ({ card: cardId(k), upgraded: false, tier: 0 })), relics: [], flags: [], hp }, seed);
    const hand = s.screen.screen === "encounter" ? s.screen.enc.piles.hand.map((h) => s.run.deck[h.uid]!.card as string) : [];
    if (hand.includes(deck[0]!) && !hand.includes(without ?? "")) return s;
  }
  throw new Error(`${deck[0]} never comes to hand`);
}

/** The fight lost by ending every turn at once. */
function lostFrom(base: GameState): FightKept {
  const keys: ActionKey[] = [], end = "endTurn:" as ActionKey;
  for (let s = base; markOf(r, s).turn !== null; keys.push(end)) {
    const x = engine.step(s, end);
    if (!x.ok) throw new Error(x.reason);
    s = x.state as GameState;
  }
  return { id: "x", name: "x", hp: base.run.hp, whole: true, base, keys, before: [], lost: true };
}

/** All that is told, where a play takes `ms`, with how the plays come out as `won` says. */
const askedWith = (fight: FightKept, won: (job: Play) => boolean, ms = 1) => askedInNode(r, fight, { ms, plays: (job) => ({ won: won(job), hp: 10, turns: 1 }) });
const toldOf = async (fight: FightKept, won: (job: Play) => boolean): Promise<Told> => (await askedWith(fight, won)).told.at(-1)!;

const uidOf = (s: GameState, id: string): number => Number(Object.values(s.run.deck).find((c) => (c.card as string) === id)!.uid);

// Regression (a player by hand in a slow browser, 2026-12-28): the turn came after four minutes, and after ten the page still said that
// it was looking. The owner, 2026-12-24: "tells each finding as soon as it has it, and is done in about a minute and a half".
describe("on a slow device", () => {
  it.each([
    ["the turn", 2_000, /^Turn 2 decided this fight\.$/, /what would have won it\.$/],
    ["that it was lost by turn 4", 6_000, /^When turn 4 began, /, /the turn that lost it\.$/],
    ["nothing", 40_000, null, /the turn that lost it\.$/],
  ])("the last word comes in a minute and a half, with what is known by then: %s, where a play takes %i ms", async (_, ms, known, missing) => {
    const base = fightOf(40, ["x_wick", START.strike, START.strike, START.guard, START.guard]);
    const { told, at } = await askedWith(lostFrom(base), (job) => job.keys.length === 0 && job.turn < 2, ms), last = told.at(-1)!;
    expect(at).toBeLessThanOrEqual(90_000 + ms);
    expect(last).toEqual({ lines: [...(known === null ? [] : [expect.stringMatching(known)]), expect.stringMatching(missing)], end: "nothing" });
  });
});

describe("a card that asks", () => {
  // Regression (a game's lead, 2026-12-24): "Show me" ended at the question, with the hand still waiting for the card to burn, while its line said what the turn would have come to.
  it("is answered in the way shown, which goes on to the turn's end", async () => {
    const base = fightOf(40, ["x_wick", START.strike, START.strike, START.guard, START.guard]), wick = uidOf(base, "x_wick");
    const fight = lostFrom(base), turns = turnsOf(r, fight)!;
    // Won from the first two turns, and from the second on only where it plays the card.
    const t = await toldOf(fight, (job) => (job.keys.length === 0 ? job.turn < 2 : job.turn < 1 || (job.turn === 1 && job.keys.some((k) => Number(k.split(":")[1]) === wick))));
    expect(t.end).toBe("found");
    expect(t.lines[0]).toBe(`Turn ${turns[1]!.n}. You kept Wick in your hand.`);
    const [, other] = t.show!.ways;
    let s = t.show!.state as GameState, asked = false;
    for (const key of other!.keys) {
      const l = engine.legal(engine.observe(s)).find((x) => x.key === key)!;
      asked ||= (l.action as { readonly t: string }).t === "chooseCard" || (l.action as { readonly t: string }).t === "doneChoosing";
      const x = engine.step(s, key as ActionKey);
      if (!x.ok) throw new Error(`${key}: ${x.reason}`);
      s = x.state as GameState;
    }
    expect(asked).toBe(true);
    expect(markOf(r, s).turn).toBe(turns[1]!.n + 1);
  });

  // The strong player answers and no more: were the rest of the turn its own as well, a card that asks would be praised for what
  // the others in the hand can do.
  it("is answered and the turn goes on as it was, so what the others in the hand would have done is not laid to it", async () => {
    const base = fightOf(40, ["x_wick", START.strike, START.strike, START.guard, START.guard]), wick = uidOf(base, "x_wick"), part = turnsOf(r, lostFrom(base))![0]!.parts[0]!;
    const all = everyChange(r, part, 0), alone = all.find((c) => c.kind === "more" && c.about[0] === wick)!;
    const { state, keys, came } = taken(r, part.start, alone.keys);
    expect(came).toBe("ended");
    expect(keys.filter((k) => k.startsWith("play:"))).toEqual([`play:${wick}`]);
    // 9 of the blow, less the 1 it holds; and nothing done to the foe.
    expect((state as GameState).run.hp).toBe(40 - 8);
    // Told as part of a whole turn, the card given up for it is none he kept.
    const whole = all.find((c) => c.kind === "turn" && c.keys.includes(`play:${wick}` as ActionKey));
    if (whole !== undefined) expect(whole.about.every((uid) => whole.keys.some((k) => k.startsWith(`play:${uid}`)))).toBe(true);
  });

  // The turn a card leaves open, at its question or for what it drew, has not been lived through yet.
  it.each([
    ["asks and holds too little", "x_wick", false],
    ["asks and then holds the blow", "x_shutter", true],
    ["draws and holds nothing", "x_look", false],
  ])("is said to have saved a last turn only where the turn's end shows it: one that %s", async (_, id, saves) => {
    const base = fightOf(8, [id, START.dead, START.dead, START.dead, START.dead, START.dead, START.dead]);
    const t = await toldOf(lostFrom(base), () => false);
    expect(t.lines).toContainEqual(expect.stringMatching(/^The game could not win it from the start either: /));
    expect(t.lines.some((l) => l.includes("lived through"))).toBe(saves);
  });

  // Regression (the ten lost fights read, 2026-12-24): "Had you played it, you would have lived through that turn", of a card
  // that drew five more, which were played as well.
  it("is not said to have done alone what the cards it drew did", async () => {
    const base = fightOf(8, ["x_look", START.dead, START.dead, START.dead, START.dead, START.guard, START.guard], START.guard);
    const t = await toldOf(lostFrom(base), () => false);
    expect(t.lines[0]).toMatch(/had you played Spyglass, and gone on from there, you would have lived through it\.$/);
  });
});

// 2026-12-28: a boss met with 1 health was lost as the fight began, and the page said that it can't be played again in this version of the game.
it("says of a fight that was lost as it began that it was, and what cost the health", async () => {
  const played = lostFrom(fightOf(9, [START.strike, START.guard])), over = played.keys.reduce((s, key) => ((x) => (x.ok ? (x.state as GameState) : s))(engine.step(s, key)), played.base as GameState);
  const told = await toldOf({ ...played, base: over, keys: [], before: [{ name: "The Ox", cost: 27 }] }, () => false);
  expect(told).toEqual({ lines: ["This fight was lost before your first turn.", "On the way here The Ox cost you the most: 27 health."], end: "nothing" });
});
