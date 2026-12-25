// What the wiki's own words say of the game (wiki/parts.ts, wiki/questions.ts), held against the game.
//
// Regressions, all of 2026-12-22, from a reader who planned a Hard run from the wiki alone: a room one hand long said it
// paid a choice of cards, the run's page named two of what Hard changes, the page of what a run remembers told in the open
// what waits behind the last boss, and three lines told him how to play.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { cardTextAt, caseSlots, fenceActions, newRun, relicText, rollFenceStock, seed, step } from "../../../packages/core/src/index.ts";
import { describeWaves } from "../../../packages/wiki/src/cases.ts";
import { ACT_ONE_PIECES, pieceCaseId } from "../content/act1/index.ts";
import { story } from "../bible/story.ts";
import { ONE_HAND, PIECES } from "../content/fights.ts";
import { HARD_PUSH, hardBlowOf, risenBlowOf } from "../content/hard.ts";
import { game } from "../content/index.ts";
import { caseDataOf, thingDataOf, sizeIn } from "../mechanics/cage/data.ts";
import { saysOf } from "../mechanics/cage/foes/index.ts";
import { hardBlowIn } from "../mechanics/cage/port.ts";
import { cageOffer } from "../mechanics/cage/pays.ts";
import { CAGE_RULES } from "../mechanics/cage/words.ts";
import type { RungPay } from "../mechanics/types.ts";
import { GATE_WAYS } from "../mechanics/types.ts";
import { entries } from "../wiki/entries.ts";
import { FROM_THE_WIKI } from "../wiki/notice.ts";
import { dare, hardMore } from "../wiki/pack.ts";
import { caseParts, enemyParts, oneHandPays, runParts } from "../wiki/parts.ts";
import { T, terms } from "../wiki/terms.ts";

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
    expect(["beast_a3_gate_one", "beast_a3_gate_two", "beast_a3_gate_chains", "beast_a3_gate_fire", "beast_a2_director", "beast_a2_security", "beast_moth"].map(says)).toEqual([String(gate), ...GATE_WAYS.map((w) => String(risenBlowOf(w).blow ?? gate)), String(hardBlowOf(2, { key: "a2_boss", kind: "boss" }).blow), `up to ${hardBlowOf(2, { key: "a2_mid", kind: "middle" }).blow}`, "nothing"]);
    // The ones who come in later too, those only Hard brings and those another calls.
    const met = (id: string) => cases.filter((c) => caseDataOf(game, c.id).oneHand === undefined && [...caseSlots(c).map((e) => e.enemy as string), ...(caseDataOf(game, c.id).calls ?? [])].includes(id));
    for (const e of Object.values(game.content.enemies)) if (met(e.id).length > 0) expect(blow(e.id).length, e.name).toBe(met(e.id).some((c) => sizeIn(game, c.id, e.id)?.asIs !== true && hardBlowIn(game, c, e.id, 1, 3) > 0) ? 1 : 0);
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
