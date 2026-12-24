// The page "Plan a run" (src/plan/page.ts): what it shows of a plan and what it keeps shut, the script it carries, and
// its look from a game's skin.

import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { runInNewContext } from "node:vm";
import { describe, expect, it, vi } from "vitest";
import type { Manifest } from "@yard/core";
import { chances } from "../src/plan/chance.ts";
import { changed } from "../src/plan/changed.ts";
import { loadPlan, writePlanPage } from "../src/plan/load.ts";
import type { PlanLook } from "../src/plan/look.ts";
import { DEEP, PLAN_CSS, contrast, lookOf } from "../src/plan/look.ts";
import { orderOf, paidAlong, paidSays, said } from "../src/plan/met.ts";
import { planPage, planScript } from "../src/plan/page.ts";
import type { Offer, RunPlan, Stop } from "../src/plan/plan.ts";
import { planFaults, usualRoute } from "../src/plan/plan.ts";
import type { Job } from "../src/plan/reckon.ts";
import { beside } from "../src/plan/reckon.ts";
import type { Usual } from "../src/plan/strip.ts";
import { barSays, got, sent } from "../src/plan/strip.ts";

const count = (n: number) => ({ least: n, most: n, mean: n });
const plan: RunPlan = {
  game: "small",
  title: "Small",
  kinds: [{ id: "card", one: "card", many: "cards" }, { id: "relic", one: "charm", many: "charms" }],
  things: [
    { id: "c:push", kind: "card", name: "Push", rarity: "common", forms: [{ text: "Deal 5 damage.", figures: { Cost: "1" } }, { text: "Deal 8 damage.", figures: { Cost: "1" } }] },
    { id: "c:heave", kind: "card", name: "Heave", rarity: "rare", forms: [{ text: "Deal 12 damage.", figures: { Cost: "2" } }, { text: "Deal 12 damage twice.", figures: { Cost: "1" } }] },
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
  acts: [
    {
      name: "Act 1",
      rows: [{ fight: 1 }, { fight: 0.5, hard: 0.3, event: 0.2 }, { hard: 1 }],
      holds: { fight: count(3), hard: count(2), event: count(1) },
      ways: [{ name: "The usual way", stops: ["fight", "fight", "hard"] }, { name: "Most hard fights", stops: ["fight", "hard", "hard"] }],
      hidden: [{ title: "Who stands at the end", lines: ["The Drowned King."] }],
    },
  ],
};
const html = planPage(plan, { back: { href: "index.html", name: "The wiki" } });
/** What a reader sees before he presses anything that says it is shut. */
const open = html.replace(/<details[\s\S]*?<\/details>/g, " ").replace(/<script[\s\S]*?<\/script>/g, " ");
const words = (h: string): string => h.replace(/<\/?(?:mark|del)>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

describe("the page a run is planned from", () => {
  it("draws a plan with nothing wrong in it", () => expect(planFaults(plan)).toEqual([]));

  // Asked for by Pelagic's builder (2026-12-23, addendum 205): a fight was two crossed swords here and two eyes on the
  // game's own map a press away.
  it("marks its stops with the game's own signs where every stop has one, and all with the page's where one has none", () => {
    const signs = (p: RunPlan): Readonly<Record<string, string>> => Object.fromEntries([...planPage(p).matchAll(/<symbol id="pl-m-([^"]*)"[^>]*>(.*?)<\/symbol>/g)].map((m) => [m[1]!, m[2]!]));
    const all: RunPlan = { ...plan, stops: plan.stops.map((s) => ({ ...s, sign: `<path d="M0 0h1v1z" id="${s.id}"/>` })) };
    const some: RunPlan = { ...all, stops: [plan.stops[0]!, ...all.stops.slice(1)] };
    expect(signs(all)).toEqual(Object.fromEntries(all.stops.map((s) => [s.id, s.sign])));
    expect(signs(some)).toEqual(signs(plan));
    expect([planFaults(all), planFaults(some)]).toEqual([[], [expect.stringMatching(/^Fight: no sign of the game's/)]]);
    const used = [...planPage(all).replace(/<script[\s\S]*?<\/script>/g, "").matchAll(/<use href="#pl-m-([^"]*)"/g)].map((m) => m[1]!);
    expect([...new Set(used)].sort()).toEqual(all.stops.map((s) => s.id).sort());
  });

  it("shows a thing's steps side by side, with what changed picked out", () => {
    const row = /<li class="pl-row"[^>]* data-id="c:heave"[\s\S]*?<\/li>/.exec(html)![0];
    expect(row.match(/class="pl-form"/g)).toHaveLength(2);
    expect(row).toContain('<span class="pl-new">Cost <b>1</b></span>');
    expect(words(row.slice(row.indexOf('data-step="1"')))).toContain("Deal 12 damage twice.");
    expect(row).toMatch(/<mark>[^<]*twice[^<]*<\/mark>/);
  });

  // Regression (2026-12-22): the cards stood in the content's order until the script had worked every chance out, and then
  // went into another before his eyes; a page opened at one card was left at a different one.
  it("writes a list likeliest first and the starting deck last, in the order its script keeps it in", () => {
    const rows = [...html.matchAll(/<li class="pl-row"[^>]*>/g)].map((r) => r[0]).filter((r) => r.includes('data-id="c:'));
    const num = (r: string, of: string): number | undefined => ((m) => (m === null ? undefined : Number(m[1])))(new RegExp(`data-${of}="([^"]*)"`).exec(r));
    const place = (r: string): number => orderOf(num(r, "odds"), num(r, "rank")!);
    const name = (r: string): string => /data-name="([^"]*)"/.exec(r)![1]!;
    // Both he is offered are sure to come here, and stand by name.
    expect(rows.map(name)).toEqual(["Heave", "Push", "Bare Hands"]);
    expect([...rows].sort((a, b) => place(a) - place(b) || name(a).localeCompare(name(b)))).toEqual(rows);
    // What is only sold comes after all he may be given; then what no stop offers, the plainest last.
    expect([[0.2, 1], [-0.1, 1], [undefined, 3], [undefined, 0]].map(([odds, rank]) => orderOf(odds, rank!))).toEqual([-0.2, 0.1, 1.97, 2]);
    expect(html).toMatch(/<select name="order"><option value="odds">likeliest first<\/option>/);
    expect([...html.matchAll(/<option value="([a-z]+)">(?:Starter|Common|Rare)<\/option>/g)].map((o) => o[1]).slice(0, 3)).toEqual(["starter", "common", "rare"]);
  });

  it("says under a thing of many steps that a press shows the rest of them, and side by side what has room there", () => {
    const [push, ...rest] = plan.things;
    const page = planPage({ ...plan, kinds: [{ ...plan.kinds[0]!, steps: ["As found", "Raised", "Raised twice", "Raised three times"] }, plan.kinds[1]!], things: [{ ...push!, forms: [1, 2, 3, 4].map((n) => ({ text: `Deal ${n} damage.` })) }, ...rest] });
    const forms = (id: string): string => new RegExp(`<li class="pl-row" id="${id}"[\\s\\S]*?</li>`).exec(page)![0];
    expect(forms("c:push")).toMatch(/<div class="pl-forms pl-levels" style="--f:1">.*<span class="pl-step pl-higher">Raised<\/span><\/div>/);
    expect(forms("c:hand")).not.toContain("pl-higher");
    expect(html).not.toMatch(/class="pl-forms pl-levels"|class="pl-step pl-higher"/);
  });

  it("says of each stop whether he chooses, and how often each rarity comes", () => {
    const stop = (name: string): string => words(new RegExp(`<article class="pl-stop"[^>]*><h2>(?:(?!</h2>).)*${name}</h2>[\\s\\S]*?</article>`).exec(html)![0]);
    expect(stop("Fight")).toContain("You choose 1 of 2 cards");
    expect(stop("Fight")).toContain("Common 75%");
    expect(stop("Hard fight")).toContain("At random 1 charm");
  });

  it("says of a stop that is another of a kind only what it gives beside that one, and all of it where it lacks a thing of that one's", () => {
    const [fight, hard] = plan.stops as [Stop, Stop];
    const gift = { how: "given" as const, draws: [{ pool: "charms" }], acts: [1] };
    const withFirst = (first: Partial<Stop>, ways = plan.acts[0]!.ways): RunPlan => ({
      ...plan,
      stops: [{ ...fight, id: "first", name: "First fight", like: "fight", ...first }, ...plan.stops],
      acts: plan.acts.map((a) => ({ ...a, rows: [{ first: 1 }, ...a.rows!.slice(1)], holds: { ...a.holds, first: count(1) }, ways: ways.map((w) => ({ ...w, stops: ["first", ...w.stops.slice(1)] })) })),
    });
    const stop = (p: RunPlan, name: string): string => words(new RegExp(`<article class="pl-stop"[^>]*><h2>(?:(?!</h2>).)*>${name}</h2>[\\s\\S]*?</article>`).exec(planPage(p))![0]);
    const more = withFirst({ offers: [...fight.offers!, gift] });
    expect(planFaults(more)).toEqual([]);
    expect(stop(more, "First fight").trim()).toBe(`First fight What any fight gives, and this: ${stop(plan, "Hard fight").replace(/^\s*Hard fight/, "").replace("1 charm", "1 charm in Act 1 only").trim()}`);
    expect(stop(more, "Fight")).toBe(stop(plan, "Fight"));
    expect(stop(withFirst({}), "First fight").trim()).toBe("First fight What any fight gives.");
    for (const less of [{ offers: [gift] }, { gives: ["Pays 12 gold."] }, { gives: [] }]) expect(stop(withFirst(less), "First fight"), JSON.stringify(less)).not.toContain("any fight");
    // Of two that bring a card alike one line says it, and each gift its own.
    const from = (p: RunPlan, id: string): readonly string[] => chances(p).get(id)!.from.map((x) => x.name);
    expect([from(more, "c:push"), from(more, "r:bell")]).toEqual([["Fight"], ["First fight", "Hard fight"]]);
    expect(from({ ...more, stops: more.stops.map((s) => ({ ...s, offers: s.id === "first" ? [gift] : s.offers! })) }, "r:bell")).toEqual(["First fight", hard.name]);
    expect(planFaults(withFirst({ like: "duel" }))).toEqual(["First fight is like a duel, which is no other stop of the plan"]);
  });

  it("says what does not come again, and in a shop nothing of what he left", () => {
    const pools = { ...plan.pools, charms: { ...plan.pools["charms"]!, leaves: "left" as const } };
    const shop: Stop = { id: "shop", name: "Shop", as: "shop", offers: [{ how: "buy", draws: [{ pool: "charms" }] }] };
    const page = words(planPage({ ...plan, pools, stops: [...plan.stops, shop] }, { back: { href: "index.html", name: "The wiki" } }));
    expect(words(html).split("One you have never comes again.")).toHaveLength(2);
    expect(page.split("One you have never comes again, and one you left only when the others run out.")).toHaveLength(2);
    expect(page.split("One you have never comes again.")).toHaveLength(2);
  });

  // Regression (2026-12-22, Only Skating): a hard fight that stands under Act 1 alone gave a part "in Acts 2, 3 and 4 only".
  it("speaks of a stop's offers in the acts it stands in, and calls an act it never stands in a fault", () => {
    const [act] = plan.acts;
    const fight = { how: "choose" as const, draws: [{ pool: "cards" }], improved: [0, 0.25, 0.5] };
    const { hard: _, ...holds } = act!.holds;
    const acts = [act!, { ...act!, name: "Act 2" }, { ...act!, name: "Act 3", rows: [{ fight: 1 }], holds, ways: [{ name: "The usual way", stops: ["fight"] }] }];
    const of = (on: { readonly hard?: readonly number[]; readonly fight?: readonly number[] }): RunPlan => ({
      ...plan,
      acts,
      stops: plan.stops.map((s) => (s.id === "hard" ? { ...s, offers: s.offers!.map((o) => ({ ...o, ...(on.hard === undefined ? {} : { acts: on.hard }) })) } : s.id === "fight" ? { ...s, offers: [{ ...fight, ...(on.fight === undefined ? {} : { acts: on.fight }) }] } : s)),
    });
    expect(planFaults(of({ hard: [1], fight: [2, 3] }))).toEqual([]);
    expect(planFaults(of({ hard: [2, 3] }))).toEqual(["Hard fight offers something in act 3, where it never stands"]);
    const upgraded = (on?: readonly number[]): string | undefined => /Comes upgraded: ([^.]*)\./.exec(words(planPage(of({ ...(on === undefined ? {} : { fight: on }) }))))?.[1];
    expect([upgraded(), upgraded([1, 3]), upgraded([1])]).toEqual(["Act 2 25%, Act 3 50%", "Act 3 50%", undefined]);
  });

  // A game's lead (2026-12-23): "For sale 1 card" said neither the price nor how rare it was and named all ten of its pool
  // where one rarity comes, and the page called refitted cards upgraded, act by act though it was always so.
  it("says of what a stop's own foes sell its price and rarity, and names only what may come; and of what always comes better so in the game's word", () => {
    const [act] = plan.acts, sold = { how: "buy" as const, draws: [{ pool: "cards", odds: { common: 0, rare: 100 } }] };
    const of = (offer: Offer, more: Partial<RunPlan> = {}): string => words(planPage({ ...plan, ...more, acts: [{ ...act!, who: { event: [{ name: "A raft", chance: 1, offers: [offer] }] } }] }));
    expect(of({ ...sold, price: { rare: "40 gold" } })).toMatch(/A raft Act 1, 100% For sale 1 card, rare, for 40 gold: Heave (?!,)/);
    expect(of({ how: "buy", draws: [{ pool: "cards", odds: { common: 60, rare: 40 } }], price: { common: "20", rare: "40" } })).toContain("For sale 1 card, common 20, rare 40: Push , Heave");
    const opens = (improved: readonly number[], more: Partial<RunPlan> = {}): string => words(planPage({ ...plan, ...more, opens: [{ how: "choose", draws: [{ pool: "cards" }], improved }] }));
    expect(opens([1], { better: "refitted" })).toContain("Comes refitted.");
    expect(opens([0.4], { better: "refitted" })).toContain("Comes refitted: Act 1 40%.");
    expect(opens([1])).toContain("Comes upgraded.");
  });

  it("says first who the bosses are and who stands at a hard fight, in the fold of all who may stand there", () => {
    const [act] = plan.acts, one = (name: string) => [{ name, chance: 1 }];
    const page = planPage({ ...plan, stops: [...plan.stops, { id: "end", name: "Boss", as: "boss" }], acts: [{ ...act!, who: { fight: one("Rats"), hard: one("The Cook"), event: one("A raft"), end: one("The King") } }] });
    expect([...page.matchAll(/<dt><svg[^>]*>.*?<\/svg>([^<]*)<\/dt>/g)].map((m) => m[1])).toEqual(["Boss", "Hard fight", "Fight", "Unknown"]);
  });

  it("has a press in each row that picks the thing, but for one no stop offers and one the page keeps shut", () => {
    expect([...html.matchAll(/data-pick="([^"]*)"/g)].map((m) => m[1])).toEqual(["c:heave", "c:push", "r:bell"]);
  });

  it("says where the hard fights stand", () => expect(words(html)).toContain("2 hard fights between stops 2 and 3."));

  it("says beside a way what its stops pay in all, each act's own, and what it cannot say of them", () => {
    const [act] = plan.acts;
    const gold = (least: number, most: number) => [{ what: "gold", least, most }];
    const second = { ...act!, name: "Act 2", pays: { fight: gold(14, 24), hard: [...gold(30, 44), { what: "iron ore", least: 0, most: 6, but: true as const }] } };
    const paying: RunPlan = {
      ...plan,
      stops: plan.stops.map((s) => (s.id === "event" ? { ...s, mayPay: true } : s)),
      acts: [{ ...act!, pays: { fight: gold(12, 20), hard: gold(28, 40) } }, second],
    };
    expect(planFaults(paying)).toEqual([]);
    const usual = [["fight", "event", "hard"], ["fight", "hard@The Drowned King", "hard"]];
    expect(paidSays(paidAlong(paying, usual))).toBe("Pays 114 to 172 gold and up to 12 iron ore in all. Unknown stops can pay more, by what you do there. Some fights pay otherwise, each named under What each stop gives.");
    expect(paidSays(paidAlong(paying, [["event"], []]))).toBe("");
    // What a game can name is named in the same breath: the least a way pays read as the most (hyperdraft, 2026-12-23).
    // What it cannot is a sentence of its own: all in one had to be read twice (the Beast's text builder, 2026-12-24).
    const cells = { ...paying, stops: paying.stops.map((s) => (s.as === "fight" || s.as === "hard" ? { ...s, mayPay: "what the cells you shut pay" } : s)) };
    expect(planFaults(cells)).toEqual([]);
    expect(paidSays(paidAlong(cells, usual))).toBe("Pays 114 to 172 gold and up to 12 iron ore in all, not counting what the cells you shut pay. Unknown stops can pay more, by what you do there. Some fights pay otherwise, each named under What each stop gives.");
    expect(paidSays(paidAlong(cells, [["fight"], []]))).toBe("Pays 12 to 20 gold in all, not counting what the cells you shut pay.");
    expect(words(planPage(paying))).toContain("Pays 110 to 172 gold and up to 6 iron ore in all.");
    // A plan that puts no number on its stops says nothing of it.
    expect(html).not.toContain('class="pl-paid"');
    expect(planFaults({ ...paying, acts: [{ ...act!, pays: { shop: gold(1, 2), fight: gold(5, 2) } }] })).toEqual(["Act 1 says what a shop pays, which is no stop of the plan", "a fight of Act 1 pays 5 to 2 gold"]);
  });

  it("writes the usual way's chances in, for a browser that runs no script", () => {
    // Two fights, each with two cards: 1 - (1/4)^2 of a common one, 1 - (3/4)^2 of a rare one, twice; no card stands twice in one offer.
    const ends = (id: string): string => /data-end="0">([^<]*)</.exec(new RegExp(`data-id="${id}"[\\s\\S]*?</li>`).exec(html)![0])![1]!;
    expect(ends("c:push")).toBe("100%");
    expect(ends("c:heave")).toBe("100%");
    expect(ends("r:bell")).toBe("50%");
    expect(html).toContain("You start with four.");
  });

  it("says over a list how many of it a run meets by the end of each act, and how often at least one", () => {
    const fight = plan.stops.map((s) => (s.id === "fight" ? { ...s, offers: [{ how: "choose" as const, draws: [{ pool: "cards" }] }] } : s));
    const page = planPage({ ...plan, stops: fight });
    // One of the two at each of two fights, so each of them three times in four; the hands he starts with no stop offers.
    expect([...page.matchAll(/<div class="pl-met">[\s\S]*?<\/div>/g)].map((m) => words(m[0]))).toEqual([" End Yours to take, on average 1.5 At least one of them 100% "]);
    // Of the charms one alone stands open, whose own row says all there is to say.
    expect(page.indexOf('class="pl-met"')).toBeLessThan(page.indexOf('id="pl-l-card"'));
  });

  it("keeps a surprise behind a press that says so, and out of what the script reads", () => {
    for (const secret of ["The Drowned Crown", "You are king", "The Drowned King", "The bridge falls"]) {
      expect(words(open), secret).not.toContain(secret);
      expect(html, secret).toContain(secret);
    }
    const data = JSON.parse(/<script type="application\/json" id="pl-data">([\s\S]*?)<\/script>/.exec(html)![1]!) as RunPlan;
    expect(JSON.stringify(data)).not.toMatch(/Drowned|bridge|king/);
    // Its place in the pool stays, for the chances of the others that hang on it.
    expect(data.things.find((t) => t.id === "r:crown")).toMatchObject({ name: "", rarity: "common" });
  });

  // Regression (2026-12-22, a reader who planned a run from the page): "What stands behind Unknown" was nine names alone,
  // where every fight he could see had its chance and led to its page.
  it("gives those behind a press their chances and pages as it gives those in the open, each name once", () => {
    const [act] = plan.acts;
    const who = [{ name: "The Ferryman", chance: 0.25, page: "k:ferry" }, { name: "The Drowned King", chance: 0.75, page: "k:king" }];
    const shut = (all: typeof who): string => {
      const page = planPage({ ...plan, acts: [{ ...act!, hidden: [{ title: "Who stands at the end", lines: ["One of these:", ...all.map((w) => w.name)], who: all }] }] }, { href: (id) => (id === "k:king" ? "cases/king.html" : null) });
      expect(JSON.stringify(JSON.parse(/id="pl-data">([\s\S]*?)<\/script>/.exec(page)![1]!))).not.toMatch(/Ferryman|Drowned/);
      return /<details class="pl-shut"><summary>Who stands at the end[\s\S]*?<\/details>/.exec(page)![0];
    };
    const both = shut(who);
    expect(words(both)).toBe(" Who stands at the end One of these: The Drowned King 75% The Ferryman 25% ");
    expect(both).toContain('<a href="cases/king.html">The Drowned King</a>');
    // One alone stands there every time.
    expect(words(shut([{ ...who[1]!, chance: 1 }]))).toBe(" Who stands at the end One of these: The Drowned King ");
    // A chance left out is a fault of the plan, behind a press as before it.
    expect(planFaults({ ...plan, acts: [{ ...act!, hidden: [{ title: "Who stands at the end", lines: [], who: [who[0]!] }] }] })).toEqual([expect.stringContaining('the chances of "Who stands at the end" of Act 1 add up to 0.250, not 1')]);
  });

  // Regression (2026-12-22, hyperdraft's readers of Delve!): "Who may stand there" was names and chances alone.
  it("names the foes of each fight with their health beside its name and its chance, in the game's word for it", () => {
    const [act] = plan.acts;
    const rats = { name: "The Cellar", chance: 0.75, page: "k:cellar", foes: [{ foes: [{ name: "Rat", page: "e:rat", n: 2, health: "5" }] }, { when: "Once the room is clear", foes: [{ name: "Wolf", page: "e:wolf", health: "20", hard: "26" }] }] };
    const king = { name: "The King", chance: 0.25, page: "k:king", foes: [{ foes: [{ name: "The King", page: "e:king", health: "123", hard: "136" }] }], says: ["Won, it gives his horn."] };
    const href = (id: string): string | null => (id === "e:rat" ? "enemies/rat.html" : null);
    const page = planPage({ ...plan, health: "nerve", acts: [{ ...act!, who: { fight: [king, rats] } }] }, { href });
    const crew = /<details class="pl-who[\s\S]*?<\/details>/.exec(page)![0];
    expect(words(crew)).toBe(" Who may stand there, and their nerve Fight The Cellar 75% Rat ×2 (5 each). Once the room is clear: Wolf (20, on Hard 26). The King 25% 123 nerve, on Hard 136. Won, it gives his horn. ");
    expect(crew).toContain('<a href="enemies/rat.html">Rat</a>');
    // The script's own copy of the plan has no use for them.
    expect(/id="pl-data">([\s\S]*?)<\/script>/.exec(page)![1]).not.toMatch(/Wolf|"foes"|horn/);
    // A game whose plan says nothing of its foes keeps the names and the chances alone.
    expect(words(planPage({ ...plan, acts: [{ ...act!, who: { fight: [{ name: "The Cellar", chance: 1 }] } }] }))).toContain(" Who may stand there Fight The Cellar ");
  });

  // Regression (2026-12-22): a card only the trader sells read 0% in every act, and why ("and buys nothing") stood under a
  // list seventeen screens long.
  it("gives what is only ever sold by how often he sees it, and says so; and what its chances hang on before them", () => {
    const wares = { cards: { holds: [{ id: "c:push" }] }, extra: { holds: [{ id: "c:heave" }] } };
    const fights = plan.stops.map((s) => (s.id === "fight" ? { ...s, offers: [{ how: "choose" as const, draws: [{ pool: "cards" }] }] } : s.id === "event" ? { ...s, name: "Shop", as: "shop" as const, hidden: [], offers: [{ how: "buy" as const, draws: [{ pool: "cards" }, { pool: "extra" }] }] } : s));
    const [act] = plan.acts;
    const sold: RunPlan = { ...plan, pools: { ...plan.pools, ...wares }, stops: fights, acts: [{ ...act!, rows: [{ event: 1 }, { event: 1 }, { hard: 1 }], ways: [{ name: "The usual way", stops: ["event", "event", "hard"] }], hidden: [] }] };
    expect(planFaults(sold)).toEqual([]);
    const page = planPage(sold);
    const row = (id: string): string => new RegExp(`<li class="pl-row"[^>]* data-id="${id}"[\\s\\S]*?</li>`).exec(page)![0];
    expect(row("c:heave")).toMatch(/^<li[^>]* data-sale/);
    expect(words(row("c:heave"))).toContain("For sale only. Seen: End 100%");
    // One a fight gives too is no such thing, though this way passes no fight.
    expect(row("c:push")).not.toMatch(/data-sale|For sale only/);
    expect(words(row("c:push"))).toContain("End 0%");
    expect(page.indexOf("and buys nothing")).toBeGreaterThan(0);
    expect(page.indexOf("and buys nothing")).toBeLessThan(page.indexOf('class="pl-view"'));
  });

  // Regression (2026-12-23, over a slow line): the strip stood empty and the page answered nothing for seven seconds,
  // while its script, after the last of the lists, worked out again what the build had written.
  it("says at its head what the strip shows and what the way passes, before its script, and keeps the lists till after it", () => {
    const at = (what: string): number => (expect(html, what).toContain(what), html.indexOf(what));
    const head = html.slice(0, at('data-view="way"'));
    expect(words(/<b class="pl-picked">[^<]*<\/b>/.exec(head)![0])).toContain("Heave");
    expect(head).toMatch(/<small class="pl-only" hidden>/);
    const bars = [...head.matchAll(/<li tabindex="0"[^>]* data-as="(\w+)" aria-label="([^"]*)">/g)];
    expect(bars.map((b) => b[1])).toEqual(["fight", "fight", "hard"]);
    expect(bars[1]![2]).toBe(barSays(plan, usualRoute(plan), chances(plan).get("c:heave")!.along, 0, 1).join(". "));
    expect(bars[1]![2]).toMatch(/^Act 1, stop 2: Fight\. 100% yours to take by now/);
    expect(html).toContain('<p class="pl-sum">Fight 2 · Hard fight 1</p>');
    expect(['class="pl-sum"', 'id="pl-data"', "function start(", 'data-view="gives"', 'data-view="card"'].map(at)).toEqual(['class="pl-sum"', 'id="pl-data"', "function start(", 'data-view="gives"', 'data-view="card"'].map(at).sort((a, b) => a - b));
  });

  it("hands its script the usual way's chances, which read as those of the page do", () => {
    const { usual } = JSON.parse(/id="pl-data">([\s\S]*?)<\/script>/.exec(html)![1]!) as { usual: Usual };
    expect(Object.keys(usual.things).sort()).toEqual(["c:heave", "c:push", "r:bell"]);
    for (const [id, s] of Object.entries(usual.things)) {
      const both = (all: readonly { readonly free: number; readonly seen: number }[]): string[] => all.map((p) => `${said(p.free)} ${said(p.seen)}`);
      expect(both(got(s)), id).toEqual(both(chances(plan).get(id)!.along));
    }
    // A share a hair over what rounds up keeps to its side of it.
    const near = [{ free: 0.0945, seen: 0.09450000001 }, { free: 0.09449999999, seen: 0.5 }];
    expect(got(sent(near)).map((p) => [said(p.free), said(p.seen)])).toEqual(near.map((p) => [said(p.free), said(p.seen)]));
  });

  it("gives no advice", () => expect(words(html)).not.toMatch(/\b(?:good with|best|synerg|combo|tier|strong|recommend)/i));

  it("carries a script a browser can run as it stands", () => {
    const script = planScript();
    expect(script).not.toMatch(/^\s*(?:import|export)\b/m);
    // A page without the plan on it: the script finds nothing to do, and throws nothing.
    expect(() => runInNewContext(script, { document: { getElementById: () => null } })).not.toThrow();
  });
});

describe("the decks a game's hints tell of", () => {
  const aims = [
    { name: "Shove, with Heave", lines: ["Push first, <then> Heave."], things: ["c:heave", "c:hand", "r:bell", "r:crown"] },
    { name: "Noise", lines: ["Ring it."], things: ["r:bell"] },
  ];
  const page = planPage({ ...plan, aims });

  it("stand first on the page, in the hints' words and with what each is built on, and nothing is picked before he does", () => {
    expect(planFaults({ ...plan, aims })).toEqual([]);
    expect([...page.matchAll(/data-tab="(\w+)" aria-selected="(\w+)"/g)].map((m) => [m[1], m[2]])).toEqual([["aims", "true"], ["way", "false"], ["gives", "false"], ["card", "false"], ["relic", "false"]]);
    expect(page).toContain('id="plan" data-on="aims" data-picked="0"');
    expect(page).toMatch(/<b class="pl-picked"><\/b>[\s\S]*<div class="pl-bars"><\/div>/);
    const decks = [...page.matchAll(/<article class="pl-aim">([\s\S]*?)<\/article>/g)].map((m) => words(m[1]!).trim());
    // The crown is a surprise of the story's, and no deck gives it away.
    expect(decks).toEqual(["Shove, with Heave Push first, &lt;then&gt; Heave. Cards Heave , Bare Hands Charms Bell", "Noise Ring it. Charms Bell"]);
    expect(page.indexOf('data-view="aims"')).toBeLessThan(page.indexOf("function start("));
    expect(words(page)).not.toContain("No advice");
  });

  it("are absent for a game whose hints tell of none, whose page starts on the map as it did", () => {
    expect(html).toContain('id="plan" data-on="way" data-picked="1"');
    expect(html).not.toMatch(/data-tab="aims"|<article class="pl-aim"/);
    expect(words(html)).toContain("No advice");
  });

  it("are said to be wrong where one names what the plan does not have", () => {
    expect(planFaults({ ...plan, aims: [{ ...aims[1]!, things: ["r:bell", "r:gong"] }] })).toEqual(['the deck "Noise" is built on r:gong, which is no thing of the plan']);
  });

  it("are counted together by a bar: how many of them he has met on average, and how many of those here", () => {
    const way = usualRoute(plan), says = (n: number): readonly string[] => barSays(plan, way, [{ free: 0, seen: 0 }, { free: 0.1, seen: 0.1 }, { free: 0.3, seen: 0.5 }], 0, 1, n);
    expect(says(1).slice(1)).toEqual(["30% yours to take by now, 20% of it here", "50% seen, shops counted"]);
    expect(says(4).slice(1)).toEqual(["On average 1.2 of 4 yours to take by now, 0.8 of them here", "2 of 4 seen, shops counted"]);
  });
});

describe("the chances worked out beside the page", () => {
  type Told = { onmessage: ((e: { data: unknown }) => void) | null };

  it("are those the page was written with, from the same script run in a worker, where there is no page", () => {
    const back: unknown[] = [], self: Told & { postMessage: (x: unknown) => void } = { onmessage: null, postMessage: (x) => back.push(x) };
    runInNewContext(planScript(), { self });
    self.onmessage!({ data: JSON.stringify(plan) });
    for (const id of ["c:push", "c:heave", "r:bell"]) self.onmessage!({ data: { of: [id], way: usualRoute(plan) } });
    const own = ["c:push", "c:heave", "r:bell"].map((id) => chances(plan).get(id)!.along.map(({ free, seen }) => ({ free, seen })));
    expect(JSON.parse(JSON.stringify(back))).toEqual(own);
  });

  // Regression (2026-12-24, Delve!): each press on the map had every chance there is worked out, on the page itself, which
  // moved by jerks for 14 to 23 seconds; a second press meanwhile waited behind the first one's.
  it("are asked for one at a time, and what he has gone on from is never begun", () => {
    const asked: unknown[] = [];
    let worker: Told | null = null;
    vi.stubGlobal("Worker", class implements Told { onmessage = null; constructor() { worker = this; } postMessage(x: unknown): void { asked.push(x); } });
    const job = (id: string): Job => ({ of: [id], way: [] }), [first, second, later] = [job("a"), job("b"), job("c")] as const;
    let wants: readonly Job[] = [first, second];
    const done: Job[] = [], wake = beside("the script", "the plan", () => wants[0] ?? null, (of) => { done.push(of); wants = wants.filter((j) => j !== of); });
    wake();
    wake();
    expect(asked).toEqual(["the plan", first]);
    wants = [later];
    wake();
    worker!.onmessage!({ data: [] });
    expect([asked.slice(2), done]).toEqual([[later], [first]]);
    worker!.onmessage!({ data: [] });
    expect([asked.length, done]).toEqual([3, [first, later]]);
    vi.unstubAllGlobals();
  });
});

describe("what changed from one step to the next", () => {
  const as = (kind: string, from: string, to: string): string[] => changed(from, to).filter((x) => x.as === kind).map((x) => x.text.trim());
  it("says once what every act says alike, and under an act what it alone says", () => {
    const act = (name: string, where: readonly string[]) => ({ ...plan.acts[0]!, name, where });
    const said = (acts: RunPlan["acts"]): string => words(planPage({ ...plan, acts }).replace(/<script[\s\S]*?<\/script>/g, " "));
    const three = said([act("Act 1: The Low Country", ["No two shops running.", "A bridge."]), act("Act 2: The Hills", ["No two shops running."]), act("Act 3: The Top", [])]);
    expect(three.match(/No two shops running\./g)).toHaveLength(1);
    expect(three).toContain("In Acts 1 and 2 No two shops running.");
    expect(three.indexOf("A bridge.")).toBeGreaterThan(three.indexOf("Act 1: The Low Country"));
    expect(said([act("Act 1", ["A bridge."]), act("Act 2", ["A bridge."])])).toContain("In every act A bridge.");
    expect(said([act("Act 1", ["A bridge."])])).not.toContain("In every act");
  });

  it("names the acts an offer comes in as a reader would", () => {
    const stops = plan.stops.map((x) => (x.id === "hard" ? { ...x, offers: [{ ...x.offers![0]!, acts: [1, 2, 3] }] } : x));
    const acts = [1, 2, 3, 4].map((n) => ({ ...plan.acts[0]!, name: `Act ${n}: Somewhere` }));
    expect(words(planPage({ ...plan, stops, acts }))).toContain("1 charm in Acts 1, 2 and 3 only");
  });

  it("marks a changed phrase without the space beside it", () => {
    expect(html).not.toMatch(/<mark>\s|\s<\/mark>/);
  });

  it("marks a word that took another's place, and says a word gone only where nothing took its place", () => {
    expect(as("new", "Deal 5 damage. Draw a card.", "Deal 8 damage. Draw a card.")).toEqual(["8"]);
    expect(as("gone", "Deal 5 damage. Draw a card.", "Deal 8 damage. Draw a card.")).toEqual([]);
    expect(as("gone", "Deal 5 damage. Exhaust.", "Deal 5 damage.")).toEqual(["Exhaust."]);
  });
  it("marks one phrase as one piece, whatever words it took the place of", () => {
    expect(as("new", "2 damage to a foe. If that sinks it, drop 1 more food.", "2 damage to a foe, and 1 more for each trick you played before it this turn.")).toEqual([", and 1 more for each trick you played before it this turn"]);
  });
  // Regression (hyperdraft, 2026-12-23, from a run planned out of the Beast's page): "by a third of its" into "by half its"
  // took the space for a word gone, and the page read "by halfits own nerve".
  it("leaves the new words whole, and every space between them", () => {
    const says = [
      "Deal 5 damage. Draw a card.",
      "Deal 8 damage twice, then draw 2 cards.",
      "It frightens every loose thing by a third of its own nerve. Used up.",
      "It frightens every loose thing by half its own nerve.",
      "Gain 6 Block, and draw a card.",
      "Gain 6 Block draw a card.",
      "Draw a card and gain 6 Block, and 2 more for each card used up this fight.",
      "",
    ];
    for (const from of says) for (const to of says) expect(changed(from, to).filter((x) => x.as !== "gone").map((x) => x.text).join(""), `${from} > ${to}`).toBe(to);
    expect(as("new", says[2]!, says[3]!)).toEqual(["half"]);
    expect(as("gone", says[2]!, says[3]!)).toEqual(["Used up."]);
  });
});

/** The least a chance's number stands out from its cell, over every chance, by the shares the stylesheet gives. */
function leastRead(look: PlanLook): number {
  const c = (h: string): number[] => [1, 3, 5].map((i) => Number.parseInt(h.slice(i, i + 2), 16));
  const [low, deep] = [/\n\.pl-cell \{[^}]*?--pl-bar\) calc\((\d+)% \+ var\(--p, 0\) \* (\d+)%\)/, /\n\.pl \.pl-cell\.deep \{[^}]*?--pl-bar\) calc\((\d+)% \+ var\(--p, 0\) \* (\d+)%\)/].map((r) => r.exec(PLAN_CSS)!.slice(1).map(Number));
  return Math.min(...Array.from({ length: 101 }, (_, i) => {
    const p = i / 100, [from, by] = p > DEEP ? deep! : low!, k = (from! + by! * p) / 100;
    const ground = `#${c(look.panel!).map((v, j) => Math.round(v + (c(look.bar!)[j]! - v) * k).toString(16).padStart(2, "0")).join("")}`;
    return contrast(ground, p > DEEP ? look.paper! : look.ink!);
  }));
}

describe("the page in a game's own colours", () => {
  const skin = (ink: string, paper: string, enemy: string, focus: string) => ({ tokens: { ink, paper, line: "#888888", focus, hot: { fill: focus }, plate: { health: { enemy } } }, fonts: { faces: { display: "Head", body: "Body" } } });
  it.each([
    ["dark, its foes in a red too dark to read", skin("#171b25", "#f1ebd8", "#5a1f2a", "#7cdcbc")],
    ["dark, one colour for foes and for what he touches", skin("#3f2955", "#f2ebdb", "#f2d03c", "#f2d03c")],
    ["light", skin("#fffdf4", "#22104a", "#ffb3c1", "#ffe9a0")],
  ])("can be read: %s", (_, s) => {
    const look = lookOf(s);
    expect(contrast(look.hard!, look.paper!)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(look.soft!, look.paper!)).toBeGreaterThanOrEqual(4.5);
    expect(leastRead(look)).toBeGreaterThanOrEqual(4.5);
  });
  // Regression (2026-12-22): a cell took more of the bar's colour the higher its chance, through the middle where neither
  // ink nor paper can be read. On Harrow's page 55 to 80 in a hundred stood at 2.2 to 3.3.
  it("can be read in the wiki's own colours too", () => {
    const own = Object.fromEntries([...PLAN_CSS.slice(0, PLAN_CSS.indexOf("}")).matchAll(/--pl-(\w+): (#\w{6})/g)].map((m) => [m[1]!, m[2]!]));
    expect(leastRead(own)).toBeGreaterThanOrEqual(4.5);
  });
});

describe("the page's letters and corners", () => {
  /** Each selector of a sheet's rules with a size of letters, and that size. */
  const sizes = (css: string): readonly (readonly [string, number])[] =>
    [...css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([^{}]+)\{([^{}]*)\}/g)].flatMap(([, of, rule]) => {
      const px = /font(?:-size)?:[^;]*?(\d+(?:\.\d+)?)px/.exec(rule!);
      return px === null ? [] : of!.split(/,(?![^(]*\))/).map((s) => [s.trim(), Number(px[1])] as const);
    });
  // Asked for of every game's words on 2026-12-23: the desk's page wrote its grid, its presses and its notes at 12 to 15 px.
  it("writes nothing on a desk under 16 px, whatever a phone's size of it is", () => {
    const desk = new Map(sizes(/@media \(min-width: 641px\)[^{]*\{([\s\S]*?)\n\}/.exec(PLAN_CSS)![1]!));
    const base = sizes(PLAN_CSS.slice(0, PLAN_CSS.indexOf("@media")));
    expect(base.length).toBeGreaterThan(40);
    expect(base.filter(([of, px]) => (desk.get(of) ?? px) < 16)).toEqual([]);
  });

  it("rounds its presses as far as the game says, and what holds lines or pictures no farther than looks well", () => {
    expect(planPage(plan, { look: { round: "999px" } })).toContain("--pl-round:999px");
    const rounded = [...PLAN_CSS.matchAll(/\n(\.pl-[^{]*)\{[^}]*border-radius: ([^;]*var\(--pl-round\)[^;]*);/g)].map((m) => [m[1]!.trim(), m[2]!]);
    expect(rounded.filter(([, r]) => r === "var(--pl-round)").map(([of]) => of)).toEqual([".pl-chip", ".pl-press", ".pl-type", ".pl-find input, .pl-find select"]);
    expect(rounded.length).toBeGreaterThan(6);
  });
});

describe("the page beside a built game", () => {
  it("is written in the letters the game's own page brings, and in none of its own where that page brings none", async () => {
    const root = mkdtempSync(join(tmpdir(), "plan-"));
    const face = '@font-face{font-family:"A Face";src:url("./assets/a-1.woff2") format("woff2");font-display:swap;font-weight:400}';
    const skin = { tokens: { ink: "#111111", paper: "#eeeeee", line: "#888888", focus: "#33aa88", hot: { fill: "#cc3333" }, plate: { health: {} } }, fonts: { faces: { display: '"A Face", serif', body: '"A Face", serif' } } };
    try {
      mkdirSync(join(root, "yard/games/toy/wiki"), { recursive: true });
      writeFileSync(join(root, "yard/games/toy/wiki/plan.ts"), `export const plan = ${JSON.stringify(plan)};\nexport const css = ".toy{}";\n`);
      const said: string[] = [];
      const written = async (page: string): Promise<string> => {
        const dist = mkdtempSync(join(root, "dist-"));
        writeFileSync(join(dist, "index.html"), page);
        return readFileSync((await writePlanPage({ root, id: "toy", title: "Toy" } as unknown as Manifest, dist, skin, (line) => said.push(line)))!, "utf8");
      };
      const html = await written(`<html><head><style>${face}\n${face.replace("400", "700")}</style></head></html>`);
      expect(html).toContain('--pl-head:"A Face", serif');
      expect(html.match(/@font-face/g)).toHaveLength(2);
      expect(html).toContain(face);
      expect(html).toContain(".toy{}");
      expect(await written("<html></html>")).not.toContain("@font-face");
      expect(said).toEqual([]);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("has the decks of the game's hints on it, by the ids the hints name them by", async () => {
    const root = mkdtempSync(join(tmpdir(), "plan-"));
    try {
      mkdirSync(join(root, "yard/games/toy/wiki"), { recursive: true });
      writeFileSync(join(root, "yard/games/toy/wiki/plan.ts"), `export const plan = ${JSON.stringify(plan)};\n`);
      writeFileSync(join(root, "yard/games/toy/wiki/hints.ts"), `export const hints = ${JSON.stringify({ play: [], ways: [{ name: "Shove", lines: ["Look for [Heave]."], cards: ["heave"], relics: ["bell"] }], mistakes: [], helps: {} })};\n`);
      const { plan: got } = (await loadPlan({ root, id: "toy" } as unknown as Manifest))!;
      expect(got.aims).toEqual([{ name: "Shove", lines: ["Look for Heave."], things: ["c:heave", "r:bell"] }]);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("has the pictures it shows laid beside it, and names one the art run lacks without failing", async () => {
    const root = mkdtempSync(join(tmpdir(), "plan-"));
    try {
      mkdirSync(join(root, "yard/games/toy/wiki"), { recursive: true });
      const [first, second, ...rest] = plan.things;
      const pictured = { ...plan, things: [{ ...first!, picture: "art/card.first.webp" }, { ...second!, picture: "art/card.none.webp" }, ...rest] };
      writeFileSync(join(root, "yard/games/toy/wiki/plan.ts"), `export const plan = ${JSON.stringify(pictured)};\n`);
      mkdirSync(join(root, "run/final/inked"), { recursive: true });
      const picture = Buffer.concat([Buffer.from("RIFF"), Buffer.alloc(4), Buffer.from("WEBP"), Buffer.alloc(48)]);
      writeFileSync(join(root, "run/final/inked/card.first.webp"), picture);
      const dist = mkdtempSync(join(root, "dist-"));
      const toy = { root, id: "toy", title: "Toy", art: { run: "run", style: "inked" } } as unknown as Manifest;
      expect(readFileSync((await writePlanPage(toy, dist, null))!, "utf8")).toContain('src="wiki/art/card.first.webp"');
      expect(readFileSync(join(dist, "wiki/art/card.first.webp"))).toEqual(picture);
      expect(existsSync(join(dist, "wiki/art/card.none.webp"))).toBe(false);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
