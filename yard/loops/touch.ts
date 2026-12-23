// `pnpm yard touch --game <id>`: every card and every control of a game, used once by a machine. Each card of the pool is
// put in the hand of a real fight in the browser (touch-state.ts) and used every way a player would (gfx/touch.ts): pressed,
// pressed again, let go over the hand, over the open table and on each foe, and what the game then asks is answered, the
// first way offered and with nothing chosen. Then each control of each kind of page is pressed.
//
//   pnpm yard touch --game ID [--at URL] [--tree DIR] [--card NAME]... [--asks] [--minutes 4] [--out FILE]
//
// --at URL   a page served somewhere, in place of the build in packages/shell/dist (made first where it is older than the checkout)
// --tree DIR another checkout, whose pack says what cards there are: for a page built from it
// --card     only these, by name; `Name+` is the upgraded one
// --asks     only whether what each card asks can be answered: the one thing `pnpm yard playable` holds a build for
// --minutes  how long it may have gone for when it stops trying the upgraded cards, which come last
//
// It says one thing that means the game cannot be gone on with: a state that waits, and nothing drawn that answers it, or
// only UNDO, which takes the play back. That exits 1. Every other line is advice, worst first, and exits 0. Each line has
// the command that shows it.
//
// A game with rules of its own cannot be given a card: it is played to the first turn of a fight in which something can be
// played (own-player.ts), and what is on offer there is used. Where its hand is the shell's (ui/hand), each card of it
// is used every way a player would, as above. What it did not reach it says nothing of.

import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { ManifestError, readManifest, type Manifest } from "../packages/core/node/manifest.ts";
import { withBrowser } from "../packages/lock/src/index.ts";
import { launch } from "../packages/shell/gfx/browser.ts";
import { serve } from "../packages/shell/gfx/serve.ts";
import { cardSel } from "../packages/shell/gfx/hand-walk.ts";
import { type CardRead, FAULTS, Toucher } from "../packages/shell/gfx/touch.ts";
import type { TouchPage } from "../packages/shell/gfx/touch-page.ts";
import { graphicsOf } from "./client.ts";
import { nowBuilt } from "./now-built.ts";
import { anyPick, endOf, fightOf, legalOf, type E, type S } from "./own-player.ts";
import { ownGame } from "./own-walk.ts";
import { MACHINE_EXIT, needClient } from "./steps.ts";
import { type Met, type Touched, holds, linesOf, say } from "./touch-lines.ts";
import { CACHE, type Fight, type Frame, type PoolCard, askingOf, baseTier, cardNamed, drawsSlowly, fightsOf, framesOf, hasEnergy, loadSave, openPage, pagesOf, plainFight, poolOf, still, tellingFight, withCards } from "./touch-state.ts";
import type { Browser } from "./whole.ts";

const PAGES = 3;

/** Faults laid in the page to prove that each is named (harness/test/machine/playable-stub.test.ts). */
export const PLANTS = {
  /** While the rules wait on a choice, no press reaches the page. */
  unanswered: () => {
    for (const e of ["pointerdown", "pointerup", "mousedown", "mouseup", "click", "keydown"]) window.addEventListener(e, (ev) => document.body.hasAttribute("data-pending") && ev.stopImmediatePropagation(), true);
  },
  /** A card let go over the open table is taken for a drag the browser took away. */
  ground: () => {
    window.addEventListener("pointerup", (e) => {
      const foe = [...document.querySelectorAll("[data-drop]")].some((d) => {
        const r = d.getBoundingClientRect();
        return /^e\d+$/.test(d.getAttribute("data-drop") ?? "") && e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom;
      });
      if (foe || document.querySelector("[data-drag-ghost]") === null) return;
      e.stopImmediatePropagation();
      window.dispatchEvent(new PointerEvent("pointercancel", { pointerId: e.pointerId, bubbles: true }));
    }, true);
  },
} as const;

type Opts = { readonly m: Manifest; readonly url: string; readonly tree: string | null; readonly cards: readonly string[]; readonly asks: boolean; readonly minutes: number; readonly look: string; readonly plant: keyof typeof PLANTS | null };

export async function touch(browser: Browser, o: Opts): Promise<Touched> {
  const t0 = performance.now();
  const spent = (): number => (performance.now() - t0) / 1000;
  const laps: Record<string, number> = {};
  const lap = (part: string): void => void (laps[part] = Math.round(spent()));
  const flat = await drawsSlowly(browser);
  const proved = new Map<string, string>();
  const open = async (): Promise<Toucher> => {
    const page = await openPage(browser, o.url, { held: true, flat, plant: o.plant === null ? null : PLANTS[o.plant] });
    return new Toucher(page, async () => undefined, proved);
  };
  const first = await open();
  const frames = await framesOf(o.m.id, o.url, first.page);
  const fights = fightsOf(frames);
  const pool = await poolOf(o.m, frames, o.tree);
  const tier = baseTier(fights);
  const pays = hasEnergy(fights);
  const base = await plainFight(first.page, fights);
  // Two foes to choose between, one that told two apart for a card before the others.
  const pairs = fights.filter((f) => f.foes > 1 && f !== base);
  if (base === null) throw new Error(`the page has no fight at rest among its ${frames.length} frames whose hand can be played`);
  const toWalk = o.cards.length === 0 ? pool.filter((c) => !c.junk).map((card) => ({ card, up: false })) : o.cards.map((n) => {
    const up = n.endsWith("+");
    const card = cardNamed(pool, up ? n.slice(0, -1) : n);
    if ("length" in card) throw new Error(card.length === 0 ? `no card is called ${n}` : `${n} could be ${card.map((c) => c.name).join(", ")}`);
    return { card, up };
  });

  lap("opened");

  const met: Met[] = [];
  const unknown: string[] = [];
  const unplayed: { card: PoolCard; up: boolean }[] = [];
  const untold: string[] = [];
  let used = 0;
  let aimed = 0;
  const asked = new Set<string>();
  const label = (card: PoolCard, up: boolean): string => `${card.name}${up ? "+" : ""}`;
  /** One card on one fight, its foes well on the plain one and as they stand on any other (`stands`: there too). Null when this build has no such card. */
  const walk = async (t: Toucher, card: PoolCard, up: boolean, fight: Fight, how: { asksOnly?: boolean; placesOnly?: boolean; stands?: boolean }): Promise<CardRead | null> => {
    const well = fight === base && how.stands !== true;
    const { save, uids } = withCards(fight, [card.id], { tier: tier + (up ? 1 : 0), pays, well });
    t.load = () => loadSave(t.page, save);
    try {
      await t.load();
      if ((await t.page.locator(cardSel(uids[0]!)).count()) === 0) return null;
    } catch {
      return null;
    }
    const r = await t.card(uids[0]!, card.name, how);
    const state = `state ${label(card, up)}${well ? "" : ` on ${fight.id}`}`;
    met.push(...r.faults.map((f) => ({ ...f, on: label(card, up), card: true, state })));
    if (r.asked.length > 0) asked.add(card.id);
    return r;
  };

  type Job = (t: Toucher) => Promise<void>;
  const crew: Toucher[] = [first];
  /** Runs jobs on at most three pages, until they are done or `until` seconds have gone. A page that broke is opened anew. */
  const run = async (jobs: readonly Job[], until = Infinity): Promise<number> => {
    while (crew.length < Math.min(PAGES, jobs.length)) crew.push(await open());
    let next = 0;
    await Promise.all(
      crew.map(async (_, i) => {
        while (next < jobs.length && spent() < until) {
          const job = jobs[next++]!;
          try {
            await job(crew[i]!);
          } catch {
            await crew[i]!.page.context().close().catch(() => undefined);
            crew[i] = await open();
            await job(crew[i]!);
          }
        }
      }),
    );
    return Math.min(next, jobs.length);
  };
  const cardJob = (card: PoolCard, up: boolean, only: boolean): Job => async (t) => {
    const mark = met.length;
    const r = await walk(t, card, up, base, { asksOnly: only });
    if (r === null) return void unknown.push(card.name);
    if (!r.legal) return void unplayed.push({ card, up });
    used++;
    // A card aimed at one of several foes: each foe is tried, in a fight where the rules tell the two apart for this card.
    if (only || pairs.length === 0 || met.length !== mark || !r.played.some((p) => p.endsWith("on the foe"))) return;
    const pair = await tellingFight(t.page, pairs, card.id, { tier: tier + (up ? 1 : 0), pays });
    if (pair === null) return void untold.push(label(card, up));
    pairs.splice(pairs.indexOf(pair), 1);
    pairs.unshift(pair);
    aimed++;
    await walk(t, card, up, pair, { placesOnly: true });
  };

  await run(toWalk.map(({ card, up }) => cardJob(card, up, o.asks)));
  lap("cards");
  // A card no rule let be played there is tried in the page's own fights as they stand, a handful to a hand: one may need a
  // foe already hurt.
  const others = fights.slice(0, 40);
  let left = unplayed.splice(0);
  for (let i = 0; i < others.length && left.length > 0; i++) {
    const fight = others[i]!;
    for (let j = 0; j < left.length; j += 6) {
      const some = left.slice(j, j + 6);
      const { save, uids } = withCards(fight, some.map((c) => c.card.id), { tier, pays, well: false });
      const can = await loadSave(first.page, save).then(() => first.page.evaluate((us) => us.map((u) => (window as unknown as { __touch: TouchPage }).__touch.ways(u).length > 0), uids)).catch(() => []);
      const now = some.filter((_, k) => can[k] === true);
      for (const c of now) {
        const r = await walk(crew[0]!, c.card, c.up, fight, { asksOnly: o.asks, stands: true });
        if (r?.legal === true) used++;
        left = left.filter((x) => x !== c);
      }
      if (now.length > 0) j -= now.length;
    }
  }

  lap("cards of other fights");

  /** What waits on a page as it opens, held to its rule: something drawn answers. */
  const opens = async (t: Toucher, f: Frame): Promise<string> => {
    t.load = () => loadSave(t.page, f.save, f.tags);
    await t.load();
    const at = await t.now();
    if (at.legal.length > 0) met.push(...(await t.followed(t.load, "as it opens", [])).faults.map((x) => ({ ...x, on: `the ${at.kind} page`, card: false, state: `state ${f.id}` })));
    return at.kind;
  };
  if (o.cards.length === 0) await run(askingOf(frames).map((f): Job => async (t) => void (await opens(t, f))));
  lap("choices");

  let pressed = 0;
  let pagesUsed = 0;
  let grown = 0;
  if (!o.asks && o.cards.length === 0) {
    const kinds: readonly Frame[] = [{ id: base.id, tags: [], save: base.save }, ...pagesOf(frames)];
    pagesUsed = await run(kinds.map((f): Job => async (t) => {
      const kind = await opens(t, f);
      // The bar stands on every page, and each page draws its own: a Map that opens on one may be dead on another.
      const got = await t.controls((c) => (c.card && kind === "fight") || c.on);
      pressed += got.pressed.length;
      met.push(...got.faults.map((x) => ({ ...x, on: `${x.control} (the ${kind} page)`, card: false, state: `state ${f.id}` })));
    }));
    lap("pages");
    grown = await run(toWalk.map(({ card }): Job => async (t) => void (await walk(t, card, true, base, { asksOnly: true }))), o.minutes * 60);
  }
  for (const t of crew) await t.page.context().close();

  lap("upgraded cards");
  const seconds = Math.round(spent());
  const said = [
    `${used} of ${toWalk.length} cards used once${o.asks ? " for what they ask" : ""}, ${asked.size} of them asked something`,
    ...(left.length === 0 ? [] : [`not reached, no fight tried let them be played: ${left.map((c) => label(c.card, c.up)).join(", ")}`]),
    ...(unknown.length === 0 ? [] : [`not drawn in a hand by this page: ${unknown.join(", ")}`]),
    ...(pagesUsed === 0 ? [] : [`${pressed} controls on ${pagesUsed} pages`]),
    ...(aimed + untold.length === 0 ? [] : [`${aimed} aimed cards at each of two foes${untold.length === 0 ? "" : `, and no fight here tells two apart for ${untold.join(", ")}`}`]),
    ...(pagesUsed === 0 ? [] : [grown === toWalk.length ? `${grown} upgraded cards for what they ask` : `${grown} of ${toWalk.length} upgraded cards for what they ask, and the ${o.minutes} minutes were gone (--minutes gives it more)`]),
  ].join("; ");
  return { game: o.m.id, said, lines: linesOf(met, o.look), seconds, laps };
}

/** How far it plays a game of its own rules to come to a fight. */
const TO_FIGHT = 200;
/** Whether a state is a fight in which more is on offer than the turn's end: a hand may come up with nothing in it to play. */
const plays = (e: E, s: S): boolean => fightOf(s) !== null && legalOf(e, s).some((k) => k !== endOf(e, s));

/** A game with rules of its own: played to a fight by the rules alone, that state opened, and what is drawn there used. */
async function touchOwn(browser: Browser, o: Opts): Promise<Touched> {
  const t0 = performance.now();
  const { e } = await ownGame(o.m);
  // Of the first few runs, the fight that offers the most things by name: one hand may have a single card that can be played.
  let found: { readonly state: S; readonly seed: number; readonly offers: number } | null = null;
  for (let seed = 1; seed <= 10; seed++) {
    const pick = anyPick(e, seed);
    let s: S = e.newRun({ seed, difficulty: "regular", variant: null }, e.profiles.fresh);
    for (let n = 0; n < TO_FIGHT && !plays(e, s); n++) {
      const key = pick(s)[0];
      const r = key === undefined ? null : e.step(s, key);
      if (r === null || !r.ok || e.ended(r.log) !== null) break;
      s = r.state;
    }
    const offers = plays(e, s) ? new Set(legalOf(e, s).map((k) => e.name(e.observe(s), k))).size : 0;
    if (offers > (found?.offers ?? 0)) found = { state: s, seed, offers };
  }
  const own = "its rules are its own, so no card can be given to it";
  if (found === null) return { game: o.m.id, said: `${own}, and no fight was come to: nothing used`, lines: [], seconds: Math.round((performance.now() - t0) / 1000), laps: {} };
  // Its clock runs: a page of its own takes a press at its own moment, and a held clock never comes to that.
  const page = await openPage(browser, o.url, { held: false, flat: await drawsSlowly(browser) });
  const save = join(CACHE, o.m.id, "touch", "first-fight.json");
  mkdirSync(dirname(save), { recursive: true });
  writeFileSync(save, JSON.stringify({ save: found.state }));
  const t = new Toucher(page, async () => (await loadSave(page, found.state), await still(page)));
  await t.load();
  const on = await t.page.evaluate(() => (window as unknown as { __touch: TouchPage }).__touch.answers());
  const kind = (k: string): string => k.split(/[:@]/).slice(0, 2).join(":").replace(/\d+/g, "#");
  const kinds = new Set((await t.now()).legal.map(kind));
  const named = new Set(on.map(kind));
  const met: Met[] = [];
  const state = `state ${save}`;
  for (const k of named) {
    await t.load();
    const key = on.find((x) => kind(x) === k)!;
    if (!(await t.make(key))) met.push({ kind: "control-dead", gesture: "a press", what: `the control of ${key} does not take it`, orders: [], on: key, card: false, state });
  }
  const got = await t.controls((c) => c.on);
  met.push(...got.faults.map((x) => ({ ...x, on: x.control, card: false, state })));
  await t.load();
  const { hand, uids } = await page.evaluate(() => {
    const cards = [...document.querySelectorAll('[data-card-uid][data-card-zone="hand"]')].map((el) => ({ uid: Number(el.getAttribute("data-card-uid")), name: el.getAttribute("data-card") ?? "" }));
    return { uids: cards, hand: (window as unknown as { __touch: TouchPage }).__touch.controls().filter((c) => c.card) };
  });
  let played = 0;
  // Like cards are used alike: one of each name.
  const kindsOf = uids.filter((c, i) => uids.findIndex((x) => x.name === c.name) === i);
  const legal: string[] = [];
  for (const c of kindsOf) {
    const r = await t.card(c.uid, c.name);
    if (!r.legal) continue;
    legal.push(c.name);
    if (r.played.length > 0) played++;
    met.push(...r.faults.map((x) => ({ ...x, on: c.name, card: false, state })));
  }
  for (const c of uids.length > 0 ? [] : hand) {
    const r = await t.picked(c);
    if (r.plays) played++;
    else if (r.brought > 0) met.push({ kind: "pick-dead", gesture: "a press on it and one on what that brought up", what: FAULTS["pick-dead"], orders: [`press ${Math.round(c.at.x)},${Math.round(c.at.y)}`], on: c.name, card: false, state });
  }
  await page.context().close();
  const said = `${own}: only a turn of a fight was seen (seed ${found.seed}), ${got.pressed.length} controls pressed there; ${uids.length > 0 ? `${played} of the ${legal.length} kinds of card in hand that could be played were, every way a hand is used` : `${played} of the ${hand.length} cards in hand played by a press and one on what it brought up`}; ${named.size} of ${kinds.size} kinds of action on offer have a control that names them, and of the others it says nothing`;
  return { game: o.m.id, said, lines: linesOf(met, o.look), seconds: Math.round((performance.now() - t0) / 1000), laps: {} };
}

export async function main(argv: readonly string[]): Promise<number> {
  const { values: v } = parseArgs({ args: [...argv], options: { game: { type: "string" }, at: { type: "string" }, tree: { type: "string" }, card: { type: "string", multiple: true }, asks: { type: "boolean", default: false }, minutes: { type: "string", default: "4" }, out: { type: "string" }, plant: { type: "string" } } });
  if (v.game === undefined) {
    console.error("usage: pnpm yard touch --game <id> [--at <url>] [--tree <checkout>] [--card <name>]... [--asks] [--minutes 4] [--out <file>]");
    return 2;
  }
  let m: Manifest;
  try {
    m = readManifest(v.game);
  } catch (e) {
    if (!(e instanceof ManifestError)) throw e;
    console.error(`touch: ${e.message}`);
    return 2;
  }
  const c = needClient(m, "touch");
  if (c.kind !== "shell") {
    console.log(`touch ${m.id}: its client is an app of its own, not drawn by the shell: nothing used`);
    return 0;
  }
  // `yard playable` (--asks) has just made the build it asks about.
  const dist = v.at === undefined && !v.asks ? await nowBuilt(m, "touch") : graphicsOf(m, c).dist;
  if (v.at === undefined && !existsSync(join(dist, "index.html"))) throw new Error(`no build of ${m.id} at ${dist}: pnpm client:build --game ${m.id} first`);
  const asked = Date.now();
  return withBrowser(`touch of ${m.id}`, async (env) => {
    const waited = Math.round((Date.now() - asked) / 1000);
    Object.assign(process.env, env);
    const server = v.at === undefined ? await serve(0, dist) : null;
    try {
      let browser: Browser;
      try {
        browser = await launch();
      } catch (x) {
        console.error(`touch: no browser could be started: ${x instanceof Error ? x.message.split("\n")[0] : String(x)}`);
        return MACHINE_EXIT;
      }
      try {
        const look = `pnpm yard look --game ${m.id}${v.at === undefined ? "" : ` --at ${v.at}`}${v.tree === undefined ? "" : ` --tree ${v.tree}`}`;
        const got = await (m.rules === "own" ? touchOwn : touch)(browser, { m, url: v.at ?? server!.url, tree: v.tree ?? null, cards: v.card ?? [], asks: v.asks, minutes: Number(v.minutes), look, plant: v.plant === undefined ? null : (v.plant as keyof typeof PLANTS) });
        const r: Touched = waited < 5 ? got : { ...got, said: `${got.said}; after ${waited} s of waiting for another's browser to close` };
        if (v.out !== undefined) {
          mkdirSync(dirname(resolve(v.out)), { recursive: true });
          writeFileSync(resolve(v.out), `${JSON.stringify(r, null, 1)}\n`);
        }
        console.log(`touch ${m.id}: ${r.said}; in ${r.seconds} s`);
        for (const l of r.lines) console.log(`  ${say(l)}`);
        if (r.lines.length === 0) console.log("  nothing to say of it");
        return r.lines.some(holds) ? 1 : 0;
      } finally {
        await browser.close();
      }
    } finally {
      server?.close();
    }
  });
}

if (import.meta.main) process.exit(await main(process.argv.slice(2)));
