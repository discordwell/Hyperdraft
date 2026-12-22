// The wiki's unseen makers (wiki/terms.ts `reading.unseen`; the YARD kit's design 2.6): cards and trophies a term lists as
// making it, whose moment the engine's probe (harness/checks/wiki/makers-probe.ts) never reaches, played here on the real
// game: a fight of the pack entered as core enters one, the card played through core's own steps (its asks answered),
// the trophy held against the same fight without it. Each entry with a play here must leave the
// term's count (or Block) higher, or the term's makes list is wrong; the entries with no play yet are counted below.

import { describe, expect, it } from "vitest";
import type { Action, ActionKey, CardUid, EncSim, EnemyUid, GameState } from "../../../packages/core/src/index.ts";
import { SCHEMA, caseDef, caseId, cloneState, contentHash, createLog, encSim, initialRun, legalAction, legalActions, mechState, relicId, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { countRefs, simIn } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { trophyId } from "../content/keys.ts";
import { kindId } from "../mechanics/cage/cards.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import type { CageState, Cell, TrophyKey } from "../mechanics/types.ts";
import { CAGE } from "../mechanics/types.ts";
import { reading } from "../wiki/terms.ts";

// ---- the fight -------------------------------------------------------------------------------------------------------

/** The count each term the unseen makers make is read by (sim `countRefs`), or the hero's Block. */
const COUNT: Readonly<Record<string, string>> = {
  fright: "cage.fright",
  panic: "cage.panic",
  push: "cage.push",
  bars: "cage.bars",
  // Hype and the big noise are shown only while a card that reads them is in hand (sim share.ts `gatedRoles`), so the
  // cage's own state is read for them.
  hype: "raw.hype",
  "big-noise": "raw.noise",
  "creeped-out": "cage.creeped",
  "special-guest": "cage.guest",
  "used-up": "cage.used",
  block: "block",
};

const REFS = countRefs(game);
const total = (v: unknown): number => (typeof v === "number" ? v : v === undefined || v === null ? 0 : Object.values(v as Record<string, number>).reduce((a, b) => a + b, 0));

/** Every count the terms read, and the hero's Block, in a fight. */
type Reading = Readonly<Record<string, number>>;
const readEs = (es: EncSim): Reading => {
  const c = es.enc.mech![CAGE] as unknown as CageState;
  return { ...Object.fromEntries(REFS.map((r) => [r.key, total(r.def.read(es, mechState(es, r.module) as never))])), block: es.enc.player.block, "raw.hype": c.hype, "raw.noise": c.noise };
};
const readOf = (s: GameState): Reading => readEs(simIn(game, s));

type Entry = KindKey | readonly [KindKey, number];
const FILLER: readonly Entry[] = ["surprise", "surprise", "surprise", "surprise", "duck", "duck", "surprise", "surprise"];

/** A fight of the pack's case (Moths: three of a kind, so every nerve is the same) with these cards in hand, entered as core enters one. */
function fight(hand: readonly Entry[], trophies: readonly TrophyKey[] = [], opts: { readonly cells?: readonly Cell[]; readonly caseKey?: string } = {}): GameState {
  const deck = [...hand, ...FILLER].map((e) => (typeof e === "string" ? ([e, 0] as const) : e));
  const run = initialRun(game, {
    seed: seed(7),
    difficulty: "regular",
    forced: {},
    deck: deck.map(([k, tier]) => ({ card: kindId(k), upgraded: tier > 0, tier })),
    hp: 70,
    gold: 99,
    relics: trophies.map((k) => relicId(trophyId(k))),
    flags: [],
  });
  // The run's block of cells before this fight (The Tally Wall reads the things shut in them).
  if (opts.cells !== undefined) run.mech = { ...(run.mech ?? {}), [CAGE]: { ...((run.mech?.[CAGE] as object | undefined) ?? {}), cells: opts.cells } as never };
  const state: GameState = { schema: SCHEMA, contentHash: contentHash(game.content), run, screen: { screen: "board" } };
  const id = caseId(`beast_${opts.caseKey ?? "moths"}`);
  const street = caseDef(game.content, id).street ? { act: run.act, day: 2 } : null;
  startEncounter({ game, state, log: createLog(false) }, { caseId: id, soured: false, street });
  return dealt(state, hand);
}

/** The state with exactly these cards in hand (the first of each kind and tier not yet taken), the rest in the draw pile. */
function dealt(s: GameState, hand: readonly Entry[]): GameState {
  return edit(s, (es) => {
    const p = es.enc.piles;
    for (const h of [...p.hand]) p.unseen.push(h.uid);
    p.hand = [];
    const taken = new Set<number>();
    for (const e of hand) {
      const [k, tier] = typeof e === "string" ? [e, 0] : e;
      const uid = (Object.keys(s.run.deck).map(Number) as CardUid[]).find((u) => s.run.deck[u]!.card === kindId(k) && (s.run.deck[u]!.tier ?? 0) === tier && !taken.has(u))!;
      taken.add(uid);
      for (const pile of [p.unseen, p.discard] as CardUid[][]) {
        const i = pile.indexOf(uid);
        if (i >= 0) pile.splice(i, 1);
      }
      p.hand.push({ uid, paired: false });
    }
  });
}

function edit(s: GameState, change: (es: EncSim, c: CageState, things: readonly EnemyUid[]) => void): GameState {
  const c = cloneState(s);
  const es = encSim({ game, state: c, log: createLog(false) });
  change(es, es.enc.mech![CAGE] as unknown as CageState, es.enc.enemies.map((e) => e.uid));
  return c;
}

/** One action by its key; throws when it is not legal or is refused. */
function act(s: GameState, k: string): GameState {
  const l = legalAction(game, s, k as ActionKey);
  if (l === null) throw new Error(`${k} is not legal: ${legalActions(game, s).map((x) => x.key).join(" ")}`);
  const r = step(game, s, l.action, { events: false });
  if (!r.ok) throw new Error(`${k} was refused`);
  return r.state;
}

/** Answers every ask a card makes with the last card of the hand, or the first answer offered. */
function answered(s: GameState): GameState {
  let st = s;
  while (st.screen.screen === "encounter" && st.screen.enc.pending !== null) {
    const legal = legalActions(game, st).map((x) => x.key);
    const last = st.screen.enc.piles.hand.at(-1)?.uid;
    st = act(st, legal.find((k) => k === `chooseCard:${last}`) ?? legal.find((k) => !k.startsWith("endTurn")) ?? legal[0]!);
  }
  return st;
}

/** Plays the hand's card of a kind, on a thing when it aims, and answers what it asks. */
function play(s: GameState, k: KindKey, at: EnemyUid | null = null): GameState {
  const uid = s.screen.screen === "encounter" ? s.screen.enc.piles.hand.find((h) => s.run.deck[h.uid]!.card === kindId(k))?.uid : undefined;
  if (uid === undefined) throw new Error(`${k} is not in hand`);
  const keys = legalActions(game, s).map((x) => x.key);
  const aimed = `play:${uid}:e${at}`;
  const key: string | undefined = (at !== null && keys.some((x) => x === aimed) ? aimed : undefined) ?? keys.find((x) => x === `play:${uid}`) ?? keys.find((x) => x.startsWith(`play:${uid}:`));
  if (key === undefined) throw new Error(`${k} cannot be played: ${keys.join(" ")}`);
  return answered(act(s, key));
}

/** Ends the turn: the fight as the turn's end leaves it, before the foes' turn, and the next turn's start. */
function endTurn(s: GameState, payload: "press" | "hold"): { readonly between: Reading; readonly next: GameState } {
  const l = legalAction(game, s, `endTurn:${payload}` as ActionKey);
  if (l === null) throw new Error(`endTurn:${payload} is not legal`);
  let between: Reading | null = null;
  const r = step(game, s, l.action as Action, { events: false, betweenTurns: (es) => void (between = readEs(es)) });
  if (!r.ok || between === null) throw new Error(`endTurn:${payload} was refused`);
  return { between, next: r.state };
}

// ---- the positions ---------------------------------------------------------------------------------------------------

const nerveOf = (es: EncSim, uid: EnemyUid): number => es.enc.enemies.find((e) => e.uid === uid)!.maxHp;
/** A loose thing's Fright, short of its nerve. */
function setFright(es: EncSim, uid: EnemyUid, fright: number): void {
  const e = es.enc.enemies.find((x) => x.uid === uid)!;
  e.hp = Math.max(1, e.maxHp - fright);
}
/** A thing in the cage at its nerve, as a run-in puts it. */
function cageIt(es: EncSim, c: CageState, uid: EnemyUid): void {
  es.enc.enemies.find((x) => x.uid === uid)!.hp = 0;
  if (!c.inCage.includes(uid)) c.inCage.push(uid);
}
/** A count set on a thing as the game's own count sets it (sim `countRefs`' `set`). */
function setCount(es: EncSim, key: string, uid: EnemyUid, n: number): void {
  const ref = REFS.find((c) => c.key === key)!;
  ref.def.set!(es, mechState(es, ref.module) as never, n, uid as never);
}

/** The second thing a step short of its nerve and Spooked, the third fresh; the front one in the cage when `caged`. */
const opening = (caged: boolean) => (es: EncSim, c: CageState, [a, b]: readonly EnemyUid[]) => {
  if (caged) cageIt(es, c, a!);
  setFright(es, b!, nerveOf(es, b!) - 1);
  c.spooked.push(b!);
};

// ---- the plays ---------------------------------------------------------------------------------------------------------

type Play = () => readonly [before: Reading, after: Reading];

/** A card played on the opening (aimed at the second thing, or the third), against the opening before it. */
const cardOn = (k: KindKey, tier: number, caged: boolean, aim: 1 | 2 | null): Play => () => {
  const s = edit(fight([[k, tier], "surprise", "duck", "surprise", "duck"]), opening(caged));
  const at = aim === null ? null : thingsOf(s)[aim]!;
  return [readOf(s), readOf(play(s, k, at))];
};

/** The same fight with the trophy and without it, each read after the same plays. */
const trophy = (k: TrophyKey, run: (trophies: readonly TrophyKey[]) => Reading): Play => () => [run([]), run([k])];

const thingsOf = (s: GameState): EnemyUid[] => (s.screen.screen === "encounter" ? s.screen.enc.enemies.map((e) => e.uid) : []);

/** Every thing's Fright at its nerve less `short` (the third thing's), with its marks. */
const at = (s: GameState, change: (es: EncSim, c: CageState, things: readonly EnemyUid[], n: number) => void): GameState =>
  edit(s, (es, c, things) => change(es, c, things, nerveOf(es, things[0]!)));

const PLAYS: Readonly<Record<string, Play>> = {
  // Cards that ask for a card first.
  "card:bargain_bin": cardOn("bargain_bin", 0, false, 1),
  "card:triple_dog": cardOn("triple_dog", 0, false, null),
  "card:clear_shelves": cardOn("clear_shelves", 0, false, null),
  "card:give_away": cardOn("give_away", 0, false, null),
  "card:bury_tape": cardOn("bury_tape", 0, false, null),
  // Final Round shuts the door on the front thing first, then its Loud 1 runs the Spooked thing in past its nerve: read
  // against the same play under Indoor Voice, where a card of Loud 1 makes no noise.
  "card:final_round": () => {
    const played = (tr: readonly TrophyKey[]): Reading => readOf(play(edit(fight(["final_round", "surprise", "duck"], tr), opening(true)), "final_round"));
    return [played(["indoor"]), played([])];
  },
  // Loud 1 on what is in the cage.
  "card:prize": cardOn("prize", 0, true, 2),
  "card:across_hall": cardOn("across_hall", 0, true, 2),
  "card:warehouse": cardOn("warehouse", 0, false, null),
  // The Front Row: the Hype the card after it gives is Block too.
  "card:front_row": () => {
    const s = play(fight(["front_row", "turn_it_up", "duck"]), "front_row");
    return [readOf(s), readOf(play(s, "turn_it_up"))];
  },
  // Nightmare Fuel: the door shuts on the front thing, and the loose ones are Creeped Out.
  "card:nightmare_fuel": () => {
    const s = edit(fight(["nightmare_fuel", "surprise", "duck"]), (es, c, [a]) => {
      cageIt(es, c, a!);
      c.bars = 99;
    });
    return [readOf(s), endTurn(play(s, "nightmare_fuel"), "press").between];
  },
  // The Bullhorn: You Won a House! is Loud 6, not 4: more on the caged thing, and the third runs in.
  "trophy:bullhorn": trophy("bullhorn", (tr) => {
    const s = at(fight(["house", "duck"], tr), (es, c, [a, , t], n) => {
      cageIt(es, c, a!);
      setFright(es, t!, n - 5);
    });
    return readOf(play(s, "house", thingsOf(s)[2]!));
  }),
  // The Stick of Chalk: a door of two heads, then the next card gives the loose thing 3 Fright: it runs in, past its nerve.
  "trophy:chalk": trophy("chalk", (tr) => {
    const s = at(fight(["surprise", "duck"], tr), (es, c, [a, b, t], n) => {
      cageIt(es, c, a!);
      cageIt(es, c, b!);
      c.bars = 99;
      setFright(es, t!, n - 1);
    });
    const next = dealt(endTurn(s, "press").next, ["duck"]);
    return readOf(play(next, "duck"));
  }),
  // The Prop Box: Surprise! aimed at a Spooked thing frightens it 2 more, so it runs in.
  "trophy:prop_box": trophy("prop_box", (tr) => {
    const s = at(fight(["surprise", "duck"], tr), (es, c, [, , t], n) => {
      setFright(es, t!, n - 8);
      c.spooked.push(t!);
    });
    return readOf(play(s, "surprise", thingsOf(s)[2]!));
  }),
  // Night-Vision Camera: a Duck's landing runs in a thing Creeped Out 3 that was 3 short of its nerve.
  "trophy:night_vision": trophy("night_vision", (tr) => {
    const s = at(fight(["duck", "surprise"], tr), (es, _c, [, , t], n) => {
      setFright(es, t!, n - 3);
      setCount(es, "cage.creeped", t!, 3);
    });
    return readOf(play(s, "duck"));
  }),
  // Blackout: the next turn's first card lands Creeped Out 3 twice on a Spooked thing, so it runs in.
  "trophy:blackout": trophy("blackout", (tr) => {
    const s = at(fight(["duck", "surprise"], tr), (es, c, [, , t], n) => {
      setFright(es, t!, n - 5);
      c.spooked.push(t!);
      setCount(es, "cage.creeped", t!, 3);
    });
    return readOf(play(dealt(endTurn(s, "press").next, ["duck"]), "duck"));
  }),
  // Feedback Loop's price: a card of Loud 3 or more lands its noise once more on what is in the cage.
  "trophy:feedback_loop": trophy("feedback_loop", (tr) => {
    const s = at(fight(["house", "duck"], tr), (es, c, [a]) => cageIt(es, c, a!));
    return readOf(play(s, "house", thingsOf(s)[2]!));
  }),
  // Feedback Loop: the big noise carries into the next turn.
  "trophy:feedback_loop:big-noise": trophy("feedback_loop", (tr) => {
    const s = fight(["house", "duck"], tr);
    return readOf(endTurn(play(s, "house", thingsOf(s)[2]!), "press").next);
  }),
  // The Echo Chamber: half the big noise carries into the next turn.
  "trophy:echo_chamber": trophy("echo_chamber", (tr) => {
    const s = fight(["house", "duck"], tr);
    return readOf(endTurn(play(s, "house", thingsOf(s)[2]!), "press").next);
  }),
  // Found Footage's price: a Creeped Out thing in the cage pushes 2 more.
  "trophy:found_footage": trophy("found_footage", (tr) => {
    const s = at(fight(["duck", "surprise"], tr), (es, c, [a]) => {
      cageIt(es, c, a!);
      setCount(es, "cage.creeped", a!, 1);
    });
    return readOf(s);
  }),
  "trophy:poker_chip": trophy("poker_chip", (tr) => readOf(play(fight(["double_dare", "duck"], tr), "double_dare"))),
  "trophy:pleaser": trophy("pleaser", (tr) => readOf(play(fight(["last_to_leave", "duck"], tr), "last_to_leave"))),
  "trophy:double": trophy("double", (tr) => {
    const s = at(fight(["turn_it_up", "duck"], tr), (_es, c) => {
      c.hype = 12;
    });
    return readOf(play(s, "turn_it_up"));
  }),
  "trophy:whistle": trophy("whistle", (tr) => {
    const s = fight(["house", "duck"], tr);
    return readOf(play(s, "house", thingsOf(s)[2]!));
  }),
  "trophy:padded": trophy("padded", (tr) => {
    const s = fight(["house", "duck"], tr);
    return readOf(play(s, "house", thingsOf(s)[2]!));
  }),
  "trophy:gift_bag": trophy("gift_bag", (tr) => {
    const s = fight(["prize", "duck"], tr);
    return readOf(play(s, "prize", thingsOf(s)[2]!));
  }),
  "trophy:gaffer": trophy("gaffer", (tr) => {
    const s = fight(["prize", "duck"], tr);
    return readOf(play(s, "prize", thingsOf(s)[2]!));
  }),
  // Late Checkout: a held door, two bars short, gives the Block of the health it cost.
  "trophy:late_checkout": trophy("late_checkout", (tr) => {
    const s = at(fight(["duck", "surprise"], tr), (es, c, [a]) => {
      cageIt(es, c, a!);
      c.bars = 0;
    });
    return endTurn(s, "hold").between;
  }),
  // The Tally Wall: a fight after five things shut in this run starts with Block.
  "trophy:tally_wall": trophy("tally_wall", (tr) => {
    const s = fight(["duck", "surprise"], tr, { cells: [{ heads: 5, kinds: Array.from({ length: 5 }, () => "beast_moth"), classes: ["safe"], row: 0, hundred: false }] });
    return readOf(s);
  }),
  // Everything Must Go: a card used up, and the next turn's first drawn card is used up too.
  "trophy:must_go": trophy("must_go", (tr) => {
    const s = fight(["prize", "duck"], tr);
    return readOf(endTurn(play(s, "prize", thingsOf(s)[2]!), "press").next);
  }),
  "trophy:bedtime": trophy("bedtime", (tr) => readOf(play(fight(["cold_spot", "duck"], tr), "cold_spot"))),
  // Name Tags: Everybody Back In down, Peekaboo runs the second thing in, and its run-in frightens the third in after it.
  // In the lab, since a Hall Moth would fly in behind the second whatever its Fright.
  "trophy:name_tags": trophy("name_tags", (tr) => {
    const s = at(fight(["pile_in", "peekaboo", "duck"], tr, { caseKey: "a2_lab" }), (es, _c, [, b, t], n) => {
      setFright(es, b!, n - 1);
      setFright(es, t!, n - 2);
    });
    const down = play(s, "pile_in");
    return readOf(play(down, "peekaboo", thingsOf(down)[1]!));
  }),
};

/** The play of an entry: by its maker and term where one maker makes its terms at different moments, else by its maker. */
const playOf = (kind: string, id: string, term: string): Play | undefined => PLAYS[`${kind}:${id.replace(/^beast_/, "")}:${term}`] ?? PLAYS[`${kind}:${id.replace(/^beast_/, "")}`];

describe("the wiki's unseen makers, played on the real game", () => {
  it("names only counts the game keeps", () => {
    const keys = new Set(REFS.map((c) => c.key));
    for (const k of Object.values(COUNT)) if (k !== "block" && !k.startsWith("raw.")) expect(keys.has(k), k).toBe(true);
  });

  const unseen = reading.unseen ?? [];
  const played = unseen.filter((u) => playOf(u.ref.kind, u.ref.id, u.term) !== undefined && COUNT[u.term] !== undefined);
  it("plays every maker it has a play for: one the terms no longer list is taken off PLAYS", () => {
    const listed = new Set(unseen.map((u) => `${u.ref.kind}:${u.ref.id.replace(/^beast_/, "")}`));
    expect(Object.keys(PLAYS).filter((k) => !listed.has(k.split(":").slice(0, 2).join(":")))).toEqual([]);
  });

  for (const u of played) {
    it(`${u.ref.id} makes ${u.term}`, () => {
      const p = playOf(u.ref.kind, u.ref.id, u.term);
      const key = COUNT[u.term];
      expect(key, `no count read for ${u.term}`).toBeDefined();
      const [before, after] = p!();
      expect(after[key!] ?? 0, `${u.term} (${key}) before ${before[key!]}, after ${after[key!]}`).toBeGreaterThan(before[key!] ?? 0);
    });
  }
});
