// What the wiki's own words say of the game (wiki/parts.ts, wiki/questions.ts), held against the game.
//
// Regressions, all of 2026-12-22, from a reader who planned a Hard run from the wiki alone: a room one hand long said it
// paid a choice of cards, the run's page named two of what Hard changes, the page of what a run remembers told in the open
// what waits behind the last boss, and three lines told him how to play.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { cardTextAt, caseSlots, fenceActions, newRun, relicText, rollFenceStock, seed, step } from "../../../packages/core/src/index.ts";
import { moduleRules, shellAskFile } from "../../../packages/wiki/src/ask.ts";
import { describeWaves } from "../../../packages/wiki/src/cases.ts";
import { ACT_ONE_PIECES, pieceCaseId } from "../content/act1/index.ts";
import { story } from "../bible/story.ts";
import { KINDS, ONE_HAND, PIECES } from "../content/fights.ts";
import { HARD_PUSH, hardBlowOf, risenBlowOf } from "../content/hard.ts";
import { RISEN } from "../content/act3/index.ts";
import { game } from "../content/index.ts";
import { caseDataOf, thingDataOf } from "../mechanics/cage/data.ts";
import { FOES, saysOf } from "../mechanics/cage/foes/index.ts";
import { hardBlowIn } from "../mechanics/cage/port.ts";
import { cageOffer } from "../mechanics/cage/pays.ts";
import { CAGE_RULES } from "../mechanics/cage/words.ts";
import type { RungPay } from "../mechanics/types.ts";
import { GATE_WAYS } from "../mechanics/types.ts";
import { CREDITS } from "../client/credits.ts";
import { examples as EXAMPLES } from "../examples/index.ts";
import { creditLines } from "../../../packages/protocol/src/credits.ts";
import { entries } from "../wiki/entries.ts";
import { FROM_THE_WIKI } from "../wiki/notice.ts";
import { dare, hardMore } from "../wiki/pack.ts";
import { caseParts, enemyParts, oneHandPays, runParts } from "../wiki/parts.ts";
import { QUESTIONS } from "../wiki/questions.ts";
import { CARD_WORDS, T, terms } from "../wiki/terms.ts";
import { NOT_YET } from "./helpers/not-yet.ts";

const cases = Object.values(game.content.cases);
const words: Readonly<Record<RungPay["pays"], RegExp>> = { money: /prize money/, page: /made better/, off: /out of your deck/, trophy: /troph(?:y|ies)/, copy: /second/ };

describe("a room one hand long, on its page", () => {
  it("pays each of its own prizes and no cards, and no other fight says so", () => {
    const rooms = cases.filter((c) => caseDataOf(game, c.id).oneHand !== undefined);
    expect(rooms.map((c) => c.id).sort()).toEqual([...new Set(ONE_HAND.flat())].sort());
    for (const c of cases) {
      const { oneHand } = caseDataOf(game, c.id);
      const says = oneHandPays(game, c.id);
      expect(says === null, c.name).toBe(oneHand === undefined);
      if (oneHand === undefined || says === null) continue;
      for (const r of oneHand.rungs) expect(says, c.name).toMatch(words[r.pays.pays]);
      expect(says, c.name).toMatch(/no other prize money or cards but what a dare wins\.$/);
    }
    expect(cageOffer.now({} as never, { oneHand: {} } as never)).toBe(0);
  });
});

// Regression (a fresh player on Hard, 2026-12-22, shot 0042): Hype's words said that some cards use it, and never for what.
describe("Hype's words", () => {
  it("name every kind of thing the pack's cards get more of for the Hype he has", () => {
    const said: Readonly<Record<string, RegExp>> = { [T.fright]: /more Fright/, [T.block]: /Block/ };
    const words = Object.values(CARD_WORDS).filter((w) => w.reads?.includes(T.hype) === true);
    // Fright past a nerve is panic: the card frightens. One that makes Hype of Hype gives more of the count itself.
    const kinds = new Set(words.flatMap((w) => [...(w.makes ?? []), ...(w.later ?? [])].filter((t) => t !== T.panic && t !== T.hype)));
    expect([...kinds].sort()).toEqual([T.block, T.fright].sort());
    const row = terms.terms.find((t) => t.id === T.hype)!;
    for (const k of kinds) expect(row.short, k).toMatch(said[k]!);
    // Crowd Barrier's, which makes nothing of it: the door is held with it.
    expect(words.some((w) => w.makes === undefined && w.later === undefined)).toBe(true);
    expect(row.short).toMatch(/holds the door/);
  });
});

// Regression (a fresh player on Hard, 2026-12-24): "Big noise" and "On Camera" were two words more to learn, and he could say
// of neither what it did; "point of" was a third. No card, trophy or rule says them now.
it("no card, trophy or rule says a word that was taken out", () => {
  const texts = [
    ...Object.values(game.content.cards).flatMap((c) => [0, 1].map((t) => [c.name, cardTextAt({ game, combat: null }, c, t)])),
    ...Object.values(game.content.relics).map((r) => [r.name, relicText({ game, combat: null }, r)]),
    ...CAGE_RULES.map((r) => [r.id, r.text]),
    ...terms.terms.map((t) => [t.name, [t.short, ...t.page].join(" ")]),
  ];
  expect(texts.filter(([, x]) => /big noise|On Camera/i.test(x!))).toEqual([]);
  // Fright past a thing's number is the table's to say, on the bars and the thing: no card or trophy names it.
  expect(texts.slice(0, -CAGE_RULES.length - terms.terms.length).filter(([, x]) => /extra push|point of/i.test(x!))).toEqual([]);
});

// Regression (a player, 2026-12-22): the Researcher of Room for One More does not roll its Fright on, as its own page says it does.
it("says of each room one hand long whose own question is not asked in it, and of no other", () => {
  let said = 0;
  for (const id of new Set(ONE_HAND.flat())) {
    const names = [...new Set((caseDataOf(game, id).plain ?? []).filter((e) => saysOf(e, false) !== null))].map((e) => game.content.enemies[e as keyof typeof game.content.enemies]!.name.replace(/^The /, ""));
    const line = caseParts(game, id).flatMap((p) => p.lines).filter((l) => l.includes("in here only"));
    expect(line.length, id).toBe(names.length === 0 ? 0 : 1);
    for (const n of names) expect(line[0], id).toContain(n);
    said += names.length;
  }
  expect(said).toBeGreaterThan(0);
});

// Regressions (2026-12-23), from two Hard runs planned from the wiki alone: he had put money by for four cards to be taken out at one Shop.
it("says that the Shop takes one card a visit, as it does", () => {
  const { run } = newRun(game, { seed: seed(1), difficulty: "hard" });
  const stock = { ...rollFenceStock(game, run), removalPrice: 0 };
  const at = { ...newRun(game, { seed: seed(1), difficulty: "hard" }), screen: { screen: "fence" as const, stock } };
  const outs = (s: GameState) => fenceActions(game, s).filter((a) => a.t === "removeCard");
  expect(outs(at).length).toBeGreaterThan(1);
  const after = step(game, at, outs(at)[0]!);
  expect(after.ok && outs(after.state)).toEqual([]);
  const said = "takes one card a visit out of your deck";
  expect(runParts(game).flatMap((p) => p.lines).filter((l) => l.includes(said))).toHaveLength(1);
});

describe("the run's page on Hard", () => {
  it("names every thing whose own rule is another there, in the act it is met in", () => {
    const parts = runParts(game).filter((p) => p.title.startsWith("On Hard in Act"));
    const said = parts.flatMap((p) => p.lines);
    const harder = Object.values(game.content.enemies).filter((e) => saysOf(e.id, true) !== saysOf(e.id, false) && !NOT_YET.includes(e.id));
    expect(harder.length).toBeGreaterThan(0);
    for (const e of harder) expect(said).toContain(`${e.name}: ${saysOf(e.id, true)}`);
    // SCP-3199, whose hover says the same on both: what it has done as the fight opens there (2026-12-24), here and on its own page.
    const egg = "Its first egg is there as the fight opens, so there are two of them on turn one.";
    expect(parts.find((p) => p.act === 2)!.lines).toContain(`SCP-3199: ${egg}`);
    expect(enemyParts(game, "beast_a2_scp_3199").flatMap((p) => p.lines)).toContain(`On Hard: ${egg}`);
    // The manual tells nothing past Act 1, and the run's page folds the last act: both go by the part's act.
    for (const p of parts) expect(p.title).toBe(`On Hard in Act ${p.act}`);
  });
});

// 2026-12-23: content/hard.ts.
describe("what Hard adds in Acts 2 and 3", () => {
  const push = (id: string): string => enemyParts(game, id).flatMap((p) => p.lines).find((l) => l.startsWith("In the cage it pushes"))!;

  it("is a harder push on the page of each thing that has one, by the act where it is met in others too", () => {
    const own = (id: string): number => thingDataOf(game, id)!.push;
    expect(push("beast_a2_security")).toContain(`On Hard it pushes with ${own("beast_a2_security") + HARD_PUSH[1]}.`);
    expect(push("beast_rats")).toContain(`On Hard it pushes with ${own("beast_rats") + HARD_PUSH[1]} in Act 2.`);
    const first = ACT_ONE_PIECES.find((p) => p.key === "gorillas")!;
    expect(push(game.content.cases[pieceCaseId(first)]!.enemies[0]!.enemy)).not.toContain("On Hard");
  });

  // Regressions (2026-12-23): the Doorman's page said that on Hard only its Fright to break changes, and the run's page
  // that nothing but the bosses and the Hard fights' big things breaks later.
  it("is a harder blow on the page of each thing whose moves have one, and of no other", () => {
    const blow = (id: string): string[] => enemyParts(game, id).flatMap((p) => p.lines).filter((l) => l.startsWith("On Hard, each of its moves"));
    const says = (id: string): string => /hits ((?:up to )?\d+) harder(?: in Acts? [\d and]+)? from turn (?:two|three) on/.exec(blow(id)[0] ?? "")?.[1] ?? "nothing";
    const gate = hardBlowOf(3, { key: "a3_gate", kind: "boss" }).blow!;
    expect(["beast_a3_gate_one", "beast_a3_gate_two", "beast_a3_gate_chains", "beast_a3_gate_fire", "beast_a2_director", "beast_a2_security", "beast_a2_scp_914", "beast_guard"].map(says)).toEqual([String(gate), ...GATE_WAYS.map((w) => String(risenBlowOf(w).blow ?? gate)), String(hardBlowOf(2, { key: "a2_boss", kind: "boss" }).blow), `up to ${hardBlowOf(2, { key: "a2_mid", kind: "middle" }).blow}`, "nothing", "nothing"]);
    // The ones who come in later too, those only Hard brings and those another calls.
    const met = (id: string) => cases.filter((c) => caseDataOf(game, c.id).oneHand === undefined && [...caseSlots(c).map((e) => e.enemy as string), ...(caseDataOf(game, c.id).calls ?? [])].includes(id));
    const most = Math.max(...met("beast_scp_1048").filter((c) => c.act === 3).map((c) => hardBlowIn(game, c, "beast_scp_1048", 1, 3)));
    expect(most).toBeGreaterThan(0);
    expect(blow("beast_scp_1048")).toEqual([expect.stringMatching(new RegExp(`^On Hard, each of its moves that hits you hits (?:up to )?${most} harder in Act 3 from turn three on, and half as much on turn two, shared out over its hits\\.$`))]);
    for (const e of Object.values(game.content.enemies)) if (met(e.id).length > 0) expect(blow(e.id).length, e.name).toBe(met(e.id).some((c) => hardBlowIn(game, c, e.id, 1, 3) > 0) ? 1 : 0);
  });

  it("is more Fright to break for the things the run's page names, by the act", () => {
    const later = Object.values(game.content.enemies).filter((e) => e.hardBaseHp !== undefined && !NOT_YET.includes(e.id)).map((e) => e.id);
    expect(later).toContain("beast_a2_brass");
    const named = runParts(game).filter((p) => p.title.startsWith("On Hard in Act")).map((p) => p.lines.find((l) => l.startsWith("More Fright to break: ")) ?? "");
    // The Doorman as he comes back is met in no room of his own, and his fight's page has him.
    for (const id of later) if (!Object.values(RISEN).some((x) => x === id)) expect(named.join(" "), id).toContain(game.content.enemies[id]!.name);
    expect(runParts(game).find((p) => p.title === "Hard")!.lines.join(" ")).not.toMatch(/every other thing/i);
  });

  it("is one more in a room, on the room's page, and said on the run's", () => {
    const [late, nets] = ["beast_a2_late", "beast_a2_nets"].map((id) => describeWaves(game, cases.find((c) => c.id === id)!));
    expect(late!.filter((l) => l.startsWith("On Hard"))).toEqual([expect.stringMatching(/^On Hard, as turn 3 starts, .*: 1 SCP-610 comes in\./)]);
    expect(nets!.filter((l) => l.startsWith("On Hard"))).toEqual([]);
    const said = runParts(game).find((p) => p.title === "Hard")!.lines;
    expect(hardMore).toHaveLength(4);
    for (const l of hardMore) expect(said).toContain(l);
    const blows = (id: string) => caseParts(game, id).flatMap((p) => p.lines).filter((l) => l.startsWith("On Hard, each move"));
    expect(blows("beast_a2_desk")).toEqual([expect.stringContaining(`hits ${hardBlowOf(2, { key: "a2_desk", kind: "post" }).blow} harder from turn three on, and half as much on turn two`)]);
    expect(blows("beast_a2_nets")).toEqual([]);
    for (const way of ["chains", "fire"] as const) expect(blows(`beast_a3_gate_${way}`)).toEqual([`On Hard, each move of the Doorman's that hits you here hits ${hardBlowOf(3, { key: `a3_gate_${way}`, kind: "boss" }).blow} harder from turn two on, shared out over its hits, and ${risenBlowOf(way).blow} harder once he has come back.`]);
  });
});

// Regression (2026-12-23): the dare's page and the front page told two of the three bets, and what two of them pay.
it("says of the dares every kind of bet the pack's cards make, and what each pays", () => {
  const bets = new Set(Object.values(game.content.cards).flatMap((c) => (c.type === "junk" ? [] : c.base.effect.flatMap((o) => ("id" in o && o.id === "dare" && "ev" in o ? [String(o.ev)] : [])))));
  const page = terms.terms.find((t) => t.id === T.dare)!.page.join(" ");
  const said: Readonly<Record<string, readonly string[]>> = {
    bet: ["a number of things or more", `${dare.paysPerHead} prize money for each thing`],
    betTight: ["only a few to spare", `A bet on bars to spare pays ${dare.tightPays}`],
    betClean: ["that the cage is calm", `one on a calm cage ${dare.cleanPays}`],
    betEmpty: ["that your hand is empty", `one on an empty hand ${dare.emptyPays}`],
  };
  expect([...bets].map((b) => said[b] === undefined ? `${b} is told nowhere` : said[b].filter((x) => !page.includes(x)))).toEqual([...bets].map(() => []));
});

describe("what waits at the end of a run", () => {
  const gate = cases.find((c) => caseDataOf(game, c.id).queue === true)!;

  it("is let in by the line with the nerve that waiting left it, as the last fight's own page says", () => {
    expect(caseDataOf(game, gate.id).waited).toBe(75);
    expect(caseParts(game, gate.id).flatMap((p) => p.lines).join(" ")).toMatch(/let in one at a time, each a quarter short of breaking, until the last boss is out of the fight/);
  });

  it("is told by no flag that only the last fight sets, and by no credit's words of ours", () => {
    const fights = cases.flatMap((c) => caseDataOf(game, c.id).gate ?? []);
    const names = fights.flatMap((g) => (g.fight === "doorman" ? [g.risen] : g.fight === "part" ? [g.part] : [g.terminal, g.portal, g.limb])).map((id) => game.content.enemies[id as keyof typeof game.content.enemies]!.name);
    for (const id of fights.flatMap((g) => (g.fight === "whole" ? [g.won, g.kept] : []))) {
      const { name, meaning } = game.content.flags[id as keyof typeof game.content.flags]!;
      for (const n of [...names, "Doorman", "SCP-"]) expect(`${name} ${meaning}`).not.toContain(n);
    }
    for (const { line } of creditLines(CREDITS)) expect(line).not.toMatch(/last boss/);
  });
});

/** The words of a sentence that say something, each cut to its stem. */
const LITTLE = new Set("a an the it its is are be was and or of in on at to for as by if with that this what which who you your so from once until when where while there then than not no more much one each every has have had do does did will would can may up out over under into all any some them they him he she her his".split(" "));
const told = (s: string): ReadonlySet<string> => new Set((s.toLowerCase().match(/[a-z0-9']+/g) ?? []).filter((w) => !LITTLE.has(w)).map((w) => w.replace(/'s$/, "").replace(/(?:ing|ed|es|s)$/, "")));
const cut = (s: string): string[] => s.split(/(?<=[.!?:;])\s+/).filter((x) => x !== "");
/** The sentences of a page that another of its texts says whole: the bold line over them, or an answer under them. */
const again = (page: readonly string[], others: readonly string[]): string[] =>
  page.flatMap(cut).filter((s) => others.flatMap(cut).some((o) => { const [a, b] = [told(s), told(o)]; return a.size >= 4 && b.size >= 4 && [...a].filter((w) => b.has(w)).length === Math.min(a.size, b.size); }));

// Regressions (2026-12-23), from the wiki read as a whole.
describe("a word's page", () => {
  it("says a thing once: no line of it is its bold line again, or one of its answers", () => {
    expect(again(["A Starstruck thing's hits are a quarter softer until a door shuts on it."], ["Its hits are a quarter softer until a door shuts on it."])).toHaveLength(1);
    const twice = terms.terms.flatMap((t) => again(t.page.filter((l) => l !== t.short), [t.short, ...(QUESTIONS[`t:${t.id}`] ?? []).map((x) => x.a)]).map((s) => `${t.name}: ${s}`));
    expect(twice).toEqual([]);
  });

  it("leads to every rule, and lists the cards that give a prize or count classes", () => {
    const { pages } = shellAskFile(game, "beast", "Everybody Back In", terms);
    const led = new Set(pages.filter((p) => p.kind === "term").flatMap((p) => p.links));
    // No word of the game leads to these: the search finds the first two by their names, and SCP-173's and SCP-096's own pages say theirs.
    const byName = ["u:cage.hand", "u:cage.put-back", "u:cage.still", "u:cage.shy"];
    expect(pages.filter((p) => p.kind === "rule" && !led.has(p.id)).map((p) => p.id)).toEqual(byName);
    const of = (id: string) => pages.find((p) => p.id === `t:${id}`)!;
    expect(of(T.prize).makes).toContain("c:beast_prize");
    expect(of(T.cls).reads).toContain("c:beast_mixed_company");
  });
});

it("says of the two Hard rooms' things that no map deals that a run never meets them, and of no other", () => {
  const never = Object.values(game.content.enemies).filter((e) => enemyParts(game, e.id).some((p) => p.lines.some((l) => l.includes("a run never meets it")))).map((e) => e.id);
  expect(never).toEqual(expect.arrayContaining(["beast_eyes", "beast_monitor"]));
  for (const id of never) for (const c of cases.filter((x) => x.enemies.some((e) => e.enemy === id))) expect(KINDS.hard, c.name).not.toContain(c.id);
});

describe("the pages' words", () => {
  it("name nothing by a word the screen has dropped", () => {
    const dropped = /\b(?:nerve|panics?|Cornered|Jittery|Creeped Out|Special Guests?|hourglass|spiky)\b/;
    const said = [
      ...EXAMPLES.map((e) => e.title),
      ...terms.terms.flatMap((t) => [t.name, t.short, ...t.page]),
      ...Object.values(QUESTIONS).flatMap((qs) => qs.flatMap((q) => [q.q, q.a])),
      ...runParts(game).flatMap((p) => p.lines),
      ...moduleRules(game).map((r) => r.text),
    ];
    expect(said.filter((s) => dropped.test(s))).toEqual([]);
  });

  it("say what happens and give no advice", () => {
    const advice = /\bpays to\b|\bworth (?:it|that)\b|\bso (?:play|have|take|keep|put|make)\b|\byour best\b|^(?:Skip|Hold|Calm) .*\bwhen\b/;
    const said = [...Object.values(FOES).flatMap((f) => f.more ?? []), ...Object.values(QUESTIONS).flatMap((qs) => qs.map((q) => q.a))];
    expect(said.filter((s) => advice.test(s))).toEqual([]);
  });
});

// The licence's promise, for the trophies that are SCPs (BRIEF 5.164, 2026-12-25): whoever wrote the page is named with the thing.
it("credits the page of every trophy that is an SCP, and links it on that trophy's own", () => {
  const scps = Object.values(game.content.relics).filter((r) => r.number !== undefined);
  expect(scps.length).toBeGreaterThan(0);
  expect(scps.filter((r) => entries.relics?.[r.id]?.source?.page.endsWith(`/${r.number!.toLowerCase()}`) !== true).map((r) => r.name)).toEqual([]);
});

// Regression (2026-12-24): with the rooms dealt anew, fifteen credits named an act their number is not met in any more, or left one out.
it("says of each number of the wiki, in its credit, which acts it is met in, and whether in one fight or more", () => {
  const met = new Map<string, Map<number, Set<string>>>();
  for (const p of PIECES.filter((x) => x.kind !== "probe")) {
    const c = game.content.cases[pieceCaseId(p)]!;
    for (const id of new Set([...caseSlots(c).map((e) => e.enemy as string), ...(c.hardWaves ?? []).flatMap((w) => w.enemies.map((e) => e.enemy as string)), ...(caseDataOf(game, c.id).calls ?? [])])) {
      const page = FROM_THE_WIKI[id]?.page.split("/").at(-1);
      if (page === undefined) continue;
      const acts = met.get(page) ?? new Map<number, Set<string>>();
      met.set(page, acts.set(p.act, (acts.get(p.act) ?? new Set()).add(c.id)));
    }
  }
  const wrong = (story.strings ?? []).flatMap((s) => {
    const said = /(A fight|Fights) of (Acts? [\d, and]+?) (?:is|are) based on it/.exec(s.text), acts = met.get(s.path.split("/").at(-1)!);
    // SCP-3125 is behind the last fight's door, and in no room of its own.
    if (said === null || s.path.endsWith("scp-3125")) return [];
    const nth = [...(acts?.keys() ?? [])].sort(), fights = [...(acts?.values() ?? [])].reduce((n, x) => n + x.size, 0);
    const is = `${fights === 1 ? "A fight" : "Fights"} of ${nth.length === 1 ? "Act" : "Acts"} ${nth.length === 1 ? nth[0] : `${nth.slice(0, -1).join(", ")} and ${nth.at(-1)}`}`;
    return is === `${said[1]} of ${said[2]}` ? [] : [`${s.path}: ${said[1]} of ${said[2]}, and it is ${is}`];
  });
  expect(wrong).toEqual([]);
});
