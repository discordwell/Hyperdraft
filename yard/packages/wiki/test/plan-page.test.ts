// The page "Plan a run" (src/plan/page.ts), written from a small plan: what a reader sees on it, what stands behind a
// press, and the chances it works out as he picks a way. How the page is walked in a browser is the shell's
// loops; which chances are right is plan-odds.test.ts's.

import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { runInNewContext } from "node:vm";
import { expect, it, onTestFinished, vi } from "vitest";
import type { Manifest } from "@yard/core";
import type { CardFacts } from "../src/model.ts";
import { loadSource } from "../src/game.ts";
import { buildModel } from "../src/model.ts";
import { chances } from "../src/plan/chance.ts";
import { changed } from "../src/plan/changed.ts";
import { writePlanPage } from "../src/plan/load.ts";
import type { PlanLook } from "../src/plan/look.ts";
import { DEEP, PLAN_CSS, contrast, lookOf } from "../src/plan/look.ts";
import { paidAlong, paidSays } from "../src/plan/met.ts";
import { planPage, planScript } from "../src/plan/page.ts";
import type { Act, Offer, RunPlan, Stop, Thing } from "../src/plan/plan.ts";
import { planFaults, usualRoute } from "../src/plan/plan.ts";
import type { Job } from "../src/plan/reckon.ts";
import { beside } from "../src/plan/reckon.ts";
import { loadRules } from "../src/rules.ts";
import { cardPage } from "../src/site/pages.ts";

const count = (n: number) => ({ least: n, most: n, mean: n });
const act: Act = {
  name: "Act 1",
  rows: [{ fight: 1 }, { fight: 0.5, hard: 0.3, event: 0.2 }, { hard: 1 }],
  holds: { fight: count(3), hard: count(2), event: count(1) },
  ways: [{ name: "The usual way", stops: ["fight", "fight", "hard"] }, { name: "Most hard fights", stops: ["fight", "hard", "hard"] }],
  hidden: [{ title: "Who stands at the end", lines: ["The Drowned King."] }],
};
const plan: RunPlan = {
  game: "small", title: "Small",
  kinds: [{ id: "card", one: "card", many: "cards" }, { id: "relic", one: "charm", many: "charms" }],
  things: [
    { id: "c:push", kind: "card", name: "Push", rarity: "common", forms: [{ text: "Deal 5 damage." }, { text: "Deal 8 damage." }] },
    { id: "c:heave", kind: "card", name: "Heave", rarity: "rare", forms: [{ text: "Deal 12 damage." }, { text: "Deal 12 damage twice." }] },
    { id: "c:hand", kind: "card", name: "Bare Hands", rarity: "starter", from: "You start with four.", forms: [{ text: "Deal 2 damage." }] },
    { id: "r:bell", kind: "relic", name: "Bell", rarity: "common", forms: [{ text: "Draw a card." }] },
    { id: "r:crown", kind: "relic", name: "The Drowned Crown", rarity: "common", hidden: true, forms: [{ text: "You are king." }] },
  ],
  pools: { cards: { holds: [{ id: "c:push" }, { id: "c:heave" }] }, charms: { holds: [{ id: "r:bell" }, { id: "r:crown" }], leaves: "owned" } },
  stops: [
    { id: "fight", name: "Fight", as: "fight", gives: ["Pays 10 gold."], offers: [{ how: "choose", draws: [{ pool: "cards", odds: { common: 75, rare: 25 }, times: 2 }] }] },
    { id: "hard", name: "Hard fight", as: "hard", offers: [{ how: "given", draws: [{ pool: "charms" }] }] },
    { id: "event", name: "Unknown", as: "event", hidden: [{ title: "What may happen", lines: ["The bridge falls."] }] },
  ],
  acts: [act],
};
const html = planPage(plan, { back: { href: "index.html", name: "The wiki" } });
const words = (h: string): string => h.replace(/<\/?(?:mark|del)>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
/** What a reader sees before he presses anything that says it is shut. */
const open = (h: string): string => words(h.replace(/<details[\s\S]*?<\/details>|<script[\s\S]*?<\/script>/g, " "));
/** What the page's script is handed. */
const dataOf = (h: string): string => /id="pl-data">([\s\S]*?)<\/script>/.exec(h)![1]!;
const rows = (h: string): string[] => [...h.matchAll(/<li class="pl-row"[\s\S]*?<\/li>/g)].map((m) => m[0]);
const row = (h: string, id: string): string => rows(h).find((r) => r.includes(`data-id="${id}"`))!;
const stops = (id: string, as: (s: Stop) => Partial<Stop>): readonly Stop[] => plan.stops.map((s) => (s.id === id ? { ...s, ...as(s) } : s));

it("tells no surprise before a press that says so, and none to its script", () => {
  expect(planFaults(plan)).toEqual([]);
  for (const secret of ["The Drowned Crown", "You are king", "The Drowned King", "The bridge falls"]) expect([open(html).includes(secret), html.includes(secret), dataOf(html).includes(secret)], secret).toEqual([false, true, false]);
});

// 2026-12-22: the cards stood in the content's order until the script had worked every chance out, and then went into another
// before his eyes. 2026-12-23, over a slow line: the page answered nothing for seven seconds.
it("comes with its chances written in and its lists in order, the starting deck last, before its script has run", () => {
  const cards = rows(html).filter((r) => r.includes('data-id="c:'));
  expect(cards.map((r) => /data-name="([^"]*)"/.exec(r)![1])).toEqual(["Heave", "Push", "Bare Hands"]);
  expect(["c:push", "r:bell"].map((id) => /data-end="0">([^<]*)</.exec(row(html, id))![1])).toEqual(["100%", "50%"]);
  expect(open(html)).toContain("You start with four.");
  expect(html.indexOf('data-view="way"')).toBeLessThan(html.indexOf("function start("));
  expect([...html.matchAll(/<li tabindex="0"[^>]* data-as="\w+" aria-label="([^"]*)">/g)][1]![1]).toMatch(/^Act 1, stop 2: Fight\. 100% yours to take by now/);
});

// Delve!, 2026-12-24: each press on the map had every chance there is worked out on the page itself, which moved by jerks for
// 14 to 23 seconds, a second press behind the first one's.
it("works the chances out beside the page as it was written with them, one at a time, and never one he has gone on from", async () => {
  type Told = { onmessage: ((e: { data: unknown }) => void) | null };
  const ids = ["c:push", "c:heave", "r:bell"], back: unknown[] = [], self: Told & { postMessage: (x: unknown) => void } = { onmessage: null, postMessage: (x) => back.push(x) };
  expect(() => runInNewContext(planScript(), { document: { getElementById: () => null } })).not.toThrow();
  runInNewContext(planScript(), { self });
  self.onmessage!({ data: JSON.stringify(plan) });
  for (const id of ids) self.onmessage!({ data: { of: [id], way: usualRoute(plan) } });
  expect(JSON.parse(JSON.stringify(back))).toEqual(ids.map((id) => chances(plan).get(id)!.along.map(({ free, seen }) => ({ free, seen }))));

  const asked: unknown[] = [], done: Job[] = [], [first, second, later] = ["a", "b", "c"].map((id): Job => ({ of: [id], way: [] })) as [Job, Job, Job];
  let worker: Told | null = null, wants: readonly Job[] = [first, second];
  vi.stubGlobal("Worker", class implements Told { onmessage = null; constructor() { worker = this; } postMessage(x: unknown): void { asked.push(x); } });
  onTestFinished(() => void vi.unstubAllGlobals());
  const wake = beside("the script", "the plan", () => wants[0] ?? null, (of) => { done.push(of); wants = wants.filter((j) => j !== of); });
  wake();
  wants = [later];
  wake();
  worker!.onmessage!({ data: [] });
  expect([asked, done]).toEqual([["the plan", first, later], [first]]);
  // A browser that lets no worker begin.
  vi.stubGlobal("Worker", class { constructor() { throw new Error("none here"); } });
  const jobs: Job[] = [{ of: ["c:heave"], way: usualRoute(plan) }];
  const shares = await new Promise((ok) => beside("the script", JSON.stringify(plan), () => jobs.shift() ?? null, (_, all) => ok(all))());
  expect(shares).toEqual(chances(plan).get("c:heave")!.along.map(({ free, seen }) => ({ free, seen })));
});

// 2026-12-22: a card only the trader sells read 0% in every act.
it("tells of what is only ever sold how often he sees it, and says so", () => {
  const sold: RunPlan = {
    ...plan, pools: { ...plan.pools, cards: { holds: [{ id: "c:push" }] }, extra: { holds: [{ id: "c:heave" }] } },
    stops: stops("fight", () => ({ offers: [{ how: "choose", draws: [{ pool: "cards" }] }] })).map((s) => (s.id === "event" ? { id: "event", name: "Shop", as: "shop", offers: [{ how: "buy", draws: [{ pool: "cards" }, { pool: "extra" }] }] } : s)),
    acts: [{ ...act, rows: [{ event: 1 }, { event: 1 }, { hard: 1 }], ways: [{ name: "The usual way", stops: ["event", "event", "hard"] }] }],
  };
  expect(planFaults(sold)).toEqual([]);
  expect(words(row(planPage(sold), "c:heave"))).toContain("For sale only. Seen: End 100%");
  // One a fight gives too is no such thing, though this way passes no fight.
  expect(words(row(planPage(sold), "c:push"))).toMatch(/^(?!.*For sale only).*End 0%/);
});

// Only Skating, 2026-12-22: a hard fight that stands under Act 1 alone gave a part "in Acts 2, 3 and 4 only". A game's lead,
// 2026-12-23: "For sale 1 card" said neither the price nor how rare it was, and named all ten of its pool.
it("says of a stop what it offers in the acts it stands in, and of a foe who sells his price and what he may have", () => {
  const acts = [act, { ...act, name: "Act 2" }, { ...act, name: "Act 3", rows: [{ fight: 1 }], holds: { fight: count(3), event: count(1) }, ways: [{ name: "The usual way", stops: ["fight"] }] }];
  const only = (on: readonly number[]): RunPlan => ({ ...plan, acts, stops: stops("hard", (s) => ({ offers: s.offers!.map((o) => ({ ...o, acts: on })) })) });
  expect([planFaults(only([2, 3])), planFaults(only([1, 2]))]).toEqual([["Hard fight offers something in act 3, where it never stands"], []]);
  const better = (improved: readonly number[]): string => words(planPage({ ...plan, better: "refitted", opens: [{ how: "choose", draws: [{ pool: "cards" }], improved }] }));
  expect([better([1]), better([0.4])]).toEqual([expect.stringContaining("Comes refitted."), expect.stringContaining("Comes refitted: Act 1 40%.")]);
  const raft = (offer: Offer): string => words(planPage({ ...plan, acts: [{ ...act, who: { event: [{ name: "A raft", chance: 1, offers: [offer] }] } }] }));
  expect(raft({ how: "buy", draws: [{ pool: "cards", odds: { common: 0, rare: 100 } }], price: { rare: "40 gold" } })).toMatch(/A raft Act 1, 100% For sale 1 card, rare, for 40 gold: Heave (?!,)/);
});

// Delve!'s readers, 2026-12-22: "Who may stand there" was names and chances alone, and behind a press names alone.
it("names the foes of each fight with their health, their chances and their pages, behind a press too", () => {
  const cellar = { name: "The Cellar", chance: 0.75, page: "k:cellar", foes: [{ foes: [{ name: "Rat", page: "e:rat", n: 2, health: "5" }] }, { when: "Once the room is clear", foes: [{ name: "Wolf", page: "e:wolf", health: "20", hard: "26" }] }] };
  const king = { name: "The King", chance: 0.25, page: "k:king", says: ["Won, it gives his horn."] }, href = (id: string) => (id === "k:king" ? "cases/king.html" : null);
  const page = planPage({ ...plan, health: "nerve", acts: [{ ...act, who: { fight: [king, cellar] }, hidden: [{ title: "Who stands at the end", lines: ["One of these:", king.name, cellar.name], who: [king, cellar] }] }] }, { href });
  const [there, end] = [/<details class="pl-who[\s\S]*?<\/details>/, /<details class="pl-shut"><summary>Who stands at the end[\s\S]*?<\/details>/].map((r) => r.exec(page)![0]) as [string, string];
  expect(words(there)).toContain("The Cellar 75% Rat ×2 (5 each). Once the room is clear: Wolf (20, on Hard 26). The King 25% Won, it gives his horn.");
  expect(words(end)).toMatch(/The Cellar 75% .*The King 25%/);
  for (const part of [there, end]) expect(part).toContain('<a href="cases/king.html">The King</a>');
  expect(dataOf(page)).not.toMatch(/Wolf|horn/);
});

// 2026-12-23 and 24: the least a way pays read as the most, and what it cannot say, all in one sentence, had to be read twice.
it("says beside a way what its stops pay in all, and what that leaves out in a sentence of its own", () => {
  const gold = (least: number, most: number) => [{ what: "gold", least, most }];
  const paying: RunPlan = { ...plan, stops: stops("event", () => ({ mayPay: true })), acts: [{ ...act, pays: { fight: gold(12, 20), hard: gold(28, 40) } }, { ...act, name: "Act 2", pays: { fight: gold(14, 24), hard: [...gold(30, 44), { what: "iron ore", least: 0, most: 6, but: true }] } }] };
  expect(planFaults(paying)).toEqual([]);
  const usual = [["fight", "event", "hard"], ["fight", "hard@The Drowned King", "hard"]];
  expect(paidSays(paidAlong(paying, usual))).toBe("Pays 114 to 172 gold and up to 12 iron ore in all. Unknown stops can pay more, by what you do there. Some fights pay otherwise, each named under What each stop gives.");
  const named = { ...paying, stops: paying.stops.map((s) => (s.as === "fight" ? { ...s, mayPay: "what the cells you shut pay" } : s)) };
  expect(paidSays(paidAlong(named, [["fight"], []]))).toBe("Pays 12 to 20 gold in all, not counting what the cells you shut pay.");
  expect(html).not.toContain('class="pl-paid"');
});

// Pelagic, 2026-12-23: a fight was two crossed swords here and two eyes on the game's own map a press away.
it("marks its stops with the game's own signs where every stop has one", () => {
  const signs = (p: RunPlan) => [...planPage(p).matchAll(/<symbol id="pl-m-([^"]*)"[^>]*>(.*?)<\/symbol>/g)].map((m) => m[2]);
  const all = plan.stops.map((s) => ({ ...s, sign: `<path id="${s.id}"/>` })), some = { ...plan, stops: [plan.stops[0]!, ...all.slice(1)] };
  expect(signs({ ...plan, stops: all })).toEqual(all.map((s) => s.sign));
  expect([signs(some), planFaults(some)]).toEqual([signs(plan), [expect.stringMatching(/^Fight: no sign of the game's/)]]);
});

// The Beast's page, 2026-12-23: "by a third of its" into "by half its" read "by halfits own nerve".
it("picks out what an upgrade changes, the new words whole and every space between them", () => {
  const as = (kind: string, from: string, to: string) => changed(from, to).filter((x) => x.as === kind).map((x) => x.text.trim());
  const says = ["Deal 5 damage. Draw a card.", "Deal 8 damage twice, then draw 2 cards.", "It frightens every loose thing by a third of its own nerve. Used up.", "It frightens every loose thing by half its own nerve.", "Gain 6 Block draw a card.", ""];
  for (const from of says) for (const to of says) expect(changed(from, to).filter((x) => x.as !== "gone").map((x) => x.text).join(""), `${from} > ${to}`).toBe(to);
  expect([as("new", says[2]!, says[3]!), as("gone", says[2]!, says[3]!), as("gone", says[0]!, "Deal 8 damage. Draw a card.")]).toEqual([["half"], ["Used up."], []]);
  expect(row(html, "c:heave")).toMatch(/<mark>[^<]*twice[^<]*<\/mark>/);
});

// 2026-12-22: a cell took more of the bar's colour the higher its chance, and 55 to 80 in a hundred could not be read.
it("can be read in every game's colours, at every chance", () => {
  const c = (h: string): number[] => [1, 3, 5].map((i) => Number.parseInt(h.slice(i, i + 2), 16));
  const [low, deep] = [/\n\.pl-cell \{[^}]*?--pl-bar\) calc\((\d+)% \+ var\(--p, 0\) \* (\d+)%\)/, /\n\.pl \.pl-cell\.deep \{[^}]*?--pl-bar\) calc\((\d+)% \+ var\(--p, 0\) \* (\d+)%\)/].map((r) => r.exec(PLAN_CSS)!.slice(1).map(Number));
  const least = (look: PlanLook): number => Math.min(...Array.from({ length: 101 }, (_, i) => {
    const p = i / 100, [from, by] = p > DEEP ? deep! : low!, k = (from! + by! * p) / 100;
    return contrast(`#${c(look.panel!).map((v, j) => Math.round(v + (c(look.bar!)[j]! - v) * k).toString(16).padStart(2, "0")).join("")}`, p > DEEP ? look.paper! : look.ink!);
  }));
  const skin = (ink: string, paper: string, enemy: string, focus: string) => ({ tokens: { ink, paper, line: "#888888", focus, hot: { fill: focus }, plate: { health: { enemy } } }, fonts: { faces: { display: "Head", body: "Body" } } });
  expect(least(Object.fromEntries([...PLAN_CSS.slice(0, PLAN_CSS.indexOf("}")).matchAll(/--pl-(\w+): (#\w{6})/g)].map((m) => [m[1]!, m[2]!])))).toBeGreaterThanOrEqual(4.5);
  for (const look of [skin("#171b25", "#f1ebd8", "#5a1f2a", "#7cdcbc"), skin("#3f2955", "#f2ebdb", "#f2d03c", "#f2d03c"), skin("#fffdf4", "#22104a", "#ffb3c1", "#ffe9a0")].map(lookOf)) expect(Math.min(contrast(look.hard!, look.paper!), contrast(look.soft!, look.paper!), least(look))).toBeGreaterThanOrEqual(4.5);
});

it("stands beside a built game in its letters, with its pictures and the decks its hints tell of, which come first", async () => {
  const root = mkdtempSync(join(tmpdir(), "plan-")), wiki = join(root, "yard/games/toy/wiki"), dist = join(root, "dist");
  onTestFinished(() => rmSync(root, { recursive: true, force: true }));
  for (const dir of [wiki, dist, join(root, "run/final/inked")]) mkdirSync(dir, { recursive: true });
  const [push, heave, ...rest] = plan.things, face = '@font-face{font-family:"A Face";src:url("./assets/a-1.woff2") format("woff2");font-weight:400}';
  writeFileSync(join(wiki, "plan.ts"), `export const plan = ${JSON.stringify({ ...plan, things: [{ ...push!, picture: "art/card.push.webp" }, { ...heave!, picture: "art/card.none.webp" }, ...rest] })};\n`);
  writeFileSync(join(wiki, "hints.ts"), `export const hints = ${JSON.stringify({ play: [], ways: [{ name: "Shove", lines: ["Look for [Heave]."], cards: ["heave"], relics: ["bell"] }], mistakes: [], helps: {} })};\n`);
  const picture = Buffer.concat([Buffer.from("RIFF"), Buffer.alloc(4), Buffer.from("WEBP"), Buffer.alloc(48)]);
  writeFileSync(join(root, "run/final/inked/card.push.webp"), picture);
  writeFileSync(join(dist, "index.html"), `<html><head><style>${face}</style></head></html>`);
  const skin = { tokens: { ink: "#111111", paper: "#eeeeee", line: "#888888", focus: "#33aa88", hot: { fill: "#cc3333" }, plate: { health: {} } }, fonts: { faces: { display: '"A Face", serif', body: '"A Face", serif' } } };
  const page = readFileSync((await writePlanPage({ root, id: "toy", title: "Toy", art: { run: "run", style: "inked" } } as unknown as Manifest, dist, skin))!, "utf8");
  expect(page).toContain(face);
  expect(page).toContain('src="wiki/art/card.push.webp"');
  expect([readFileSync(join(dist, "wiki/art/card.push.webp")).equals(picture), existsSync(join(dist, "wiki/art/card.none.webp"))]).toEqual([true, false]);
  expect(/data-tab="(\w+)" aria-selected="true"/.exec(page)![1]).toBe("aims");
  expect(words(/<article class="pl-aim">[\s\S]*?<\/article>/.exec(page)![0]).trim()).toBe("Shove Look for Heave. Cards Heave Charms Bell");
  expect([open(page).includes("No advice"), open(html).includes("No advice")]).toEqual([false, true]);
});

// Asked by Delve!'s builder, 2026-12-22: a card's page ended in a strip of other cards of its rarity, which said nothing of it.
it("tells on a card's own page where it comes from and how often, one the story brings behind a press", () => {
  const model = buildModel(loadSource(), loadRules(), []), [one, other, story] = model.cards.filter((c) => c.def.type !== "junk") as [CardFacts, CardFacts, CardFacts];
  const thing = (c: CardFacts, more: Partial<Thing> = {}): Thing => ({ id: `c:${c.def.id}`, kind: "card", name: c.def.name, rarity: c.def.rarity, forms: [{ text: c.text }], ...more });
  const its: RunPlan = { ...plan, kinds: [plan.kinds[0]!], things: [thing(one), thing(other), thing(story, { hidden: true, from: "Won from the ferryman." })], pools: { two: { holds: [one, other].map((c) => ({ id: `c:${c.def.id}` })) } }, stops: [{ id: "fight", name: "Fight", as: "fight", offers: [{ how: "choose", draws: [{ pool: "two" }] }] }], acts: ["Act 1", "Act 2"].map((name) => ({ name, holds: { fight: count(1) }, ways: [{ name: "The usual way", stops: ["fight"] }] })) };
  expect(planFaults(its)).toEqual([]);
  expect(words(cardPage(model, one, its))).toMatch(/How often you meet it Act 1 50% End 75% .*Fight You choose 50% 50% /);
  expect([open(cardPage(model, story, its)).includes("ferryman"), cardPage(model, story, its).includes("ferryman")]).toEqual([false, true]);
});
