// The rule that picks a voice. It listens to every step of a run and says at most one thing at a time: the rarest moment
// that nobody has spoken of yet. Nothing here changes what the run does.

import type { Book } from "../../../packages/run/src/book.ts";
import type { Run } from "../../../packages/run/src/run.ts";
import type { RunEvent, RunState, Stepped } from "../../../packages/run/src/types.ts";
import type { Ev, Fight } from "../fight/index.ts";
import { type Kinds, loadedIn, parkedAt, turnOf, worstOf } from "./moments.ts";
import { newBout, newStory, type Spoken, type Story } from "./state.ts";

export type Line = { readonly who: string; readonly when: string; readonly act?: number; readonly says: string };

export type Voices = {
  readonly lines: readonly Line[];
  readonly rare: Readonly<Record<string, number>>;
  readonly always: { readonly opening: Line; readonly failed: Line; readonly license: Line; readonly traffic: Line };
  /** What the driver of a boss says as it comes on, by group. */
  readonly bosses: Readonly<Record<string, { readonly who: string; readonly says: string }>>;
  readonly last: { readonly begins: string; readonly scratched: string; readonly twice: string; readonly left: readonly (readonly [number, string])[] };
  readonly kinds: Kinds;
};

const CREW = ["pell", "moose", "jo"];
/** From how many coins on she hears them, and from how many cards on the deck is too heavy. */
const RICH = 240;
const HEAVY = 30;
const LOUD = 30;

/** The same number for the same words: which of two lines is said must not depend on anything a replay does not have. */
function hash(...of: readonly (string | number)[]): number {
  let h = 0x811c9dc5;
  for (const c of of.join(" ")) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193) >>> 0;
  return h;
}

export function storied(run: Run, book: Book, voices: Voices): Run {
  const rarity = (when: string): number => voices.rare[when] ?? 1;

  /** The line for the rarest of these moments that one of these people has not said yet. */
  function find(s: RunState, story: Story, when: Iterable<string>, who: readonly string[], least = 1): { readonly i: number; readonly line: Line; readonly rare: number } | null {
    const of = new Set(when);
    const open = voices.lines.flatMap((line, i) => (of.has(line.when) && who.includes(line.who) && (line.act ?? s.act) === s.act && rarity(line.when) >= least && !story.said.includes(`${i}`) ? [{ i, line, rare: rarity(line.when) }] : []));
    if (open.length === 0) return null;
    const most = Math.max(...open.map((x) => x.rare));
    const best = open.filter((x) => x.rare === most);
    return best[hash(s.dice.seed, story.said.length, best.length) % best.length] ?? null;
  }
  const spoken = (line: Line): Spoken => ({ who: line.who, says: line.says, ...(line.who === "gloria" ? { fails: true as const } : {}) });
  function say(story: Story, ...lines: readonly Spoken[]): void {
    story.now = { n: story.now.n + 1, lines };
    for (const l of lines) if (l.who === "gloria") {
      story.reason = l.says;
      story.hush = 0;
      if (l.fails) story.deeds.fails++;
    }
  }
  function use(story: Story, found: { readonly i: number; readonly line: Line }): void {
    story.said.push(`${found.i}`);
    say(story, spoken(found.line));
  }

  // -------------------------------------------------------------------------
  // In a fight.

  function begins(s: RunState, story: Story): void {
    if (s.place.at !== "fight") return;
    const { group, rank } = s.place;
    const f = s.place.fight as Fight;
    story.fights++;
    story.fight = newBout();
    if (s.hull / s.hullMax < 0.5) story.fight.low = s.hull / s.hullMax < 0.25 ? 2 : 1;
    if (last(s)) return say(story, gloria(s, voices.last.begins, false));
    const boss = voices.bosses[group];
    if (rank === "boss" && boss) {
      // Its driver explains, and one of the crew has something to say about that.
      const crew = find(s, story, ["boss", `begins:${group}`], CREW);
      if (crew) story.said.push(`${crew.i}`);
      return say(story, { who: "other", name: boss.who, says: boss.says }, ...(crew ? [spoken(crew.line)] : []));
    }
    if (story.fights === 2) return say(story, spoken(voices.always.traffic));
    if (story.fights < 2) return;
    const when = ["begins", ...(rank === "hard" ? ["hard"] : []), ...f.foes.map((x) => `with:${x.kind}`)];
    const found = find(s, story, when, story.hush >= 2 ? ["gloria", ...CREW] : CREW);
    // Most fights begin with nobody saying anything.
    if (!found || (found.rare < 2 && found.line.when !== "hard" && hash(s.dice.seed, story.fights) % 4 > 0)) return;
    use(story, found);
    if (found.line.who === "gloria") story.fight.gloria++;
    else story.fight.crew++;
  }

  const last = (s: RunState): boolean => s.place.at === "fight" && s.place.rank === "boss" && s.act === book.numbers.acts;
  /** Without her microphone she has to shout. */
  const gloria = (s: RunState, says: string, fails: boolean): Spoken => ({ who: "gloria", says, ...(fails ? { fails: true as const } : {}), ...(s.artifacts.some((a) => a.id === "microphone") ? { name: "shouting" } : {}) });

  function lastFight(s: RunState, story: Story, when: ReadonlySet<string>): void {
    if (s.place.at !== "fight") return;
    const { foes, foesMax } = book.door.health(s.place.fight);
    const share = foes / foesMax;
    const was = story.fight.share;
    story.fight.share = share;
    if (share >= was) return;
    if (was === 1) return say(story, gloria(s, voices.last.scratched, false));
    const crossed = voices.last.left.filter(([at]) => share <= at && was > at).at(-1);
    if (crossed) return say(story, gloria(s, crossed[1], /fail/.test(crossed[1])));
    if (when.has("twice") && !story.said.includes("twice")) {
      story.said.push("twice");
      say(story, gloria(s, voices.last.twice, false));
    }
  }

  function turn(s: RunState, r: Stepped, story: Story): void {
    const place = s.place as Extract<RunState["place"], { at: "fight" }>;
    const before = place.fight as Fight;
    const to = r.state;
    const after = to.place.at === "fight" && to.place.fight !== null && to.asks.length === 0 ? (to.place.fight as Fight) : null;
    const events = r.events.flatMap((e) => (e.e === "fight" ? [e.event as Ev] : []));
    const bout = story.fight;
    for (const id of loadedIn(before)) story.deeds.played[id] = (story.deeds.played[id] ?? 0) + 1;
    const when = turnOf(before, after, events, voices.kinds, bout, story.deeds);
    const worst = worstOf(before, events, place.group, last(s));
    if (worst && worst.score > (story.worst?.score ?? 0)) story.worst = worst;
    const parked = after && parkedAt(after, place.group);
    if (parked && parked.score > (story.parked?.score ?? 0)) story.parked = parked;
    if (last(s)) return lastFight(to, story, when);

    const won = r.events.some((e) => e.e === "fightWon");
    if (!after && !won) return;
    if (won) {
      when.add("win");
      when.add(`won:${place.group}`);
      if (bout.hurt === 0) when.add("clean");
      if (before.turn <= 2) when.add("quick");
      if (bout.left + bout.right === 0 && bout.loud === 0) when.add("silentWin");
      if (bout.loud >= LOUD) when.add("loudFight");
      if (place.rank === "boss") story.after = place.group;
    }
    // The first turn of the first fight is hers, and Mr. Pell's answer.
    if (story.fights === 1 && !story.said.includes("failed")) {
      story.said.push("failed");
      bout.gloria++;
      bout.crew++;
      bout.spoke = true;
      return say(story, spoken(voices.always.failed), spoken(voices.always.license));
    }
    if (story.fights === 1 && story.deeds.left + story.deeds.right > 0 && !voices.lines.some((l, i) => l.when === "firstHonk" && story.said.includes(`${i}`))) when.add("firstHonk");
    const hers = bout.gloria < (place.rank === "boss" ? 2 : 1) ? find(s, story, when, ["gloria"], won ? 1 : 2) : null;
    const crews = bout.crew < 3 ? find(s, story, when, won ? [...CREW, "dunn"] : CREW, bout.crew > 0 ? 3 : won ? (hash(s.dice.seed, story.fights) % 3 === 0 ? 1 : 2) : before.turn > 2 ? 1 : 2) : null;
    // Two turns in a row are only for something that seldom comes.
    const least = bout.spoke ? 3 : 1;
    bout.spoke = false;
    const found = hers && (!crews || hers.rare >= crews.rare) ? hers : crews;
    if (!found || found.rare < least) return;
    use(story, found);
    bout.spoke = true;
    if (found.line.who === "gloria") bout.gloria++;
    else bout.crew++;
    story.here = { stop: `${s.act}:${s.path.length}`, n: 1 };
  }

  // -------------------------------------------------------------------------
  // Between fights.

  function road(s: RunState, key: string, r: Stepped, story: Story): void {
    const to = r.state;
    const when = new Set<string>();
    const low = to.hull / to.hullMax;
    const stop = `${to.act}:${to.path.length}`;
    const { place } = s;
    const began = (e: RunEvent["e"]): boolean => r.events.some((x) => x.e === e);
    if (key.startsWith("sail:")) story.hush++;
    if (key === "pass") when.add("noCard");
    if (key.startsWith("take:")) when.add("tookCard");
    const tickets = (x: RunState): number => x.deck.filter((c) => book.cards[c.id]?.rarity === "curse").length;
    if (tickets(to) > tickets(s)) when.add(tickets(to) >= 3 ? "ticketThree" : "ticket");
    if (r.events.some((e) => e.e === "card" && e.what === "upgraded" && book.cards[e.id]?.does.some((u) => u.v === "hit"))) when.add("tunedHonk");

    const inShop = to.place.at === "shop";
    if (inShop && place.at !== "shop") {
      story.stations++;
      story.bought = 0;
      when.add("station");
      if (story.stations > 1) when.add("stationAgain");
      if (low < 0.3) when.add("stationLow");
      if (!run.legal(to).some((a) => a.do === "buy")) when.add("poor");
    }
    if (place.at === "shop") {
      if (key.startsWith("buy:")) { story.bought++; when.add(to.gold < 10 ? "boughtLast" : "bought"); }
      if (key.startsWith("pick:")) { story.bought++; when.add("threwOut"); }
      if (key === "leave") when.add(story.bought === 0 ? "leftEmpty" : "bought");
    }
    if (to.place.at === "dock" && place.at !== "dock") {
      story.garages++;
      when.add(low === 1 ? "garageWhole" : low < 0.25 ? "garageWreck" : "garageHurt");
      if (story.garages === 3) when.add("garageThird");
      if (story.after === "bossOne") when.add("garageAfterBus");
      if (tickets(to) > 0) when.add("garageTicket");
    }
    if (place.at === "dock" && to.place.at !== "dock") {
      when.add("garageLeft");
      if (to.hull > s.hull) when.add("repaired");
      if (began("card")) when.add("tuned");
    }
    if (key.startsWith("choose:") && place.at === "event") {
      when.add("choice");
      if (to.act === 3) when.add("choiceCoast");
      if (low < 0.25) when.add("choiceLow");
      if (story.after !== null) when.add("choiceAfterBoss");
      const next = to.chart.stops.find((x) => x.id === to.path.at(-1))?.next ?? [];
      if (next.length > 0 && next.every((id) => to.chart.stops.find((x) => x.id === id)?.kind === "fight")) when.add("choiceBeforeFight");
    }
    if (to.place.at === "chart") {
      if (to.path.length === 0 && place.at === "chart" && to.act === 1) when.add("map");
      if (key === "on" && to.act === 2) when.add("roadTwo");
      if (key === "on" && story.after !== null) when.add(story.after === "bossOne" ? "afterBossOne" : "afterBossTwo");
      if (low < 0.2) when.add("seenLow");
      if (to.gold >= RICH) when.add("rich");
      if (to.deck.length > HEAVY) when.add("heavy");
    }
    if (when.size === 0) return;
    // At a stop its own people talk, and between two roads the pictures do.
    if (to.place.at === "event" || to.place.at === "seam" || to.place.at === "end" || to.place.at === "fight") return;
    if (story.here.stop !== stop) story.here = { stop, n: 0 };
    // Two at a gas station or a garage, and one more on the way out.
    const leaving = (place.at === "shop" && !inShop) || (place.at === "dock" && to.place.at !== "dock");
    if (story.here.n >= (leaving ? 3 : inShop || to.place.at === "dock" ? 2 : 1)) return;
    const locals = inShop ? ["wes", "jo"] : to.place.at === "dock" ? ["sal"] : ["hitch", "dunn", "sal", "wes", ...CREW];
    const found = find(to, story, when, story.hush >= 2 && !inShop && to.place.at !== "dock" ? ["gloria", ...locals] : locals);
    if (!found || (found.line.when === "tookCard" && hash(to.dice.seed, story.said.length, stop) % 3 > 0)) return;
    use(story, found);
    story.here.n++;
    if (/After/.test(found.line.when)) story.after = null;
  }

  return {
    ...run,
    newRun(of) {
      const s = run.newRun(of);
      const story = newStory();
      say(story, spoken(voices.always.opening));
      return { ...s, story };
    },
    step(s, key) {
      const r = run.step(s, key);
      const inFight = s.place.at === "fight" && s.asks.length === 0;
      if (!r.ok || s.story === null || (inFight && key !== "f:end")) return r;
      const story = structuredClone(s.story);
      if (inFight) turn(s, r, story);
      else road(s, key, r, story);
      if (r.events.some((e) => e.e === "fightBegun")) begins(r.state, story);
      const heard: RunEvent[] = story.now.n === s.story.now.n ? [] : story.now.lines.map((line) => ({ e: "voice", who: line.who === "other" ? (line.name ?? "") : line.who, says: line.says }));
      return { ...r, state: { ...r.state, story }, events: [...r.events, ...heard] };
    },
  };
}
