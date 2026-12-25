// The states `told.ts` opens a page and the interface on: some forty of a game, chosen for what they cover. Runs are
// played by the rules by the quick test player (moments.ts), every state of them is read for what it has (a kind of page,
// a boss, a status, a question a relic asks), and the few that together have the most are kept. Nobody names them by hand,
// so a page a game was given yesterday is among them today, and what no run came to is said.

import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import type { GameState } from "../packages/core/src/index.ts";
import { caseDef } from "../packages/core/src/index.ts";
import type { Heads } from "./heads.ts";
import { coreIn } from "./heads.ts";
import { walkSteps } from "./moments.ts";
import type { E, S } from "./own-player.ts";

/** A state of a run, with how one comes to it. `healed`: its hero was given health on the way, as no run gives it. */
export type Stand = { readonly name: string; readonly seed: number; readonly after: number; readonly healed: boolean; readonly state: S; readonly has: readonly string[] };
export type Stands = { readonly stands: readonly Stand[]; readonly runs: number; readonly won: number; /** What the game has and no state chosen. */ readonly missing: readonly string[] };

type Obj = Readonly<Record<string, unknown>>;
const isObj = (x: unknown): x is Obj => typeof x === "object" && x !== null && !Array.isArray(x);

/** What says how it is used and not what is there: every act by its key, the whole deck, the whole map. */
const NOT_READ = new Set(["legal", "playNames", "endTurnNames", "words", "deck", "stops", "paths", "upgrade", "tries", "costs", "lives", "gave", "otherwise", "climb", "unseen", "text", "says", "note", "said"]);
/** A value that names a thing: an id, never a sentence. */
const ID = /^[\w.:+-]{1,32}$/;

/** What a view has, each as its place in the view with the numbers taken out: that a part is there, and the ids it names. */
function partsOf(obs: unknown): Set<string> {
  const out = new Set<string>();
  const read = (x: unknown, at: string): void => {
    if (typeof x === "string") return void (ID.test(x) && out.add(`${at}=${x}`));
    if (Array.isArray(x)) return x.length === 0 ? undefined : (out.add(at), x.forEach((y) => read(y, `${at}[]`)));
    if (typeof x === "number" || x === true) return void (x !== 0 && out.add(at));
    if (!isObj(x)) return;
    out.add(at);
    for (const [k, y] of Object.entries(x)) if (!NOT_READ.has(k)) read(y, `${at}.${/^\d+[a-z]?$|:/.test(k) ? "#" : k}`);
  };
  read(obs, "");
  return out;
}

/** What each thing a state has is worth to somebody who reads forty of them. */
function worthOf(part: string): number {
  if (/^(?:page|end|boss|boss late) /.test(part)) return 40;
  if (/^(?:hard|many) /.test(part)) return 12;
  if (/^(?:asks|may) /.test(part)) return 15;
  if (/pending|\.does=|^\.\w+$/.test(part)) return 8;
  if (/\.(?:enemy|event|desk|hub|status|kind|choice|does)=/.test(part)) return 5;
  if (/\.(?:relic|case|id)=|\.mech\b|\.rule\b/.test(part)) return 2;
  if (/\.(?:card|name)=/.test(part)) return 0.2;
  return part.includes("=") ? 0.5 : 1;
}

/** A number or a yes of the view, with no name to it: what a sign on the page is drawn from. */
const flag = (part: string): boolean => /^\.\S+\.\w+$/.test(part) && !part.includes("=");
/** In how few of all states a flag is one that is seldom set: a debt that waits, a blow that will miss. */
const SELDOM = 0.1;
const SELDOM_WORTH = 10;

/** What a player may do there, each kind of act once: `may mech:limit:feed`; and what a stop on the way asks. */
function actsOf(obs: unknown): string[] {
  const o = obs as { readonly legal?: readonly { readonly key?: unknown }[]; readonly screen?: { readonly hub?: readonly { readonly key?: unknown }[] } };
  const keys = (xs: readonly { readonly key?: unknown }[] | undefined): string[] => (xs ?? []).flatMap((x) => (typeof x.key === "string" ? [x.key] : []));
  const kind = (k: string): string => (k.startsWith("mech:") ? k.split(":").filter((p) => !/\d/.test(p)).slice(0, 4).join(":") : k.split(/[:>]/)[0]!);
  return [...new Set([...keys(o.legal).map((k) => `may ${kind(k)}`), ...keys(o.screen?.hub).map((k) => `asks ${k.split(":").slice(0, -1).join(":")}`)])];
}

/** The parts that a person would name: which page it is, which boss, how full the table is. */
function namedParts(e: E, name: string, state: S, content: unknown): string[] {
  const out: string[] = [];
  const end = / the end, (\w+)$/.exec(name);
  if (end !== null) return [`end ${end[1]!}`];
  const at = coreIn(e, state);
  if (at === null) {
    const page = name.replace(/ turn \d+$/, "");
    const turn = Number(/ turn (\d+)/.exec(name)?.[1] ?? 0);
    return [`page ${page}`, ...(turn > 3 ? [`many turns, ${page}`] : [])];
  }
  const { run, screen } = at as GameState;
  if (screen.screen !== "encounter") return [`page ${name.replace(/^act \d+ /, "")}`, `act ${run.act} ${name.replace(/^act \d+ /, "")}`];
  const c = caseDef(content as Parameters<typeof caseDef>[0], screen.enc.caseId);
  if (c.tier === "boss") out.push(`boss ${c.name}`, ...(screen.enc.turn > 3 ? [`boss late ${c.name}`] : []));
  else if (c.tier !== "normal") out.push(`hard ${c.name}`);
  out.push(`page fight${screen.enc.pending === null ? "" : `, asked ${screen.enc.pending.choice.choice}`}`);
  if (screen.enc.piles.hand.length >= 8) out.push("many cards in hand");
  if (screen.enc.enemies.length >= 3) out.push("many foes");
  const statuses = (x: { readonly statuses?: Obj }): number => Object.values(x.statuses ?? {}).filter((n) => n !== 0).length;
  if (statuses(screen.enc.player as { readonly statuses?: Obj }) >= 2) out.push("many statuses on the hero");
  if (screen.enc.enemies.some((x) => statuses(x as { readonly statuses?: Obj }) >= 2)) out.push("many statuses on a foe");
  return out;
}

/** The kinds of place a map has and the fights a game has, as far as its content says them, for what no state came to. */
function gameHas(content: unknown): string[] {
  const cases = isObj(content) && isObj(content["cases"]) ? Object.values(content["cases"]) : [];
  return cases.flatMap((c) => (isObj(c) && typeof c["name"] === "string" && c["tier"] !== "normal" ? [`${c["tier"] === "boss" ? "boss" : "hard"} ${c["name"]}`] : []));
}

/** How long runs are played: honest ones first, and then, where some act was never seen, with a hero healed on the way. */
const HONEST_MS = 45_000;
const HEALED_MS = 60_000;
/** Then with whatever is offered taken, and a hero healed on the way, for such a run is soon lost. */
const CHANCE_MS = 45_000;
const RUNS = 120;
/** Runs that bring nothing new, one after another, before no more are played. */
const NOTHING_NEW = 25;

export function chooseStands(e: E, heads: Heads, content: unknown, most: number): Stands {
  type Seen = Omit<Stand, "state"> & { readonly state: S; readonly worth: number };
  const all: Seen[] = [];
  const known = new Map<string, number>();
  let states = 0;
  const wanted = new Set(gameHas(content));
  let runs = 0;
  let won = 0;
  const play = (healed: boolean, ms: number, chance = false): void => {
    const until = performance.now() + ms;
    for (let seed = 1, idle = 0; seed <= RUNS && idle < NOTHING_NEW && performance.now() < until; seed++) {
      let news = false;
      runs++;
      for (const x of walkSteps(e, heads, content, chance ? 10_000 + seed : seed, { heal: healed, chance })) {
        if (x.end === "won" && !healed) won++;
        const obs = e.observe(x.state);
        const has = [...new Set([...namedParts(e, x.name, x.state, content), ...actsOf(obs), ...partsOf(obs)])];
        const fresh = has.filter((p) => !known.has(p));
        states++;
        // Only a state that had something no earlier one had, or one that has much at once, is worth keeping in mind.
        const worth = has.reduce((n, p) => n + worthOf(p), 0);
        if (fresh.length > 0 || worth > 90) all.push({ name: x.name, seed: chance ? 10_000 + seed : seed, after: x.after, healed, state: x.state, has, worth });
        for (const p of has) known.set(p, (known.get(p) ?? 0) + 1);
        news ||= fresh.some((p) => worthOf(p) >= 2 || flag(p));
        if (performance.now() > until) break;
      }
      idle = news ? 0 : idle + 1;
    }
  };
  play(false, HONEST_MS);
  play(true, CHANCE_MS, true);
  if ([...wanted].some((w) => !known.has(w)) || !known.has("end won")) play(true, HEALED_MS);

  // The one that adds the most, then the one that adds the most to that, and so on.
  const chosen: Seen[] = [];
  const had = new Set<string>();
  const seldom = (p: string): boolean => flag(p) && known.get(p)! < SELDOM * states;
  const worth = new Map([...known.keys()].map((p) => [p, seldom(p) ? Math.max(SELDOM_WORTH, worthOf(p)) : worthOf(p)]));
  const adds = (s: Seen): number => s.has.reduce((n, p) => n + (had.has(p) ? 0 : worth.get(p)!), 0) * (s.healed ? 0.9 : 1);
  while (chosen.length < most) {
    let best: { s: Seen; n: number } | null = null;
    for (const s of all) {
      const n = adds(s);
      if (n > (best?.n ?? 1)) best = { s, n };
    }
    if (best === null) break;
    chosen.push(best.s);
    for (const p of best.s.has) had.add(p);
  }
  const stands = chosen.map(({ worth: _, ...s }) => s).sort((a, b) => a.name.localeCompare(b.name, "en", { numeric: true }));
  return { stands, runs, won, missing: [...new Set([...wanted, ...known.keys()])].filter((p) => (worth.get(p) ?? worthOf(p)) >= 5 && !had.has(p)).sort() };
}

/** The states chosen for a build, kept beside the loops' other records by the build's hash; the few last builds' stay. */
export function keptStands(file: string, choose: () => Stands): Stands {
  if (existsSync(file)) return JSON.parse(readFileSync(file, "utf8")) as Stands;
  const got = choose();
  const dir = dirname(file);
  mkdirSync(dir, { recursive: true });
  for (const f of readdirSync(dir).filter((f) => f.startsWith("states-")).sort().slice(0, -4)) rmSync(join(dir, f));
  writeFileSync(file, JSON.stringify(got));
  return got;
}
