// The wiki: every thing in the game has a page, no page leads nowhere or gives away what comes later, its odds are what
// the rules deal, and the answers it gives are what the rules do.

import type { State } from "../fight/types.ts";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { book, run, tongue } from "../content/index.ts";
import { PARTS } from "../content/cards.ts";
import { KINDS } from "../content/foes.ts";
import { RESTS, rests } from "../content/parts/found.ts";
import { die, loose } from "../rules/dice.ts";
import { drawChart, gentle } from "../rules/chart.ts";
import { hitsIn, hullIn, meetingOf, rulesOf } from "../rules/reckon.ts";
import type { CardInDeck, CardOffer, Place, RunState, StopKind } from "../rules/types.ts";
import type { Made, Route, Step } from "../wiki/odds.ts";
import { EXACT_ARMS, EXACT_FOES, EXACT_PARTS, EXACT_PEOPLE } from "../wiki/exact.ts";
import { anySignal, buried, layGraveyard, layLifeboat, layPort, layWrecks, show, shownAt, sold, somebody } from "../rules/stock.ts";
import { BESIDE, LATE, lockedIn, poolOf, reckon, roll, turnsOf } from "../wiki/odds.ts";
import { FORMER, formerNow } from "../wiki/former.ts";
import { BEGIN_RULES, entries, PART_IDS, RULE_LIST, STOPS, carriersOf, entryAt, groupsWith, holdsBack, leadsTo, linesOf, lookUp, onlyWith } from "../wiki/pages.ts";
import type { Door } from "../fight/door.ts";
import { RULES as LAW } from "../fight/engine.ts";
import { EXAMPLE, RIBS } from "../wiki/fight.ts";
import { nameOf as inFight } from "../fight/words.ts";
import { RULED_ARMS, RULED_PARTS, RULED_PEOPLE } from "../wiki/rulings.ts";
import { NEVER } from "../wiki/shape.ts";
import { SIGNED, signsOf } from "../wiki/signs.ts";
import { hersOf } from "../wiki/hers.ts";
import { NEW_TALES } from "../story/signals-2.ts";
import { outcomesOf, rootOf, toldAt } from "../wiki/signals.ts";
import { SIEGE } from "../rules/siege.ts";
import { ACT_NAMES, actsOf, elsewhere, exactOf, homeOf, nameOf, sheetOf, signalName, taleOf } from "../wiki/source.ts";
import { USUAL } from "../wiki/usual.ts";
import { buildHandbook } from "../wiki/build.ts";
import { trip, waterOf } from "../wiki/waters.ts";
import { ARMS_SHOWN, CITY, FOLLOWS_SAY, PARTS_SAY, PEOPLE_SAY, QUESTIONS, SHIPS_SAY, percents } from "../wiki/words.ts";
import { begin, press as play, quick } from "./quick.ts";
import { K, ask, board, end, events, night, press, allowed } from "./board.ts";

const at = (id: string) => entryAt(id)!;
const START = run.newRun({ seed: 1, difficulty: "hard" });

describe("the signs of a page, which the question mark opens", () => {
  it.each(SIGNED)("on %s each say something in two to six words, and lead to a page that is there", (page) => {
    const { page: own, bar } = signsOf(page);
    for (const { id, to, says } of [...own, ...bar]) {
      expect(says.split(" ").length, `${id}: "${says}"`).toBeGreaterThanOrEqual(2);
      expect(says.split(" ").length, `${id}: "${says}"`).toBeLessThanOrEqual(6);
      if (to !== null) expect(entryAt(to), `${id} leads to ${to}`).toBeDefined();
    }
  });
});

/** What blows have done to her from the one to the other: blood taken at once, and wounds that are open. */
const harm = (was: State, is: State): number => { const open = (s: State): number => s.wounds.reduce((n, w) => n + w.n, 0); return was.blood - is.blood + open(is) - open(was); };

describe("the wiki", () => {
  it("has a page for every part, person, arm, ship, stop and signal, and says of each what the game says", () => {
    for (const id of PART_IDS) for (const way of tongue.more(id) ? ([null, "own", "metal"] as const) : [null]) expect(at(`c:${id}`).text, id).toContain(tongue.card(id, way).text);
    for (const id of Object.keys(book.people)) expect(at(`r:${id}`).text, id).toContain(tongue.personWords(id));
    for (const id of Object.keys(book.arms)) if (id !== "plain") expect(at(`a:${id}`).text, id).toContain(tongue.personWords(id));
    for (const id of Object.keys(book.foes)) expect(at(`e:${id}`).title, id).not.toBe(id);
    for (const k of STOPS) expect(linesOf[k].length, k).toBeGreaterThan(0);
    expect(new Set(entries().map((e) => e.id)).size).toBe(entries().length);
    for (const e of entries()) {
      expect(`${e.title} ${e.text}`, e.id).not.toMatch(/undefined|NaN|\[object|[{}]/);
      for (const to of leadsTo(e.text, e.id)) expect(entryAt(to), `${e.id} leads to ${to}`).toBeDefined();
    }
  });

  it("says of a part that rests that it does not come, and names no ship for it", () => {
    const met = reckon(book, ACT_NAMES.map(() => (["fight", "hard", "port", "graveyard", "signal"] as const).map((kind) => ({ kind }))), { held: 1, containers: 9 });
    for (const id of RESTS) {
      expect(at(`c:${id}`).text, id).toContain(PARTS_SAY.rests);
      expect(carriersOf(id), id).toEqual([]);
      expect(met.get(id)?.seen.at(-1), id).toBe(0);
    }
    for (const id of PART_IDS) if (!rests(id)) expect(at(`c:${id}`).text, id).not.toContain(PARTS_SAY.rests);
  });

  it("shows each ship on both difficulties", () => {
    for (const id of Object.keys(book.foes)) {
      const s = sheetOf(id);
      expect(s.hull * s.pull, id).toBeGreaterThan(0);
      for (const r of s.rounds) for (const m of r.moves) for (const d of ["hard", "regular"] as const) expect(m.words[d], id).not.toMatch(/^$|undefined|NaN|[{}]/);
      expect(s.rounds.length, id).toBeGreaterThan(0);
    }
  });

  it("keeps the last ship, whoever stands only beside it, and every signal behind a press, and no other ship", () => {
    const bosses = Object.keys(book.foes).filter((id) => holdsBack(id) !== null), last = bosses.filter((id) => holdsBack(id) === "all");
    for (const [g, { act, foes }] of Object.entries(book.groups)) if (act < book.numbers.acts) for (const id of foes) expect(holdsBack(id), g).toBeNull();
    expect(last.map((id) => book.groups[Object.keys(book.groups).find((g) => book.groups[g]?.foes[0] === id) ?? ""]?.act)).toEqual(last.map(() => book.numbers.acts));
    expect(last.length).toBeGreaterThan(1);
    for (const id of bosses) {
      const s = sheetOf(id), { title, short, text } = at(`e:${id}`), open = `${title} ${short} ${text}`;
      for (const line of [s.rule, ...s.always, ...s.rounds.flatMap((r) => r.moves.map((m) => m.words.hard))]) expect(open, id).not.toContain(line);
      if (!last.includes(id)) continue;
      for (const line of [nameOf(id), ...(KINDS[id]?.tally === true ? [] : [String(s.hull)])]) for (const e of entries()) expect(`${e.title} ${e.short} ${e.text}`, `${e.id}: ${line}`).not.toContain(line);
      expect(lookUp(nameOf(id))[0]?.id).toBe(`e:${id}`);
      expect(lookUp("guns").map((e) => e.id)).not.toContain(`e:${id}`);
    }
    for (const [id, s] of Object.entries(book.signals)) {
      const { title, short, text } = at(`u:${id}`), tale = taleOf(id);
      for (const line of [tale.says, ...s.choices.flatMap((c) => [tale.choices[c.id] ?? "", tongue.words(c.price), tongue.words(c.gain)])]) if (line !== "" && line !== title) expect(`${short} ${text}`, id).not.toContain(line);
    }
  });

  it("gives no order in a ship's line", () => {
    for (const id of Object.keys(book.foes)) for (const line of sheetOf(id).rule.split(/(?<=[.:])\s+/)) expect(line, id).not.toMatch(/^(Hit|Put|Throw|Take|Catch|Grab|Hold|Keep|Break|Let|Use|Kill)\b|\bfirst\.$/);
  });

  it("says which arms each boss always shows, as a run shows them", () => {
    for (const act of [1, 2]) for (const seed of [1, 2, 3]) {
      const s = begin(seed), boss = s.chart.stops.find((x) => x.kind === "boss")?.id;
      const won = play({ ...s, act, been: s.chart.stops.filter((x) => x.kind !== "boss").map((x) => x.id) }, `go:${boss}`, "f:slip");
      const shown = won.asks.flatMap((a) => (a.ask === "arm" ? a.kinds : []));
      const kinds = Object.keys(book.arms).filter((id) => book.arms[id]?.boss === act);
      expect([...shown].sort(), `act ${act}`).toEqual([...kinds].sort());
      expect(PEOPLE_SAY.armsOf(ACT_NAMES[act - 1] ?? "", kinds.map(nameOf), ARMS_SHOWN)).toMatch(/always shows/);
    }
  });

  it("calls the ribs what the fight calls them", () => {
    const s = board({ hand: [] });
    RIBS.forEach((rib, i) => expect(inFight(K, s, `r${i}`)).toBe(rib));
  });

  it("says the siege adds to a ship's numbers where it does, and nowhere else", () => {
    const sum = (id: string, turn: number, lights: number) => board({ hand: [], foes: [id], turn, lights }).foes[0]?.acts.reduce((n, a) => n + (a.n ?? 0), 0) ?? 0;
    for (const id of Object.keys(book.foes)) expect([1, 2, 3, 4, 5, 6].some((turn) => sum(id, turn, 0) > sum(id, turn, 40)), id).toBe(sheetOf(id).fires !== null);
  });

  // The Ram's page said "Every turn: Shot for 40"; it comes in every three turns (2026-12-22).
  it("says of each turn what a ship fires on it, as the fight does", () => {
    const on = (when: string, turn: number): boolean => {
      const [a = 0, b = 0] = (when.match(/\d+/g) ?? []).map(Number);
      return when === "Every turn" || (when.startsWith("Turns") ? turn >= a && (turn - a) % (b - a) === 0 : when.startsWith("Turn ") && turn === a);
    };
    const after = (when: string, turn: number): boolean => (when === "Every turn after" ? turn > 1 : /^Every turn from/.test(when));
    const said = (words: string): string => [...words.matchAll(/(?:[Ss]trikes(?: (twice|\w+ times))? for|[Mm]issile of|(\w+) missiles of) (\d+)\b(?! next turn| in \d)/g)].map((m) => [m[0], m[1] ?? (m[2] === undefined ? undefined : `${m[2]} times`), m[3]]).flatMap(([, often, x]) => Array<string>(often === undefined ? 1 : often === "twice" ? 2 : ["three", "four", "five", "six"].indexOf(often.split(" ")[0] as string) + 3).fill(x as string)).sort().join();
    let held = 0;
    for (const id of Object.keys(book.foes)) for (const act of actsOf(id)) {
      const sheet = sheetOf(id, act);
      if (sheet.minds || sheet.fires?.how === "blast") continue;
      let s = board({ hand: [], foes: [id], blood: 9999, lights: 40, hits: hitsIn(book, act, "hard") });
      for (let turn = 1; turn <= 8 && s.over === null; turn++, s = end(s)) {
        const moves = sheet.rounds[0]?.moves ?? [], move = moves.find((m) => on(m.when, turn)) ?? moves.find((m) => after(m.when, turn));
        const does = (s.foes.find((f) => f.id === "f1")?.acts ?? []).filter((a) => (a.t === "shot" || a.t === "lob") && (a.in ?? 0) === 0).map((a) => String(a.n)).sort().join();
        expect(move, `${id}, turn ${turn}`).toBeDefined();
        expect(move?.words.hard.split(", or ").map(said), `${id}, turn ${turn}: ${move?.words.hard}`).toContain(does);
        for (const n of does.split(",").filter((x) => x !== "").map(Number)) expect(n >= (sheet.fires?.least ?? 0) && n <= (sheet.fires?.most ?? 0), `${id} fires ${n}`).toBe(true);
        held++;
      }
    }
    expect(held).toBeGreaterThan(200);
  });

  // From the second act on ships strike harder and have more hull (asked for so, 2026-12-23), and some are met in more than one.
  it("says a ship's numbers of the act it stands under, on its page those of the first, and there how much larger they are elsewhere", () => {
    const { strikes, hulls } = book.numbers, met = Object.keys(book.foes).filter((id) => actsOf(id).length > 1);
    expect(met.length).toBeGreaterThan(5);
    for (const id of Object.keys(book.foes)) expect(sheetOf(id), id).toEqual(sheetOf(id, actsOf(id)[0]));
    for (const id of met) {
      const here = sheetOf(id), later = actsOf(id).slice(1);
      expect(elsewhere(id).map((a) => a.act), id).toEqual(later.filter((a) => hulls[a - 1] !== hulls[homeOf(id) - 1] || (here.fires !== null && strikes[a - 1] !== strikes[homeOf(id) - 1])));
      for (const { act, harder, hull } of elsewhere(id)) {
        const there = sheetOf(id, act);
        expect(Math.abs((1 + hull) * here.hull - there.hull), `${id}, act ${act}`).toBeLessThanOrEqual(1);
        if (here.fires !== null && there.fires !== null) expect(Math.abs((1 + harder) * here.fires.most - there.fires.most), `${id}, act ${act}`).toBeLessThan(2);
      }
    }
    for (const id of Object.keys(book.foes)) for (const act of actsOf(id)) expect(board({ hand: [], foes: [id], hulls: hullIn(book, act) }).foes[0]?.hull, id).toBe(sheetOf(id, act).hull);
    // So she meets them, those at a way out too, and whoever stands beside them.
    for (const [id, x] of Object.entries(book.groups)) {
      const setup = { ...meetingOf(book, { ...START, act: x.act }, x.rank, id), seed: 1 };
      expect(setup.rules.foeHits, id).toBe(hitsIn(book, x.act, "hard"));
      for (const f of (book.door as Door).start(setup).foes) expect(f.max, `${id}: ${f.kind}`).toBe(sheetOf(f.kind, x.act).hull);
    }
    const said = RULE_LIST.find((r) => r.id === "siege")?.more.join(" ") ?? "";
    for (const [i, name] of ACT_NAMES.entries()) if (i > 0) for (const [what, x] of [["blow", strikes[i]!], ["hull", hulls[i]!]] as const) expect(new RegExp(`in ${name.replace("The", "the")} [^.]*every ${what} is ${Math.round((x - 1) * 100)}% larger`).test(said), `${name}, ${what}`).toBe(x !== 1);
  });

  // The Fireship's page said it goes off for 10; it grows until then, and goes off for 20 (2026-12-22).
  it("says how large a thing is that goes off, and when, as the fight does", () => {
    const fuses = Object.keys(book.foes).filter((id) => sheetOf(id).fires?.how === "blast");
    expect(fuses.length).toBeGreaterThan(0);
    for (const id of fuses) {
      let s = board({ hand: [], foes: [id], blood: 9999, hits: hitsIn(book, homeOf(id), "hard") }), turn = 1;
      while ((s.foes[0]?.acts[0]?.in ?? 0) > 0) { s = end(s); turn++; }
      const n = s.foes[0]?.acts[0]?.n ?? 0;
      expect(harm(s, end(s)), id).toBe(n);
      expect([sheetOf(id).fires?.least, sheetOf(id).fires?.most], id).toEqual([n, n]);
      expect(sheetOf(id).rounds[0]?.moves[0]?.words.hard, id).toContain(`for ${n} at the end of the ${["", "first", "second", "third", "fourth"][turn]} turn`);
    }
  });

  it("names every ship in the list of its act, and says of one that only comes with others with whom", () => {
    for (const id of Object.keys(book.foes)) if (!at(`e:${id}`).later) expect(groupsWith(id).length > 0 || onlyWith(id).length > 0, id).toBe(true);
    expect(onlyWith("porter")).toEqual(["properDistance"]);
    expect(onlyWith("cable")).toEqual(["properDistance"]);
    expect(onlyWith("picket")).toEqual([]);
  });

  it("gives examples that come out as they say", () => {
    const thrown = (hull: number) => { const s = board({ hand: ["palm"], foes: [{ hull }], things: [{ kind: "crate", n: LAW.crate, in: "a0" }] }); return press(s, `throw:${s.things[0]?.id}:f1`).foes.find((f) => f.id === "f1")?.hull; };
    expect([thrown(EXAMPLE), thrown(LAW.crate - 2) ?? 0]).toEqual([EXAMPLE - LAW.crate, 0]);
    expect(at("t:throw").text).toContain(`Thrown at a ship with ${EXAMPLE} hull, it leaves ${EXAMPLE - LAW.crate}. Thrown at one with ${LAW.crate - 2}, it breaks it.`);
    const s = board({ hand: ["palm", "palm"], foes: [{}], things: [{ kind: "crate", in: "a0" }], on: { a1: "f1" }, wounds: { 1: 3 } });
    expect([s.things[0]?.id ?? "", "f1", "w1", "a0"].map((id) => ask(s).thing(id) !== undefined)).toEqual([true, false, false, false]);
  });

  it("says of every beginning of a fight where it comes from", () => {
    for (const r of BEGIN_RULES) expect(r.more[0], r.name).toMatch(/at a signal (costs?|gives?) this\.$|in a graveyard gives this\.$/);
  });

  it("says that a ship caught as the turn is ended does nothing on it, whatever lets go, and that one caught later acts", () => {
    const shot = (rib: number, n: number) => [{ t: "shot", rib, n }], foe = { hull: 60, pull: 5, acts: shot(0, 9) };
    const by = (s: ReturnType<typeof board>, id = "f1"): readonly [boolean, number, boolean] => { const after = end(s); return [ask(s).caught(s.foes.find((f) => f.id === id)!), after.wounds[0]?.n ?? 0, ask(after).caught(after.foes.find((f) => f.id === id)!)]; };
    expect(by(board({ hand: ["palm:5", "goodBoots+own"], foes: [foe], on: { a0: "f1", a1: "a0" } })), "Good Boots").toEqual([true, 0, false]);
    expect(by(board({ hand: ["palm:5"], people: ["tam"], turn: 3, foes: [foe], on: { a0: "f1" } })), "Tam").toEqual([true, 0, false]);
    expect(by(press(board({ hand: ["sundayBest:5"], foes: [{ ...foe, pull: 9, acts: shot(1, 4) }, foe], on: { a0: "f2" } }), "put:f2:1"), "f2"), "Sunday Best").toEqual([true, 0, false]);
    expect(by(board({ hand: ["hug:4"], foes: [{ ...foe, pull: 6 }], on: { a0: "f1" } })), "Hug").toEqual([false, 9, true]);
  });

  it("says of a hand that is held, of containers that fly along and of a scrape what the fight does", () => {
    const grips = (hand: string[], on: Record<string, string>): number[] => { const f = ask(board({ hand, foes: [{}], on })); return f.s.arms.map((a) => f.power(a)); };
    expect(grips(["mother+own:4", "palm:3", "palm:3", "palm:3"], { a2: "f1", a1: "a2", a3: "a2" }), "held by two, and she holds nothing").toEqual([4, 3, 3 + PARTS["mother"]!.n["x"]! * (3 + 3), 3]);
    expect(grips(["mother+own:4", "palm:3"], { a0: "f1", a1: "a0" }), "herself").toEqual([4, 3]);
    expect([grips(["palm+own:3", "palm:3", "palm+metal:3"], { a0: "f1", a1: "f1", a2: "f1" }), grips(["palm+own:3", "palm+own:3", "greatArm:7"], { a0: "f1", a1: "f1", a2: "f1" })], "Palms").toEqual([[3, 3, 3], [5, 5, 7]]);
    const bled = (grip: number, at: string): number => { const t = board({ hand: [`palm:${grip}`], people: ["agnieszka"], foes: [{}], wounds: { 0: 5, 2: 3 }, on: { a0: at } }); return t.blood - night(t).blood; };
    expect([bled(6, "w0"), bled(1, "w0"), bled(1, "w2")], "Agnieszka: only what no hand is on").toEqual([3, 3, 5]);
    const each = Number(PARTS["secondBreakfast"]?.n["each"]), fed = (foes: { hull: number }[], on: Record<string, string>): number => night(board({ hand: ["secondBreakfast+own:3", "palm:1", "palm:9"], foes, on, blood: 40 })).blood - 40;
    expect(fed([{ hull: 3 }, { hull: 90 }], { a0: "f1", a1: "f1", a2: "f1" }) - fed([{ hull: 3 }, { hull: 90 }], { a0: "f1" }), "two more hands on it").toBe(2 * each);
    expect(fed([{ hull: 90 }], { a0: "f1", a1: "f1", a2: "f1" }), "it did not break").toBe(3);
    const post = board({ hand: ["letterbox", "letterbox"], foes: [{ acts: [{ t: "shot", rib: 1, n: 9 }] }], things: [{ kind: "shell", n: 5, rib: 2 }] }), air = post.things.find((x) => x.kind === "shell")?.id;
    const later = (first: string) => { const s = end(press(post, first, "drop:a0")); return ["a0", "a1"].filter((a) => allowed(s, `grab:${a}:xf1.0`)).length; };
    expect(later("grab:a0:xf1.0")).toBeLessThan(later(`grab:a0:${air}`));
    const onBack = (way: string, foes: { hull: number }[]): number[] => press(board({ hand: [`churchOrgan${way}`], foes, crates: 4 }), "grab:a0:c0", "end", "throw:c0:f1").things.filter((x) => x.kind === "crate").map((x) => x.n);
    const last = [{ hull: 2 * LAW.crate }], more = [...last, { hull: 100 }], all = [LAW.crate, LAW.crate, LAW.crate], stays = [{ hull: 100 }];
    expect([onBack("", last), onBack("", more), onBack("", stays), onBack("+own", stays)]).toEqual([all, all, [], all]);
    const lost = (on: Record<string, string>, foes: object[]): number => 60 - (press(board({ hand: ["bootScraper+metal:8", "palm:9"], foes: [...foes, { hull: 60, pull: 5 }], on }), "strike:a0:f1").foes.at(-1)?.hull ?? 0);
    // Ram Head: the one it hits is none of the others, caught or not; and it is asked of the first ship only.
    const harder = Number(PARTS["bootScraper"]?.n["more"]);
    expect([lost({}, []), lost({ a1: "f1" }, []), lost({ a1: "f2" }, [{ hull: 1 }])]).toEqual([8, 8, 8 + harder - 1]);
  });

  it("counts what she has in a run by the way it has grown", () => {
    const part = (id: string, way: CardInDeck["way"] = null, both?: true): CardInDeck => ({ uid: "", id, level: way === null ? 0 : 1, way, from: "start", ...(both ? { both } : {}) });
    const { parts, people, arms } = hersOf({ deck: [part("palm"), part("palm"), part("palm", "own"), part("palm", "metal", true), part("sling")], people: [{ id: "tam" }], arms: ["plain", "davit"] });
    expect(parts.get("palm")).toEqual({ all: 4, both: 1, null: 2, own: 2, metal: 1 });
    expect([parts.get("sling")?.all, parts.has("mother"), people.has("tam"), arms.has("davit")]).toEqual([1, false, true, true]);
    expect([...hersOf(START).parts.values()].reduce((n, x) => n + x.all, 0)).toBe(book.starter.length);
  });

  it("finds the last ship by its name, which the chart gives, and names it to nobody who looks for something else", () => {
    const last = Object.keys(book.foes).filter((f) => holdsBack(f) === "all");
    expect(last.length).toBeGreaterThan(0);
    for (const id of last) {
      for (const typed of [nameOf(id), nameOf(id).slice(0, 10)]) expect(lookUp(typed).find((e) => e.id === `e:${id}`), typed).toMatchObject({ title: nameOf(id), short: SHIPS_SAY.press });
      // Any of them can lie there, and all of them are called the same until one presses.
      expect(lookUp(at(`e:${id}`).title).slice(0, last.length).map((e) => e.id)).toContain(`e:${id}`);
      expect(at(`e:${id}`).title).not.toContain(nameOf(id));
    }
  });

  it("says how many of each part she sets out with, and links them, as one list", () => {
    const listed = [...(RULE_LIST.find((r) => r.id === "part")?.more[0] ?? "").matchAll(/([A-Z][^,:×]*) ×(\d+)/g)].map(([, name, n]) => [name, Number(n)]);
    expect(listed).toEqual([...new Set(book.starter)].map((id) => [nameOf(id), book.starter.filter((x) => x === id).length]));
    expect(leadsTo(at("t:part").text)).toEqual(expect.arrayContaining([...new Set(book.starter)].map((id) => `c:${id}`)));
  });

  it("rounds shares so that they add up", () => {
    for (const parts of [[3, 3, 2], [1, 1, 1], [2, 0, 1], [38.4, 37.5, 24.6]]) expect(percents(parts).reduce((sum, x) => sum + Number.parseInt(x, 10), 0)).toBe(100);
    expect(percents([999, 1])).toEqual(["100%", "<1%"]);
  });

  it("names nothing that only comes after a choice elsewhere, unless it is looked up by its name", () => {
    const later = entries().filter((e) => e.later);
    expect(later.length).toBeGreaterThan(0);
    for (const l of later) {
      for (const e of entries()) if (!e.later) expect(e.text.replaceAll("Blow Catcher", "").includes(l.title), `${e.title} names ${l.title}`).toBe(false);
      expect(lookUp(l.title).filter((e) => e.title === l.title).map((e) => e.id)).toContain(l.id);
      const short = l.title.split(" ").slice(0, -1).join(" ");
      if (l.kind === "person") expect(lookUp(l.title).find((e) => e.id === l.id)?.short).toBe(FOLLOWS_SAY.aboard);
      else if (short !== "") expect(lookUp(short).some((e) => e.id === l.id), l.title).toBe(false);
    }
    // A choice calls him by his first name; "first" is in the name of another, and in half of the book.
    expect(lookUp("wilf")[0]).toMatchObject({ id: "r:wilf", short: FOLLOWS_SAY.aboard });
    expect(lookUp("first").filter((e) => e.kind === "person" && e.later)).toEqual([]);
  });

  it("finds a part by its former name beside the game, and not in the game", () => {
    expect(Object.keys(FORMER)).toHaveLength(21);
    for (const [id, was] of Object.entries(FORMER)) {
      expect(lookUp(was, true)[0]?.id, was).toBe(`c:${id}`);
      expect(lookUp(was.slice(0, 5), true).map((e) => e.id), was).toContain(`c:${id}`);
    }
    expect(lookUp("Full Spasm", true)[0]?.id).toBe("c:tantrum");
    expect(lookUp("hull", true)[0]?.id).not.toBe("c:wrongWayUp");
    expect(lookUp("Hauling Hook")).toEqual([]);
    expect([formerNow("coatHooks", new Date("2026-12-24")), formerNow("coatHooks", new Date("2027-01-08"))]).toEqual(["Hauling Hook", null]);
  });

  it("answers for things that are in the game, and types no number there that can be tuned", () => {
    for (const id of [...Object.keys(EXACT_PARTS), ...Object.keys(RULED_PARTS)]) expect(book.cards[id], id).toBeDefined();
    for (const id of [...Object.keys(EXACT_PEOPLE), ...Object.keys(RULED_PEOPLE)]) expect(book.people[id], id).toBeDefined();
    for (const id of [...Object.keys(EXACT_ARMS), ...Object.keys(RULED_ARMS)]) expect(book.arms[id], id).toBeDefined();
    // 0, 1 and the count of turns are the rules' own; every other number stands on the part.
    for (const line of [...Object.values(EXACT_PARTS), ...Object.values(RULED_PARTS)].flatMap((x) => Object.values(x).flat())) expect(line).not.toMatch(/[3-9]|\d\d/);
    // A number in words can be tuned as well: what a line says of a part, the part has to say itself.
    for (const [id, x] of Object.entries(EXACT_PARTS)) for (const [way, line] of Object.entries(x)) for (const times of line.toLowerCase().match(/\b(?:twice|(?:three|four|five) times)\b/g) ?? []) expect(tongue.card(id, way === "as" ? null : (way as "own" | "metal")).text.toLowerCase(), `${id} ${way}: ${line}`).toContain(times);
  });

  it("says a part can be found where the run shows it, and nowhere else", () => {
    expect([...poolOf(book, "quiet")].sort()).toEqual([...shownAt(book, "quiet", "grown", null)].sort());
    for (let act = 1; act <= book.numbers.acts; act++) for (const [at, rules] of [["port", sold], ["graveyard", buried]] as const) expect([...poolOf(book, at, act)].sort(), `${at}s of act ${act}`).toEqual([...rules(book, act)].sort());
  });

  it("leads from a word only where it is the game's word, not where it is only spelled the same", () => {
    const to = (text: string) => leadsTo(text, undefined, true);
    expect(to("It hits the next ship.")).toContain("t:next");
    for (const other of ["Caught through the next turn.", "Filled at the next draw.", "It stays so until the next."]) expect(to(other), other).not.toContain("t:next");
    expect(to("Make one part better.")).toContain("t:further");
    expect(to("Of two as large, the one further left.")).not.toContain("t:further");
    expect(to("A wound gets smaller.")).toContain("t:number");
    for (const other of ["Can't be hurt while a smaller one stands.", "It makes its blows 2 larger."]) expect(to(other), other).not.toContain("t:number");
    expect(to("Throws a container, wreck or missile slowly.")).toContain("t:thing");
    expect(to("A container breaks.")).not.toContain("t:thing");
  });
  it("finds a thing by its name first", () => {
    for (const e of entries().filter((x) => !x.later)) expect(lookUp(e.title.toUpperCase()).map((x) => x.title)[0], e.title).toBe(e.title);
    expect(lookUp("catch")[0]?.title).toBe("Caught");
    expect(lookUp("  ")).toEqual([]);
  });
});

/** An act nobody has written yet meets another's ships (`content/foes.ts`), and nobody can be locked up in two places: from there on people are not compared. */
const OWN_ACTS = Math.min(book.numbers.acts + 1, ...Object.values(book.groups).filter((g) => g.rank !== "fight" && g.foes.some((f) => KINDS[f]?.act !== g.act)).map((g) => g.act)) - 1;
describe("the page of its own", () => {
  it("is built for production, whatever the process says it is", { timeout: 120_000 }, async () => {
    const out = mkdtempSync(join(tmpdir(), "wiki-")), was = process.env["NODE_ENV"];
    try {
      process.env["NODE_ENV"] = "development";
      expect(readFileSync(await buildHandbook(out), "utf8")).not.toContain("jsxDEV");
      expect(process.env["NODE_ENV"]).toBe("development");
    } finally {
      if (was === undefined) delete process.env["NODE_ENV"]; else process.env["NODE_ENV"] = was;
      rmSync(out, { recursive: true, force: true });
    }
  });
});

describe("the odds", () => {
  const means = { held: 1, containers: book.numbers.start.containers };
  const route: Route = USUAL.map((a) => a.stops.flatMap((kind): Step[] => (kind === "boss" ? [] : [{ kind: kind as Made }])));

  /** The way of the test players, made `runs` times over on the rules' own charts and with the rules' own deals: how often each thing had been seen, and had been within reach, after each stop. */
  const dealt = (runs: number): ReadonlyMap<string, { readonly seen: Uint32Array; readonly able: Uint32Array }> => {
    const turns = turnsOf(route), out = new Map<string, { seen: Uint32Array; able: Uint32Array }>(), { numbers } = book;
    for (let n = 0; n < runs; n++) {
      const s = structuredClone(START), d = loose(n + 1), had = { seen: new Set<string>(), able: new Set<string>() };
      s.dice.seed = n + 1;
      let k = 0;
      const note = (id: string | null, can = true): void => {
        if (id === null) return;
        const x = out.get(id) ?? { seen: new Uint32Array(turns.length), able: new Uint32Array(turns.length) };
        out.set(id, x);
        for (const as of can ? (["seen", "able"] as const) : (["seen"] as const)) if (!had[as].has(id)) { had[as].add(id); for (let i = k; i < turns.length; i++) x[as][i]!++; }
      };
      route.forEach((steps, i) => {
        s.act = i + 1;
        s.been = [];
        let made: { id: string; kind: StopKind; group: string | null }[] | null = null;
        while (made === null) {
          const { stops } = drawChart(die(s.dice, "chart"), book, s.act), left = stops.slice(1), beside = new Set(stops[0]?.lanes.map((l) => l.to));
          s.chart = { ...s.chart, stops };
          const way = [...steps.map((x) => x.kind), "boss" as const].map((kind, j) => { const fits = left.filter((x) => x.kind === kind && (j > 0 || beside.has(x.id))); const one = fits[Math.floor(d() * fits.length)]; return one && left.splice(left.indexOf(one), 1)[0]; });
          if (way.every((x) => x !== undefined)) made = way as { id: string; kind: StopKind; group: string | null }[];
        }
        for (const { id: stop, kind, group } of made) {
          s.been.push(stop);
          if (kind === "fight" || kind === "hard" || (kind === "boss" && s.act < numbers.acts)) {
            for (const w of layWrecks(book, s, (book.groups[group ?? ""]?.foes ?? []).map((foe) => ({ foe, parts: book.foes[foe]?.parts ?? [] })), kind, rulesOf(book, s).shown)) for (const c of w.parts) note(c.id);
            const who = kind === "fight" ? null : lockedIn(book, group ?? "");
            if (who !== null && !s.shown.people.includes(who)) { s.shown.people.push(who); note(who); } else if (kind === "hard") note(somebody(book, s));
          } else if (kind === "port") for (const { goods, price } of layPort(book, s)) note(goods.kind === "part" ? goods.card.id : goods.kind === "person" ? goods.id : null, price <= means.containers);
          else if (kind === "quiet") for (const c of show(book, s, die(s.dice, "quiet"), shownAt(book, "quiet", "grown", null), rulesOf(book, s).grown)) note(c.id);
          else if (kind === "graveyard") for (const t of layGraveyard(book, s)) note(t.card?.id ?? null, t.hands <= numbers.start.arms);
          else if (kind === "lifeboat") for (const who of layLifeboat(book, s)) note(who);
          else if (kind === "signal") {
            const id = anySignal(book, s);
            if (id !== null) s.shown.signals.push(id);
            for (const g of book.signals[id ?? ""]?.choices.flatMap((c) => c.gain) ?? []) if (g.v === "card" || g.v === "gain") note(String(g["id"]));
          }
          k++;
        }
      });
    }
    return out;
  };

  // `WIKI_RUNS=40000` makes it the long check, some five minutes: it prints the widest gap, which wiki/usual.ts keeps for the page.
  it("are the ones the run deals, after every stop", { timeout: 1_800_000 }, () => {
    const runs = Number(process.env["WIKI_RUNS"] ?? 300), said = reckon(book, route, means), real = dealt(runs);
    const turns = turnsOf(route), counted = new Set<string>();
    let widest = { by: 0, at: "" };
    for (const [id, c] of said) {
      if (book.people[id]?.tier === "signal") continue;
      for (const as of ["seen", "able"] as const) c[as].forEach((p, k) => {
        if (id in book.people && (turns[k]?.act ?? 0) > OWN_ACTS) return;
        counted.add(id);
        const by = Math.abs((real.get(id)?.[as][k] ?? 0) / runs - p), at = `${id} ${as} after stop ${k + 1}: ${(100 * p).toFixed(1)}%, dealt ${((100 * (real.get(id)?.[as][k] ?? 0)) / runs).toFixed(1)}%`;
        if (by > widest.by) widest = { by, at };
        expect(by, at).toBeLessThan(0.004 + 5 * Math.sqrt((p * (1 - p) + 0.002) / runs));
      });
    }
    if (process.env["WIKI_RUNS"] !== undefined) console.log(`${runs} runs, ${counted.size} things, widest gap ${(100 * widest.by).toFixed(2)} points: ${widest.at}`);
  });

  it("rolled in the page are the ones worked out", () => {
    const said = reckon(book, route, means), rolled = roll(book, route, means, 2500, 5);
    for (const [id, c] of said) {
      if (OWN_ACTS < book.numbers.acts && id in book.people) continue;
      for (const able of [false, true]) {
        const n = rolled.first(id, able).reduce((x, at) => x + (at < rolled.turns ? 1 : 0), 0) / rolled.runs, p = (able ? c.able : c.seen).at(-1) ?? 0;
        expect(Math.abs(n - p), `${id} ${able}`).toBeLessThan(0.004 + 5 * Math.sqrt((p * (1 - p) + 0.002) / rolled.runs));
      }
    }
  });

  it("know how many fights stand where only soft ones may", () => {
    const charts = 120;
    BESIDE.forEach((often, a) => {
      const met = often.map(() => 0);
      for (let i = 0; i < charts; i++) { const { stops } = drawChart(loose(900 + i), book, a + 1), near = gentle(stops, a + 1), n = stops.filter((x) => x.kind === "fight" && near.has(x.id)).length; met[n] = (met[n] ?? 0) + 1; }
      met.forEach((n, i) => expect(Math.abs(n / charts - (often[i] ?? 0)), `act ${a + 1}, ${i} of them`).toBeLessThan(0.18));
    });
  });

  it("know how seldom a group that stands late is met", () => {
    const met = new Map<string, number>(), of = (late: boolean): number => { const all = Object.entries(book.groups).filter(([, g]) => g.act === 1 && g.rank === "fight" && !g.soft && (g.late !== undefined) === late); return all.reduce((n, [id]) => n + (met.get(id) ?? 0), 0) / all.length; };
    for (let seed = 1; seed <= 600; seed++) for (const { group } of drawChart(loose(seed), book, 1).stops) if (group !== null) met.set(group, (met.get(group) ?? 0) + 1);
    expect(Math.abs(of(true) / of(false) - LATE)).toBeLessThan(0.12);
  });

  it("has a way through every chart that takes no fewer days than the shortest", () => {
    for (let seed = 1; seed <= 12; seed++) {
      const water = waterOf(drawChart(loose(seed), book, 1));
      const none = trip(water, []), some = trip(water, [{ kind: "port" }, { kind: "hard" }, { kind: "quiet" }]);
      expect(none.days).toBeGreaterThan(0);
      expect(some.days).toBeGreaterThanOrEqual(none.days);
      expect(some.short).toBe(0);
    }
  });
});

// ---------------------------------------------------------------------------
// What people ask, played.

const start = (more: Partial<RunState> = {}): RunState => ({ ...begin(3), ...more });
const keys = (s: RunState): string[] => run.legal(s).map((a) => a.key);
const go = (s: RunState, key: string): RunState => { const r = run.step(s, key); if (!r.ok) throw new Error(`${r.why}; there is ${keys(s).join(" ")}`); return r.state; };
const taken = Object.keys(book.cards).find((id) => book.cards[id]?.family === "taken" && book.cards[id]?.rarity === "common") as string;
const joined = (n: number): CardInDeck[] => Array.from({ length: n }, (_, i) => ({ uid: `x${i}`, id: taken, level: 0, way: null, from: "port" }));
const offer: CardOffer = { id: taken, level: 0, way: null };
const boxes = (n: number): Place => ({ at: "graveyard", things: [{ card: null, salvage: Object.keys(book.salvage).find((id) => book.salvage[id]?.does.some((u) => u.v === "containers")) as string, hands: 0, lifted: n > 0 }] });
const wreck = (s: RunState): RunState => ({ ...s, asks: [{ ask: "wrecks", rank: "fight", group: Object.keys(book.groups)[0] as string, wrecks: [{ foe: Object.keys(book.foes)[0] as string, parts: [offer], fate: null }] }] });
/** She grafts a part off a wreck. */
const grafts = (s: RunState): RunState => { const w = wreck(s); return go(w, keys(w).find((k) => k.startsWith("graft")) as string); };
/** She lies before a stop of this kind, with every other stop but the way out made. */
const before = (kind: StopKind, s = start()): { s: RunState; id: string } => {
  const id = s.chart.stops.find((x) => x.kind === kind)?.id as string;
  return { id, s: { ...s, been: s.chart.stops.filter((x) => x.id !== id && x.kind !== "boss").map((x) => x.id) } };
};
/** What a ship on the board does each turn: a shot at the second rib. */
const shoots = (n: number) => ({ t: "shot", rib: 1, n });
const quiet = (s: RunState): RunState => ({ ...s, place: { at: "quiet", done: 0 } });

const HAND_ARMS = Object.keys(book.arms).filter((id) => /\bhand in it\b/.test(tongue.personWords(id)));
const PLAYED: { readonly [K in (typeof QUESTIONS)[keyof typeof QUESTIONS][number]["id"]]: () => void } = {
  "which-hand": () => {
    expect(HAND_ARMS.length).toBeGreaterThan(0);
    for (const arm of HAND_ARMS) {
      const s = board({ hand: ["palm", "sling", "seam"], foes: [{}], places: ["plain", "plain", arm] });
      const seats = (x: typeof s) => x.arms.map((a) => a.at);
      expect(seats(s), arm).toEqual([0, 1, 2]);
      const moved = press(s, "sit:a0:2");
      expect(seats(moved), arm).toEqual([2, 1, 0]);
      expect(allowed(moved, "grab:a0:f1") && allowed(moved, "grab:a2:f1"), arm).toBe(true);
      // Neither a hand that has acted nor one whose place is held by such a hand.
      expect(allowed(press(s, "grab:a0:f1"), "sit:a0:2"), arm).toBe(false);
      expect(allowed(press(s, "grab:a2:f1"), "sit:a0:2"), arm).toBe(false);
    }
  },
  "die-outside": () => {
    const { s, id } = before("quiet", start({ blood: 2, lights: 0 }));
    expect(go(s, `go:${id}`).blood).toBe(1);
  },
  "over-full": () => {
    const s = start({ blood: 69, bloodMax: 70, lights: 10 });
    expect(go(quiet(s), "heal").blood).toBe(70);
  },
  "no-room": () => {
    const s = start();
    const full = { ...s, deck: [...s.deck, ...joined(s.racks - s.containers)] };
    const asked = grafts(full);
    expect(keys(asked).sort()).toEqual(["over:container", ...joined(s.racks - s.containers).map((c) => `over:${c.uid}`)].sort());
    const paid = go(asked, "over:container"), swapped = go(asked, "over:x0");
    expect([paid.containers, paid.deck.length]).toEqual([s.containers - 1, full.deck.length + 1]);
    expect([swapped.containers, swapped.deck.length, swapped.deck.some((c) => c.uid === "x0")]).toEqual([s.containers, full.deck.length, false]);
  },
  "all-parts": () => {
    const s = start({ containers: 0 });
    const asked = grafts({ ...s, deck: [...s.deck, ...joined(s.racks)] });
    expect(keys(asked).sort()).toEqual(joined(s.racks).map((c) => `over:${c.uid}`).sort());
    expect(go(asked, "over:x1").deck.length).toBe(s.deck.length + s.racks);
  },
  "starter-frees": () => {
    const s = start({ containers: 0 });
    const full = go({ ...s, deck: [...s.deck, ...joined(s.racks)], place: { at: "port", deals: [], home: true } }, "home");
    const less = go(full, `home:${s.deck[0]?.uid}`);
    expect(grafts(less).asks[0]?.ask).toBe("room");
    expect(grafts(go(full, "home:x0")).asks[0]?.ask).not.toBe("room");
  },
  "lost-box": () => {
    const s = start();
    const tight = { ...s, containers: s.racks, place: boxes(1) };
    expect(go(tight, "done").containers).toBe(s.racks);
  },
  "one-fate": () => {
    const s = wreck(start({ blood: 20 }));
    const after = go(s, keys(s).find((k) => k.startsWith("graft")) as string);
    expect(keys(after).some((k) => k.startsWith("eat") || k.startsWith("strip"))).toBe(false);
  },
  twice: () => {
    const s = quiet(start()), uid = s.deck[0]?.uid as string, aboard = (id: string): RunState => ({ ...s, people: [{ id, counts: {} }] });
    const both = Object.keys(book.people).find((id) => rulesOf(book, aboard(id)).bothWays > 0) as string;
    const again = (x: RunState): string[] => keys(go(go(go(go(x, "further"), `pick:${uid}`), "way:own"), "further"));
    expect(again(s)).not.toContain(`pick:${uid}`);
    expect(again(aboard(both))).toContain(`pick:${uid}`);
  },
  "sail-past": () => {
    const s = start();
    const open = keys(s).filter((k) => k.startsWith("go:")).map((k) => k.slice(3));
    const near = s.chart.stops[0]?.lanes.map((l) => l.to) ?? [];
    expect([...open].sort()).toEqual([...near].sort());
  },
  "come-back": () => {
    const { s, id } = before("port");
    const left = go(go(s, `go:${id}`), "leave");
    expect(keys(left)).not.toContain(`go:${id}`);
    expect(keys(left).some((k) => k.startsWith("go:"))).toBe(true);
  },
  "look-free": () => {
    const s = quiet(start());
    expect(go(s, "leave").day).toBe(s.day);
  },
  "more-each": () => {
    let s = quiet(start({ blood: 5 }));
    const spent: number[] = [];
    for (let i = 0; i < 3; i++) { const next = go(s, "heal"); spent.push(next.day - s.day); s = { ...next, blood: 5 }; }
    expect(spent).toEqual([1, 2, 3]);
  },
  "dark-days": () => {
    const { s, id } = before("port", start({ blood: 60, lights: 0 }));
    const there = go(s, `go:${id}`);
    expect(60 - there.blood).toBe((there.day - s.day) * book.numbers.dark);
  },
  "city-fires": () => {
    const { relights, acts } = book.numbers, begun = start({ containers: CITY.containers }), id = begun.chart.stops.find((x) => x.kind === "boss")?.id as string, s = { ...begun, chart: { ...begun.chart, stops: begun.chart.stops.map((x) => (x.id === id ? { ...x, group: "everythingInItsPlace" } : x)) } };
    const near = (lights: number): RunState => ({ ...s, lights, act: acts, been: s.chart.stops.filter((x) => x.id !== id).map((x) => x.id) }), days = run.observe(near(30)).chart.stops.find((x) => x.id === id)?.days ?? 0;
    const there = go(near(CITY.lights + days), `go:${id}`), hulls = (x: RunState): number[] => (x.place.at === "fight" ? (x.place.fight as ReturnType<typeof board>).foes.map((f) => f.hull) : []);
    const [was, now] = [hulls(there), hulls(go(there, "f:end"))], most = Math.max(...was);
    expect(was.map((n, i) => n - (now[i] ?? 0))).toEqual(was.map((n) => (n === most ? CITY.turn(relights) : 0)));
    expect(at("t:light").text).toContain(`${CITY.turn(relights)} a turn`);
  },
  "lit-again": () => {
    const s = start({ lights: 20, containers: 5 }), id = s.chart.stops.find((x) => x.kind === "boss")?.id as string;
    const near: RunState = { ...s, act: book.numbers.acts, been: s.chart.stops.filter((x) => x.id !== id).map((x) => x.id) };
    const there = go(near, `go:${id}`), days = run.observe(near).chart.stops.find((x) => x.id === id)?.days ?? 0;
    expect([there.lights, there.containers]).toEqual([20 - days + 5 * book.numbers.relights, 5]);
  },
  "breaks-first": () => {
    const s = end(board({ hand: ["palm"], foes: [{ hull: 1, acts: [shoots(5)] }, {}], on: { a0: "f1" } }));
    expect(s.foes.map((f) => f.id)).toEqual(["f2"]);
    expect(s.wounds.every((w) => w.n === 0)).toBe(true);
  },
  "last-grip": () => {
    let s = board({ hand: ["palm"], foes: [{ pull: 1, acts: [shoots(5)] }], on: { a0: "f1" } });
    while (s.arms.find((a) => a.id === "a0" && a.on === "f1")) { expect(s.wounds[1]?.n).toBe(0); s = end(s); }
    expect(s.wounds[1]?.n).toBe(0);
    expect(end(s).wounds[1]?.n).toBe(5);
  },
  // Asked by the owner of a part that multiplies its squeeze (2026-12-23): whether it catches so, too.
  "squeeze-only": () => {
    const turn = (hand: readonly string[], on: Readonly<Record<string, string>>, pull: number) => end(board({ hand: [...hand], foes: [{ hull: 99, pull, acts: [shoots(5)] }], on }));
    for (const [hand, on, grip] of [[["stillTicking+metal:5"], { a0: "f1" }, 5], [["politeCough:2"], { a0: "f1" }, 2], [["palm:3", "goodBoots+metal"], { a0: "f1", a1: "a0" }, 3]] as const) {
      expect(turn(hand, on, grip).wounds[1]?.n, `${hand[0]} catches with ${grip}`).toBe(0);
      expect(turn(hand, on, grip + 1).wounds[1]?.n, `${hand[0]} does not catch with more`).toBe(5);
    }
    // One that has squeezed for twice its grip still catches with what is left of it.
    const once = end(board({ hand: ["stillTicking+metal:5"], foes: [{ hull: 99, pull: 5, acts: [shoots(5)] }], on: { a0: "f1" } })), twice = end(once);
    expect([99 - (once.foes[0]?.hull ?? 0), (once.foes[0]?.hull ?? 0) - (twice.foes[0]?.hull ?? 0), twice.wounds[1]?.n]).toEqual([5, 8, 5]);
    for (const [id, way] of [["stillTicking", "metal"], ["politeCough", null]] as const) expect(tongue.card(id, way).text).toMatch(/For catching, (its|that hand's) grip stays as it is\./);
  },
  "caught-scrapes": () => {
    const s = board({ hand: ["palm"], foes: [{ kind: "tick", pull: 1, acts: [{ ...shoots(5), n: 5 }, { t: "graze", n: 3, always: true }] }], on: { a0: "f1" } }), after = end(s);
    expect([after.blood, after.wounds.every((w) => w.n === 0)]).toEqual([s.blood - 3, true]);
    expect(end(board({ hand: [], blood: 3, foes: [{ kind: "tick", acts: [{ t: "graze", n: 3, always: true }] }] })).over).toBe("lost");
    // Of every ship that scrapes, on its own first turn: caught, it goes on exactly where its line says so.
    const blood = (kind: string, caught: boolean): number => { const x = board({ hand: [], foes: [caught ? { kind, caught } : kind] }); return x.foes[0]?.acts.some((a) => a.t === "graze") ? x.blood - end(x).blood : 0; };
    const scrapers = Object.keys(book.foes).filter((kind) => sheetOf(kind).pull < NEVER && blood(kind, false) > 0 && /burns you/i.test(sheetOf(kind).rule));
    expect(scrapers.length).toBeGreaterThan(0);
    for (const kind of scrapers) expect(blood(kind, true) > 0, kind).toBe(/(even caught|caught or not)/i.test(sheetOf(kind).rule));
  },
  "held-wound": () => {
    const s = board({ hand: ["palm"], foes: [{}], wounds: { 1: 9 }, on: { a0: "w1" } }), left = 9 - (s.arms[0]?.grip ?? 0);
    expect([end(s).wounds[1]?.n, 70 - end(s).blood]).toEqual([left, left]);
  },
  "changes": () => {
    const s = board({ hand: ["palm"], foes: [{}], wounds: { 1: 5 }, on: { a0: "f1" } });
    expect(press(s, "move:a0:w1").arms[0]?.on).toBe("w1");
    const open = press(s, "drop:a0");
    expect([open.arms[0]?.limp, allowed(open, "grab:a0:w1")]).toEqual([true, false]);
    const acted = press(board({ hand: ["palm"], foes: [{}], wounds: { 1: 5 } }), "grab:a0:f1");
    expect(allowed(acted, "move:a0:w1")).toBe(false);
  },
  "too-small": () => {
    const s = end(board({ hand: ["palm"], foes: [{ acts: [shoots(9)] }], things: [{ kind: "crate", n: 4, in: "a0", rib: 1 }] }));
    expect([s.things.length, s.wounds[1]?.n]).toEqual([0, 5]);
  },
  "lives-through": () => {
    const s = press(end(board({ hand: ["palm"], foes: [{ pull: 1, acts: [shoots(5)] }, { hull: 20 }], on: { a0: "f1" } })), "throw:f1:f2");
    expect(s.foes.map((f) => f.id)).toEqual(["f1"]);
    expect(s.arms.some((a) => a.on === "f1")).toBe(false);
    expect(end(s).wounds[1]?.n).toBe(5);
  },
  "others-on-it": () => {
    const t = board({ hand: ["palm", "seam"], foes: [{}], things: [{ kind: "crate", in: "a0" }] }), id = t.things[0]?.id as string;
    const both = press(end(press(t, `grab:a1:${id}`)), `throw:${id}:f1`);
    expect(both.arms.filter((a) => ["a0", "a1"].includes(a.id)).map((a) => [a.on, a.limp])).toEqual([[null, true], [null, true]]);
  },
  "both-out": () => { const s = end(board({ hand: ["palm"], foes: [{ hull: 1 }], blood: 3, wounds: { 1: 5 }, on: { a0: "f1" } })); expect([s.over, s.blood]).toEqual(["won", 1]); },
  "late-wreck": () => {
    const t = board({ hand: ["palm", "palm"], foes: [{ hull: 5 }], things: [{ kind: "crate", in: "a0" }] });
    const s = press(end(t), `throw:${t.things[0]?.id}:f1`), wreck = s.things.find((x) => x.kind === "wreck")?.id;
    expect([s.foes.length, s.over]).toEqual([0, null]);
    expect(allowed(s, `grab:a1:${wreck}`)).toBe(true);
  },
  "ask-twice": () => {
    const { s, id } = before("lifeboat");
    const there = go(s, `go:${id}`), [ask] = there.asks;
    if (ask?.ask !== "aboard") return expect.fail("nobody asks");
    expect(new Set(ask.who).size).toBe(book.numbers.lifeboat);
    for (const key of ask.who.map((id) => `yes:${id}`)) for (const who of ask.who) expect(go(there, key).shown.people).toContain(who);
  },
  "say-no": () => {
    const { s } = before("lifeboat"), there: RunState = { ...s, asks: [{ ask: "aboard", who: ["tam"], from: "hard", deal: null }] };
    const { shown: _shown, story: _story, ...run } = go(there, "nobody"), { shown: _was, story: _before, ...as } = s;
    expect(run).toEqual(as);
  },
};

const DECK = Array.from({ length: 6 }, () => "palm:9");
const shotsOf = (s: ReturnType<typeof board>) => (s.foes[0]?.acts ?? []).filter((a) => a.t === "shot");
const hullOf = (s: ReturnType<typeof board>): number => s.foes[0]?.hull ?? 0;
/** A number out of a ship's own record. */
const numberOf = (ship: string, key: string): number => KINDS[ship]?.n[key] ?? Number.NaN;
const freeHands = (s: ReturnType<typeof board>): string[] => s.arms.filter((a) => a.on === null).map((a) => a.id);
/** The smallest breaks: how much harder this one fires. */
const harder = (ship: string): void => {
  const hard = hitsIn(book, homeOf(ship), "hard"), said = Math.round(numberOf(ship, "more") * hard);
  const t = board({ hand: ["palm:99"], foes: [ship, "turretA"], on: { a0: "f2" }, hits: hard }), more = (shotsOf(end(t))[0]?.n ?? 0) - (shotsOf(t)[0]?.n ?? 0);
  expect(exactOf(ship)[0]).toContain(` ${said} for each`);
  expect(Math.abs(more - said), `${said} and ${more}`).toBeLessThanOrEqual(1);
};
/** What is said beside each named ship, played. */
const NAMED: Readonly<Record<string, () => void>> = {
  picket: () => {
    const s = board({ hand: ["palm"], deck: DECK, foes: ["picket", "picket", "picket"], blood: 400 }), fires = (turn: number): readonly boolean[] => end(s, turn - 1).foes.map((f) => f.acts.some((x) => x.t === "shot"));
    expect([1, 2, 3].map(fires)).toEqual([[false, false, false], [true, false, true], [false, true, false]]);
  },
  bailiff: () => {
    const crate = [{ kind: "crate", in: "a0" }] as const, t = board({ hand: ["palm"], deck: DECK, foes: ["bailiff", {}], things: crate }), took = end(t), free = freeHands(took);
    expect([t.foes[0]?.acts[0]?.t, shotsOf(board({ hand: ["palm"], foes: ["bailiff"], wounds: { 1: 5 }, on: { a0: "w1" } })).length]).toEqual(["seize", 1]);
    expect([took.things.length, end(took).foes.length, end(took).things.length]).toEqual([0, 1, 0]);
    expect(press(took, `grab:${free[0]}:f1`).things.length, "caught").toBe(1);
  },
  blockship: () => {
    const t = board({ hand: ["palm", "palm+metal", "palm:1", "palm:2", "palm:9"], foes: ["blockship", {}], on: { a0: "f2" }, things: [{ kind: "crate", in: "a4" }] }), crate = t.things[0]?.id;
    expect(["grab:a1:f2", "pass:a1:f2:a0", "strike:a1:f2", `throw:${crate}:f2`, "grab:a1:f1"].map((k) => allowed(t, k))).toEqual([false, false, true, true, true]);
    const s = end(press(t, "grab:a1:f1", "grab:a2:f1", "grab:a3:f1"));
    expect([s.foes.map((f) => f.id), s.foes[0]?.hull, s.arms.find((a) => a.id === "a1")?.on]).toEqual([["f2"], 97, s.things.find((x) => x.kind === "wreck")?.id]);
  },
  bosun: () => {
    const t = end(board({ hand: [], deck: ["palm:20"], foes: ["bosun", "bouncer"] })), shots = (s: typeof t) => s.foes.find((f) => f.id === "f2")?.acts.filter((a) => a.t === "shot") ?? [];
    expect([shots(t).length, shots(t).every((a) => typeof a.rib === "number")]).toEqual([2 * numberOf("bouncer", "bays"), true]);
    const came = (s: typeof t): number => (events(s, "end") as readonly { readonly t: string; readonly n?: number }[]).reduce((n, e) => n + (e.t === "wound" || e.t === "batter" ? (e.n ?? 0) : 0), 0);
    expect([came(t), came(press(t, `grab:${freeHands(t)[0]}:f1`))]).toEqual([2, 1].map((k) => k * numberOf("bouncer", "bays") * Math.round(numberOf("bouncer", "hit"))));
  },
  bouncer: () => {
    const least = numberOf("bouncer", "least"), t = board({ hand: ["palm", "palm", `palm:${least}`, "palm:9"], foes: ["bouncer", { hull: least + 2, pull: 5 }], things: [{ kind: "crate", n: 4, in: "a0" }], on: { a1: "f1", a2: "f1" } });
    expect([press(t, `throw:${t.things[0]?.id}:f1`).things.length, hullOf(press(t, `throw:${t.things[0]?.id}:f1`)), hullOf(end(t))]).toEqual([0, hullOf(t) - 1, hullOf(t) - 1 - least]);
    const near = end(press(board({ hand: ["palm:9"], foes: ["bouncer", { hull: least + 2, pull: 5 }] }), "grab:a0:f2")), left = near.foes[1]?.hull ?? 0;
    expect([left < least, hullOf(near) - hullOf(press(near, "throw:f2:f1"))], "a ship, by the hull it has left").toEqual([true, 1]);
  },
  bumboat: () => {
    const t = board({ hand: ["palm", "palm:3"], foes: ["bumboat", {}], things: [{ kind: "crate", in: "a0" }] }), s = press(t, `throw:${t.things[0]?.id}:f2`);
    expect([s.foes[1]?.hull, s.foes[0]?.has.length, press(s, "grab:a1:f1").things.length]).toEqual([t.foes[1]?.hull, 1, 1]);
    const ship = end(board({ hand: ["palm:9"], foes: ["bumboat", { hull: 40, pull: 5 }, {}], on: { a0: "f2" } }));
    expect(press(ship, "throw:f2:f3").foes.find((f) => f.id === "f3")?.hull).toBeLessThan(100);
  },
  station: () => { const s = press(board({ hand: ["whip"], foes: ["station", "picket"], crates: 1 }), "grab:a0:c0", "drop:a0"), x = PARTS["whip"]!.n["x"]; expect(s.foes.map((f) => f.max - f.hull)).toEqual([x, x]); },
  cable: () => {
    const t = board({ hand: ["palm:1", "palm:9", "palm", "palm+metal"], foes: ["cable"], on: { a0: "f1", a1: "f1" }, things: [{ kind: "crate", in: "a2" }] });
    expect(hullOf(end(t))).toBe(hullOf(t) - 2);
    for (const k of [`throw:${t.things[0]?.id}:f1`, "strike:a3:f1"]) expect(allowed(t, k), k).toBe(false);
  },
  cutter: () => {
    const t = board({ hand: ["palm:5", "palm:5", "palm:3"], deck: DECK, foes: ["cutter", {}], on: { a0: "f2", a1: "f2", a2: "f2" } }), s = end(t), cut = s.arms.find((a) => a.id === "a0");
    expect([cut?.on, (cut?.out ?? 0) > 0, cut?.grip, s.arms.find((a) => a.id === "a1")?.on, s.arms.length]).toEqual([null, true, 5, "f2", t.places.length]);
    expect(allowed(s, "grab:a0:f2")).toBe(false);
  },
  duellist: () => {
    const t = board({ hand: ["palm", "palm+metal", "palm", "palm"], foes: ["duellist"], on: { a0: "f1" } }), may = (...k: string[]): boolean => allowed(press(t, ...k), "grab:a3:f1");
    expect([may(), may("drop:a0"), may("grab:a2:f1"), may("pass:a2:f1:a0"), may("strike:a1:f1")]).toEqual([true, true, false, false, false]);
    expect(hullOf(end(t))).toBeLessThan(hullOf(t));
  },
  fireship: () => {
    const s = end(board({ hand: ["palm:9"], foes: ["fireship", {}], on: { a0: "f1" } })), n = s.foes[0]?.acts[0]?.n ?? 0, thrown = press(s, "throw:f1:f2");
    expect([thrown.foes.map((f) => [f.id, f.hull]), n > numberOf("fireship", "first")]).toEqual([[["f2", 100 - n]], true]);
  },
  greaser: () => {
    const t = board({ hand: ["palm:5", "palm"], foes: ["greaser"], on: { a0: "f1" }, things: [{ kind: "crate", n: 7, in: "a1" }] }), s = end(t);
    expect([hullOf(t) - hullOf(s), s.arms.every((a) => a.on !== "f1"), hullOf(t) - hullOf(press(t, `throw:${t.things[0]?.id}:f1`))]).toEqual([3, true, 7]);
  },
  hospital: () => {
    const t = board({ hand: ["palm:9", "palm"], foes: ["hospital", "hospital", {}], on: { a0: "f1" }, things: [{ kind: "crate", n: 7, in: "a1" }] });
    expect([hullOf(end(t)), hullOf(end(press(t, `throw:${t.things[0]?.id}:f1`)))]).toEqual([hullOf(t), hullOf(t) - 7]);
  },
  lighter: () => {
    const t = board({ hand: ["palm:20", "palm"], deck: DECK, foes: ["lighter"], crates: 3, things: [{ kind: "crate", in: "a1" }] }), s = end(t);
    expect([s.things.length, s.arms.find((a) => a.id === "a1")?.on, s.foes[0]?.has.length]).toEqual([3, t.things.find((x) => x.home === null)?.id, 1]);
    const caught = (hands: number) => { const x = end(press(s, ...freeHands(s).slice(0, hands).map((a) => `grab:${a}:f1`))); return [x.things.length, x.foes[0]?.has.length]; };
    expect([caught(2), caught(3)], "9 and 9 are 16 when they have tired").toEqual([[3, 1], [4, 0]]);
  },
  limpet: () => {
    for (const on of [{ a0: "f2" }, { a1: "f2" }]) {
      const s = end(board({ hand: ["palm:5", "palm:3"], deck: DECK, foes: ["limpet", {}], on })), fast = s.arms.find((a) => a.id === "a0"), [one] = freeHands(s).filter((a) => a !== "a0");
      expect([fast?.on, fast?.stuck, allowed(s, "grab:a0:f2")]).toEqual([null, "f1", false]);
      expect(allowed(press(s, `grab:${one}:f1`), "grab:a0:f2"), "caught").toBe(true);
    }
  },
  loft: () => {
    const t = board({ hand: ["palm:60"], foes: ["loft"], on: { a0: "f1" } });
    expect(ask(t).caught(t.foes[0]!)).toBe(true);
    expect(end(t).foes.map((f) => f.kind)).toEqual(Array.from({ length: numberOf("loft", "rest") }, () => "pigeon"));
  },
  capstan: () => {
    let s = board({ hand: ["palm"], foes: ["capstan", "chain"], blood: 200 }); const out = (): number => s.foes[1]!.hull, all = out(), press = (): boolean => s.foes[0]!.acts.some((a) => a.t === "shot" && a.if === "f2");
    expect(all).toBe(5); for (let left = all; left > 1; left--) { expect([out(), press()]).toEqual([left, false]); s = end(s); }
    expect([out(), press()]).toEqual([1, true]); s = end(s); expect(out()).toBe(all);
  },
  chain: () => {
    const s = board({ hand: ["palm:9", "palm:4", "sling:9"], foes: ["capstan", "chain"], crates: 1, on: { a0: "f2", a1: "f2", a2: "c0" } });
    expect(end(s).foes.map((f) => f.hull)).toEqual([s.foes[0]!.hull - 13, s.foes[1]!.hull]);
    const t = board({ hand: ["palm:3"], foes: ["capstan", "chain"], on: { a0: "f2" } }); expect(end(t).foes.map((f) => f.hull)).toEqual([t.foes[0]!.hull - 3, t.foes[1]!.hull - 1]);
    expect([allowed(s, "throw:c0:f1"), allowed(s, "throw:c0:f2")]).toEqual([true, false]);
  },
  usualChannels: () => {
    const s = board({ hand: ["palm:4", "palm:4", "palm:4", "palm:4"], foes: ["usualChannels"], crates: 3, on: { a0: "c0", a1: "c1" }, turn: 3 }), of = (t: ReturnType<typeof board>, id: string) => t.arms.find((a) => a.id === id);
    const put = press(s, "put:c0:3", "drop:a1", "grab:a2:c2");
    expect([of(put, "a0")?.waits, of(put, "a2")?.waits, of(end(put), "a2")?.on]).toEqual([null, "grab:a2:c2", "c2"]);
    expect(["grab:a2:f1", "grab:a2:c1"].some((key) => allowed(put, key))).toBe(false);
    // What is gone by then is lost to it.
    const late = press(board({ hand: ["palm:4", "bootScraper", "palm"], foes: ["usualChannels", { kind: "picket", hull: 2 }], turn: 2 }), "grab:a0:f2", "strike:a1:f2");
    expect([late.foes.length, end(late).arms.some((a) => a.on === "f2")]).toEqual([1, false]);
    // Caught in the middle of a turn: what waits goes on waiting, and nothing more is put off.
    const mid = press(board({ hand: ["palm:4", "palm:4", "palm:4", "palm:20", "palm:4"], foes: ["usualChannels"], crates: 2, turn: 3 }), "grab:a0:c0", "grab:a1:f1", "grab:a3:f1", "grab:a4:c1");
    expect([ask(mid).caught(mid.foes[0]!), ...["a0", "a4"].map((id) => of(mid, id)?.waits ?? null)]).toEqual([true, "grab:a0:c0", null]);
    // Half gone: out of the hand, and nothing comes that turn; held again, the ram does not come either.
    const held = board({ hand: ["palm:12", "palm:12", "palm:12", "palm:12"], foes: [{ kind: "usualChannels", acts: [{ t: "shot", rib: 0, n: 9 }] }], on: { a0: "f1" }, crates: 2, turn: 3 }), torn = end({ ...held, foes: held.foes.map((f) => ({ ...f, hull: 30 })) }), sum = (t: typeof torn) => harm(held, t);
    expect([of(torn, "a0")?.on, sum(torn), shotsOf(torn)[0]?.n]).toEqual([null, 0, numberOf("usualChannels", "ram")]);
    const [p, q, r] = freeHands(torn), stopped = end(press(torn, `grab:${p}:c0`, `grab:${q}:c1`, `grab:${r}:f1`));
    expect([sum(end(torn)) > 0, sum(stopped)]).toEqual([true, 0]);
  },
  monitor: () => {
    const on = (turn: number, grip: number) => end(board({ hand: [`palm:${grip}`], foes: ["monitor"], turn, on: { a0: "f1" } })), every = numberOf("monitor", "every");
    expect([on(every, 1).lights, on(every, 20).lights, on(every, 90).lights, on(every, 20).foes[0]?.acts.find((a) => a.t === "load")]).toEqual([39, 39, 40, { t: "load", in: every - 1, always: true }]);
  },
  oyster: () => {
    const shut = board({ hand: ["palm:4", "palm:4"], deck: DECK, foes: ["oyster"] }), held = end(press(shut, "grab:a0:f1")), open = end(held), after = end(open);
    expect([hullOf(held) === hullOf(shut), hullOf(open) < hullOf(held), open.foes[0]?.acts[0]?.t, hullOf(after) < hullOf(open)]).toEqual([true, true, "load", true]);
  },
  pressBoat: () => {
    const t = board({ hand: ["palm:6", "palm:3"], deck: DECK, foes: ["pressBoat", {}], on: { a0: "f2" } }), hit = numberOf("pressBoat", "hit"), s = end(t);
    expect([shotsOf(t)[0]?.n, shotsOf(s)[0]?.n, s.arms.some((a) => a.id === "a0")]).toEqual([hit, hit + 6, false]);
    const back = press(s, `grab:${freeHands(s)[0]}:f1`, `grab:${freeHands(s)[1]}:f1`), hand = back.arms.find((a) => a.grip === 6);
    expect([hand?.on, allowed(back, `grab:${hand?.id}:f2`)]).toEqual([null, true]);
  },
  ram: () => {
    const t = board({ hand: ["palm:40"], deck: DECK, foes: ["ram"] }), hurt = (s: typeof t): number => harm(t, s), turns = numberOf("ram", "turns");
    expect([typeof shotsOf(t)[0]?.rib, hurt(end(t, turns)), hurt(end(press(end(t, turns - 1), `grab:${freeHands(end(t, turns - 1))[0]}:f1`, ...freeHands(end(t, turns - 1)).slice(1, 3).map((a) => `grab:${a}:f1`))))]).toEqual(["number", Math.round(numberOf("ram", "hit")), 0]);
    const early = end(press(t, "grab:a0:f1"));
    expect(shotsOf(early)[0]?.in).toBe(shotsOf(end(t))[0]?.in);
  },
  relief: () => {
    const jobs = ["monitor", "oyster", "hospital", "ram", "duellist", "lighter"], after = (...kinds: string[]) => { const t = board({ hand: kinds.map(() => "palm"), foes: ["relief", ...kinds.map((kind) => ({ kind, hull: 1 })), {}], things: kinds.map((_, i) => ({ kind: "crate" as const, in: `a${i}` })) }); return end(press(t, ...t.things.map((x, i) => `throw:${x.id}:f${i + 2}`))); };
    for (const kind of Object.keys(KINDS).filter((id) => KINDS[id]?.act === LAST && book.groups[groupsWith(id)[0] ?? ""]?.rank === "fight" && !["relief", "blockship", "oyster"].includes(id))) {
      const does = after(kind).foes[0]?.acts.filter((a) => a.t !== "graze") ?? [];
      if (jobs.includes(kind)) expect(does.map((a) => a.t), kind).toEqual(end(board({ hand: [], foes: [kind, {}] })).foes[0]?.acts.filter((a) => a.t !== "graze").map((a) => a.t));
      else expect(does.map((a) => [a.t, a.n]), kind).toEqual([["shot", numberOf("relief", "hit")]]);
    }
    expect(jobs.map(nameOf).every((name) => exactOf("relief")[0]?.includes(name))).toBe(true);
    expect(after("monitor", "lighter").foes[0]?.acts[0]?.t).toBe(end(board({ hand: [], foes: ["monitor", {}] })).foes[0]?.acts[0]?.t);
  },
  tick: () => {
    const mended = (on: Record<string, string>): number => { const t = board({ hand: ["palm:1", "palm:20"], foes: ["tick"], wounds: { 1: 5 }, on: { a1: "f1", ...on } }); return hullOf(end(t)) - (hullOf(t) - 20); };
    expect([mended({}), mended({ a0: "w1" })]).toEqual([5, 0]);
  },
  wrecker: () => {
    const [hard, regular] = (["hard", "regular"] as const).map((d) => hitsIn(book, homeOf("wrecker"), d)) as [number, number];
    const fires = (hits: number, wreck: boolean): number[] => (end(board({ hand: [], foes: ["wrecker"], blood: 9999, lights: 40, turn: 2, hits, things: wreck ? [{ kind: "wreck", n: 4 }] : [] })).foes[0]?.acts ?? []).map((a) => a.n ?? 0);
    const larger = (hits: number): number[] => fires(hits, true).map((n, i) => n - (fires(hits, false)[i] ?? 0));
    expect(new Set(larger(hard)).size).toBe(1);
    expect(exactOf("wrecker")[0]).toContain(`${larger(hard)[0]} larger is Hard's number`);
    expect(larger(regular)[0], "less").toBeLessThan(larger(hard)[0]!);
  },
  boom: () => {
    const left = (hand: string[], foes: string[], on: Record<string, string>): number[] => end(board({ hand, foes, on })).foes.map((f) => f.hull), hull = KINDS["boom"]?.hull ?? 0;
    expect(left(["palm:9"], ["boom", "boom"], { a0: "f1" }), "the other unhurt").toEqual([hull, hull]);
    expect(left(["palm:9"], ["boom"], { a0: "f1" }), "alone").toEqual([hull - 9]);
    expect(left(["palm:9", "palm:99"], ["boom", "boom"], { a0: "f1", a1: "f2" }), "the other breaks").toEqual([hull - 9]);
  },
  // Both falls, the hands that stay on it, its blocks and what is held before a bay are played in sentence.test.ts.
  sentence: () => {
    const due = board({ hand: ["palm:4"], foes: ["sentence"], blood: 90, city: 5, turn: 8, on: { a0: "f1" } }), s = { ...due, foes: due.foes.map((f) => ({ ...f, hull: 219, memo: { ...f.memo, fell: 1 }, acts: f.acts.map((a) => (a.t === "rises" ? { t: "ends" } : a)) })) };
    const after = night(s), fell = (events(s, "end") as readonly { readonly t: string; readonly n?: number; readonly rib?: number }[]).filter((e) => e.t === "batter");
    // 4 are squeezed out of it, 5 burned: of 210 a fifth falls, 42, and the two that are over fall in the middle.
    expect(fell.toSorted((a, b) => (a.rib ?? 0) - (b.rib ?? 0)).map((e) => e.n)).toEqual([8, 9, 9, 8, 8]); expect([after.over, after.blood]).toEqual(["won", 90 - 42]);
    const later = end({ ...s, foes: s.foes.map((f) => ({ ...f, still: 1 })) }); expect([later.over, later.blood, later.turn, end(later).over]).toEqual([null, 90, 9, "won"]);
  },
  // The rest of what is said of it is played in appeal.test.ts.
  appeal: () => {
    const t = board({ hand: ["palm"], foes: ["appeal", "picket"], crates: 1, on: { a0: "c0" }, city: 5 }), [hull, other] = t.foes.map((f) => f.hull);
    expect(press(t, "throw:c0:f1").foes.map((f) => f.hull)).toEqual([hull, other]);
    expect(end(t).foes.map((f) => f.hull)).toEqual([hull, other! - 5]);
  },
  everythingInItsPlace: () => {
    // Grip enough to stay on, too little to catch.
    const windows = ["f2", "f3", "f4", "f5"], lights = numberOf("everythingInItsPlace", "lit"), palm = `palm:${(KINDS["station"]?.pull ?? 0) - 1}`, row = board({ hand: windows.map(() => palm), deck: DECK, foes: ["everythingInItsPlace", ...windows.map(() => "station")] });
    const lit = (s: typeof row): string[] => s.foes.filter((f) => windows.includes(f.id) && f.acts.some((x) => x.t === "shot")).map((f) => f.id);
    const after = (held: string[]): string[] => lit(end(press(row, ...held.map((w, i) => `grab:a${i}:${w}`))));
    const free = after([]), past = after(free);
    expect([free.length, past.length, past.filter((w) => free.includes(w))]).toEqual([lights, Math.min(lights, windows.length - lights), []]);
    expect(after(windows)).toEqual([]);
    const now = end(row), on = lit(now);
    expect(lit(press(now, `grab:${freeHands(now)[0]}:${on[0]}`)), "lit already").toEqual(on);
    const hit = (to: string, people: string[]) => press(board({ hand: ["palm", "palm"], foes: ["everythingInItsPlace", "station"], crates: 1, on: { a0: "c0", a1: to }, people }), `throw:c0:${to}`).foes.map((f) => f.hull);
    expect([hit("f1", ["norm"]), hit("f2", ["norm"])[1]]).toEqual([hit("f1", []), (hit("f2", [])[1] ?? 0) - 3]);
  },
  seenAndNotHeard: () => {
    const s = end(board({ hand: ["palm:9"], deck: DECK, foes: ["seenAndNotHeard"], on: { a0: "f1" } })), free = freeHands(s)[0];
    const told = (x: typeof s) => shotsOf(x).every((a) => a.rib !== null);
    expect([told(s), told(press(s, `pass:${free}:f1:a0`)), told(press(s, `grab:${free}:f1`))]).toEqual([false, false, true]);
    const off = press(s, `grab:${free}:f1`, `drop:${free}`);
    expect([told(off), shotsOf(off)[0]?.n]).toEqual([true, shotsOf(s)[0]?.n]);
  },
  ifEveryoneDidThat: () => {
    const next = (o: Parameters<typeof board>[0], ...pressed: string[]) => end(press(board({ deck: DECK, foes: ["ifEveryoneDidThat"], crates: 2, ...o }), ...pressed)).foes[0]?.acts.map((a) => a.t) ?? [];
    const plain = next({ hand: ["palm", "palm"] });
    expect(next({ hand: ["palm"], on: { a0: "f1" } })).toEqual(plain);
    expect(next({ hand: ["palm+metal", "palm"] }, "strike:a0:f1", "grab:a1:f1").filter((t) => t === "shot").length).toBe(plain.filter((t) => t === "shot").length + 1);
    expect(next({ hand: ["palm", "palm"] }, "grab:a0:f1", "grab:a1:c0")).toContain("squeeze");
    expect(next({ hand: ["palm"], wounds: { 1: 5 } }, "grab:a0:w1")).toContain("lift");
    // It answers hands on ships with one hand fewer.
    const squeezed = end(press(board({ deck: DECK, foes: ["ifEveryoneDidThat"], hand: ["palm"] }), "grab:a0:f1"));
    expect(end(squeezed).arms.filter((a) => a.on === null).length).toBe(squeezed.arms.filter((a) => a.on === null).length - 1);
  },
  handsToYourself: () => {
    const t = board({ hand: ["palm", "palm"], foes: ["handsToYourself"], on: { a0: "f1", a1: "f1" }, wounds: { 0: 40, 1: 30, 2: 20, 4: 40 } }), s = end(t);
    expect(hullOf(s)).toBeLessThan(hullOf(t));
    expect(freeHands(s)).toEqual(expect.arrayContaining(["a0", "a1"]));
    const needle = t.foes[0]?.acts.find((a) => a.t === "needles")?.n ?? 0;
    expect(needle).toBeGreaterThan(0);
    expect(s.wounds[3]?.n).toBeGreaterThanOrEqual(2 * needle);
  },
  kettle: () => {
    const shots = (lights: number): number[] => { let s = board({ hand: [], foes: ["kettle"], lights }); return [1, 2, 3].map(() => { const n = shotsOf(s)[0]?.n ?? 0; s = end({ ...s, blood: s.max }); return n; }); };
    const first = numberOf("kettle", "first"), times = numberOf("kettle", "times"), plain = [first, first * times, first * times * times], siege = SIEGE.at(-1);
    expect(shots(40)).toEqual(plain.map(Math.round));
    expect(shots(siege?.lights ?? 0)).toEqual(plain.map((n) => Math.round(n) + (siege?.harder ?? 0)));
    const pull = KINDS["kettle"]?.pull ?? 0, next = (grip: number): number | undefined => shotsOf(end(press(board({ hand: [`palm:${grip}`], foes: ["kettle"] }), "grab:a0:f1")))[0]?.n;
    expect([next(pull), next(pull - 1)], "caught, and with a hand on it that does not catch it").toEqual([plain[0], plain[1]].map((n) => Math.round(n ?? 0)));
  },
  turretB: () => harder("turretB"), turretC: () => harder("turretC"), turretD: () => harder("turretD"),
  knowYourStation: () => {
    harder("knowYourStation");
    const t = board({ hand: ["palm:9", "palm:9"], foes: ["knowYourStation", "turretA"], on: { a0: "f1", a1: "f1" } }), s = end(t);
    expect([hullOf(s), s.wounds.reduce((n, w) => n + w.n, 0)]).toEqual([hullOf(t), t.foes[1]?.acts[0]?.n]);
  },
  properDistance: () => {
    const grip = `palm:${Math.ceil((KINDS["properDistance"]?.hull ?? 0) / 2)}`, cables = (x: ReturnType<typeof board>): number => x.foes.filter((f) => f.kind === "cable").length;
    const s = end(board({ hand: [grip], deck: DECK, foes: ["properDistance"], on: { a0: "f1" } }));
    expect([hullOf(s) > 0, cables(s), s.arms.some((a) => a.on !== null)]).toEqual([true, 1, false]);
    // The cable hauled in, a hand on it once more: it does not back off again.
    const near = { ...s, foes: s.foes.filter((f) => f.kind !== "cable") }, again = end(press(near, `grab:${freeHands(near)[0]}:f1`));
    expect([hullOf(again) > 0, hullOf(again) < hullOf(s), cables(again)]).toEqual([true, true, 0]);
  },
  glasshouse: () => {
    const pane = numberOf("glasshouse", "pane"), at = (s: ReturnType<typeof board>): number => (s.foes[0]?.max ?? 0) - (hullOf(s) as number);
    // Two hits that are enough together, and more than enough; then the next one.
    let s = board({ hand: ["palm", "palm", "palm"], foes: ["glasshouse"], things: [pane - 1, pane, 1].map((n, i) => ({ kind: "wreck", of: "picket", n, in: `a${i}` })) });
    const seen = s.things.map((x, i) => { s = press(s, `throw:${x.id}:f1`); return [i, at(s)]; });
    expect(seen).toEqual([[0, pane - 1], [1, pane], [2, pane + 1]]);
    expect(at(end(board({ hand: ["palm:30", "palm:30"], foes: ["glasshouse"], on: { a0: "f1", a1: "f1" } })))).toBe(pane);
  },
  orchard: () => {
    const t = board({ hand: ["palm:200"], foes: ["orchard"], on: { a0: "f1" } }), hung = t.things.map((x) => x.id), s = end(t);
    expect([s.over, hung.length > 1]).toEqual(["won", true]);
    const half = end(board({ hand: ["palm:60"], foes: [{ kind: "orchard", hull: 100 }], on: { a0: "f1" } })), left = half.things.filter((x) => x.kind === "fruit").map((x) => x.id);
    expect([hullOf(half) > 0, left.length, half.foes[0]?.acts.flatMap((a) => a.id ?? [])]).toEqual([true, hung.length, left]);
    expect(hung.map((id) => s.things.find((x) => x.id === id)).map((x) => [x?.kind, x?.n, x?.home !== null])).toEqual(hung.map(() => ["crate", numberOf("orchard", "box2"), true]));
  },
  thankYouForWaiting: () => {
    let s = end(board({ hand: [], deck: [...DECK, "palm+metal"], foes: ["thankYouForWaiting"], crates: 3 }));
    const free = s.foes[0]?.acts.find((a) => a.t === "queue")?.n ?? 0, seen = [shotsOf(s).length];
    for (const id of freeHands(s)) { s = press(s, seen.length === 1 ? `grab:${id}:c0` : `grab:${id}:f1`); seen.push(shotsOf(s).length); }
    expect(seen).toEqual(seen.map((_, i) => 1 + Math.max(0, i - free)));
    expect(seen.at(-1)).toBeGreaterThan(1);
    expect(shotsOf(press(s, `drop:${s.arms[0]?.id}`)).length).toBe(seen.at(-1));
  },
  leastSaid: () => {
    const most = board({ hand: [], foes: ["leastSaid"] }).foes[0]?.acts.find((a) => a.t === "shrug")?.n ?? 0, t = board({ hand: [`palm:${most}`, `palm:${most + 1}`], foes: ["leastSaid"], on: { a0: "f1", a1: "f1" } });
    expect(hullOf(t) - hullOf(end(t))).toBe(2 * most);
    const s = end(board({ hand: ["palm:20"], foes: ["leastSaid"], on: { a0: "f1" } }));
    expect(s.wounds.every((w) => w.n === 0)).toBe(true);
  },
  lightsOutAtNine: () => {
    // One more than it puts to sleep, taken hold from right to left.
    const on = Array.from({ length: (KINDS["lightsOutAtNine"]?.n["hands"] ?? 1) + 1 }, (_, i) => `a${i}`), s = end(press(board({ hand: on.map(() => "palm:5"), deck: DECK, foes: ["lightsOutAtNine"] }), ...on.toReversed().map((a) => `grab:${a}:f1`)), 2);
    expect(on.map((id) => { const a = s.arms.find((x) => x.id === id); return [a?.on, (a?.out ?? 0) > 0]; })).toEqual(on.map((_, i) => (i < on.length - 1 ? [null, true] : ["f1", false])));
    expect(s.arms.find((x) => x.id === "a0")?.grip).toBe(4);
    expect(allowed(s, "grab:a0:f1")).toBe(false);
  },
  wipeYourFeet: () => {
    const s = end(board({ hand: ["palm:9", "palm:9"], foes: ["wipeYourFeet"], turn: 2, things: [{ kind: "crate", n: 3, in: "a0" }, { kind: "crate", n: 7 }, { kind: "wreck", n: 4, in: "a1" }] }));
    expect(s.things.filter((x) => x.kind === "crate").map((x) => [x.n, x.home !== null])).toEqual([[3, true], [7, true]]);
    expect(allowed(s, `grab:a1:${s.things.find((x) => x.kind === "wreck")?.id}`)).toBe(true);
  },
  weDontDoThatHere: () => {
    const on = (turn: number, grip = 3) => board({ hand: [`palm:${grip}`, "palm+metal"], foes: ["weDontDoThatHere"], turn, on: { a0: "f1" } });
    expect([allowed(on(1), "strike:a1:f1"), allowed(on(2), "strike:a1:f1"), allowed(on(2), "grab:a1:f1"), allowed(on(2), "pass:a1:f1:a0")]).toEqual([false, true, false, false]);
    const pull = KINDS["weDontDoThatHere"]?.pull ?? 0, s = end(on(3, pull));
    expect([hullOf(s), s.arms[0]?.on, s.arms[0]?.grip, s.wounds.every((w) => w.n === 0)]).toEqual([hullOf(on(3)), "f1", pull - 1, true]);
  },
};

/** An act as it begins. */
const opened = new Map<number, RunState>();
function opens(act: number): RunState {
  let s = opened.get(act) ?? begin(5);
  while (s.act < act) s = play({ ...s, place: { at: "seam" } }, "on");
  opened.set(act, s);
  return s;
}
const LAST = book.numbers.acts;
const meets = (s: RunState, id: string): RunState => ({ ...s, place: { at: "signal", id }, shown: { ...s.shown, signals: [...s.shown.signals, id] } });
const actOf = (id: string): number => { const { acts, after } = book.signals[id]!; return after === undefined ? (acts?.[0] ?? 1) : actOf(after) + 1; };
/** Every question answered with the first thing that can be said to it; `how`: what becomes of a fight. */
function answered(s: RunState, how: "f:slip" | "f:hold" = "f:slip"): RunState {
  let now = s;
  while (now.asks.length > 0 || now.place.at === "fight") {
    const [ask] = now.asks;
    now = play(now, ask === undefined ? how : ask.ask === "further" && ask.uid !== null ? "way:own" : (quick.legal(now)[0]?.key as string));
  }
  return now;
}
const joinedLater = (s: RunState): number => s.deck.filter((c) => c.from !== "start").length;
const signalsOn = (s: RunState): string[] => s.chart.stops.filter((x) => x.kind === "signal").map((x) => x.id);
/** She stops there with every other stop but the way out behind her. */
const sailsTo = (s: RunState, stop: string): RunState => play({ ...s, been: s.chart.stops.filter((x) => x.id !== stop && x.kind !== "boss").map((x) => x.id) }, `go:${stop}`);

describe("a signal's page", () => {
  const ships: Readonly<Record<string, (s: RunState) => RunState>> = {
    "with room": (s) => ({ ...s, lights: 20, blood: 30, containers: 5 }),
    "with no rack empty": (s) => ({ ...s, lights: 20, blood: 30, containers: s.racks - joinedLater(s) }),
    "that somebody left before": (s) => ({ ...s, lights: 20, blood: 30, containers: 5, tally: { ...s.tally, home: 1 } }),
    "with every stop behind her": (s) => ({ ...s, lights: 20, blood: 30, containers: 5, been: s.chart.stops.filter((x) => x.kind !== "boss").map((x) => x.id) }),
  };
  // The new ones are pressed one by one in `tales.test.ts`.
  for (const id of Object.keys(book.signals).filter((x) => !(x in NEW_TALES))) for (const o of outcomesOf(id)) it(`${signalName(id)}, "${o.label}": says all that changes`, () => {
    const says = [o.price, ...o.dear, o.gain, ...o.more].join(" ");
    for (const [ship, of] of Object.entries(ships)) {
      const s = meets(of(opens(actOf(id))), id);
      // What would give her nothing cannot be chosen: containers, when no rack is empty.
      if (!quick.legal(s).some((a) => a.key === `choose:${o.id}`)) { expect([ship, o.gain], o.id).toEqual(["with no rack empty", tongue.words(book.signals[id]!.choices.find((c) => c.id === o.id)!.gain.filter((u) => u.v === "containers"))]); continue; }
      const pressedOnce = play(s, `choose:${o.id}`), then = answered(pressedOnce);
      const said = (line: string): void => expect(says, `${ship}: ${line}`).toContain(line);
      const by = (k: "day" | "lights" | "blood" | "bloodMax" | "racks" | "containers"): number => then[k] - s[k];
      const days = by("day"), lit = by("lights") + days, most = by("bloodMax"), blood = by("blood") - Math.max(0, most), full = ship === "with no rack empty";
      // In the game's own words, as they are now.
      const use = (v: string, more: Record<string, string | number> = {}): void => said(tongue.words([{ v, ...more }]));
      if (days !== 0) use("days", { n: days });
      if (lit !== 0) use("lights", { n: lit });
      if (most !== 0) { use("bloodMax", { n: most }); said(FOLLOWS_SAY.fuller(most)); }
      if (blood !== 0) use(blood > 0 ? "heal" : "hurt", { n: Math.abs(blood) });
      if (by("racks") !== 0) use("racks", { n: by("racks") });
      if (by("containers") !== 0 && !full) use(by("containers") > 0 ? "containers" : "pay", { n: Math.abs(by("containers")) });
      const uses = book.signals[id]!.choices.flatMap((c) => (c.id === o.id ? [...c.price, ...c.gain] : [])), shows = uses.filter((u) => u.v === "parts"), stranger = uses.some((u) => u.v === "person");
      if (full && by("racks") < 0) { said(FOLLOWS_SAY.fewer); expect(pressedOnce.asks[0]?.ask).toBe("room"); expect(quick.legal(pressedOnce).map((a) => a.key)).toContain("over:container"); }
      const had = new Map(s.deck.map((c) => [c.uid, c])), kept = new Set(then.deck.map((c) => c.uid));
      for (const c of then.deck) {
        if (!had.has(c.uid)) { if (shows.length > 0) said(tongue.words(shows)); else use("card", { id: c.id }); }
        else if (had.get(c.uid)?.level !== c.level) use("further");
      }
      if ((then.out ?? []).length > (s.out ?? []).length) said(tongue.words(uses.filter((u) => u.v === "away"))); else if (s.deck.some((c) => !kept.has(c.uid))) use("home");
      for (const p of then.people.slice(s.people.length)) if (stranger) use("person"); else use("gain", { id: p.id });
      for (const how of then.begins.filter((b) => !s.begins.includes(b))) use("next", { how });
      if (then.awaits.length > s.awaits.length) said(FOLLOWS_SAY.awaits);
      if (JSON.stringify(then.told) !== JSON.stringify(s.told)) said(tongue.words(uses.filter((u) => u.v === "know")));
      const follows = o.follows.filter((f) => !f.ifFirst || s.tally.home === 0).map((f) => f.signal);
      expect([...then.promises, ...then.returns].map((p) => p.id), ship).toEqual(follows);
      // What no line of the page speaks of has not changed.
      expect([then.act, then.arms, then.chart], ship).toEqual([s.act, s.arms, s.chart]);
    }
  });

  it("says what follows, all the way down, and each signal that follows says from where", () => {
    for (const id of Object.keys(book.signals)) for (const o of outcomesOf(id)) for (const f of o.follows) {
      expect(toldAt(id)).toContain(`${FOLLOWS_SAY.when(f)} ${signalName(f.signal)} ${toldAt(f.signal)}`);
      if (f.ifFirst) expect(book.signals[f.signal]?.orHome).toBe(true); else if (f.at === undefined) expect(book.signals[f.signal]?.after).toBe(id); else expect(rootOf(f.signal)).toBe(rootOf(id));
    }
    for (const id of Object.keys(book.signals).filter((x) => rootOf(x) !== x)) expect(toldAt(id)).toContain(`It follows from a choice at ${signalName(book.signals[id]?.after ?? book.signals[id]?.inside ?? "")}`);
  });

  it("says when and where whoever comes back stands as the run does it: at a stop of the kind it names, in the next act or some days later, and never at a signal", () => {
    const kinds = { port: "At a dock", quiet: "In the drift", fight: "At a fight", lifeboat: "At an escape pod" } as Readonly<Record<string, string>>;
    let seen = 0;
    for (const id of Object.keys(book.signals)) for (const o of outcomesOf(id)) for (const f of o.follows.filter((x) => x.at === undefined)) {
      const when = FOLLOWS_SAY.when(f), s = play({ ...opens(1), place: { at: "seam" }, promises: [{ id: f.signal, act: 1 }] }, "on"), stop = s.chart.stops.find((x) => x.id === s.returns[0]?.stop)!;
      if (s.chart.stops.some((x) => kinds[x.kind] === when.slice(0, kinds[x.kind]?.length))) expect(when, f.signal).toMatch(new RegExp(`^${kinds[stop.kind]} ${typeof book.signals[f.signal]?.back?.when === "number" ? "3 or 4 days later, or " : ""}in the next act`));
      expect(sailsTo(s, stop.id).place).toEqual({ at: "signal", id: f.signal });
      expect(sailsTo(s, signalsOn(s)[0] as string).place).not.toEqual({ at: "signal", id: f.signal });
      seen++;
    }
    expect(seen).toBeGreaterThan(8);
  });

  it("says what cannot be chosen, and that a fight pays", () => {
    const whole = { ...opens(2), blood: opens(2).bloodMax, containers: 0 }, poor = meets(whole, "tableLaid"), broke = meets(whole, "afloat");
    expect([quick.legal(poor).map((a) => a.key), quick.legal(broke).map((a) => a.key)]).toEqual([["choose:chair", "leave"], ["choose:keep", "leave"]]);
    const can = (s: RunState, choice: string): boolean => quick.legal(s).some((a) => a.key === `choose:${choice}`);
    for (const id of Object.keys(book.signals)) for (const o of outcomesOf(id)) {
      const signal = book.signals[id]!, rich = ships["with room"]!;
      // One that asks for somebody aboard, or for a part off a wreck, never comes to a ship that has none.
      if (signal.needs !== undefined) continue;
      if (signal.after !== undefined || (signal.acts ?? [LAST]).includes(LAST)) expect(can(meets(rich(opens(LAST)), id), o.id), `${id} ${o.id}`).toBe(!o.more.some((m) => m.includes("no act comes after")));
      if (o.dear.includes(FOLLOWS_SAY.fewer)) {
        const s = rich(opens(actOf(id))), parts = Array.from({ length: s.racks - joinedLater(s) }, (_, i): CardInDeck => ({ uid: `x${i}`, id: "sling", level: 0, way: null, from: "port" }));
        expect(can(meets({ ...s, containers: 0, deck: [...s.deck, ...parts] }, id), o.id), `${id} ${o.id}`).toBe(false);
      }
      if (o.dear.includes(FOLLOWS_SAY.fight)) {
        const s = meets(rich(opens(actOf(id))), id), met = play(s, `choose:${o.id}`), group = (met.place as Extract<Place, { at: "fight" }>).group;
        expect([book.groups[group]?.act, s.shown.groups.includes(group)]).toEqual([s.act, false]);
        expect(play(met, "f:hold").asks[0]?.ask).toBe("wrecks");
      }
    }
  });

  it("is found by a word of its story, which does not say where the word stands", () => {
    expect(lookUp("letter from home").map((e) => e.title)).toEqual(["A Letter from Home", "In a signal: An Arm Overdue"]);
    for (const id of Object.keys(book.signals)) {
      const root = rootOf(id), { says, choices } = taleOf(id);
      for (const word of [says, ...Object.values(choices)].join(" ").match(/[A-Za-z]{5,}/g) ?? []) {
        const hit = lookUp(word).find((e) => e.id === `u:${root}`);
        expect(hit, `${word} of ${id}`).toBeDefined();
        if (hit?.title !== signalName(root)) expect([hit?.title, hit?.short]).toEqual([FOLLOWS_SAY.found(signalName(root)), FOLLOWS_SAY.says(word)]);
      }
      if (root !== id) expect(lookUp(signalName(id).replace(/^(The|An?) /, "")).map((e) => e.id)).toEqual(expect.arrayContaining([`u:${id}`, `u:${root}`]));
    }
  });
});

describe("what people ask", () => {
  it.each(Object.keys(EXACT_FOES))("says beside %s what it does", (id) => {
    expect(book.foes[id], id).toBeDefined();
    NAMED[id]!();
  });

  for (const [rule, asked] of Object.entries(QUESTIONS)) for (const q of asked) it(`${rule}: ${q.q} ${q.a}`, () => PLAYED[q.id as keyof typeof PLAYED]());
  it("has a proof for every answer, and no proof for none", () => {
    expect(Object.keys(PLAYED).sort()).toEqual(Object.values(QUESTIONS).flatMap((x) => x.map((q) => q.id as string)).sort());
  });
});
