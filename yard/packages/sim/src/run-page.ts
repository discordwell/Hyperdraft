// One short page about one run a person played, for the people who build the game: how it ended and where, health by
// fight, what was offered and taken, the rests and hard fights, what looks stuck, and beside it what the test players
// did from the same start on the same build. Then its turns: what was taken back, what took long, cards left, turns in
// which nothing could be done, the same thing again and again. Only what the run and the rows say: no advice, no guess at why.

import { quietTurns } from "./kit-record.ts";
import type { KitRow } from "./kit-row.ts";
import type { OwnFacts, Pause, RunFacts, Unplayed, Where } from "./run-facts.ts";
import type { TurnFacts, TurnsRead } from "./run-turns.ts";
import { AGAIN, longTurns, usualMs } from "./run-turns.ts";

/** A test player's run from the same start, or why there is none (yet). */
export type Beside = { readonly name: string; readonly row: KitRow } | { readonly name: string; readonly why: string };

/** Another run of the game that was read: the cards it had in hand, and whether it played each. */
export type OtherRun = Pick<RunFacts, "held">;

/** A card counts as held and looked at but never played from this many hands and looks: fewer is a card passed over. */
export const STUCK = { hands: 2, looks: 3 } as const;

const plural = (n: number, one: string, many = `${one}s`): string => `${n.toLocaleString("en-US")} ${n === 1 ? one : many}`;
const some = (xs: readonly string[]): string => (xs.length === 0 ? "nothing" : xs.length === 1 ? xs[0]! : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)!}`);

/** "4 s", "2 min 5 s", "59 min", "2 h 10 min". */
export function timeText(ms: number): string {
  const s = Math.round(ms / 1000);
  if (s < 60) return `${s} s`;
  const m = Math.floor(s / 60);
  if (m < 10) return s % 60 === 0 ? `${m} min` : `${m} min ${s % 60} s`;
  if (m < 60) return `${m} min`;
  return m % 60 === 0 ? `${Math.floor(m / 60)} h` : `${Math.floor(m / 60)} h ${m % 60} min`;
}

/** What the engine calls a choice, in words. A name that is not here is shown as the engine has it. */
const CHOICES: Readonly<Record<string, string>> = {
  card: "a choice of cards",
  eliteRelic: "a choice of relics",
  bossRelic: "a boss's choice of relics",
  prizeRelic: "a choice of relics",
  thing: "a choice of what a stop holds",
  reward: "a reward",
  board: "the choice of where to go",
  fence: "the shop",
  study: "the choice of a card to make better",
  scryPlace: "a look at the top of the draw pile, with cards to put back",
  topdeck: "a card from hand to put on the draw pile",
  exhaustFromHand: "a card from hand to use up",
};
const choice = (id: string): string => CHOICES[id] ?? `the choice "${id}"`;

const whereText = (at: Where): string => `Act ${at.act}, day ${at.day}, ${at.fight === null ? choice(at.screen) : `${at.fight}, turn ${at.turn}`}`;

/** How a run ended and where, from a row: "won", "lost in Act 1 to Broadbill (went in with 30 of 80)". */
function ended(r: Pick<KitRow, "result" | "act" | "end">): string {
  if (r.result === "won") return "won";
  if (r.result === "capped") return `cut off in Act ${r.act} with no end`;
  return `lost in Act ${r.act}${r.end === null ? "" : ` to ${r.end.name} (went in with ${r.end.hpIn} of ${r.end.maxHp})`}`;
}

function headline(f: RunFacts): string {
  const { row, left } = f;
  if (f.result === "won" || f.result === "lost") return ended({ ...row, result: f.result });
  const at = left === null ? `in Act ${row.act}` : `at ${whereText(left.at)}`;
  return `${f.result === "abandoned" ? "given up" : "left with no end"} ${at}`;
}

const HOW: Readonly<Record<string, string>> = { rest: "healed", study: "made a card better", fence: "went to the shop" };
/** The other way at a fork, by its kind; a kind of a game's own is shown as the engine has it. */
const WAYS: Readonly<Record<string, string>> = { lead: "another lead", fight: "an ordinary fight", study: "a day to make a card better", rest: "a day to heal", fence: "the shop", shop: "the shop", treasure: "a treasure" };
const OPEN: Readonly<Record<string, string>> = { rest: "heal", study: "make a card better", fence: "shop" };

/** Of the rests where healing and a better card were both open: how many of each. */
const restsOf = (r: Pick<KitRow, "rests">): string => {
  const both = r.rests.filter((x) => x.open.includes("rest") && x.open.includes("study"));
  return both.length === 0 ? "none" : `healed ${both.filter((x) => x.chose === "rest").length}, better card ${both.filter((x) => x.chose === "study").length}`;
};
const forksOf = (r: Pick<KitRow, "forks">): string => (r.forks.length === 0 ? "none" : `${r.forks.filter((x) => x.hard).length} of ${r.forks.length}`);
const cardsOf = (r: Pick<KitRow, "cards">): string => {
  const offers = r.cards.filter((c) => c.from !== "shop");
  return `${offers.filter((c) => c.took !== null).length} of ${offers.length}`;
};
const giftsOf = (r: Pick<KitRow, "gifts">): string => (r.gifts.length === 0 ? "none" : `${r.gifts.filter((g) => g.took.length > 0).length} of ${r.gifts.length}`);

const table = (head: readonly string[], rows: readonly (readonly string[])[]): string[] => [`| ${head.join(" | ")} |`, `|${head.map(() => "---").join("|")}|`, ...rows.map((r) => `| ${r.map((c) => c.replaceAll("|", "\\|")).join(" | ")} |`)];

/** The cards that look stuck: held and looked at often, and never played. */
export const stuck = (f: Pick<RunFacts, "unplayed">): readonly Unplayed[] => f.unplayed.filter((u) => u.hands >= STUCK.hands && u.looks >= STUCK.looks);

/** Of the other runs that had a card in hand: how many, and how many played it. */
function elsewhere(card: string, others: readonly OtherRun[]): { readonly held: number; readonly played: number } {
  const had = others.flatMap((o) => o.held[card] ?? []);
  return { held: had.length, played: had.filter((p) => p).length };
}

const heldText = (u: Unplayed): string => `${u.name}, in hand on ${plural(u.hands, "turn")}, looked at ${plural(u.looks, "time")}`;

/**
 * What a builder should see first: a choice left open, a card nobody has played, the fights that cost most, hard fights
 * entered hurt. A card another run played can be played: this player only passed it over (`passedOver`).
 */
function standsOut(f: RunFacts, others: readonly OtherRun[]): string[] {
  const out: string[] = [];
  const { left, row } = f;
  if (left !== null && left.at.fight !== null && left.open !== null)
    out.push(`**Left while a choice was open**: ${choice(left.open)}, in ${left.at.fight}, turn ${left.at.turn}${left.after === null ? "" : `, right after "${left.after}"`}. The game listed ${plural(left.answers, "answer")}. Check that the page lets each be given.`);
  for (const u of stuck(f)) {
    const { held, played } = elsewhere(u.card, others);
    if (played === 0) out.push(`**Held and looked at, never played**: ${heldText(u)}. ${held === 0 ? "No other run read so far had it in hand." : `Nor did ${held === 1 ? "the one other run" : `any of the ${held} other runs`} read so far that had it in hand.`}`);
  }
  const dear = [...row.fights].filter((x) => x.hpIn > x.hpOut).sort((a, b) => (b.hpIn - b.hpOut) / b.maxHp - (a.hpIn - a.hpOut) / a.maxHp)[0];
  if (dear !== undefined) out.push(`The dearest fight: ${dear.name} (Act ${dear.act}), ${dear.hpIn - dear.hpOut} of ${dear.maxHp} health in ${plural(dear.turns, "turn")}.`);
  const hurt = row.forks.filter((x) => x.hard && x.hp < x.maxHp / 2);
  if (hurt.length > 0) out.push(`Took a hard fight under half health with another way open: ${some(hurt.map((x) => `Act ${x.act} at ${x.hp} of ${x.maxHp}`))}.`);
  return out;
}

function fights(f: RunFacts, beside: readonly Beside[]): string[] {
  const { fights: mine } = f.row;
  if (mine.length === 0) return ["No fight."];
  const played = beside.flatMap((b) => ("row" in b ? [b] : []));
  const lost = (x: { readonly hpIn: number; readonly hpOut: number }): string => String(Math.max(0, x.hpIn - x.hpOut));
  const tier: Readonly<Record<string, string>> = { elite: " (hard)", boss: " (boss)" };
  const quiet = (x: Parameters<typeof quietTurns>[0]): string => (quietTurns(x) === null ? "" : `, ${quietTurns(x)} quiet`);
  const rows = mine.map((x, i) => {
    // A fight met twice in an act is set beside the other's second.
    const again = mine.slice(0, i).filter((y) => y.case === x.case && y.act === x.act).length;
    return [
      `${x.act}, ${x.day}`,
      `${x.name}${tier[x.tier] ?? ""}`,
      `${x.hpIn} to ${x.hpOut} of ${x.maxHp}${x.won ? "" : x.hpOut === 0 ? ", lost" : ", left"}`,
      `${x.turns}${quiet(x)}`,
      f.playedMs === null ? "" : timeText(f.fightMs[i] ?? 0),
      ...played.map((b) => {
        const same = b.row.fights.filter((y) => y.case === x.case && y.act === x.act)[again];
        return same === undefined ? "not met" : `${lost(same)}${same.won ? "" : ", lost"}${quiet(same) === "" ? "" : ` (${plural(same.turns, "turn")}${quiet(same)})`}`;
      }),
    ];
  });
  const said = [...mine, ...played.flatMap((b) => b.row.fights)].some((x) => quietTurns(x) !== null);
  return [...table(["Act, day", "Fight", "Health", "Turns", "Time", ...played.map((b) => `Lost by ${b.name}`)], rows), ...(said ? ["", "Quiet: the turns of a fight won that came after the last health was lost in it."] : [])];
}

/** Each name once, with how often it came: "Rope (3 times)". */
const counted = (names: readonly string[]): string[] =>
  [...new Set(names)].map((n) => {
    const times = names.filter((x) => x === n).length;
    return times === 1 ? n : `${n} (${times} times)`;
  });

/** What was taken over what, an act a line: a run is offered thirty cards, and one line each made the page long. */
function offers(f: RunFacts): string[] {
  const name = (id: string): string => f.names[id] ?? id;
  const { cards, gifts } = f.row;
  const one = (offered: readonly string[], took: string | null): string => {
    const rest = offered.filter((x) => x !== took).map(name);
    return took === null ? `none of ${some(rest)}` : `**${name(took)}**${rest.length === 0 ? "" : ` over ${some(rest)}`}`;
  };
  const acts = <T extends { readonly act: number }>(xs: readonly T[], say: (x: T) => string): string[] =>
    [...new Set(xs.map((x) => x.act))].map((act) => `- Act ${act}: ${xs.filter((x) => x.act === act).map(say).join("; ")}.`);
  const card = (c: (typeof cards)[number]): string => (c.from !== "shop" ? one(c.offered, c.took) : c.took === null ? `no card at the shop, of ${c.offered.length}` : `**${name(c.took)}** at the shop`);
  const part = (title: string, lines: readonly string[]): string[] => (lines.length === 0 ? [] : ["", `${title}:`, "", ...lines]);
  const passed = new Map<string, { offered: number; took: number }>();
  for (const c of cards)
    for (const id of c.from === "shop" ? [] : new Set(c.offered)) {
      const p = passed.get(id) ?? { offered: 0, took: 0 };
      passed.set(id, { offered: p.offered + 1, took: p.took + (c.took === id ? 1 : 0) });
    }
  const never = [...passed].filter(([, p]) => p.took === 0 && p.offered >= 3).sort((a, b) => b[1].offered - a[1].offered);
  return [
    ...(cards.length === 0 ? ["No card was offered."] : acts(cards, card)),
    ...(never.length === 0 ? [] : [`- Offered three times or more and never taken: ${some(never.map(([id, p]) => `${name(id)} (${p.offered} times)`))}.`]),
    ...part("Relics", acts(f.relics, (r) => one(r.offered, r.took))),
    ...part("Other offers between fights", [...new Set(gifts.map((g) => g.act))].map((act) => {
      const here = gifts.filter((g) => g.act === act);
      const called = (g: (typeof gifts)[number], ids: readonly string[]): string[] => ids.map((t) => g.names[g.offered.indexOf(t)] ?? t);
      const took = here.flatMap((g) => called(g, g.took).map((n) => `**${n}**`));
      const left = here.flatMap((g) => (g.took.length > 0 ? [] : called(g, g.offered)));
      return `- Act ${act}: took ${some(counted(took))}${left.length === 0 ? "" : `; left ${some(counted(left))}`}.`;
    })),
  ];
}

function rests(f: RunFacts): string[] {
  const { rests: stops, forks } = f.row;
  const out = stops.map((r) => {
    const other = r.open.filter((o) => o !== r.chose).map((o) => OPEN[o] ?? o);
    return `- Act ${r.act}, at ${r.hp} of ${r.maxHp}: ${HOW[r.chose] ?? r.chose}${other.length === 0 ? "" : ` (could ${other.join(" or ")})`}.`;
  });
  out.push(...forks.map((x) => `- Act ${x.act}, at ${x.hp} of ${x.maxHp}, a hard fight or another way: ${x.hard ? "took the hard fight" : `took ${WAYS[x.took] ?? `another way ("${x.took}")`}`}.`));
  return out.length === 0 ? ["No rest, and no hard fight with another way open."] : out;
}

/** The cards held and looked at and not played here that another run did play. */
const passedOver = (f: RunFacts, others: readonly OtherRun[]): string[] =>
  stuck(f).flatMap((u) => {
    const { held, played } = elsewhere(u.card, others);
    return played === 0 ? [] : [`- Held and looked at, not played this time: ${heldText(u)}. ${played} of the ${plural(held, "other run")} that had it in hand played it.`];
  });

const pauseLine = (p: Pause): string => `- ${timeText(p.ms)}: ${whereText(p.at)}. Then: ${p.did}${p.open.length === 0 ? "" : ` (one of ${p.open.length})`}.`;

/** So many turns are named in a line; of the rest only how many. */
const NAMED = 6;
const turnText = (t: Pick<TurnFacts, "act" | "fight" | "nth" | "turn">): string => (t.nth === 0 ? `turn ${t.turn} of the run` : `${t.act === null ? "" : `Act ${t.act}, `}${t.fight ?? `fight ${t.nth}`}, turn ${t.turn}`);
const turnList = <T extends Pick<TurnFacts, "act" | "fight" | "nth" | "turn">>(ts: readonly T[], more: (t: T) => string = () => ""): string =>
  `${ts.slice(0, NAMED).map((t) => `${turnText(t)}${more(t)}`).join("; ")}${ts.length > NAMED ? `; and ${ts.length - NAMED} more` : ""}`;

/** What a run's turns show, in numbers: one line of a list of runs, and the ground of its page's lines. Null: not to be told from its log. */
export type TurnNumbers = { readonly turns: number; readonly usualMs: number | null; readonly back: number; readonly long: number; readonly left: number | null; readonly unmoved: number | null; /** Moves taken back more than three times in one turn. */ readonly again: number };

export function turnNumbers({ turns, again }: TurnsRead): TurnNumbers {
  const told = <K extends "left" | "moved">(k: K): boolean => turns.some((t) => t[k] !== null);
  return {
    turns: turns.length,
    usualMs: usualMs(turns),
    back: turns.reduce((n, t) => n + t.back, 0),
    long: longTurns(turns).length,
    left: told("left") ? turns.filter((t) => (t.left ?? 0) > 0).length : null,
    unmoved: told("moved") ? turns.filter((t) => t.moved === false).length : null,
    again: again.filter((a) => a.how === "taken back").length,
  };
}

/** The run turn by turn: what the player did shows what they cannot say. */
function turnByTurn(read: TurnsRead): string[] {
  const { turns, again } = read;
  if (turns.length === 0) return ["- No turn was ended."];
  const n = turnNumbers(read);
  const long = longTurns(turns);
  const back = turns.filter((t) => t.back > 0).sort((a, b) => b.back - a.back);
  const left = turns.filter((t) => (t.left ?? 0) > 0).sort((a, b) => b.left! - a.left!);
  const unmoved = turns.filter((t) => t.moved === false);
  const tried = again.filter((a) => a.how === "taken back").sort((a, b) => b.times - a.times);
  const seen = again.filter((a) => a.how === "looked at").map((a) => a.what);
  const looked = [...new Set(seen)].map((what) => ({ what, in: seen.filter((x) => x === what).length })).sort((a, b) => b.in - a.in);
  return [
    `- ${plural(turns.length, "turn")}${n.usualMs === null ? "" : `, half of them longer than ${timeText(n.usualMs)}`}.${turns[0]!.nth === 0 ? " Told from the log alone: the choices between fights are in the turn after them." : ""}`,
    `- Moves taken back: ${n.back === 0 ? "none" : `${n.back}, in ${plural(back.length, "turn")}. Most in ${turnList(back.slice(0, 3), (t) => ` (${t.back})`)}`}.`,
    ...(n.usualMs === null ? [] : [`- Three times as long as that or more: ${long.length === 0 ? "none" : `${plural(long.length, "turn")}. ${turnList(long, (t) => ` (${timeText(t.ms!)})`)}`}.`]),
    ...(n.left === null ? [] : [`- Ended with a card in hand that could still be played: ${left.length === 0 ? "none" : `${plural(left.length, "turn")}. ${turnList(left, (t) => ` (${t.left})`)}`}.`]),
    ...(n.unmoved === null ? [] : [`- Nothing they could do changed anything for a foe: ${unmoved.length === 0 ? "none" : `${plural(unmoved.length, "turn")}. ${turnList(unmoved)}`}.`]),
    `- The same move taken back more than ${AGAIN} times in a turn: ${tried.length === 0 ? "none" : `${tried.slice(0, NAMED).map((a) => `${a.what}, ${a.times} times, in ${turnText(a.at)}`).join("; ")}${tried.length > NAMED ? `; and ${tried.length - NAMED} more` : ""}`}.`,
    ...(looked.length === 0 ? [] : [`- Looked at more than ${AGAIN} times in a turn: ${looked.slice(0, NAMED).map((l) => `${l.what} (in ${plural(l.in, "turn")})`).join("; ")}${looked.length > NAMED ? `; and ${looked.length - NAMED} more` : ""}.`]),
  ];
}

const minute = (iso: string): string => `${iso.slice(0, 16).replace("T", " ")} UTC`;
const titled = (f: Pick<OwnFacts, "title" | "difficulty">, how: string): string => `# ${f.title}, ${f.difficulty.charAt(0).toUpperCase() + f.difficulty.slice(1)}: ${how}`;
const runLine = (f: Pick<OwnFacts, "run" | "startedAt" | "commit" | "seed" | "actions" | "playedMs" | "undos" | "problems">, readAt: string): string[] => [
  `Run ${f.run.slice(0, 10)}${f.startedAt === null ? "" : `, started ${minute(f.startedAt)}`}, build ${f.commit ?? "unknown"}, seed ${f.seed}. ${plural(f.actions, "action")}${f.playedMs === null ? "" : ` in ${timeText(f.playedMs)} of play (no pause counted over 2 minutes)`}, ${f.undos === 0 ? "none" : f.undos} taken back. Read ${minute(readAt)}.`,
  ...f.problems.map((p) => `The log is not whole: ${p}.`),
];
const RESULTS: Readonly<Record<OwnFacts["result"], string>> = { won: "won", lost: "lost", abandoned: "given up", unfinished: "left with no end" };

/** The page of a run of a game whose rules are its own: how it ended, and its turns. */
export const ownPage = (f: OwnFacts, readAt: string): string => `${[titled(f, RESULTS[f.result]), "", ...runLine(f, readAt), "", ...turnSection(f.turns)].join("\n")}\n`;

/** The section every page has, of a run that was played again and of one that was not. */
export const turnSection = (turns: TurnsRead): string[] => ["## Turn by turn", "", ...turnByTurn(turns)];

/** The page, in markdown. `readAt`: when it was read (ISO). `others`: the other runs of the game read so far. */
export function runPage(f: RunFacts, beside: readonly Beside[], readAt: string, others: readonly OtherRun[] = []): string {
  const played = beside.flatMap((b) => ("row" in b ? [b] : []));
  const missing = beside.flatMap((b) => ("why" in b ? [`${b.name}: ${b.why}`] : []));
  const out = [titled(f, headline(f)), "", ...runLine(f, readAt)];
  const first = standsOut(f, others);
  if (first.length > 0) out.push("", "## What stands out", "", ...first.map((l) => `- ${l}`));
  if (f.turns !== undefined) out.push("", ...turnSection(f.turns));
  out.push("", "## Health by fight", "", ...fights(f, beside));
  if (played.length + missing.length > 0) {
    out.push("", "## Beside the test players, from the same start on the same build", "");
    const line = (name: string, end: string, r: Pick<KitRow, "forks" | "rests" | "cards" | "gifts" | "deck">): string[] => [name, end, forksOf(r), restsOf(r), cardsOf(r), giftsOf(r), String(r.deck.length)];
    if (played.length > 0) out.push(...table(["", "Ended", "Hard fights taken", "Rests", "Card offers taken", "Other offers taken", "Deck"], [line("the player", headline(f), f.row), ...played.map((b) => line(b.name, ended(b.row), b.row))]), "", "One run each: a different ending can be luck.");
    // A row compares its start with the log's as the log has it, which for a game whose page keeps more than the pack's own state is never the same.
    if (!f.packStart && played.some((b) => b.row.sameStart !== true)) out.push("A test player began in another state than the log did, so its run is not from the same start.");
    out.push(...missing.map((m) => `- ${m}`));
  }
  out.push("", "## Offered, taken and passed", "", ...offers(f), ...passedOver(f, others));
  out.push("", "## Rests and hard fights", "", ...rests(f));
  if (f.pauses.length > 0) out.push("", "## The longest pauses before a choice", "", ...f.pauses.map(pauseLine));
  return `${out.join("\n")}\n`;
}
