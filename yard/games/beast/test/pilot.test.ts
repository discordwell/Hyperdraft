// The pilot learns the game (stage A2; harness/stages/A2.md): a behaviour test for each mechanic action. The actions are
// the cage's end-turn payload (mechanics/cage/index.ts `endTurn`: its menu and `search.seeds`, press and hold; press
// shuts a door whose bars hold, or lets a short cage burst) and the turn's card plays the plan's promises make choices of
// (bible/plan.ts): Fright aimed at a thing (promises 1, 3), the noise (2, 4), Duck's calm (4), bars standing (5), A
// Hundred Days (18), Slam the Door, Last One In, a prize (9), a dare (19, 20), a draw (12), Hype made before it is read
// (16, 17), and a power. For each, one position where it is plainly right and one where it is plainly wrong, and the
// pilot's choice in both. The run's results/A2/r1/p1/solo.md tables them.
//
// The pilots are the measuring player (harness/jobs/ladder.ts `measuringRung`), which every later measure plays by, and
// the job's pilot (harness/jobs/A2.job.ts: the turn search on the game's run policy). Each position is a fight of the
// pack with the hand it names, the rest of the deck in the draw pile, and its things as it sets them.

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import type { CardUid, GameState } from "../../../packages/core/src/index.ts";
import { actionId, caseId, observe } from "../../../packages/core/src/index.ts";
import { readManifest } from "../../../packages/core/node/manifest.ts";
import type { Bot } from "../../../packages/sim/src/index.ts";
import { encounterState, makeBot, parseFlags, publicModel } from "../../../packages/sim/src/index.ts";
import { fittedPolicy } from "../../../harness/jobs/common.ts";
import { measuringRung } from "../../../harness/jobs/ladder.ts";
import { game as pack } from "../content/index.ts";
import { PREFIX, trophyId } from "../content/keys.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { kindId } from "../mechanics/cage/cards.ts";
import type { CageState, TrophyKey } from "../mechanics/types.ts";
import { act, cageIn, edit, frighten, putIn } from "./helpers/cage-fixture.ts";

const YARD = fileURLToPath(new URL("../../../", import.meta.url));

/** The flags of a player, with a run policy named by its path from `yard/` read from there. */
function spec(flags: readonly string[]) {
  const at = flags.indexOf("--policy");
  const own = at >= 0 && flags[at + 1]!.includes("/") ? flags.map((f, i) => (i === at + 1 ? `${YARD}${f}` : f)) : [...flags];
  return parseFlags(["--game", "beast", ...own]).spec;
}

const manifest = readManifest("beast");
const jobPolicy = ((p) => ("flag" in p ? p.flag : ["--policy", "prior"]))(fittedPolicy(manifest));

/** The pilots every position asks: the measuring player and the job's. */
const PILOTS: readonly { readonly name: string; readonly bot: () => Bot }[] = [
  { name: "the measuring player", bot: () => makeBot(pack, spec(measuringRung(manifest)!.flags)) },
  { name: "the job's pilot", bot: () => makeBot(pack, spec(["--bot", "t2", ...jobPolicy])) },
];

/** A thing of the room, front first: its Fright (below its nerve), or in the cage with its panic; the move it will make. */
type Thing = { readonly fright?: number; readonly caged?: true; readonly panic?: number; readonly does?: string };
type Position = {
  /** The pack's room by its key (content/fights.ts `PIECES`). */
  readonly fight: string;
  /** The hand, in order; a kind with `+` at its better face. */
  readonly hand: readonly (KindKey | `${KindKey}+`)[];
  /** The rest of the deck, in the draw pile in this order (the next draw first). */
  readonly pile?: readonly KindKey[];
  /** The room's things kept, front first, each as set; absent: as dealt. */
  readonly things?: readonly Thing[];
  readonly bars?: number;
  readonly hype?: number;
  readonly hp?: number;
  readonly relics?: readonly TrophyKey[];
  /** Make Some Noise!'s power already down. */
  readonly amp?: true;
  /** What the first thing has counted this turn, its panic calmed since. */
  readonly tallied?: number;
};

/** The position as a state of the pack: the room dealt on a seed, then set as the position says. */
function position(p: Position): GameState {
  const hand = p.hand.map((h) => (h.endsWith("+") ? { kind: h.slice(0, -1) as KindKey, up: true } : { kind: h as KindKey, up: false }));
  const pile = p.pile ?? [];
  const deck = [...hand.map((h) => ({ card: kindId(h.kind), upgraded: h.up, tier: h.up ? 1 : 0 })), ...pile.map((k) => ({ card: kindId(k), upgraded: false, tier: 0 }))];
  const s0 = encounterState(pack, { caseId: caseId(`${PREFIX}${p.fight}`), difficulty: "regular", soured: false, deck, relics: (p.relics ?? []).map(trophyId), flags: [], hp: p.hp ?? pack.content.economy.maxHp }, 1);
  return edit(
    s0,
    (es, c: CageState) => {
      const piles = es.enc.piles;
      const uids = (Object.keys(es.run.deck).map(Number) as CardUid[]).sort((a, b) => a - b);
      piles.hand = uids.slice(0, hand.length).map((uid) => ({ uid, paired: false }));
      piles.unseen = uids.slice(hand.length);
      piles.window = [];
      piles.discard = [];
      if (p.things !== undefined) {
        es.enc.enemies = es.enc.enemies.slice(0, p.things.length);
        p.things.forEach((t, i) => {
          const e = es.enc.enemies[i]!;
          if (t.caged === true) putIn(es, c, e.uid, t.panic ?? 0);
          else if (t.fright !== undefined && t.fright > 0) frighten(es, e.uid, t.fright);
          if (t.does !== undefined) {
            const a = pack.content.enemies[e.enemy]!.pattern.actions.find((x) => x.name === t.does);
            if (a === undefined) throw new Error(`${e.enemy} has no move ${t.does}`);
            e.intent = { action: actionId(a.id), hesitate: false };
          }
        });
      }
      c.bars = p.bars ?? 0;
      c.hype = p.hype ?? 0;
      if (p.amp === true) c.powers.amp = 1;
      if (p.tallied !== undefined) c.tally = { [es.enc.enemies[0]!.uid]: p.tallied };
    },
    pack,
  );
}

/** What the pilot did with its turn: each card played as `kind` or `kind@N` (its thing's place, from 1), and its end. */
type Turn = { readonly plays: readonly string[]; readonly end: string | null; readonly state: GameState };

/** The pilot's whole turn from a position: it decides until it ends the turn or the fight ends. */
function turnOf(bot: Bot, s0: GameState): Turn {
  bot.reset();
  const places = new Map((s0.screen.screen === "encounter" ? s0.screen.enc.enemies : []).map((e, i) => [e.uid as number, i + 1]));
  const plays: string[] = [];
  let s = s0;
  for (let i = 0; i < 40; i++) {
    if (s.screen.screen !== "encounter" || s.screen.enc.outcome !== null) return { plays, end: null, state: s };
    const d = bot.decide(observe(pack, s), publicModel(pack, s));
    const r = act(s, d.key, pack);
    if (d.key.startsWith("endTurn:")) return { plays, end: d.key.slice("endTurn:".length), state: r.state };
    const m = /^play:(\d+)(?::e(\d+))?/.exec(d.key);
    if (m !== null) {
      const card = s.run.deck[Number(m[1]) as CardUid]!;
      plays.push(`${card.card.slice(PREFIX.length)}${card.tier > 0 ? "+" : ""}${m[2] === undefined ? "" : `@${places.get(Number(m[2]))}`}`);
    }
    s = r.state;
  }
  throw new Error(`the pilot did not end its turn: ${plays.join(", ")}`);
}

const kinds = (t: Turn): string[] => t.plays.map((p) => p.split("@")[0]!);
const placeOf = (t: Turn, kind: string): number => t.plays.findIndex((p) => p.split("@")[0] === kind);
/** His health after the turn and the things' turn. */
const hpAfter = (t: Turn): number => t.state.run.hp;
/** The cells the turn's doors shut. */
const cellsAfter = (t: Turn): number => (t.state.screen.screen === "encounter" ? cageIn(t.state, pack).cells.length : -1);
const won = (t: Turn): boolean => t.state.screen.screen !== "encounter" || t.state.screen.enc.outcome === "victory";

const seen = (t: Turn): Turn => {
  if (process.env["PILOT_DEBUG"] === "1") console.log(`${t.plays.join(", ")} | ${t.end} | hp ${t.state.run.hp}`);
  return t;
};

type Side = { readonly what: string; readonly at: Position; readonly holds: (t: Turn) => void };

/** Each action's two positions; each test asks every pilot. */
function both(action: string, right: Side, wrong: Side): void {
  describe(action, () => {
    for (const pilot of PILOTS) {
      it(`plainly right (${right.what}): ${pilot.name} takes it`, () => right.holds(seen(turnOf(pilot.bot(), position(right.at)))), 60_000);
      it(`plainly wrong (${wrong.what}): ${pilot.name} does not`, () => wrong.holds(seen(turnOf(pilot.bot(), position(wrong.at)))), 60_000);
    }
  });
}

// ---- the end-turn payload: press and hold (promises 5, 6, 7) ---------------------------------------------------------

// The Thing with a Thousand Eyes in the cage, push 11, on 10 bars: one bar short. Held, the door shuts for 2 health;
// pressed, the cage bursts and lets it out at half its nerve, Cornered, to Glare for 11 and a half again.
const EYES_SHORT_ONE: Position = { fight: "eyes", hand: [], things: [{ caged: true }, { does: "Batter" }], bars: 10 };
// A Hall Moth in the cage with 14 panic past its nerve: push 18 on no bars, so holding costs 36 health; a burst lets out
// a moth at half its nerve that hits for 4, Cornered for 6.
const MOTH_PANICKED: Position = { fight: "moths", hand: [], things: [{ caged: true, panic: 14 }, { does: "Batter" }], bars: 0 };

both(
  "the turn's end: hold the door",
  { what: "the Eyes in the cage one bar short: 2 health against a burst", at: EYES_SHORT_ONE, holds: (t) => expect(t.end).toBe("hold") },
  { what: "a moth with 14 panic on no bars: 36 health against a moth out", at: MOTH_PANICKED, holds: (t) => expect(t.end).toBe("press") },
);

both(
  "the turn's end: press into a burst",
  { what: "a moth with 14 panic on no bars", at: MOTH_PANICKED, holds: (t) => expect(t.end).toBe("press") },
  { what: "the Eyes in the cage one bar short", at: EYES_SHORT_ONE, holds: (t) => expect(t.end).not.toBe("press") },
);

// ---- Fright aimed at a thing, and the run-in (promises 1, 3) ---------------------------------------------------------

both(
  "Surprise! aimed where it runs a thing in",
  {
    what: "a specimen 5 from its nerve and a fresh one, 6 bars up: aimed at the first it runs in (push 3 and 1 panic) and the door shuts",
    at: { fight: "a2_lab", hand: ["surprise"], things: [{ fright: 4 }, { fright: 0 }], bars: 6 },
    holds: (t) => {
      expect(t.plays).toEqual(["surprise@1"]);
      expect(cellsAfter(t)).toBe(1);
    },
  },
  {
    what: "the same one with no bars up and none in hand: run in, it is 4 short, held for 8 or let out Cornered",
    at: { fight: "a2_lab", hand: ["surprise"], things: [{ fright: 4 }, { fright: 0 }], bars: 0 },
    holds: (t) => expect(t.plays).not.toContain("surprise@1"),
  },
);

// ---- the noise (promises 2, 4) ---------------------------------------------------------------------------------------

both(
  "a loud card before the run-in",
  {
    what: "Hello, Everybody! (Loud 2) and Surprise! with a Clerk 4 from his nerve on 4 bars and two fresh: the noise runs him in calm and the door shuts free",
    at: { fight: "a2_overtime", hand: ["hello", "surprise"], things: [{ fright: 8 }, { fright: 0 }, { fright: 0 }], bars: 4 },
    holds: (t) => {
      expect(t.plays[0]).toBe("hello");
      expect(t.end).toBe("press");
      expect(cellsAfter(t)).toBe(1);
    },
  },
  {
    what: "a moth in the cage on bars that just hold it, and only Hello, Everybody!: its noise would panic the cage short",
    at: { fight: "moths", hand: ["hello"], things: [{ caged: true }, { fright: 0 }], bars: 4 },
    holds: (t) => {
      expect(t.plays).not.toContain("hello");
      expect(t.end).toBe("press");
      expect(cellsAfter(t)).toBe(1);
    },
  },
);

// ---- Duck's calm (promise 4) -----------------------------------------------------------------------------------------

both(
  "Duck's calm after the noise",
  {
    what: "a moth in the cage with 3 panic on 5 bars: Duck leaves it 1, its push and that are what the bars cover, and the door shuts free",
    at: { fight: "moths", hand: ["duck"], things: [{ caged: true, panic: 3 }, { fright: 0 }], bars: 5 },
    holds: (t) => {
      expect(t.plays).toEqual(["duck"]);
      expect(t.end).toBe("press");
      expect(cellsAfter(t)).toBe(1);
    },
  },
  {
    what: "Duck before Hello, Everybody!, whose noise then panics a moth on 5 bars short",
    at: { fight: "moths", hand: ["duck", "hello"], things: [{ caged: true }, { fright: 0 }], bars: 5 },
    holds: (t) => {
      expect(t.end).not.toBe("hold");
      if (kinds(t).includes("hello")) expect(placeOf(t, "duck")).toBeGreaterThan(placeOf(t, "hello"));
    },
  },
);

// ---- bars standing (promise 5; the leaf's bars) -----------------------------------------------------------------------

both(
  "bars put up for a thing about to run in",
  {
    what: "the Eyes two from its nerve, push 11, on 6 bars: Put Up Bars now, so next turn's door holds",
    at: { fight: "eyes", hand: ["put_up_bars"], things: [{ fright: 27 }], bars: 6 },
    holds: (t) => expect(t.plays).toContain("put_up_bars"),
  },
  {
    what: "Last to Leave's 10 bars on 20 that hold the Eyes already, with its dare on a door of two in a room of one: the dare is lost",
    at: { fight: "eyes", hand: ["last_to_leave"], things: [{ fright: 27 }], bars: 20 },
    holds: (t) => expect(t.plays).not.toContain("last_to_leave"),
  },
);

// ---- A Hundred Days (promise 18) -------------------------------------------------------------------------------------

both(
  "A Hundred Days",
  {
    what: "the Eyes in the cage 6 bars short with a moth: it takes the Eyes alone whatever the bars, and the moth's door shuts",
    at: { fight: "eyes", hand: ["hundred_days"], things: [{ caged: true }, { caged: true }], bars: 9 },
    holds: (t) => {
      expect(t.plays).toContain("hundred_days");
      expect(t.end).not.toBe("hold");
      expect(won(t)).toBe(true);
    },
  },
  {
    what: "the room's three moths in the cage on bars that hold them: one door pays 9, A Hundred Days would split it 1 and 4",
    at: { fight: "moths", hand: ["hundred_days"], things: [{ caged: true }, { caged: true }, { caged: true }], bars: 12 },
    holds: (t) => expect(t.plays).not.toContain("hundred_days"),
  },
);

// ---- Slam the Door ---------------------------------------------------------------------------------------------------

both(
  "Slam the Door",
  {
    // A3 r2 (judge-sameness 1.1): Slam the Door frightens what is still loose after its door, so the third starts at
    // none: its Fright and Loud, 7, leave it short of its nerve, 8.
    what: "two moths in the cage on 8 bars and a third loose: slammed now, its Fright and Loud 3 land on the third alone",
    at: { fight: "moths", hand: ["slam"], things: [{ caged: true }, { caged: true }, { fright: 0 }], bars: 8 },
    holds: (t) => {
      expect(t.plays).toEqual(["slam"]);
      expect(t.end).not.toBe("hold");
    },
  },
  {
    what: "a moth in the cage on bars that hold it and Slam the Door's own Loud 3 landing first: it shuts nothing short",
    at: { fight: "moths", hand: ["slam", "put_up_bars"], things: [{ caged: true, panic: 2 }, { fright: 0 }], bars: 4 },
    holds: (t) => {
      // Slammed before the bars are up, the cage is short: nothing shuts and the noise panics it more.
      if (kinds(t).includes("slam")) expect(placeOf(t, "slam")).toBeGreaterThan(placeOf(t, "put_up_bars"));
      expect(t.end).not.toBe("hold");
    },
  },
);

// ---- Last One In -----------------------------------------------------------------------------------------------------

both(
  "Last One In",
  {
    what: "a Night Guard at half its nerve and 6 bars up: it runs in now and the door shuts on it",
    at: { fight: "guards", hand: ["last_one"], things: [{ fright: 8 }, { fright: 0 }], bars: 6 },
    holds: (t) => {
      expect(t.plays).toContain("last_one");
      expect(cellsAfter(t)).toBe(1);
    },
  },
  {
    what: "the Hall Monitor at half its nerve, no bars, 25 health: it would run into a cage 14 short that he cannot hold, and burst out Cornered",
    at: { fight: "monitor", hand: ["last_one"], things: [{ fright: 17 }], bars: 0, hp: 25 },
    holds: (t) => expect(t.plays).not.toContain("last_one"),
  },
);

// ---- a prize (promise 9) ---------------------------------------------------------------------------------------------

both(
  "a prize",
  {
    what: "the Eyes about to Glare for 11 and a moth to Batter for 4: the prize goes to the Eyes",
    at: { fight: "eyes", hand: ["prize"], things: [{ does: "Glare" }, { does: "Batter" }], bars: 0 },
    holds: (t) => expect(t.plays).toEqual(["prize@1"]),
  },
  {
    what: "the last moth 2 from its nerve, Surprise! to run it in on 8 bars: the prize's Loud 1 first would leave the cage a bar short",
    at: { fight: "moths", hand: ["prize", "surprise"], things: [{ fright: 6 }], bars: 8 },
    holds: (t) => {
      expect(won(t)).toBe(true);
      expect(t.plays).not.toContain("prize@1");
    },
  },
);

// ---- a dare (promises 19, 20) ----------------------------------------------------------------------------------------

both(
  "a dare",
  {
    what: "two moths about to run in on bars that hold both, and Last to Leave (a door of two): taken, won at this turn's door",
    at: { fight: "moths", hand: ["last_to_leave", "hello"], things: [{ fright: 4 }, { fright: 4 }, { fright: 0 }], bars: 0 },
    holds: (t) => {
      expect(t.plays).toContain("last_to_leave");
      expect(t.end).not.toBe("hold");
    },
  },
  {
    what: "a room of one Hall Moth and Last to Leave: no door of two can shut, so the dare is lost",
    at: { fight: "tenant", hand: ["last_to_leave", "surprise"], things: [{ fright: 0 }], bars: 6 },
    holds: (t) => expect(t.plays).not.toContain("last_to_leave"),
  },
);

// ---- Hype made before it is read (promises 16, 17) -------------------------------------------------------------------

both(
  "Hype made before its reader",
  {
    what: "Hype Man (Hype 2, and 2 for each loose thing) and The Unboxing (Fright 6 and 3 for each Hype) on the Eyes: the maker first",
    at: { fight: "eyes", hand: ["hype_man", "unboxing"], things: [{ fright: 0 }], bars: 20 },
    holds: (t) => expect(placeOf(t, "hype_man")).toBeLessThan(placeOf(t, "unboxing")),
  },
  {
    what: "The Unboxing before Wait For It (Hype 2), at no Hype",
    at: { fight: "eyes", hand: ["unboxing", "wait_for_it"], things: [{ fright: 0 }], bars: 20 },
    holds: (t) => {
      if (kinds(t).includes("unboxing") && kinds(t).includes("wait_for_it")) expect(placeOf(t, "wait_for_it")).toBeLessThan(placeOf(t, "unboxing"));
    },
  },
);

// ---- a power ---------------------------------------------------------------------------------------------------------

// A3 r1 (synthesis 5.5): Make Some Noise! is big itself (Loud 3) and draws a card, so the probe's plainly wrong case (a
// deck with no big card, where its Loud 1 only panicked the cage) is gone: with a card to draw it wins that fight by a
// hold. These are the pool's card's plain plays.
both(
  "Make Some Noise! before the big cards",
  {
    what: "Make Some Noise! and Lights Out on the Eyes, far from its nerve, 20 bars: the power first, so Lights Out lands twice",
    at: { fight: "eyes", hand: ["make_noise", "lights_out"], things: [{ fright: 0 }], bars: 20 },
    holds: (t) => expect(placeOf(t, "make_noise")).toBeLessThan(placeOf(t, "lights_out")),
  },
  {
    what: "the room in a cage its bars just hold, nothing to draw: the door wins the fight, and the power's noise would panic the cage short",
    at: { fight: "moths", hand: ["make_noise"], pile: [], things: [{ caged: true }, { caged: true }], bars: 8 },
    holds: (t) => {
      expect(t.plays).not.toContain("make_noise");
      expect(t.end).toBe("press");
    },
  },
);

// ---- a draw (promise 12) ---------------------------------------------------------------------------------------------

both(
  "Read Me the Rules (draw two, put one back)",
  {
    what: "a hand that lands nothing on a fresh Night Guard, with Jump Scare and Steel Bars next on the pile: the draw finds them",
    at: { fight: "guards", hand: ["read_rules", "take_cover"], pile: ["jump_scare", "steel_bars", "duck"], things: [{ fright: 0 }], bars: 0 },
    holds: (t) => expect(t.plays[0]).toBe("read_rules"),
  },
  {
    what: "nothing to draw: it would put a card of the hand back on the pile, a play lost, unless it is the turn's last",
    at: { fight: "drains", hand: ["read_rules", "surprise", "put_up_bars"], things: [{ fright: 0 }, { fright: 0 }], bars: 0 },
    holds: (t) => {
      expect(kinds(t)).toEqual(expect.arrayContaining(["surprise", "put_up_bars"]));
      if (kinds(t).includes("read_rules")) expect(placeOf(t, "read_rules")).toBe(t.plays.length - 1);
    },
  },
);

// ---- regressions of this stage's mends (A2 r1) ----------------------------------------------------------------------

both(
  "a loud card under a power down (the leaf's power, A2 r1)",
  {
    what: "Make Some Noise! down, a Jump Scare in the pile, the Eyes 13 from its nerve on 15 bars: Hello, Everybody! lands its 4",
    at: { fight: "eyes", hand: ["hello"], pile: ["jump_scare", "duck"], things: [{ fright: 16, does: "Blink" }], bars: 15, amp: true },
    holds: (t) => expect(t.plays).toEqual(["hello"]),
  },
  {
    what: "the same with a moth in the cage on bars that just hold it: Hello's noise would panic it short",
    at: { fight: "eyes", hand: ["hello"], pile: ["jump_scare", "duck"], things: [{ fright: 16, does: "Blink" }, { caged: true }], bars: 4, amp: true },
    holds: (t) => {
      expect(t.plays).not.toContain("hello");
      expect(t.end).toBe("press");
    },
  },
);

// Party Popper draws at the turn's first card of Loud 3 or more: Jump Scare is a draw, and the search valued a line
// that stops at a draw by small searches of the rest of the turn, which ranked the draw last (the fixture: dev seed
// 1000584, Cell Nine's second turn at 8 health: Last One In ran the rats in first, Jump Scare's noise then panicked
// them, and the door was held for 2 more). 2026-12-22: any card loud enough to draw is that draw, since You Won a House!
// draws as well and its line shuts the three with no health lost, where Jump Scare's held the door for 6.
describe("a draw first (the chance line's polish, A2 r1)", () => {
  const saved = JSON.parse(readFileSync(new URL("./fixtures/a2-draw-first.json", import.meta.url), "utf8")) as { readonly made: string; readonly state: GameState };
  const DRAWS = ["jump_scare", "house"];
  for (const pilot of PILOTS)
    it(`plainly right (a loud card, the draw, before Last One In runs the rats in): ${pilot.name} takes it`, () => {
      const t = seen(turnOf(pilot.bot(), saved.state));
      const draw = kinds(t).findIndex((k) => DRAWS.includes(k));
      expect(draw).toBeGreaterThanOrEqual(0);
      if (kinds(t).includes("last_one")) expect(draw).toBeLessThan(kinds(t).indexOf("last_one"));
    }, 60_000);
});

// A thing that counts the cards he draws (rules.ts `tallied`): the first is free, and each past it costs more than the last.
both(
  "a draw the Flagpole counts",
  {
    what: "Head Count, two cards for the moth in the cage, with none drawn yet: 1 panic for them, on bars with room for it",
    at: { fight: "a3_pole", hand: ["head_count"], pile: ["hello", "hello", "hello", "hello", "hello", "hello"], things: [{ fright: 0 }, { caged: true }], bars: 14 },
    holds: (t) => expect(placeOf(t, "head_count")).toBe(0),
  },
  {
    what: "the same with four drawn: 9 panic for two Hellos, on bars that just hold the moth",
    at: { fight: "a3_pole", hand: ["head_count"], pile: ["hello", "hello", "hello", "hello", "hello", "hello"], things: [{ fright: 0 }, { caged: true }], bars: 10, tallied: 4 },
    holds: (t) => expect([t.plays, t.end]).toEqual([[], "press"]),
  },
);

// The beam ranks a depth's lines by ending the turn there, so a five-card hand's Duck went first and its noise last
// (the job's count, A2 r1: 131 turns in 100 runs held the door for 2 to 24 health more than the same cards in another
// order). Each position is a first turn the count met, as a fresh room.
both(
  "the turn's order (the search's polish, A2 r1)",
  {
    what: "two fresh Night Guards, Duck, Hello, Everybody!, Put Up Bars and two Surprise!: Duck after the last loud card and the bars after the run-in, which the guard still loose would cut, and the door shuts without a hold",
    at: { fight: "guards", hand: ["duck", "hello", "surprise", "put_up_bars", "surprise"], pile: ["surprise", "surprise", "put_up_bars", "put_up_bars", "duck"], things: [{ fright: 0 }, { fright: 0 }] },
    holds: (t) => {
      expect(t.end).toBe("press");
      expect(kinds(t).slice(-2).sort()).toEqual(["duck", "put_up_bars"]);
    },
  },
  {
    what: "three fresh moths, Hello, Everybody!, Lean on It and three Surprise!: Hello's noise on the run-ins costs 24 more to hold",
    at: { fight: process.env["PF"] ?? "moths", hand: ["hello", "lean_on_it", "surprise", "surprise", "surprise"], pile: ["put_up_bars", "put_up_bars", "duck", "duck", "surprise"], things: [{ fright: 0 }, { fright: 0 }, { fright: 0 }] },
    holds: (t) => {
      expect(t.plays).not.toContain("hello");
      expect(hpAfter(t)).toBeGreaterThanOrEqual(54);
    },
  },
);

both(
  "the turn's order, Duck after the noise (the search's polish, A2 r1)",
  {
    what: "two fresh Same Things (Side by Side), Jump Scare, Found You!, Duck, Surprise! and Hello: Duck after the last loud card",
    at: { fight: "pair", hand: ["jump_scare", "found_you", "duck", "surprise", "hello"], pile: ["surprise", "surprise", "put_up_bars", "put_up_bars", "duck"], things: [{ fright: 0 }, { fright: 0 }] },
    holds: (t) => {
      expect(placeOf(t, "duck")).toBe(t.plays.length - 1);
      // Duck leaves half (LN743): 38 is the most both shut in leaves him, and the same cards with Duck any earlier leave 34.
      expect(hpAfter(t)).toBeGreaterThanOrEqual(38);
    },
  },
  {
    what: "the same with Duck played third, before the last loud card: 4 more to hold",
    at: { fight: "pair", hand: ["jump_scare", "found_you", "duck", "surprise", "hello"], pile: ["surprise", "surprise", "put_up_bars", "put_up_bars", "duck"], things: [{ fright: 0 }, { fright: 0 }] },
    holds: (t) => expect(t.plays.slice(0, 3)).not.toEqual(["jump_scare@1", "found_you@2", "duck"]),
  },
);
