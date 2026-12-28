// "You have to include pieces that, when you read them, they're connected even if it's just an algorithm throwing shit together" (the owner, 2026-12-27): an event says by name what of this run it is about, whoever comes back for it
// means the same one, and what is promised for the landing is there when she lands.

import { expect, test } from "vitest";
import { signalWords } from "../client/say.ts";
import { book } from "../content/index.ts";
import { type About, aboutHere } from "../rules/about.ts";
import { foesIn, grafted } from "../rules/reckon.ts";
import { anySignal } from "../rules/stock.ts";
import type { RunState } from "../rules/types.ts";
import { begin, must, quick, wander } from "./quick.ts";

test("an event names who or what of this run it is about, those who come back mean the same, and no gap is ever read", () => {
  const met = { named: 0, plain: 0, again: 0 };
  for (let seed = 1; seed <= 40; seed++) {
    const had = new Map<string, RunState["chosen"][number]["about"]>();
    wander(seed, (s) => {
      // Whoever is to come back means the one that it was about.
      const last = s.chosen.at(-1);
      if (last?.about !== undefined) for (const p of [...s.promises, ...s.returns]) if (book.signals[p.id]?.after === last.signal) { expect(p.about, p.id).toEqual(last.about); met.again++; }
      const { page, legal } = quick.observe(s);
      if (!("at" in page) || page.at !== "signal") return;
      const signal = book.signals[page.id]!, words = signalWords(page.id, page.about), all = [...words.says, ...page.choices.flatMap((c) => [words.choice(c.id), c.price, c.gain])].join(" ");
      expect(all, page.id).not.toMatch(/[{}]|undefined/);
      expect(page.choices.some((c) => legal.some((a) => a.key === `choose:${c.id}`)) || legal.some((a) => a.key === "leave"), page.id).toBe(true);
      const { who, left, uid, foe } = page.about ?? {};
      if (who !== undefined) expect(s.people.some((p) => p.id === who) || signal.after !== undefined, `${page.id}: ${who}`).toBe(true);
      if (left !== undefined) expect(s.people.some((p) => p.id === left), `${page.id}: ${left}`).toBe(false);
      if (uid !== undefined) expect(s.deck.some((c) => c.uid === uid), page.id).toBe(true);
      if (signal.last !== undefined) expect(signal.last, page.id).toContain(s.bosses.at(-1));
      if (foe !== undefined) expect(s.story.some((l) => l.what === "won"), page.id).toBe(true);
      if ((signal.about ?? []).length > 0) met[page.about === undefined ? "plain" : "named"]++;
      // Whoever comes back is about the one it was about when she chose that.
      const was = signal.after === undefined ? undefined : had.get(signal.after);
      for (const kind of signal.about ?? []) if (was?.[kind] !== undefined && kind !== "day" && kind !== "ahead" && kind !== "boss") { expect(page.about?.[kind], `${page.id}: ${kind}`).toBe(was[kind]); met.again++; }
      had.set(page.id, page.about);
    }, begin(seed, seed % 2 ? "hard" : "regular"));
  }
  expect(met.named).toBeGreaterThan(8); expect(met.again).toBeGreaterThan(1);
});

test("what is promised for the landing comes as she lands, the lights by the number that the chart says", () => {
  const gives = [{ v: "lights", n: 9 }, { v: "next", how: "rested" }] as const; let seen = 0;
  for (let seed = 1; seed <= 40 && seen === 0; seed++) wander(seed, (s) => {
    if (s.place.at !== "chart" || s.asks.length > 0 || s.act !== book.numbers.acts) return;
    const at = { ...s, lights: 12, containers: 3, landing: [{ signal: "bets", choice: "bet", gives }] } as RunState, stop = quick.observe(at).chart.stops.find((x) => x.kind === "boss" && x.open);
    if (stop === undefined) return;
    const { state } = must(at, `go:${stop.id}`);
    expect(state.lights).toBe(stop.after.lights);
    expect(state.lights - must({ ...at, landing: [] }, `go:${stop.id}`).state.lights).toBe(9);
    expect([state.place.at, state.begins.filter((b) => b === "rested").length - at.begins.filter((b) => b === "rested").length]).toEqual(["arrival", 1]);
    seen++; return "stop";
  }, begin(seed));
  expect(seen).toBeGreaterThan(0);
});

// 2026-12-27, 392 runs counted: "House for Sale" had nothing for whoever had paid the house off in 18 of 36 runs, for every cubicle was full or there was no container left; so with Back from Home in 7 of 17, with The Shadow of a Hand in 5 of 14.
test("whatever state she is in, an event that comes has something she can do, and whoever comes back has something for her", () => {
  const at: RunState[] = [];
  for (const act of [1, 2, 3]) for (let seed = 1, n = 0; n < 3; seed++) wander(seed * 7 + act, (s, events) => (s.act === act && events.some((e) => e.e === "stop") && s.asks.length === 0 ? (at.push(s), n++, "stop") : undefined));
  const poor = { containers: 0 }, whole = (s: RunState) => ({ blood: s.bloodMax }), full = (s: RunState) => ({ racks: grafted(s) + s.containers });
  const worst: readonly ((s: RunState) => Partial<RunState>)[] = [() => ({}), () => poor, whole, full, () => ({ blood: 1 }), () => ({ lights: 1 }), () => ({ lights: 40 }), (s) => ({ ...poor, ...whole(s), racks: grafted(s) }), (s) => ({ ...whole(s), ...full(s), begins: ["weak"], awaits: ["lifeboat", "ports", "graveyard"] }), (s) => ({ ...poor, blood: 1, lights: 1, racks: grafted(s) })];
  const met = { came: 0, kept: 0, back: 0 }, ids = Object.keys(book.signals), can = (s: RunState): boolean => quick.legal(s).some((a) => a.key.startsWith("choose:"));
  for (const base of at) for (const [i, bad] of worst.entries()) for (const id of ids) {
    const s = { ...base, ...bad(base) } as RunState, { after, inside, needs } = book.signals[id]!, about = aboutHere(book, s, id), page = { ...s, place: { at: "signal", id, ...(about === undefined ? {} : { about }) } } as RunState;
    if (inside !== undefined) continue;
    if (after === undefined) { if (anySignal(book, { ...s, promises: [], returns: [], shown: { ...s.shown, signals: ids.filter((x) => x !== id) } }) !== id) { met.kept++; continue; } met.came++; }
    else if (needs !== undefined && !s.people.some((p) => p.id === needs)) continue; else met.back++;
    expect(can(page), `${id}, act ${s.act}, state ${i}`).toBe(true);
  }
  expect(Object.entries(met).filter(([, n]) => n < 100)).toEqual([]);
});

// "The pilot who put two holes in you has lost his ship" was said to a reader who had never been hit (a whole run read, 2026-12-27).
/** Words that say of her, or of what is hers, that something has happened. */
const PAST = /\b[Yy]ou(?:r \w+| all)? (?:have |had |have been |had been )?(?!need|want|feed|speed|bleed|proceed)(?:\w+ed|broke|broken|built|bought|brought|came|cut|did|fed|found|fought|gave|got|had|held|hit|kept|left|let|lost|made|met|paid|put|said|sank|sent|set|shot|slept|sold|stole|struck|sunk|took|told|went|won)\b|\b(?:bit|broke|cut|had|hit|hurt|lost|put|robbed|saved|shot|struck|took)\b[^.]*\b(?:in|from|off|of) you\b|\b(?:bit|hit|hurt|robbed|saved|shot|struck) you\b/;
const won = (s: RunState): readonly string[] => s.story.flatMap((l) => (l.what === "won" ? [l.id, ...foesIn(book, s, l.id)] : []));
/** What an event that nothing before it brings says of her past, and whether that was so. What the comic before the first day shows is so in every run, and what the event itself tells as news needs nothing. */
const HAPPENED: Readonly<Record<string, (s: RunState, about: About) => boolean>> = {
  onYourBack: () => true, theHead: () => true, thief: () => true, strike: () => true, baitBlast: (s) => s.chosen.some((c) => c.signal.startsWith("bait")),
  loveLetters: () => true, radioOne: () => true, leftBehind: (s, { left }) => left === undefined || s.story.some((l) => l.what === "refused" && l.id === left), oldestHuman: (s) => won(s).length > 0, theBill: (s, { broken }) => broken === undefined || won(s).length >= Number(broken),
};
test("whatever an event says has happened to her has happened in this run", () => {
  const told = (id: string, about?: About): string[] => signalWords(id, about).says.filter((x) => PAST.test(x));
  for (const [id, x] of Object.entries(book.signals)) if (x.after === undefined && told(id).length > 0) expect(HAPPENED[id], `${id}: "${told(id).join(" ")}"`).toBeDefined();
  let met = 0;
  for (let seed = 1; seed <= 40; seed++) wander(seed, (s) => {
    const { page } = quick.observe(s); if (!("at" in page) || page.at !== "signal") return;
    const { id, about = {} } = page, { after } = book.signals[id]!, says = told(id, about).join(" "), names = [about.foe, about.boss].filter((x) => x !== undefined);
    // A ship that it names is one she has broken.
    for (const x of names) expect(won(s), `${id}: ${x}`).toContain(x);
    if (after === undefined) { if (says !== "") { met++; expect(HAPPENED[id]?.(s, about), `${id}: "${says}"`).toBe(true); } return; }
    const brings = book.signals[after]!.choices.filter((c) => c.gain.some((u) => u.v === "promise" && u["id"] === id)).map((c) => c.id); met++;
    expect(s.chosen.some((c) => c.signal === after && c.choice !== null && brings.includes(c.choice)) || (book.signals[id]!.orHome === true && s.tally.home > 0), `${id}: "${says}"`).toBe(true);
  }, begin(seed, seed % 2 ? "hard" : "regular"));
  expect(met).toBeGreaterThan(20);
});
