// What the Beast's pages show that the cage keeps in its own data, in the game's words (packages/wiki/src/own.ts
// `OwnPart`): a fight's bonus step, what its cells pay, who hides in it, what its calls bring in and the front gate's
// queue; a thing's push, class, hiding and count; and the run between fights for the manual, with the starter deck and
// each kind of thing whose own rule is another on Hard.
// Every figure is read from the pack: the economy, the map's kinds, the cage's step pay and each thing's cage data.

import type { CaseDef, EnemyDef, Game, RunState } from "../../../packages/core/src/index.ts";
import { caseSlots, enemyMaxHp, orList } from "../../../packages/core/src/index.ts";
import type { OwnPart, OwnStop } from "../../../packages/wiki/src/own.ts";
import { pageRules } from "../content/act3/things.ts";
import { WAYS } from "../content/act3/ways.ts";
import { BEAST_MODE_SAYS } from "../mechanics/cage/beast-mode.ts";
import { caseDataOf, hidersIn, risenIn, sizeIn, thingDataOf } from "../mechanics/cage/data.ts";
import { FIELD_NAME, roomsFieldSays } from "../mechanics/cage/field-words.ts";
import { aboutOf, asksNothingIn, onHardOf, ruleOf, staysIn } from "../mechanics/cage/foes/index.ts";
import { IS_OUT, WORN_OUT } from "../mechanics/cage/foes/words.ts";
import { nameShare, putsOut } from "../mechanics/cage/off-air.ts";
import { paysWords, stepOf } from "../mechanics/cage/steps.ts";
import { numberWord, rungPays } from "../mechanics/cage/words.ts";
import type { OneHand, Rung, WholeGate } from "../mechanics/types.ts";
import { CAGE } from "../mechanics/types.ts";
import { hardBlowIn, hardPushIn } from "../mechanics/cage/port.ts";
import { cageTuning } from "../mechanics/cage/tuning.ts";
import { SCP_3125_FIGHTS } from "../content/act3/index.ts";
import { canonOf } from "../content/canon.ts";
import { sizesBy } from "../content/sizes.ts";
import { nickOf, unitOf } from "../content/units.ts";
import { bossHeals, hardMore, hardNerve, share } from "./pack.ts";

/** From when on what Hard adds to a hit is in it (mechanics/cage/port.ts `hardBlowIn`). */
const SINCE = { boss: "from turn two on", room: "from turn three on, and half as much on turn two" } as const;

const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
/** Names that stand by themselves: a number, a person, a name that is struck out, and a unit or a team called by its own. The rest are kinds of people or things. */
const BY_ITSELF = /^(The |SCP-|D-\d|Dr\. |█|●|(Site Security|Law's Left Hand|Hammer Down|Little Bear)$)/;
/** A name after "a", by its sound: "an Angle Grinder", "a Red Right Hand" (W1 r2, looker-rules F13), but "SCP-1507". */
const aName = (name: string): string => (BY_ITSELF.test(name) ? name : `${/^[AEIOU]/i.test(name) ? "an" : "a"} ${name}`);
/** A name as a sentence says it: "the Researcher", "SCP-650", "The Grey Man", "Law's Left Hand". */
export const theName = (name: string): string => (BY_ITSELF.test(name) ? name : `the ${name}`);
const and = (xs: readonly string[]): string => (xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);
const pct = (bps: number): string => `${bps / 100}%`;

const enemyOf = (game: Game, id: string): EnemyDef | undefined => game.content.enemies[id as keyof typeof game.content.enemies];
const caseOf = (game: Game, id: string): CaseDef | undefined => game.content.cases[id as keyof typeof game.content.cases];
/** A thing as a sentence names it: "the Researcher", but "The Counting Man" and a Hard fight's or boss's own name as named. */
const thingSaid = (game: Game, id: string): string => {
  const e = enemyOf(game, id);
  const name = e?.name ?? id;
  return e?.role === "elite" || e?.role === "boss" ? name : theName(name);
};

/** The ids of every thing a case's room holds: its first wave's, every later wave's, and what its calls bring in. */
function roomOf(game: Game, c: CaseDef): string[] {
  return [...new Set(caseSlots(c).map((s) => s.enemy as string).concat(caseDataOf(game, c.id).calls ?? []))];
}

/** What a step pays, as its line on the fight's screen says it, before the fight (a tip's card where none is left is said too). */
export function stepPays(game: Game, pays: "heal" | "gold" | "card" | "tip"): string {
  if (pays === "tip") return "a tip: the map names the nearest Fight ahead that it has no name for yet, or a second card from the same choice where no Fight is left ahead";
  return paysWords(game, { maxHp: game.content.economy.maxHp } as RunState, pays);
}

/**
 * The calls of a room: each move of its things that calls one in, and whom it brings, once a fight each unless the case says
 * `again`. The Doorman's second form is one of them (2026-12-26). One met later in a room that holds nobody for it (SCP-035) calls nobody there.
 */
function callsIn(game: Game, c: CaseDef): string[] {
  const { calls, again, queue } = caseDataOf(game, c.id);
  const risen = risenIn(game, c.id);
  const theirs = [...new Set([...c.enemies.map((s) => s.enemy as string), ...(risen === undefined ? [] : [risen])])].flatMap((id) =>
    (enemyOf(game, id)?.pattern.actions ?? []).flatMap((a) => a.effect.flatMap((op) => (op.op === "mech" && op.id === CAGE && op.ev === "call" && typeof op.n === "number" ? [{ id, move: a.name, nth: op.n }] : []))),
  );
  if (calls === undefined) return queue === true ? [] : [...new Set(theirs.map((x) => `${cap(thingSaid(game, x.id))} calls nobody in here.`))];
  const out = theirs.flatMap(({ id, move, nth }) => {
    const brings = calls[nth];
    return brings === undefined ? [] : [`${cap(thingSaid(game, id))}'s “${move}” calls in ${aName(enemyOf(game, brings)?.name ?? brings)}.`];
  });
  return out.length === 0 || again === true ? out : [...out, "Each call brings its thing in once a fight."];
}

/** What a rung of a room one hand long pays, before anybody has walked in: the trophies are drawn there. */
export const prizeOf = ({ pays }: Rung): string => (pays.pays === "trophy" ? (pays.of === 1 ? "a trophy" : `a choice of ${numberWord(pays.of)} trophies`) : pays.pays === "page" ? "one card of yours made better" : rungPays(pays));

/**
 * What a room one hand long pays (mechanics/cage/one-hand.ts): what each of its prizes asks, and that it pays nothing
 * else. Null in a room that is a fight. Its page and the run's plan both say this one sentence.
 *
 * Regression (2026-12-22, a reader who planned a run from the wiki): the page of each of the six said "1 of 2 to 5 cards",
 * which every other fight pays, and the cage's rule said they pay none. They pay none (`cageOffer`).
 */
export function oneHandPays(game: Game, caseId: string): string | null {
  const { oneHand } = caseDataOf(game, caseId);
  if (oneHand === undefined) return null;
  const { inside = 0, rungs } = oneHand;
  const asks = rungs.map((r) => `${typeof r.at === "number" ? numberWord(r.at) : typeof r.at === "string" ? thingSaid(game, r.at) : r.at.push} for ${prizeOf(r)}`);
  const how = rungs.some((r) => typeof r.at === "object") ? "Shut the door on a push of" : inside === 0 ? "Shut in" : `Counting the ${numberWord(inside)} in your cage already, shut in`;
  return `${how} ${and(asks)}. You get each one you reach, and no other prize money or cards but what a dare wins.`;
}

/** What a thing's first move that hits is for: what it hits him for where it wakes in a room one hand long (content's rooms open it there). */
export function firstHit(game: Game, id: string): number {
  const hits = (enemyOf(game, id)?.pattern.actions ?? []).map((a) => a.effect.reduce((n, op) => n + (op.op === "attack" ? Number(op.amount) * Number(op.times) : 0), 0));
  return hits.find((n) => n > 0) ?? 0;
}

/** A room one hand long: who is in the cage already, who wakes, and who hits him and for how much (mechanics/cage/one-hand.ts). What it pays is `oneHandPays`. */
function oneHandPart(game: Game, c: CaseDef, { bars, inside = 0, dreams = 0, rungs }: OneHand, plain: readonly string[]): OwnPart {
  const byPush = rungs.some((r) => typeof r.at === "object");
  const names = c.enemies.map((s) => thingSaid(game, s.enemy));
  const outside = c.enemies.slice(inside);
  // Whose own question is not asked in here, though it is wherever else he meets them (foes/words.ts `PLAIN`, its line in the room).
  const still = [...new Set(c.enemies.map((s) => s.enemy as string))].filter((id) => asksNothingIn(id, { plain }));
  return {
    title: "One hand",
    lines: [
      inside === 0
        ? `You play one hand, and the room is over. Everything here is asleep, and ${numberWord(bars)} bars already stand in your cage.`
        : `You play one hand, and the room is over. ${cap(and(names.slice(0, inside)))} are in your cage already, with ${bars === 0 ? "just the bars that hold them" : `the bars that hold them and ${numberWord(bars)} more`}. ${cap(and(names.slice(inside)))} are asleep outside.`,
      ...(dreams === 0 ? [] : [`${cap(names[inside]!)} is having a bad dream, with ${dreams} Fright on it already.`]),
      ...(still.length === 0 ? [] : [`${cap(and(still.map((id) => thingSaid(game, id))))}: in here only ${still.length === 1 ? "its Fright and its push" : "their Fright and their push"} count, and nothing else ${still.length === 1 ? "its own page says" : "their own pages say"}.`]),
      "A card of yours that frightens a thing wakes it, and noise doesn't.",
      `As the door shuts, the hardest of those awake outside your cage hits you once: ${and(outside.map((s) => `${thingSaid(game, s.enemy)} for ${firstHit(game, s.enemy)}`))}.`,
      ...(byPush ? ["Everything in your cage pushes, and your noise makes it push harder. Here that is what wins the prizes, so long as your bars hold."] : inside === 0 ? [] : ["Noise makes those in your cage push harder, as in any fight."]),
      ...(byPush || inside > 0 ? ["If the cage bursts, everything in it hits you once, and you win nothing."] : []),
      inside === 0 ? "Leave them all asleep, and you walk on and lose nothing." : "Frighten nothing, and you walk on and lose nothing.",
      ...(rungs.some((r) => r.pays.pays === "copy") ? ["The card you play last is the one you get a second of. It stands beside the thing that sleeps on it before the door shuts, and you can still leave it."] : []),
    ],
  };
}

/** How those who wait in line come into the last fight (mechanics/cage/gate.ts, index.ts `letThrough`): for as long as the boss is out, each short of the nerve that waiting took. */
function inLine(game: Game): string {
  const waited = Object.values(game.content.cases).map((c) => caseDataOf(game, c.id)).find((d) => d.queue === true)?.waited ?? 0;
  const left = waited === 0 ? "" : `, each ${share(100 * (100 - waited))} short of breaking`;
  return `let in one at a time${left}, until the last boss is out of the fight`;
}

/**
 * What the things of the Hard fights a run went past do at its end: they come in in one of the ways its last boss fights,
 * and in no other (content/act3/ways.ts, 2026-12-24). The front page, the glossary and the run's plan all say it.
 */
export const letIn = (game: Game): string =>
  `In a run where the last boss opens his door to everything you walked past, they are ${inLine(game)}. In any other run none of them comes. Every map shows which it is, from your first step on.`;

/** What the last boss comes back with once he is shut in, on the page of each way he fights (content/act3/ways.ts). */
function comesBack(game: Game, caseId: string): string[] {
  const gate = caseDataOf(game, caseId).gate;
  if (gate?.fight !== "doorman") return [];
  const name = (id: string): string => enemyOf(game, id)?.name ?? id;
  return [`${WAYS[gate.comes].says} He comes back as ${name(gate.risen)}${gate.with === undefined ? "" : `, and ${name(gate.with)} sits in your cage`}.`];
}

/** A fight's own parts: its bonus step, what its cells pay, who hides there, what its calls bring in, the front gate's queue. */
export function caseParts(game: Game, caseId: string): OwnPart[] {
  const c = caseOf(game, caseId);
  if (c === undefined) return [];
  const out: OwnPart[] = [];
  const step = stepOf(game, caseId);
  if (step !== null) {
    // W1 r2, looker-rules F13: "if the fight shows it" said nothing; the cage judges the step as the fight is won and
    // pays it then if it is done (mechanics/cage/steps.ts `stepNow`).
    const how = step.judge.judge === "or-prize" ? `You may take it as the fight is won, in place of the fight's prize money: ${stepPays(game, step.pays)}.` : `Done by the time the fight is won, it pays ${stepPays(game, step.pays)}.`;
    out.push({ title: "Bonus", lines: [`${step.name}: ${step.does}`, how] });
  }
  const data = caseDataOf(game, caseId);
  if (data.oneHand !== undefined) out.push(oneHandPart(game, c, data.oneHand, data.plain ?? []));
  else if (c.tier !== "boss" || c.act < Math.max(...game.content.acts.map((a) => a.act))) {
    out.push({ title: "Prize money", lines: ["As the fight is won, each cell pays prize money by the square of how many are in it."] });
  }
  const room: string[] = [...comesBack(game, caseId)];
  const hiders = [...hidersIn(game, caseId)];
  if (hiders.length > 0) room.push(`${cap(and(hiders.map((h) => thingSaid(game, h))))} ${hiders.length === 1 ? "hides" : "hide"} here: its intent shows once a card is aimed at it.`);
  room.push(...callsIn(game, c));
  if (data.queue === true) {
    const last = (data.calls ?? []).map((id) => aName(enemyOf(game, id)?.name ?? id));
    room.push(
      `Every Hard fight you went past this run, in any act, sends its first thing here, unless you have met it since. It comes at its own act's size. They wait there in line, and are ${inLine(game)}.`,
      ...(last.length === 0 ? [] : [`Behind them in the line ${last.length === 1 ? "stands" : "stand"} ${and(last)}, and nothing has frightened them yet.`]),
    );
  }
  const his = data.gate?.fight === "doorman" ? data.gate : undefined;
  if (data.blow !== undefined) room.push(`On Hard, each move of ${his === undefined ? "a thing's" : "the Doorman's"} that hits you here hits ${data.blow} harder ${SINCE[c.tier === "boss" ? "boss" : "room"]}, shared out over its hits${his?.blow === undefined ? "" : `, and ${his.blow} harder once he has come back`}.`);
  if (data.gate?.fight === "whole") room.push(...lastRoom(data.gate));
  if (room.length > 0) out.push({ title: "In the room", lines: room });
  return out;
}

/** The fights a thing hides in, where its own data does not make it hide everywhere. */
function hidesIn(game: Game, id: string): string[] {
  return Object.values(game.content.cases)
    .filter((c) => roomOf(game, c).includes(id) && hidersIn(game, c.id).has(id))
    .map((c) => c.name);
}

/** What it pushes with on Hard, where that is more, and in which acts where it is met in others too. */
function hardPushSaid(game: Game, id: string, push: number): string {
  const met = Object.values(game.content.cases).filter((c) => roomOf(game, c).includes(id) && sizeIn(game, c.id, id) === null);
  const harder = met.filter((c) => hardPushIn(game, c, push) > 0);
  const by = new Map(harder.map((c) => [c.act, push + hardPushIn(game, c, push)]));
  if (by.size === 0) return "";
  const elsewhere = new Set(met.map((c) => c.act)).size > by.size;
  const same = new Set(by.values()).size === 1;
  return ` On Hard it pushes with ${same ? `${[...by.values()][0]!}${elsewhere ? ` in ${and([...by.keys()].map((a) => `Act ${a}`))}` : ""}` : and([...by].map(([a, n]) => `${n} in Act ${a}`))}.`;
}

/**
 * How much harder its moves hit on Hard, in the fights it is met in (content/hard.ts `hardBlowOf`): in which acts where the
 * others have none, and "up to" where its fights differ. Regression (2026-12-23): the Doorman's page said "On Hard only its
 * Fright to break changes", and each of his moves hits 3 harder there.
 */
function hardBlowSaid(game: Game, id: string): string | null {
  const blows = fightsOf(game, id).filter((c) => caseDataOf(game, c.id).oneHand === undefined && sizeIn(game, c.id, id)?.asIs !== true).map((c) => ({ act: c.act, boss: c.tier === "boss", n: hardBlowIn(game, c, id, 1, 3) }));
  const most = Math.max(0, ...blows.map((b) => b.n));
  if (most === 0) return null;
  const acts = [...new Set(blows.filter((b) => b.n > 0).map((b) => b.act))];
  const there = blows.filter((b) => acts.includes(b.act));
  const where = there.length === blows.length ? "" : ` in ${acts.length === 1 ? "Act" : "Acts"} ${and(acts.map(String))}`;
  return `On Hard, each of its moves that hits you hits ${there.every((b) => b.n === most) ? "" : "up to "}${most} harder${where} ${SINCE[there.every((b) => b.boss) ? "boss" : "room"]}, shared out over its hits.`;
}

/** SCP-3125's second fight, on its page: what is the room's and on nobody who stands there, and what he has for it. */
const lastRoom = (g: WholeGate): string[] => [
  "It begins at once as SCP-3125 is shut in the first time, with your whole deck, full health and nothing left of the fight before.",
  `${FIELD_NAME}: ${roomsFieldSays(g.takes, g.block)} It fills the room, and nothing ends it before the last turn.`,
  BEAST_MODE_SAYS,
  "The first turn nobody is there but the portal. Then five turns: one of its limbs comes through as each begins, and every one that is loose hits you as each ends. Come through those, and the last turn is yours.",
];

/** The Fright each of those that come through SCP-3125's portal takes to break, first to last (mechanics/types.ts `WholeGate.nerves`), on the page of the thing they are, which gives the first one's alone. Null for any other thing. */
function nervesSaid(game: Game, id: string): string | null {
  const nerves = Object.values(game.content.cases).flatMap((c) => caseDataOf(game, c.id).gate ?? []).flatMap((g) => (g.fight === "whole" && g.limb === id ? [g.nerves] : []))[0];
  if (nerves === undefined) return null;
  const [regular, hard] = [nerves.regular, nerves.hard].map((all) => and(all.map(String)));
  return `Each one that comes through takes more Fright to break than the one before it: ${regular}${hard === regular ? "" : `, and on Hard ${hard}`}.`;
}

/** How big it is in the ordinary fights of an act where that is not what its page says else (content/sizes.ts), a sentence for each act. */
function sizesSaid(game: Game, id: string): readonly string[] {
  const its = enemyOf(game, id)!.hp, pushes = thingDataOf(game, id)!.push;
  return sizesBy(id).flatMap(([act, { nerve = its, hard = nerve, push = pushes, blow = 0, asIs }]) => {
    if (asIs === true) return [];
    const more = push === 0 ? 0 : (cageTuning(game).hardPush[act - 1] ?? 0);
    const onHard = hard === nerve && more === 0 ? "" : ` (${hard} and ${push + more} on Hard)`;
    return [`In a Fight of Act ${act} it breaks at ${nerve} and pushes with ${push}${onHard}${blow === 0 ? "" : `, and each of its moves hits ${Math.abs(blow)} ${blow > 0 ? "harder" : "softer"}`}.`];
  });
}

/** What puts a boss's name out over the door (mechanics/cage/off-air.ts), on his page; null for whoever has none there. */
function nameSaid(game: Game, id: string): string | null {
  const share = nameShare(game, id), def = enemyOf(game, id)!;
  if (share === 0) return null;
  const [n, hard] = (["regular", "hard"] as const).map((difficulty) => putsOut(enemyMaxHp(game, { difficulty }, def), share));
  return `Frighten it ${n} in one turn${hard === n ? "" : ` (${hard} on Hard)`} and its name goes dark over the door: it is off the air, and loses its next move.`;
}

/** The fights a thing is met in, the one it rises in when another falls among them. */
const fightsOf = (game: Game, id: string): CaseDef[] => Object.values(game.content.cases).filter((c) => risenIn(game, c.id) === id || roomOf(game, c).includes(id));

const ONCE = "There is only one of it, so you meet it once in a run at most.";

/**
 * What a thing's page says and the manual does not: how it gets out (rule 14), how much harder it hits on Hard (its section Hard) and that
 * one meets it once (The map) stand there already; how it is in Acts 2 and 3 is past what the manual tells; and what it is, one sees.
 */
export const onPageAlone = (game: Game, id: string): ReadonlySet<string> =>
  new Set([IS_OUT, WORN_OUT, ONCE, hardBlowSaid(game, id), aboutOf(id), ...sizesSaid(game, id).filter((l) => !l.startsWith("In a Fight of Act 1 "))].filter((l) => l !== null));

/** A thing's own part: what it asks (cage/foes), how hard it pushes in the cage, its class, whether it hides, and its count. */
export function enemyParts(game: Game, enemyId: string): OwnPart[] {
  const t = thingDataOf(game, enemyId);
  if (t === null) return [];
  const lines = [...ruleOf(enemyId), ...pageRules(enemyId), `${staysIn(enemyId) ? "" : `In the cage it pushes the bars with ${t.push}.${hardPushSaid(game, enemyId, t.push)} `}Its class is ${cap(t.cls)}.`];
  lines.push(...sizesSaid(game, enemyId));
  // 2026-12-25, the owner: this is all that says so ("without shoving it in the player's face").
  const canon = canonOf(enemyId);
  const again = fightsOf(game, enemyId).some((c) => SCP_3125_FIGHTS.some((x) => x.id === c.id));
  if (canon !== null) lines.push(canon.several ? "There are several of it." : again ? "There is only one of it." : ONCE);
  const unit = unitOf(enemyId);
  if (unit !== null) lines.push(`Mobile Task Force ${unit.number}, ${unit.name}.`);
  const name = nameSaid(game, enemyId);
  if (name !== null) lines.push(name);
  if (t.hides === true) lines.push("It hides: its intent shows once a card is aimed at it.");
  else {
    const rooms = hidesIn(game, enemyId);
    if (rooms.length > 0) lines.push(`It hides in ${and(rooms)}: there its intent shows once a card is aimed at it.`);
  }
  const harder = hardBlowSaid(game, enemyId);
  if (harder !== null) lines.push(harder);
  const later = nervesSaid(game, enemyId);
  if (later !== null) lines.push(later);
  // The Doorman's second form stands in no fight's rows: whom he lets in is said on his own page too.
  lines.push(...Object.values(game.content.cases).flatMap((c) => (risenIn(game, c.id) === enemyId ? callsIn(game, c) : [])));
  if (t.counts !== undefined) lines.push(`Each of its moves, even one a prize takes, makes every hit after it ${t.counts} harder.`);
  const about = aboutOf(enemyId), nick = nickOf(enemyId);
  // What it is stands first: nobody knows it by its number.
  const first: OwnPart[] = about === null ? [] : [{ title: nick ?? "What it is", lines: [about], place: "first" }];
  return [...first, { title: "In the cage", lines }];
}

/**
 * What makes a thing another than the rest, in one sentence: its own rule, else the first of its traits (SCP-3125 and what
 * comes with it). Null for one with neither, whose page opens with how hard it pushes.
 */
export function firstRule(game: Game, enemyId: string): string | null {
  const says = enemyOf(game, enemyId)?.traits?.[0]?.says;
  const trait = says === undefined ? null : cap(/^.*?[.!?](?=\s|$)/.exec(says)?.[0] ?? `${says}.`);
  // His door swings back on the Doorman in every form: what tells his second forms apart is what each does beside it.
  const risen = Object.values(game.content.cases).some((c) => risenIn(game, c.id) === enemyId);
  return ruleOf(enemyId)[0] ?? (risen ? trait : null) ?? pageRules(enemyId)[0] ?? trait;
}

/**
 * The map's kinds of stop, each once by its word, with what it holds or offers, as the manual's map part says it, and the
 * word the front page's basics name it by (W1 r2, looker-first-timer 5: no stop kind there had a link or a tooltip).
 */
export function mapStops(game: Game): OwnStop[] {
  const eco = game.content.economy;
  const out: OwnStop[] = [];
  for (const k of Object.values(game.content.map?.kinds ?? {})) {
    if (out.some((s) => s.name === k.word)) continue;
    const d = k.does;
    const line =
      d.does === "fight"
        ? k.hidden === true
          ? `It shows as ${k.word} until you are in the room before it${mostOneHand(game) ? `. ${ONE_HAND_ROOMS}` : ", and holds a fight."}`
          : d.tier === "elite"
            ? "It holds a Hard fight. If you take any other stop on its row, its thing gets out. You may meet it in a Fight further on, and if you don't, it waits at the front gate at the end of Act 3, and comes in there in a run where the last boss opens his door to it."
            : "It holds a fight."
        : d.does === "prize"
          ? `It holds no fight: it offers a choice of ${d.relics ?? 0} trophies, and you take one or leave both.`
          : d.does === "fence"
            ? "It sells trays, two things on each, sold together at one price. It also takes one card a visit out of your deck, for prize money."
            : `It gives one of two: rest, and heal ${pct(eco.restHeal)} of your full health, rounded down; or Read, and make as many as ${eco.studyUpgrades} of your cards better.`;
    const said = k.hidden === true ? `${k.word} stops` : k.word.endsWith("s") ? k.word : `${k.word}s`;
    out.push({ id: k.word.toLowerCase().replace(/[^a-z]+/g, "-"), name: k.word, line, said: [said] });
  }
  return out;
}

/** Whether most Unknown stops are rooms one hand long: a fight there never follows a fight there (content/map.ts `PLAN.some`, `apart`). */
const mostOneHand = (game: Game): boolean =>
  Object.values(game.content.map?.some ?? {}).some((s) => s.apart === true && s.rooms.flat().some((c) => caseDataOf(game, c).oneHand !== undefined));

/** What the Unknown stops hold, as the map lays them: its own line, the manual's map part and the run's plan say it. */
export const ONE_HAND_ROOMS = "Most are one hand long, and pay what their own signs say, with no other prize money or cards but what a dare wins. The rest are fights, and never two in a row.";

/**
 * Each kind of thing whose own rule is another on Hard (mechanics/cage/foes `onHardOf`), by the act it is met in, with what it
 * does there; before them, whose nerve is more there by its own data (content/hard.ts `hardNerveOf`). 2026-12-22, a reader
 * who planned a Hard run: the run's page named the nerve and the card and none of these. 2026-12-23: it said that nothing
 * but the big ones breaks later.
 */
function hardRules(game: Game): OwnPart[] {
  return game.content.acts.flatMap(({ act }): OwnPart[] => {
    const here = new Set(Object.values(game.content.cases).filter((c) => c.act === act).flatMap((c) => roomOf(game, c)));
    const lines = Object.values(game.content.enemies).flatMap((e) => (here.has(e.id) ? onHardOf(e.id).map((line) => `${e.name}: ${line}`) : []));
    const later = Object.values(game.content.enemies).flatMap((e) => (here.has(e.id) && e.hardBaseHp !== undefined ? [e.name] : []));
    const breaks = later.length === 0 ? [] : [`More Fright to break: ${and(later)}.`];
    return lines.length + later.length === 0 ? [] : [{ siteAlone: true as const, title: `On Hard in Act ${act}`, lines: ["These ask more of you than on Regular. Each one's own page has both.", ...breaks, ...lines], act }];
  });
}

/** Where every act's map is sure to have its Hard fights and its Rests, by the row the map shows (content/map.ts `PLAN`, whose rows count from 0). */
function plannedStops(game: Game): string[] {
  const map = game.content.map;
  const hard = map?.counts?.["hard"];
  const rest = map?.counts?.["rest"];
  const from = map?.spacing?.from;
  if (hard?.before === undefined || hard.then === undefined || rest?.before === undefined) return [];
  const rows = (from: number, to: number): string => (from === to ? `row ${from + 1}` : `row ${from + 1} or ${to + 1}`);
  const n = (x: number): string => ["no", "one", "two", "three"][x] ?? String(x);
  const early = hard.before.most ?? 0;
  const late = (hard.most ?? 0) - early;
  const acts = rest.acts === undefined ? "In every act" : `In ${rest.acts.length === 1 ? "Act" : "Acts"} ${and(rest.acts.map(String))}`;
  return [
    `Each act has ${n(early)} Hard fight on ${rows(from?.["hard"] ?? 0, hard.before.row - 1)} and ${n(late)} more after row ${hard.before.row + 1}. No stop leads only to a Hard fight, and from each one some path passes a Rest before row ${hard.then.before + 1}.`,
    `${acts} at least ${n(rest.before.least ?? 0)} Rest stands on ${rows(from?.["rest"] ?? 0, rest.before.row - 1)}, and every act's last stop before its boss is a Rest.`,
  ];
}

/** The run between fights, as the manual tells it: the map's stops and what each gives, the opening's three, and the starter deck. */
export function runParts(game: Game): OwnPart[] {
  const eco = game.content.economy;
  const kinds = Object.values(game.content.map?.kinds ?? {});
  const store = kinds.find((k) => k.does.does === "prize");
  const storeSays = store !== undefined && store.does.does === "prize" ? `A ${store.word} stop holds no fight: it offers a choice of ${store.does.relics ?? 0} trophies, and you take one or leave both.` : null;
  const first = game.content.firstChoice;
  const lie = first?.relics?.length ?? 0;
  const sure = (first?.sureRelics ?? []).map((id) => game.content.relics[id]!.name);
  const always = sure.length === 0 ? "" : ` At least one of them is ${orList(sure)}.`;
  const lockers = first === undefined || lie === 0 ? null : `After your first fight, three lockers of a low-security storeroom stand open, with ${first.drawRelics ?? lie} of ${lie} trophies in them, drawn at random.${always} Take one, or leave them.`;
  const starter = game.content.starterDeck;
  const counts = new Map<string, number>();
  for (const id of starter) counts.set(id, (counts.get(id) ?? 0) + 1);
  const named = [...counts].map(([id, n]) => `${n} ${game.content.cards[id as keyof typeof game.content.cards]?.name ?? id}`);
  const junk = game.content.cards[game.content.hardJunk as keyof typeof game.content.cards]?.name;
  const rarities = Object.keys(eco.offerOdds.normal);
  return [
    {
      title: "The map",
      lines: [
        "Each act is a map of rows. You choose one stop a row, along the paths between them, and you see every stop's kind before you choose it. The act's boss stands at the end, where every path meets.",
        ...(game.content.map?.meetsOnce === undefined ? [] : ["You meet each SCP once in a run, as a thing or as a trophy, unless there are several of it."]),
        `A Fight or Hard fight stop holds a fight. ${mostOneHand(game) ? "Most Unknown stops are one hand long, and the rest are fights, never two in a row. From the room before one you see which it is" : "Every Unknown stop holds a fight too"}.`,
        ...(storeSays === null ? [] : [storeSays]),
        `A Rest stop gives one of two: rest, and heal ${pct(eco.restHeal)} of your full health, rounded down; or Read, and make as many as ${eco.studyUpgrades} of your cards better.`,
        ...plannedStops(game),
        `A Shop stop has ${eco.fence.relics + (eco.fence.secondShelf?.cards ?? 0)} trays with two things on each, and you buy a tray whole or not at all. ${eco.fence.relics} hold a trophy and a card, and ${eco.fence.secondShelf?.cards ?? 0} hold a card only the Shop sells and another card. A tray costs what the dearer of its two things costs, and one tray is at half price. A common card costs ${eco.cardPrice.common} prize money, an uncommon ${eco.cardPrice.uncommon} and a rare ${eco.cardPrice.rare}; its own cards cost ${pct(eco.fence.secondShelf?.price?.markup ?? 0)} more. A common trophy costs ${eco.relicPrice.common}, an uncommon ${eco.relicPrice.uncommon} and a rare ${eco.relicPrice.rare}. It takes one card a visit out of your deck, for ${eco.removal.base} prize money, and ${eco.removal.step} more for each card taken out before.`,
        ...(lockers === null ? [] : [lockers]),
        `Between the acts you heal ${bossHeals("regular")} your missing health.`,
      ],
    },
    {
      title: "The starter deck",
      lines: [
        `You start with ${starter.length} cards: ${and(named)}.`,
        `These are starter cards. No fight, Lockers or Shop offers a starter card: they offer ${and(rarities)} cards. Read makes a starter card better as it does any other.`,
        "The Shop takes a starter card out of your deck as it does any other, but never the last Put Up Bars, Duck or Hello, Everybody!.",
      ],
    },
    {
      title: "Hard",
      // Rounded up as core/run/difficulty.ts does (mulBpsCeil): 29 nerve is 32 on Hard. W1 r1, looker-rules. W1 r2,
      // looker-rules F9: by the thing's own role, so a moth beside a Hard fight's thing or a boss keeps its nerve.
      lines: [
        `On Hard, each boss and each Hard fight's big thing takes at least ${hardNerve} more Fright to break.`,
        ...(junk === undefined ? [] : [`Your deck also holds ${junk}, which the Shop never takes out.`]),
        `Between the acts you heal ${bossHeals("hard")} your missing health, not all of it.`,
        ...hardMore,
      ],
    },
    ...hardRules(game),
  ];
}
