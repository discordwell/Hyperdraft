// The checks that hold a page to its game (src/checks.ts, src/simulate.ts): a true page passes and a false one fails, a few
// cases for each kind of claim. A check that calls a true page false stops a game's build, and each "once" below did.

import { expect, it } from "vitest";
import type { ActionDef, ActionId, CardDef, EnemyDef, FlagDef, FlagId, Game, PatternDef, StatusId } from "@yard/core";
import { CLASSIC_STATUSES, actionId, caseId, enemiesOfCase, enemyId, ownStatus, stepKey } from "@yard/core";
import { CUFFLINK, GOON, RAGMAN, READ_THE_DEBTS, noir } from "@yard/content-noir";
import { fixture } from "../../sim/test/contract/fixture.ts";
import type { Behaviour, Claim } from "../src/behaviour.ts";
import { describeEnemy, describePattern } from "../src/behaviour.ts";
import { buildWiki } from "../src/build.ts";
import { checkFlagClauses, checkLinks, checkPatterns, collisions, effectKey, growsTo } from "../src/checks.ts";
import { buildModel } from "../src/model.ts";
import type { Model } from "../src/model.ts";
import type { PackWikiData } from "../src/pack.ts";
import { packBook, packSource, packWiki } from "../src/pack.ts";
import type { Sighting, Track } from "../src/simulate.ts";
import { SEEDS, TURN_CAP, checkClaim, simulateFights } from "../src/simulate.ts";
import { foe, idOf, met, move, pattern, says, some } from "./patterns.ts";

// What the fights show, and what the page says of it.

const track = (...xs: string[]): Track => ({ actions: new Map(xs.map((x, i) => [i, idOf(x)])), shown: [], flags: new Set(), pieces: new Set() });
/** Each claim of a page against fights, a swap's new move read as the one it takes the place of (checks.ts `claimResults`). */
const results = (b: Behaviour, tracks: readonly Track[]) => {
  const swaps = new Map<ActionId, ActionId[]>();
  for (const [to, from] of b.swapsBack) swaps.set(from, [...(swaps.get(from) ?? []), to]);
  return b.claims.map((c) => checkClaim(c, tracks, swaps, new Map(), b.setByFight));
};
const holds = (p: PatternDef, ...tracks: Track[]): boolean[] => results(describePattern(noir, p), tracks).map((r) => r.ok);

it("holds an opening and an order to every fight, and neither to none", () => {
  const p = pattern("A", "B C");
  expect(holds(p, track("A", "B", "C", "B"), track("A", "B"))).toEqual([true, true]);
  expect([holds(p, track("B", "B", "C")), holds(p, track("A", "B", "C"), track("A", "B", "B")), holds(p)]).toEqual([[false, true], [true, false], [false, false]]);
});

// Pelagic's hunters show their turn without its bite when there is nothing to eat (2026-12-22), and a game's rule may choose a
// move of the order's own (Harrow, 2026-12-23): each failed true sentences.
it("passes over a turn whose move the fight itself set, and holds the others", () => {
  const p = pattern("A", "B C", "Z");
  expect(holds(p, track("Z", "B", "C"), track("A", "Z", "C", "B"))).toEqual([true, true]);
  expect(holds(p, track("A", "Z", "B"))).toEqual([true, false]);
  expect(holds(p, { ...track("A", "B", "B", "B"), ruled: new Set([2]) })).toEqual([true, true]);
  expect(holds(p, { ...track("A", "B", "B", "B"), ruled: new Set([1]) })).toEqual([true, false]);
});

// 2026-12-23: a boss whose hits grow for twenty turns comes to its round after the last turn a fight here is played to.
it("holds nobody to an order that begins after the last turn that is played", () => {
  const after = (n: number) => results(describePattern(noir, pattern([...Array.from({ length: n - 1 }, () => "A"), "B"].join(" "), "C D")), [track("A", "A")]).at(-1)!;
  expect([after(TURN_CAP + 1).ok, after(TURN_CAP).ok]).toEqual([true, false]);
});

it("holds a move that grows to its sizes in their order, from any turn the order has it", () => {
  const p = pattern("S6 O3 G5 O4 G5", "O5 G5");
  expect(holds(p, track("S6", "O3", "G5", "O4", "G5", "O5", "G5", "O5"))).toEqual([true, true]);
  expect(holds(p, track("S6", "O3", "G5", "O4")), "a fight that ends while it still grows").toEqual([true, true]);
  expect([holds(p, track("S6", "O4", "G5", "O3", "G5")), holds(p, track("S6", "G5", "O3", "G5", "O4"))], "a size too soon, and another order").toEqual([[false, true], [false, false]]);
});

// Delve!, 2026-12-22: neither the page of its Root Gnawer nor of its King's Miner could say when their own rule puts a move in.
it("holds a sentence that says when a foe's own rule puts a move in, to that time and to every other", () => {
  type Acted = NonNullable<Track["acted"]>[number];
  const claim: Claim = { kind: "put", action: actionId("put"), says: "It does this when it rains." };
  const ok = (...acted: Acted[]) => checkClaim(claim, [{ ...track(), acted }], new Map(), new Map(), [actionId("set")]).ok;
  const dry: Acted = { action: actionId("a"), base: actionId("a"), made: true, holds: false }, wet: Acted = { ...dry, action: actionId("put"), holds: true };
  expect([ok(dry, wet), ok(dry, wet, { ...dry, action: actionId("set"), holds: true }), ok(dry, { ...wet, made: false, holds: "made" })]).toEqual([true, true, true]);
  expect([ok(dry, wet, { ...wet, holds: false }), ok(dry, wet, { ...dry, holds: true }), ok(dry, wet, { ...wet, made: false }), ok(dry, wet, { ...wet, holds: null })]).toEqual([false, false, false, false]);
});

// Review R35: no claim stood behind a sentence on a swap, so one that came early, late or never passed the build.
it("holds a swap to the moment its step fills or its flag was set", () => {
  const [c, d, s, f] = [actionId("c"), actionId("d"), stepKey("s"), "f" as FlagId];
  const look = (at: number, action: ActionId, filled: boolean): Sighting => ({ at, action, base: c, filled: new Set(filled ? [s] : []) });
  const ok = (when: { readonly swap: "stepFilled"; readonly step: typeof s } | { readonly swap: "flag"; readonly flag: FlagId }, ...fights: { shown: Sighting[]; flags?: FlagId[] }[]) => {
    const swap = { when, from: c, to: d };
    return checkClaim({ kind: "swap", swap, order: [swap] }, fights.map(({ shown, flags = [] }): Track => ({ ...track(), shown, flags: new Set(flags) }))).ok;
  };
  const step = { swap: "stepFilled", step: s } as const, flag = { swap: "flag", flag: f } as const;
  expect(ok(step, { shown: [look(0, c, false), look(0, d, true), look(2, d, true)] })).toBe(true);
  for (const [why, shown] of [["early", [look(0, d, false), look(2, d, true)]], ["late", [look(0, c, false), look(0, c, true), look(2, d, true)]], ["never", [look(0, c, false), look(2, c, true)]], ["not seen", [look(0, d, true)]]] as const) expect(ok(step, { shown: [...shown] }), why).toBe(false);
  expect(ok(step, { shown: [look(0, c, false), { ...look(1, d, false), ruled: true }, look(2, d, true)] }), "a look whose move the fight's own rule chose").toBe(true);
  expect([ok(flag, { shown: [look(0, d, false)], flags: [f] }, { shown: [look(0, c, true)] }), ok(flag, { shown: [look(0, c, false)], flags: [f] }, { shown: [look(0, c, true)] })]).toEqual([true, false]);
  // Once: a swap into a move the foe also makes of itself.
  const quiet: PatternDef = { ...pattern("A Q", "Q"), swaps: [{ when: step, from: idOf("A"), to: idOf("Q") }] };
  expect(results(describePattern(noir, quiet), [track("A", "Q", "Q"), track("Q", "Q", "Q")]).filter((r) => r.claim.kind !== "swap").map((r) => r.ok)).toEqual([true, true]);
});

it("finds a false sentence in fights that are played: other odds, another step, another flag, a swap he never makes", () => {
  const fights = (id: EnemyDef["id"], seeds: number, most: number) => simulateFights(noir, seeds, Object.values(noir.content.cases).filter((c) => enemiesOfCase(noir.content, c).has(id)).map((c) => c.id).slice(0, most)).enemies.get(id)!;
  const first = describeEnemy(noir, noir.content.enemies[GOON]!).claims.find((c): c is Extract<Claim, { kind: "odds" }> => c.kind === "odds" && c.through === 0)!;
  const goons = fights(GOON, SEEDS, 2);
  expect([checkClaim(first, goons).ok, checkClaim({ ...first, percent: first.percent + 15 }, goons).ok]).toEqual([true, false]);

  const { pattern: his } = noir.content.enemies[RAGMAN]!, tracks = fights(RAGMAN, 60, 9);
  const swaps = (own: PatternDef["swaps"]) => results(describePattern(noir, { ...his, swaps: own }), tracks).filter((r) => r.claim.kind === "swap").map((r) => r.ok);
  expect(swaps(his.swaps)).toEqual(his.swaps.map(() => true));
  const [step, flag] = (["stepFilled", "flag"] as const).map((kind) => his.swaps.findIndex((s) => s.when.swap === kind)) as [number, number];
  const wrong = (i: number, when: PatternDef["swaps"][number]["when"]) => swaps(his.swaps.map((s, k) => (k === i ? { ...s, when } : s)))[i];
  expect([wrong(step, { swap: "stepFilled", step: stepKey("the_wire_cage") }), wrong(step, { swap: "flag", flag: CUFFLINK }), wrong(flag, { swap: "stepFilled", step: READ_THE_DEBTS })]).toEqual([false, false, false]);
});

// 2026-12-24: the Front Trooper opens apart from his order on Hard alone, no fight of the check was on Hard, and Only
// Skating's wiki did not build.
it("holds where a foe starts to the fights, on Hard too", () => {
  const its = foe(pattern("", "A1 B1 C1", "W1")), b = { opensOn: idOf("B1") };
  const seen = (game: Game, ...ids: string[]) => simulateFights(game, 6, ids.map((x) => caseId(x))).enemies.get(its.id)!;
  const game = met(its, { first: [{}, b], later: [{ opensOn: idOf("C1") }] }, { first: [{ opensWith: [idOf("W1")], ...b }] }), tracks = seen(game, "planted_0", "planted_1");
  expect(results(describeEnemy(game, its), tracks).map((r) => [r.claim.kind, r.ok])).toEqual([["cycle", true], ["opensWith", true], ["starts", true]]);
  expect(checkClaim({ kind: "starts", at: [0, 1] }, tracks).ok, "a page that leaves one out").toBe(false);
  const hard = met(its, { first: [{}, { hardOpensWith: [idOf("W1")] }] });
  expect(results(describeEnemy(hard, its), seen(hard, "planted_0")).map((r) => [r.claim.kind, r.ok])).toEqual([["cycle", true], ["opensWith", true]]);
});

// HO-B: a status of a game's own was not one the played fights knew, and the second game's wiki did not build.
it("plays a game's own statuses", () => {
  const dummy = Object.values(fixture.content.enemies)[0]!, rise = { op: "applyStatus", status: ownStatus("rise") as StatusId, stacks: 1, target: { sel: "self" } } as const;
  const rising = { ...dummy, pattern: { ...dummy.pattern, actions: some(dummy.pattern.actions.map((a) => ({ ...a, effect: [...a.effect, rise] }))) } };
  const game: Game = { ...fixture, statuses: [...CLASSIC_STATUSES, { id: "rise", behaviour: "hitBonus", ticks: "never", name: "Rise" }], content: { ...fixture.content, enemies: { ...fixture.content.enemies, [dummy.id]: rising } } };
  expect(() => simulateFights(game, 5)).not.toThrow();
});

// Every move on the foe's page.

const c = fixture.content, dummy = c.enemies[enemyId("scaffold_dummy")]!, act = c.acts[0]!;
const FLAG = { id: "bucket", meaning: "You have the King's bucket." } as unknown as FlagDef;
/** What the check says of the pages of the fixture with these foes and lines of its own, each page mended by `mend`. */
const faults = (foes: readonly EnemyDef[], data: PackWikiData = {}, mend: (html: string) => string = (x) => x): readonly string[] => {
  const game = { ...fixture, content: { ...c, flags: { ...c.flags, [FLAG.id]: FLAG }, acts: [act, { ...act, act: 2 }, { ...act, act: 3 }], enemies: { ...c.enemies, ...Object.fromEntries(foes.map((f) => [f.id, f])) } } } as unknown as Game;
  const pack = { title: "The Cairn", game }, own: PackWikiData = { foldsFrom: 2, ...data };
  const { files } = buildWiki(packWiki(pack, own), { fights: false });
  return checkPatterns(buildModel(packSource(pack, own), packBook(game), []), new Map([...files].map(([path, html]) => [path, path.startsWith("enemies/") ? mend(html) : html]))).details;
};
const its = (p: PatternDef): EnemyDef => ({ ...dummy, pattern: p });
const told = (...lines: string[]): PackWikiData => ({ own: { enemyParts: (id) => (id === dummy.id ? [{ title: "Turn by turn", lines, place: "moves" }] : []) } });

// 2026-12-22: seven foes whose moves hang on what the player does were told in the game's own words, and pages that name
// every move failed.
it("takes a foe's moves in the game's own words, and misses one that is left out, of another figure, or never said to come", () => {
  const foes = [its(pattern("", "A6 B3", "O11"))], WHEN = "The last card you played chooses its move.";
  expect(faults(foes, told(WHEN, "A: 6 damage.", "It makes B 3 after a skill."))).toEqual([]);
  expect(faults(foes, told(WHEN, "B: 3 damage."))).toEqual([expect.stringContaining("“A 6”")]);
  expect(faults(foes, told(WHEN, "A: 9 damage.", "B: 3 damage."))).toEqual([expect.stringContaining("“A 6”")]);
  expect(faults(foes, told("A: 6 damage.", "B: 3 damage."))).toEqual([expect.stringContaining("says nothing of when")]);
  expect(faults(foes, { own: { ...told(WHEN, "A: 6 damage.", "B: 3 damage.").own, lines: { called: "On the last turn: " } } })).toEqual([expect.stringContaining("“O 11”")]);
});

// 2026-12-24: a wind-up that no room asks of a foe any more is kept for the fights saved with it and said nowhere, and the
// check asked its page for it.
it("asks for no move that the game says no fight has a foe make any more, and for every other", () => {
  const foes = [its(pattern("", "A6 B3", "O11"))], when = (called: string | null): PackWikiData => ({ own: { lines: { called: () => called } } });
  expect(faults(foes, when(null))).toEqual([]);
  expect(faults(foes, when("On a turn of its own, "))).toEqual([]);
  expect(faults(foes, when("On a turn of its own, "), (html) => html.replaceAll("O 11", "?"))).not.toEqual([]);
  expect(faults(foes, when(null), (html) => html.replaceAll("A 6", "?"))).not.toEqual([]);
});

// Hyperdraft, 2026-12-22: Delve!'s King mends at each of his moves unless you have a thing from his keepers. His page says so
// once, and the check called every one of his moves missing.
it("takes what a flag changes, said once for all the moves it belongs to, with what it does and when", () => {
  const mends = { op: "if", cond: { cond: "flag", flag: FLAG.id, set: true }, then: [], else: [{ op: "mend", amount: 2, target: { sel: "self" } }] } as unknown as ActionDef["effect"][number];
  const king = [its({ ...pattern("", "A6 B3"), actions: some([move("A6", [mends]), move("B3", [mends])]) })], MOVES = ["A: 6 damage.", "B: 3 damage."];
  expect(faults(king, told("It mends 2 at each of its moves, unless you have the King's bucket.", ...MOVES))).toEqual([]);
  expect(faults(king, told("It mends 2 at each of its moves.", ...MOVES))).toHaveLength(2);
  expect(faults(king, told("It mends at each of its moves, unless you have the King's bucket.", ...MOVES))).toHaveLength(2);
});

// 2026-12-23 and 24: a hit that grows stands there once, and so does what several moves say in the same words.
it("takes a move that grows by its step and end, and one that is only named where a line says what it does", () => {
  const page = "What it does Repeats in order: P 10 (3 more each time it comes, up to 16), then S 4x2 (2 more for each stone; 1 less each time it comes, down to 2).";
  for (const [said, ok] of [["P 10", true], ["P 13", true], ["P 16", true], ["S 3x2 (2 more for each stone)", true], ["P 12", false], ["P 19", false], ["S 3x2", false], ["S 1x2 (2 more for each stone)", false]] as const) expect(growsTo(page, said), said).toBe(ok);
  const growing = [its(pattern("P10 P13", "P16"))];
  expect([faults(growing), faults(growing, {}, (html) => html.replaceAll("up to 16", "up to 13"))]).toEqual([[], [expect.stringContaining("“P 16”")]]);
  const junk = Object.values(c.cards).find((x) => x.type === "junk")!, puts = [{ op: "addJunk" as const, card: junk.id, to: "drawTop" as const }];
  const doorman = [its({ ...pattern("", "D5 E6 F7"), actions: some(["D5", "E6", "F7"].map((x) => move(x, puts))) })];
  expect([faults(doorman), faults(doorman, {}, (html) => html.replace("6 damage", "9 damage"))]).toEqual([[], [expect.stringContaining("“E: 6 damage")]]);
});

it("wants a foe met later, and what one comes back as, behind the press", () => {
  const eel: EnemyDef = { ...dummy, id: enemyId("lantern_eel"), name: "Lantern Eel", acts: [2] }, whale: EnemyDef = { ...eel, id: enemyId("lantern_whale"), name: "Lantern Whale" };
  const back = { comesBack: { [eel.id]: [whale.id] } };
  expect(faults([eel, whale], back)).toEqual([]);
  expect(faults([eel, whale], back, (html) => html.replace('<details class="spoiler">', "<details>"))).toEqual([eel, whale].map((f) => expect.stringMatching(`^${f.name}: .*stands open$`)));
  expect(faults([eel, whale], back, (html) => html.replace('<details class="spoiler">', '<p>Swing 6</p><details class="spoiler">'))).toEqual([eel, whale].map((f) => expect.stringMatching(`^${f.name}: .*before the press$`)));
  expect(faults([eel, { ...whale, acts: [1] }], back)).toEqual([expect.stringContaining("not held back")]);
});

// Links, texts, and what a flag means.

// 2026-12-22: a link that writes a colon as an address may, to a row that has one, was counted as missing.
it("finds a link to a page or a place that is not there, reads an anchor as a browser does, and none in a script's text", () => {
  const files = new Map([
    ["index.html", '<a href="cards/x.html">x</a> <a href="a/b.html#c%3Apick">b</a> <a href="a/b.html#50%">b</a> <a href="#top">t</a><p id="top"></p><script>draw(`<a href="gone.html">`);</script><script src="x.js"></script>'],
    ["a/b.html", '<a href="../index.html#top">home</a><li id="c:pick"></li>'],
  ]);
  expect(checkLinks(files).details).toEqual(["cards/x.html", "a/b.html#50%", "x.js"].map((x) => expect.stringContaining(`link to ${x}, `)));
});

// 2026-12-22: Closing In comes back to the hand whenever a step fills, and was taken for a card that does no more than Jab.
it("finds two cards of one text that do different things, and two that do one thing in other words, by all that a face does", () => {
  const say = (who: string, text: string, effect: string) => ({ who, text, effect });
  expect(collisions([say("A", "Deal 6.", "d6"), say("B", "Deal 6.", "d6"), say("C", "Deal 6.", "d6-twice"), say("D", "Gain 5.", "b5"), say("E", "Gain 5 now.", "b5")])).toEqual([expect.stringMatching(/^same text.* A, B \/ C$/), expect.stringMatching(/^same effects.*\(D\).*\(E\)$/)]);
  const face = { cost: 1, keywords: [], effect: [] }, key = (more: object) => effectKey({ type: "attack", base: { ...face, ...more }, upgraded: face } as unknown as CardDef, false);
  for (const more of [{ returns: "stepFilled" }, { held: [] }, { once: true }]) expect(key(more), JSON.stringify(more)).not.toBe(key({}));
  expect(key({ cost: 2, symbols: ["key"], spent: [] })).toBe(key({}));
});

// Harrow, 2026-12-11: "If Mr. Ashworth's letter when the fight starts", from a flag whose meaning names a thing.
it("makes no sentence with \"if\" from a flag's meaning that names a thing, and fails it", () => {
  const thing: Game = { ...noir, content: { ...noir.content, flags: { ...noir.content.flags, [CUFFLINK]: { ...noir.content.flags[CUFFLINK]!, meaning: "Mr. Ashworth's cufflink" } } } };
  const said = (g: Game) => says(describePattern(g, noir.content.enemies[RAGMAN]!.pattern)), check = (g: Game) => checkFlagClauses({ game: g } as unknown as Model);
  expect([said(noir).includes("If you took a cufflink"), said(thing).includes("Ashworth's cufflink")]).toEqual([true, false]);
  expect([check(noir).ok, check(thing).ok]).toEqual([true, false]);
});
