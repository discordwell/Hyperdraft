// Runs walked from the first page to the last fight, for what they show (pools.ts): a game on core, one behind a fight door (packages/run), and
// one whose run is its own, which brings `players/pools.ts`.
//
// Nobody is lost on the way: a run that ends in Act 1 shows Act 1's cards alone. On the map any way is as likely as another, as for the
// yardstick: how a player goes there moves the count by a few cards (`--fought` plays the fights and lets the player choose his way).

import { existsSync } from "node:fs";
import { pathToFileURL } from "node:url";
import type { CardDef, Game, RelicDef } from "@yard/core";
import { compareRiskWrites, deckKindsOf, isOffered } from "@yard/core";
import type { Book, CardOffer, FightDoor, Pilots, Rank, Run, RunState } from "@yard/run";
import { loose, packOf, pick, pilotsOf, runOf } from "@yard/run";
import { SKILLS, gameRefOf, loadGame, makeBot, manifestOf, parseFlags, splitFlags } from "@yard/sim";
import { packUrl, pathIn } from "../../core/node/manifest.ts";
import type { SeenOffer } from "../../discover/src/pool-seen.ts";
import { playSeenRun } from "../../discover/src/pool-seen.ts";
import type { Met, Offer, Pool, Seen, Stock } from "./pools.ts";
import { CARD, RARITIES } from "./pools.ts";

export type How = {
  readonly difficulty: "hard" | "regular";
  /** The fights are played and the player chooses his way; else a game on core takes each fight as won, for what one costs. */
  readonly fought: boolean;
};
export type Walk = { readonly stock: Stock; /** How it goes on its way, where that is not as this page says. */ readonly goes?: string; run(seed: number): Seen };
/** What a game's own `players/pools.ts` exports: the whole walk where its run is its own, or what the walk of a door cannot read. */
export type OwnPools = { readonly walk?: (how: How) => Walk; readonly also?: Also };
export type Also = {
  readonly pools: readonly Pool[];
  /** What this page lays out beside cards and artifacts on offer, each by what the game calls it. */
  laid(s: RunState): readonly Pick<Offer, "what" | "ids">[];
  /** Which of it this act takes. */
  took(s: RunState, key: string): string | null;
};

/** What a fight costs that is not played, as a share of full health: what BALANCE.md begins with. */
const TAKES = { normal: 0.08, elite: 0.2, boss: 0.3 } as const;
/** Whoever would be lost comes back with so much of his health. */
const SPARED = 0.3;
/** Turns after which a fight is closed as won. */
const LONG = 60;

const FROM: Readonly<Record<string, Offer["from"]>> = { opening: "opening", normal: "fight", elite: "hard", eliteRelic: "hard", boss: "boss", bossRelic: "boss", shop: "shop" };
const RANK = { normal: "fight", elite: "hard", boss: "boss", event: "event" } as const;

async function onCore(id: string, how: How): Promise<Walk> {
  compareRiskWrites(false);
  const game = await loadGame(gameRefOf(manifestOf(id)));
  const bot = makeBot(game, parseFlags(splitFlags(SKILLS.greedy.flags)).spec);
  const quick = { difficulty: how.difficulty, floor: SPARED, fightTurns: 0, takes: TAKES, anyWay: true } as const;
  // Where a fight can pay more cards than it would as it begins (the Beast: one more than his fullest cell held), it is played all the same.
  const most = game.rules.mechanics.defining.offer?.span(game, "normal").most ?? 0;
  const grows = most > 0 && playSeenRun(game, bot, quick, 1).cards.every((o) => o.s !== "normal" || o.ids.length < most);
  const plays = how.fought || grows;
  const laid = (what: string) => (o: SeenOffer): Offer => ({ act: o.a, from: FROM[o.s] ?? "event", what, ids: o.ids, took: o.took ?? [] });
  return {
    stock: stockOf(game),
    ...(plays && !how.fought ? { goes: "every fight played, any way over the map as likely as another" } : {}),
    run(seed) {
      const { anyWay, ...played } = quick, r = playSeenRun(game, bot, how.fought ? { ...played, fightTurns: LONG } : plays ? { ...played, anyWay, fightTurns: LONG } : quick, seed);
      return {
        seed, end: r.result, whole: r.result === "won", deck: r.deck, stops: r.stops,
        offers: [...r.cards.map(laid(CARD)), ...r.relics.map(laid("artifact")), ...r.given.map((o): Offer => ({ act: o.a, from: "given", what: o.s === "card" ? CARD : "artifact", ids: o.ids, took: o.ids }))],
        met: r.met.map((m) => ({ act: m.a, what: RANK[m.what], id: m.id, ...(m.at === undefined ? {} : { at: m.at }) })),
      };
    },
  };
}

function stockOf(game: Game): Stock {
  const { cards, relics, cases, acts, name } = game.content;
  const offered = <T extends { readonly id: string }>(of: Readonly<Record<string, T>>): T[] => Object.values(of).filter((x) => isOffered(game, x.id as never));
  const group = (r: RelicDef): string => (r.place?.at === "caller" ? "given by people" : r.rarity === "boss" ? "from a boss" : "");
  const things = offered(relics).filter((r) => (r.rarity as string) !== "starter" && r.place?.at !== "none");
  const act = [...new Set(acts.map((a) => a.act as number))];
  return {
    title: name, acts: Math.max(...act),
    pools: [
      ...RARITIES.map((r): Pool => ({ what: CARD, group: r, ids: offered(cards as Readonly<Record<string, CardDef>>).filter((c) => c.type !== "junk" && c.rarity === r).map((c) => c.id) })),
      ...["", "from a boss", "given by people"].map((g): Pool => ({ what: "artifact", group: g, ids: things.filter((r) => group(r) === g).map((r) => r.id) })),
    ].filter((p) => p.ids.length > 0),
    foes: act.flatMap((a) => (["normal", "elite", "boss"] as const).flatMap((t) => {
      const ids = Object.values(cases).filter((c) => c.act === a && c.tier === t).map((c) => c.id as string);
      return ids.length === 0 ? [] : [{ act: a, what: RANK[t], ids }];
    })),
    names: Object.fromEntries([...Object.values(cards), ...Object.values(relics)].map((x) => [x.id, x.name])),
    kinds: deckKindsOf(game).map((k) => ({ name: k.name, ids: k.cards })),
  };
}

// ---------------------------------------------------------------------------
// Behind a door

/** A door behind which nobody is lost: a lost fight counts as won and leaves some health, and one that goes on for ever is closed. */
function sparing(door: FightDoor): { readonly door: FightDoor; closes: boolean } {
  const it = {
    closes: false,
    door: {
      ...door,
      over: (f: unknown) => (it.closes || door.over(f) !== null ? ("won" as const) : null),
      result(f: unknown) {
        const r = door.result(f);
        return door.over(f) === "won" || r.health > 0 ? r : { ...r, health: Math.max(1, Math.ceil(SPARED * door.health(f).youMax)) };
      },
    },
  };
  return it;
}

function behindDoor(title: string, whole: Book, pilots: Pilots, also: Also | undefined, how: How): Walk {
  const spared = sparing(whole.door), book: Book = { ...whole, door: spared.door }, run: Run = runOf(book), at = Object.entries(whole.cards);
  const artifacts = Object.entries(whole.artifacts ?? {}), tier = (t: string): string => (t === "boss" ? "from a boss" : "");
  const act = Array.from({ length: whole.numbers.acts }, (_, i) => i + 1);
  return {
    stock: {
      title, acts: whole.numbers.acts, names: Object.fromEntries([...at, ...artifacts].map(([id]) => [id, whole.tongue.name(id)])),
      pools: [
        ...RARITIES.map((r): Pool => ({ what: CARD, group: r, ids: at.filter(([, c]) => c.rarity === r).map(([id]) => id) })),
        ...["", "from a boss"].map((g): Pool => ({ what: "artifact", group: g, ids: artifacts.filter(([, a]) => tier(a.tier) === g).map(([id]) => id) })),
        ...(also?.pools ?? []),
      ].filter((p) => p.ids.length > 0),
      foes: act.flatMap((a) => (["fight", "hard", "boss"] as const).flatMap((what) => {
        const ids = Object.entries(whole.groups).filter(([, g]) => g.act === a && g.rank === what).map(([id]) => id);
        return ids.length === 0 ? [] : [{ act: a, what, ids }];
      })),
      kinds: [...new Set(at.map(([, c]) => c.build))].map((build) => ({ name: build, ids: at.flatMap(([id, c]) => (c.build === build ? [id] : [])) })),
    },
    run(seed) {
      const [knows, looks] = [pilots.knows(seed), pilots.looks(seed)];
      // What to take is chosen by the one who knows; a fight that is lost counts as won, so the quicker of the two may fight it.
      return seen(run, spared, how.fought ? knows : (s) => (s.place.at === "fight" && s.asks.length === 0 ? looks(s) : knows(s)), also, seed, how);
    },
  };
}

function seen(run: Run, spared: { closes: boolean }, player: (s: RunState) => string, also: Also | undefined, seed: number, how: How): Seen {
  let s = run.newRun({ seed, difficulty: how.difficulty });
  const first = s.deck.length, roads = loose(seed), offers: Offer[] = [], met: Met[] = [], stops: number[] = [];
  let turns = 0, steps = 0, shop = "", last = "", end = "won";
  let extra: { readonly ids: readonly string[]; readonly took: string[] }[] = [];
  const lay = (from: Offer["from"], what: string, ids: readonly string[]): string[] => {
    const took: string[] = [];
    if (ids.length > 0) offers.push({ act: s.act, from, what, ids, took });
    return took;
  };
  const from = (f: string): Offer["from"] => (f === "fight" || f === "hard" || f === "boss" || f === "opening" ? f : "event");
  // What lies there now and can be taken: an offer as it is answered, a shop's shelf as long as one stands before it.
  let open: { readonly [what: string]: { readonly ids: readonly string[]; readonly took: string[] } } = {};
  while (run.ended(s) === null) {
    if (++steps > 20_000) return { seed, whole: false, end: "does not end", offers, met, stops, deck: { first, last: s.deck.length, better: 0 } };
    const acts = s.place.at === "fight" && s.asks.length === 0 ? [] : run.legal(s), ways = how.fought ? [] : acts.filter((a) => a.do === "go");
    const key = ways.length > 0 ? pick(roads, ways).key : player(s), act = acts.find((a) => a.key === key), [ask] = s.asks;
    if (s.place.at !== "fight" || s.asks.length > 0) turns = 0;
    else if (key === "f:end") spared.closes = ++turns > LONG;
    if (ask?.ask === "offer") {
      const cards = act?.do === "take" || act?.do === "pass" ? (ask.cards ?? []) : [], things = act?.do === "hold" || act?.do === "decline" ? (ask.artifacts ?? []) : [];
      open = { [CARD]: { ids: cards.map((c) => c.id), took: lay(from(ask.from), CARD, cards.map((c) => c.id)) }, artifact: { ids: things, took: lay(from(ask.from), "artifact", things) } };
    } else if (s.asks.length === 0 && s.place.at === "shop") {
      const now = `${s.act}:${s.path.length}`, ids = (of: readonly (CardOffer | { readonly id: string })[]): string[] => of.map((x) => x.id);
      if (now !== shop) {
        const { cards, artifacts } = s.place.shelf;
        open = { [CARD]: { ids: ids(cards), took: lay("shop", CARD, ids(cards)) }, artifact: { ids: ids(artifacts), took: lay("shop", "artifact", ids(artifacts)) } };
      }
      shop = now;
    } else open = {};
    const beside = also?.laid(s) ?? [], page = JSON.stringify([s.act, s.path.length, beside]);
    if (page !== last) extra = beside.map(({ what, ids }) => ({ ids, took: lay(s.path.length === 0 ? "opening" : s.place.at === "event" ? "event" : "fight", what, ids) }));
    last = page;
    const its = also?.took(s, key) ?? null;
    if (its !== null) extra.find((x) => x.ids.includes(its) && !x.took.includes(its))?.took.push(its);
    const r = run.step(s, key);
    if (!r.ok) throw new Error(`seed ${seed}, after ${steps} acts: ${r.why}`);
    for (const e of r.events) {
      if (e.e === "fightBegun") met.push({ act: r.state.act, what: e.rank as Rank, id: e.group });
      else if (e.e === "card" && e.what === "added") joined(CARD, e.id);
      else if (e.e === "artifact") joined("artifact", e.id);
    }
    // An event, or a place of the game's own that has a name as one has.
    const told = eventOf(r.state);
    if (told !== null && !(told === eventOf(s) && s.path.length === r.state.path.length)) met.push({ act: r.state.act, what: "event", id: told });
    spared.closes = false;
    stops[s.act - 1] = Math.max(stops[s.act - 1] ?? 0, s.path.length, r.state.act === s.act ? r.state.path.length : 0);
    s = r.state;
  }
  if (run.ended(s) === "lost") end = "lost";
  return { seed, whole: end === "won", end, offers, met, stops, deck: { first, last: s.deck.length, better: s.deck.filter((c) => c.level > 0).length } };

  function joined(what: string, id: string): void {
    const at = open[what];
    if (at?.ids.includes(id) === true) at.took.push(id);
    // An artifact that is put on, taken off and put on again has come once.
    else if (what !== CARD && offers.some((o) => o.what === what && o.ids.includes(id))) return;
    else offers.push({ act: s.act, from: "given", what, ids: [id], took: [id] });
  }
}

const eventOf = ({ place }: RunState): string | null => (place.at !== "fight" && "id" in place && typeof place.id === "string" ? place.id : null);

const has = async <T>(file: string): Promise<T | undefined> => (existsSync(file) ? ((await import(pathToFileURL(file).href)) as T) : undefined);

export async function walkOf(id: string, how: How): Promise<Walk> {
  const m = manifestOf(id);
  const own = (await has<{ readonly pools?: OwnPools }>(pathIn(m, `yard/games/${id}/players/pools.ts`)))?.pools;
  if (own?.walk !== undefined) return own.walk(how);
  if (m.rules !== "own") return onCore(id, how);
  const pack = packOf(((await import(packUrl(m))) as Readonly<Record<string, unknown>>)[m.pack.export]);
  if (pack === null) throw new Error(`${id} has a run of its own: it needs players/pools.ts with \`pools: { walk }\` (packages/count/src/walks.ts)`);
  const its = (await has<{ readonly pilots?: Partial<Pilots> }>(pathIn(m, `yard/games/${id}/players/run.ts`)))?.pilots;
  return behindDoor(m.title, pack.content, { ...pilotsOf(pack.content, pack.rules), ...its }, own?.also, how);
}
