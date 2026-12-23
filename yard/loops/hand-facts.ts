// `pnpm gfx:hand --game <id>`: the hand pass (the owner, 2026-12-12, for every game: a click never spends a card). In a
// real browser, on every scripted fight of a game the shell draws, at rest and with no choice pending, each card of the
// hand is pressed twice in the same place, lifted and let go over the hand, and lifted and let go where nothing takes
// it, and must still be there; then the ways that must still play it, a drag to its place and a pick and its place
// pressed, are tried, each card's name and kind of place once a way (packages/shell/gfx/hand-walk.ts). Two ways: a mouse
// in Chromium at 1440 by 900, and a finger in WebKit at 750 by 340, Safari's own viewport on a phone (a game drawn in the
// desk form alone: at 1024 by 768 on a touch screen). It writes loops/.cache/<id>/facts/hand.json, which
// `screen.a-click-keeps-the-card` reads. That check is advice, and so is this: it always ends well unless it could not
// walk at all, and what it found is printed.
//
// It is a step of its own beside the frame facts, not a part of them: the facts' stamp is a hash of the code that makes
// them (made.ts), and a hand's walk changes nothing they hold. The build is the one `pnpm gfx` or `pnpm client:build`
// left; the walk is kept by the build, this pass and the walker, and `--force` walks again.
//
//   node loops/hand-facts.ts [--game ID] [--dist DIR] [--out FILE] [--id FRAME]... [--workers 2] [--force]
//
// A planted fault is laid on the first card walked, in the page itself: a second click on it plays it (PLANT_SECOND). The
// walk must find it, or the pass fails: a walk that cannot see the fault it looks for says nothing.

import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { gameArg, readManifest, withoutGame } from "../packages/core/node/manifest.ts";
import { FROZEN_PAGE, launch } from "../packages/client/gfx/browser.ts";
import { launchWebkit } from "../packages/shell/gfx/explain-finger.ts";
import { pageFrames } from "../packages/shell/gfx/frames.ts";
import type { HandCard, HandFile, HandIndex, HandWay, HandWayRead } from "../packages/shell/gfx/hand-walk.ts";
import { HAND_VERSION, handOf, readHand, walkCard } from "../packages/shell/gfx/hand-walk.ts";
import { serve } from "../packages/shell/gfx/serve.ts";
import { INTRO_TAG, MOMENT_TAG, NAMES_TAG, STAGING_TAG } from "../packages/shell/src/page.ts";
import { withBrowser } from "../packages/lock/src/index.ts";
import { graphicsOf } from "./client.ts";
import { buildId } from "./facts.ts";
import { PHONE, PHONE_DEVICE, loadPhoneFrame, openPhonePage, sizeName } from "./phone-facts.ts";
import { needClient } from "./steps.ts";

type Browser = Awaited<ReturnType<typeof launch>>;
type Page = Awaited<ReturnType<Browser["newPage"]>>;
type Size = { readonly width: number; readonly height: number };
type Frame = { readonly id: string; readonly tags: readonly string[]; readonly save: unknown };

const read = (path: string) => readFileSync(new URL(path, import.meta.url));
const sha = (...parts: readonly (string | Buffer)[]) => {
  const h = createHash("sha256");
  for (const p of parts) h.update(p).update("\0");
  return h.digest("hex");
};

/** What decides a hand's walk: this pass, the walker and the finger. */
export const HAND_WALKER = sha(String(HAND_VERSION), read("./hand-facts.ts"), read("../packages/shell/gfx/hand-walk.ts"), read("../packages/shell/gfx/input/finger.ts")).slice(0, 12);

/** Where the mouse walks. */
export const MOUSE_SIZE: Size = { width: 1440, height: 900 };
/** Where a finger walks a game drawn in the phone form: Safari's own viewport on a phone, the least of the phone grid. */
export const FINGER_SIZE: Size = PHONE.find((s) => s.width === 750) ?? PHONE[0]!;
/** Where a finger walks a game drawn in the desk form alone. */
export const TOUCH_DESK: Size = { width: 1024, height: 768 };

/** A frame no walk takes: a step held mid-play, a page with Names on, a layer drawn over the fight. */
const LAYER = (t: string): boolean => t === INTRO_TAG || t === STAGING_TAG || /^(moment|names|drawer|intro|scene|staging)(:|$)/.test(t) || t.startsWith(`${MOMENT_TAG}:`) || t.startsWith(`${NAMES_TAG}:`);

/** The fights walked: a frame of a fight at rest, each save once (a frame that opens a page's moment on a save another frame draws is the same hand). */
export function fightFrames<F extends Frame>(frames: readonly F[]): F[] {
  const seen = new Set<string>();
  return frames.filter((f) => {
    if (f.save === null || !f.tags.includes("page:fight") || f.tags.some(LAYER)) return false;
    const k = JSON.stringify(f.save);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

const errLine = (e: unknown): string => (e instanceof Error ? (e.message.split("\n")[0] ?? "") : String(e));

/**
 * What a card's ways to be played are, for the ways tried once: its name, whether it has one place to go or several (a
 * page may draw the two by different controls: Mothlight's cards against one foe took no press), and their kinds.
 */
export const wayKey = (c: { readonly name: string; readonly plays: readonly { readonly to: string }[] }): string => `${c.name}\u0000${c.plays.length === 1 ? "one" : "several"} ${[...new Set(c.plays.map((p) => p.to.replace(/\d+/g, "#")))].sort().join(" ")}`;

async function openAt(browser: Browser, url: string, size: Size, how: "mouse" | "phone" | "touch"): Promise<Page> {
  if (how === "phone") return openPhonePage(browser, url, "", size);
  const ctx = await browser.newContext({ viewport: { ...size }, ...(how === "touch" ? { deviceScaleFactor: PHONE_DEVICE.scale - 1, isMobile: true, hasTouch: true } : {}) });
  const page = await ctx.newPage();
  await page.goto(`${url}${FROZEN_PAGE}`);
  await page.evaluate("window.__yard.ready()");
  return page;
}

/** One way's walk of `frames`, on `workers` pages. */
async function walkWay(o: { readonly way: HandWay; readonly browser: Browser; readonly url: string; readonly size: Size; readonly how: "mouse" | "phone" | "touch"; readonly frames: readonly Frame[]; readonly workers: number }): Promise<HandWayRead> {
  const name = o.browser.browserType().name();
  const found = new Map<string, HandCard[]>();
  const passed: { frame: string; why: string }[] = [];
  const failed: string[] = [];
  const tried = new Set<string>();
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.max(1, Math.min(o.workers, o.frames.length)) }, async () => {
      const page = await openAt(o.browser, o.url, o.size, o.how);
      try {
        const hand = await handOf(page, o.way, name);
        for (let i = next++; i < o.frames.length; i = next++) {
          const f = o.frames[i]!;
          const load = () => loadPhoneFrame(page, { ...f, tags: [] }, o.size);
          try {
            await load();
            const h = await readHand(page);
            const why = h.kind !== "fight" ? `it draws the ${h.kind} page` : h.over !== null ? `${h.over} is over it` : h.pending !== null ? `a choice is pending (${h.pending}), which a press on a card answers` : h.cards.length === 0 ? "no card is in the hand" : null;
            if (why !== null) {
              passed.push({ frame: f.id, why });
              continue;
            }
            const cards: HandCard[] = [];
            for (const c of h.cards) {
              const k = wayKey(c);
              const ways = c.plays.length > 0 && !tried.has(k);
              if (ways) tried.add(k);
              cards.push(await walkCard(page, hand, c, load, ways));
            }
            found.set(f.id, cards);
          } catch (e) {
            failed.push(`${f.id} @${sizeName(o.size)} ${o.way}: ${errLine(e)}`);
          }
        }
      } finally {
        await page.context().close();
      }
    }),
  );
  return { way: o.way, browser: name, size: sizeName(o.size), frames: o.frames.flatMap((f) => (found.has(f.id) ? [{ frame: f.id, cards: found.get(f.id)! }] : [])), passed, blind: null, failed };
}

export const PLANT_SECOND = "a second click on a card that plays it";

/** The plant: on the first fight whose hand holds a card that can be played, a second click on that card plays it. */
async function plantSecond(browser: Browser, url: string, frames: readonly Frame[]): Promise<{ readonly shown: boolean; readonly saw: string } | null> {
  const page = await openAt(browser, url, MOUSE_SIZE, "mouse");
  try {
    const hand = await handOf(page, "mouse", browser.browserType().name());
    for (const f of frames) {
      const load = () => loadPhoneFrame(page, { ...f, tags: [] }, MOUSE_SIZE);
      await load();
      const h = await readHand(page);
      const card = h.pending === null && h.over === null ? h.cards.find((c) => c.plays.length > 0) : undefined;
      if (card === undefined) continue;
      await page.evaluate(
        ({ uid, key }) => {
          let n = 0;
          document.addEventListener("pointerup", (e) => {
            if ((e.target as Element).closest(`[data-card-uid="${uid}"][data-card-zone="hand"]`) !== null && ++n === 2) void (window as unknown as { __yard: { act(k: string): Promise<unknown> } }).__yard.act(key);
          }, true);
        },
        { uid: card.uid, key: card.plays[0]!.key },
      );
      const got = await walkCard(page, hand, card, load, false);
      const hit = got.faults.find((x) => x.kind === "click-spends");
      return { shown: hit !== undefined, saw: hit?.what ?? `the walk found ${got.faults.length} faults on ${card.name}, none a click that spends it` };
    }
    return null;
  } finally {
    await page.context().close();
  }
}

export type HandPass = { readonly index: HandIndex; readonly plant: { readonly shown: boolean; readonly saw: string } | null };

/** The hand pass over a build served at `url`. */
export async function handPass(o: { readonly browser: Browser; readonly url: string; readonly ids: readonly string[]; readonly workers: number }): Promise<HandPass> {
  const t0 = performance.now();
  const probe = await openPhonePage(o.browser, o.url, "", FINGER_SIZE);
  let frames: Frame[];
  let form: "phone" | "desk" = "desk";
  try {
    frames = fightFrames((await pageFrames(probe)) as Frame[]).filter((f) => o.ids.length === 0 || o.ids.includes(f.id));
    if (frames.length > 0) {
      await loadPhoneFrame(probe, frames[0]!, FINGER_SIZE);
      if ((await probe.evaluate(() => document.querySelector("[data-region=app]")?.getAttribute("data-form"))) === "phone") form = "phone";
    }
  } finally {
    await probe.context().close();
  }
  const fingerSize = form === "phone" ? FINGER_SIZE : TOUCH_DESK;
  let webkit: Browser | null = null;
  let why: string | null = null;
  try {
    webkit = await launchWebkit();
  } catch (e) {
    why = `WebKit would not start: ${errLine(e)}`;
  }
  try {
    const plant = frames.length === 0 ? null : await plantSecond(o.browser, o.url, frames);
    const ways = await Promise.all([
      walkWay({ way: "mouse", browser: o.browser, url: o.url, size: MOUSE_SIZE, how: "mouse", frames, workers: o.workers }),
      webkit === null
        ? ({ way: "finger", browser: "webkit", size: sizeName(fingerSize), frames: [], passed: [], blind: why, failed: [] } satisfies HandWayRead)
        : walkWay({ way: "finger", browser: webkit, url: o.url, size: fingerSize, how: form === "phone" ? "phone" : "touch", frames, workers: o.workers }),
    ]);
    return { index: { walker: HAND_WALKER, form, ways, ms: Math.round(performance.now() - t0) }, plant };
  } finally {
    await webkit?.close();
  }
}

/** The pass's lines for a person: a way at a time, how many cards, and each fault once a card's name, with how many hands had it. */
export function handLines(index: HandIndex): string[] {
  return index.ways.flatMap((w) => {
    const cards = w.frames.flatMap((f) => f.cards.map((c) => ({ ...c, frame: f.frame })));
    const by = new Map<string, { n: number; first: string }>();
    for (const c of cards)
      for (const f of c.faults) {
        const k = `${f.kind}: ${c.name}`;
        const e = by.get(k);
        if (e === undefined) by.set(k, { n: 1, first: `${c.frame}: ${f.what}` });
        else e.n++;
      }
    return [
      `${w.way} (${w.browser} at ${w.size}): ${cards.length} cards on ${w.frames.length} fights, ${w.passed.length} fights passed over${w.blind === null ? "" : `, blind: ${w.blind}`}; ${cards.filter((c) => c.drag !== undefined).length} played by a drag and by a pick and its place; ${by.size === 0 ? "no fault" : `${by.size} faults`}`,
      ...[...by].map(([k, e]) => `  ${k} (${e.n}): ${e.first}`),
      ...cards.filter((c) => !c.reached).slice(0, 5).map((c) => `  not reached: ${c.name} on ${c.frame}`),
      ...w.failed.slice(0, 5).map((f) => `  failed: ${f}`),
    ];
  });
}

export async function run(argv: readonly string[]): Promise<boolean> {
  const rest = withoutGame(argv);
  const val = (k: string): string | undefined => (rest.includes(k) ? rest[rest.indexOf(k) + 1] : undefined);
  const m = readManifest(gameArg(argv));
  const client = needClient(m, "the hand pass");
  if (client.kind !== "shell") {
    console.log(`hand: ${m.id}'s client is its own, not the shell's: nothing walked`);
    return true;
  }
  const g = graphicsOf(m, client);
  const dist = val("--dist") === undefined ? g.dist : `${resolve(val("--dist")!)}/`;
  if (!existsSync(`${dist}index.html`)) throw new Error(`hand: no ${dist}index.html: build the client first (pnpm client:build --game ${m.id})`);
  const build = buildId(dist);
  const out = val("--out") ?? `${g.facts}hand.json`;
  const ids = rest.flatMap((a, i) => (a === "--id" ? [rest[i + 1]!] : []));
  if (!rest.includes("--force") && ids.length === 0 && existsSync(out)) {
    const got = JSON.parse(readFileSync(out, "utf8")) as HandFile;
    if (got.build === build && got.index.walker === HAND_WALKER) {
      for (const l of handLines(got.index)) console.log(`hand: ${l}`);
      console.log(`hand: ${m.id}: this build's hands are walked already (${out})`);
      return true;
    }
  }
  const server = await serve(0, dist);
  const browser = await launch();
  try {
    const got = await handPass({ browser, url: server.url, ids, workers: Number(val("--workers") ?? 2) });
    for (const l of handLines(got.index)) console.log(`hand: ${l}`);
    console.log(`hand: plant ${PLANT_SECOND}: ${got.plant === null ? "not laid (no fight's hand holds a card that can be played)" : `${got.plant.shown ? "shown" : "NOT SHOWN"}: ${got.plant.saw}`}`);
    if (ids.length === 0) {
      mkdirSync(dirname(out), { recursive: true });
      writeFileSync(out, `${JSON.stringify({ game: m.id, build, index: got.index } satisfies HandFile)}\n`);
    }
    console.log(`hand: ${m.id}, drawn in the ${got.index.form} form for a finger, in ${(got.index.ms / 1000).toFixed(1)} s${ids.length === 0 ? `. ${out}` : ""}`);
    return got.plant === null || got.plant.shown;
  } finally {
    await browser.close();
    server.close();
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const ok = await withBrowser("pnpm gfx:hand", (env) => {
    Object.assign(process.env, env);
    return run(process.argv.slice(2));
  });
  process.exit(ok ? 0 : 1);
}
