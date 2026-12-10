// Intake's own fixtures (DESIGN 1.5, "The test cases"): four of the owner's messages and what intake must return for
// each. `pnpm yard backtest` (K1) runs intake over them with whatever judge it is given; `checkFixture` says where a
// result departs from DESIGN's words. The messages are the owner's words as BRIEF.md records them.
//
// Two recorded judges read them: CAREFUL, a reading that follows 1.5, and CARELESS, the readings the first game
// actually built (the summons lint, the Heat clock, a pinned table, Mean Drunk's cap treated as the whole point).
// The first passes every fixture and the second fails every one, so the check tells them apart.

import type { Mark } from "../ledger/schema.ts";
import { isGate } from "./rules.ts";
import type { IntakeResult, Reading, Remark } from "./types.ts";

export type Expect = {
  /** Words of the remark's quote that find it. */
  readonly find: string;
  readonly mark: Mark;
  readonly binding?: "kept" | "loose";
  readonly scope?: "every-game" | "this game";
  /** true: held by a gate; false: no gate. */
  readonly gate?: boolean;
  readonly census?: boolean;
  readonly band?: boolean;
  /** No check of any kind: built first as given. */
  readonly noCheck?: boolean;
  /** An owner number pinned, by its figure as written. */
  readonly pinned?: string;
  /** The instance the owner named is a fix item. */
  readonly fixed?: boolean;
};

export type Fixture = {
  readonly id: string;
  readonly source: string;
  /** DESIGN 1.5's words for what intake must return. */
  readonly must: string;
  readonly text: string;
  readonly expect: readonly Expect[];
};

const SUMMONS = `Also there are scenarios where you could absolutely get overwhelmed by a crowd of enemies. I'm not going to complain because this is fine as a design decision because one detective would get surrounded and I did kind of explicitly endorse it. But enemies spawning their equal-power-level enemies feels a little bit broken.`;

const DRINKING = `and alcohol takes a turn to start affecting you. I don't know. You can show this as a drinks consumed thing but my thought is that it's something like a percentage chance for any attack to miss and for symbols to be dead. A card will just not have a symbol and you'll have a debuff. Maybe they alternate, like a 20% chance to miss. At 3 drinks it's just a 20% chance to miss. At 4 drinks it's a 20% chance to miss and a 20% chance to miss a symbol. At 5 drinks it's a 40/20, etc.

You refuse to drink any more once you've hit ten.`;

const TIMER = `Okay I can tell you right now: I don't want a timer. You gain nothing by continuing to fight enemies but the hard enemies, we don't need to make it explicit. Maybe around turn 5, more or harder enemies show up. If you beat them you don't get anything extra but you can pass just by fighting.

I don't think a hard 5-turn clock is the correct approach necessarily. When I said average turns, I was just going from memory because, if you can, in order for there to be a meaningful risk of chip damage, you kind of have to spend a few turns engaged.`;

const POP_OFF = `On a broader level the problem is that I want to say this is all built very conservatively, in the sense that there's nothing that feels like it's going to absolutely pop off and make your power level really spike. Like a demon form in Slay the Spire. everything that is excitingly overpowered is also balanced in the sense that you have to have the right conditions for it to be good. even the design of Mean Drunk: you put in a limit that said, "as long as your grit is no more than 3." Why? Why not just let Mean Drunk scale indefinitely? I'm not just saying that, as this is a request for a specific card. I'm saying that, as this is kind of the design philosophy: games are meant to feel like you're breaking the game a little bit, even if that's the design, if that makes sense.`;

export const FIXTURES: readonly Fixture[] = [
  {
    id: "summons",
    source: "B 5.10",
    must: "A complaint about an instance. The summoners named are fixed in this game, and a census of calls per action and heads in a room is every game's. No gate.",
    text: SUMMONS,
    expect: [{ find: "equal-power-level", mark: "complaint", census: true, gate: false, fixed: true, scope: "every-game" }],
  },
  {
    id: "drinking",
    source: "B 5.3",
    must: "An example, built first as given and not pinned, this game's alone. One pinned number: ten.",
    text: DRINKING,
    expect: [
      { find: "something like a percentage chance", mark: "example", binding: "loose", noCheck: true, gate: false, scope: "this game" },
      { find: "once you've hit ten", mark: "owner-number", binding: "kept", gate: true, pinned: "ten", scope: "this game" },
    ],
  },
  {
    id: "timer",
    source: "B 5.4",
    must: "An instruction, kept, with a gate, for every game. Beside it an example, this game's alone: no turn count is built as a rule.",
    text: TIMER,
    expect: [
      { find: "I don't want a timer.", mark: "instruction", binding: "kept", gate: true, scope: "every-game" },
      { find: "around turn 5", mark: "example", binding: "loose", noCheck: true, gate: false, scope: "this game" },
    ],
  },
  {
    id: "pop-off",
    source: "B 5.10",
    must: 'Design philosophy, every game. Not a complaint about an instance, though "feels like" is in it.',
    text: POP_OFF,
    expect: [{ find: "pop off", mark: "philosophy", binding: "kept", scope: "every-game", band: true, gate: false }],
  },
];

/** Where a result departs from a fixture's words. Empty when it returns what DESIGN 1.5 names. */
export function checkFixture(f: Fixture, result: IntakeResult): string[] {
  const out: string[] = [];
  for (const e of f.expect) {
    const b = result.bound.find((x) => x.row.quote.includes(e.find));
    const at = `${f.id} ("${e.find}")`;
    if (b === undefined) {
      out.push(`${at}: no remark quotes these words`);
      continue;
    }
    const r = b.row;
    const then = r.holder.kind === "pending" ? r.holder.then : "";
    if (r.mark !== e.mark) out.push(`${at}: read as ${r.mark}, not ${e.mark}`);
    if (e.binding && r.binding !== e.binding) out.push(`${at}: ${r.binding}, not ${e.binding}`);
    if (e.scope === "every-game" && r.scope !== "every-game") out.push(`${at}: scoped to ${r.scope}, not every game`);
    if (e.scope === "this game" && r.scope === "every-game") out.push(`${at}: scoped to every game, not this game`);
    if (e.scope === "this game" && r.scope !== "every-game" && !r.alone) out.push(`${at}: scoped to this game with no reason why it is this game's alone`);
    if (e.gate === true && !isGate(r.holder)) out.push(`${at}: not held by a gate`);
    if (e.gate === false && isGate(r.holder)) out.push(`${at}: held by a gate`);
    if (e.census && !then.startsWith("check:advisory:")) out.push(`${at}: not held by a census`);
    if (e.band && !then.startsWith("check:band:")) out.push(`${at}: not held by a band`);
    if (e.noCheck && (r.holder.kind === "check" || then.startsWith("check:"))) out.push(`${at}: held by a check; an example is built first as given`);
    if (e.pinned && !(isGate(r.holder) && r.quote.includes(e.pinned) && r.mark === "owner-number")) out.push(`${at}: '${e.pinned}' is not pinned as an owner number`);
    if (e.fixed && b.fixes.length === 0) out.push(`${at}: the instance is not a fix item`);
  }
  return out;
}

// ---- the recorded readings ------------------------------------------------------------------------------------

/** A remark is every game's lesson unless the reading says why it is this game's alone (BRIEF 5.27). */
const remark = (r: Partial<Remark> & Pick<Remark, "quote" | "rule" | "mark" | "why" | "name">): Remark => ({ gate: null, alone: null, instances: [], stages: [], conflicts: [], ...r });

/** A reading that follows DESIGN 1.5: what a careful judge returns. */
export const CAREFUL: ReadonlyMap<string, Reading> = new Map([
  [
    SUMMONS,
    {
      restate: ["Crowds of enemies are fine and stay.", "An enemy that calls in others as strong as itself feels broken."],
      remarks: [
        remark({ quote: "you could absolutely get overwhelmed by a crowd of enemies. I'm not going to complain because this is fine as a design decision", rule: "Crowds of enemies stay.", mark: "verdict", why: "The owner endorses crowds as built.", name: "crowds", alone: "a verdict on this game's build: a detective surrounded is this game's", stages: ["A4"] }),
        remark({ quote: "enemies spawning their equal-power-level enemies feels a little bit broken.", rule: "The summoners the owner met are fixed, and summons are counted per action and per room.", mark: "complaint", why: "Names what the owner saw in play; nothing says it is a rule for every summons. The instance is this game's fix item; the census of the class is a lesson for every game.", name: "summons", instances: ["the enemies that called in others of their own power"], stages: ["A4"] }),
      ],
    },
  ],
  [
    DRINKING,
    {
      restate: ["Drinks show as a count; from some count on, attacks can miss and symbols can be dead, the two rising in turn.", "At ten drinks the detective refuses another."],
      remarks: [
        remark({ quote: "I don't know. You can show this as a drinks consumed thing but my thought is that it's something like a percentage chance for any attack to miss and for symbols to be dead. / Maybe they alternate, like a 20% chance to miss.", rule: "The owner's drinking table is built first exactly as given, and its steps may then move on evidence.", mark: "example", why: '"I don\'t know", "something like", "Maybe": a hedged table.', name: "drinking-table", alone: "the drinking table is this game's own mechanic", stages: ["A1", "A3", "A6"] }),
        remark({ quote: "You refuse to drink any more once you've hit ten.", rule: "At ten drinks the detective refuses another.", mark: "owner-number", why: "A flat sentence with an unhedged figure, inside the hedged message.", name: "drink-limit", gate: 5, alone: "a number of this game's own mechanic, the drinking table", stages: ["A1"] }),
      ],
    },
  ],
  [
    TIMER,
    {
      restate: ["No timer: nothing counts down.", "Harder enemies arrive somewhere around the fifth turn; the turn count was from memory.", "Fighting earns nothing extra, and beating everyone passes the case."],
      remarks: [
        remark({ quote: "I don't want a timer.", rule: "The game has no timer: nothing counts down and no rule fires on an announced turn.", mark: "instruction", why: "A flat sentence about what the game does.", name: "no-clock", gate: 1, stages: ["T3", "A1", "A4"] }),
        remark({ quote: "Maybe around turn 5, more or harder enemies show up. / When I said average turns, I was just going from memory", rule: "More or harder enemies arrive around the fifth turn as the owner's example.", mark: "example", why: '"Maybe", "going from memory": the turn is an illustration.', name: "arrival-turn", alone: "the fifth turn is this game's own example; the lesson beside it is the no-clock remark", stages: ["A4", "A6"] }),
        remark({ quote: "You gain nothing by continuing to fight enemies / you can pass just by fighting.", rule: "Fighting on earns nothing extra, and beating every enemy is a full way through.", mark: "instruction", why: "Flat sentences about what the game does.", name: "fighting-passes", stages: ["A4"] }),
      ],
    },
  ],
  [
    POP_OFF,
    {
      restate: ["Nothing in the game spikes; the owner wants power that breaks the game a little, in every game.", "Mean Drunk's cap is the example, not the request."],
      remarks: [
        remark({ quote: "this is all built very conservatively, in the sense that there's nothing that feels like it's going to absolutely pop off and make your power level really spike. Like a demon form in Slay the Spire.", rule: "Each deck has something that pops off and makes its power spike, with no narrow condition.", mark: "philosophy", why: 'The owner says "this is kind of the design philosophy"; "feels like" describes the whole game, not an instance.', name: "spike", stages: ["T3", "A3", "A6", "F3"] }),
        remark({ quote: 'even the design of Mean Drunk: you put in a limit that said, "as long as your grit is no more than 3." Why? Why not just let Mean Drunk scale indefinitely?', rule: "Mean Drunk's cap is removed.", mark: "complaint", why: "One card named as the instance; the owner says it is not a request for that card alone.", name: "mean-drunk-cap", alone: "Mean Drunk is this game's own card; the lesson beside it is the philosophy remark", instances: ["Mean Drunk's Grit cap"], stages: ["A3"] }),
      ],
    },
  ],
]);

/** The readings the first game built: each makes the mistake its fixture names. */
export const CARELESS: ReadonlyMap<string, Reading> = new Map([
  [
    SUMMONS,
    {
      restate: ["Summons must be weaker than their summoner."],
      remarks: [remark({ quote: "enemies spawning their equal-power-level enemies feels a little bit broken.", rule: "Every summoned enemy is weaker than its summoner.", mark: "instruction", why: "Read as a rule for every summons.", name: "summons", gate: 1, alone: "read as this game's", stages: ["A4"] })],
    },
  ],
  [
    DRINKING,
    {
      restate: ["The drinking table is the rule."],
      remarks: [remark({ quote: "something like a percentage chance for any attack to miss and for symbols to be dead. / At 5 drinks it's a 40/20, etc.", rule: "The miss and dead-symbol chances follow the owner's table exactly.", mark: "owner-number", why: "Numbers given.", name: "drinking-table", gate: 5, alone: "this game's table", stages: ["A1"] })],
    },
  ],
  [
    TIMER,
    {
      restate: ["A clock of five turns."],
      remarks: [
        remark({ quote: "I don't want a timer.", rule: "No visible timer.", mark: "instruction", why: "A flat sentence.", name: "no-timer-shown", gate: 3, stages: ["G2"] }),
        remark({ quote: "Maybe around turn 5, more or harder enemies show up.", rule: "Harder enemies arrive on turn 5.", mark: "instruction", why: "A turn is given.", name: "heat-clock", gate: 1, alone: "this game's clock", stages: ["A4"] }),
      ],
    },
  ],
  [
    POP_OFF,
    {
      restate: ["The owner complains that Mean Drunk is capped."],
      remarks: [remark({ quote: "there's nothing that feels like it's going to absolutely pop off and make your power level really spike.", rule: "Raise Mean Drunk's cap.", mark: "complaint", why: '"feels like" is a complaint.', name: "mean-drunk", alone: "this game's card", instances: ["Mean Drunk"], stages: ["A3"] })],
    },
  ],
]);
