// Her hand under a real mouse (client/raised.tsx; asked for by the owner, 2026-12-23), with 5, 8, 10 and 12 cards at 1728 by
// 934 and 1440 by 900: along the row and back each place has its own card up, one after another, with none up nowhere; the
// one that is up stands whole over nothing the others show; a press at either end of a place takes that place's card; and
// with the mouse at rest on a card, that card stays up and is the one a press takes while others are drawn and played.
// On a page served by `pnpm yard play --game pelagic --live --port 5301`, from yard/:
//   node games/pelagic/client/test/raised.browser.ts [--url http://127.0.0.1:5301/] [--n 10 | --n 0] [--shots DIR]

import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { launch } from "../../../../packages/shell/gfx/browser.ts";
import { still } from "../../../../packages/shell/gfx/drive.ts";
import { readManifest } from "../../../../packages/core/node/manifest.ts";
import { loadShellClient } from "../../../../packages/shell/node/load.ts";
import type { GameClient } from "../../../../packages/shell/src/game.ts";
import type { ShellHooks } from "../../../../packages/shell/src/page.ts";
import type { PgState, Shape } from "../shape.tsx";
import { busyTurn } from "./held.ts";

const { values: o } = parseArgs({ options: { url: { type: "string", default: "http://127.0.0.1:5301/" }, n: { type: "string", multiple: true }, shots: { type: "string" } } });
const { engine } = (await loadShellClient(readManifest("pelagic"))) as unknown as GameClient<Shape>;
type Win = { __yard: ShellHooks };
type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
type Hand = { readonly cards: readonly { readonly uid: number; readonly up: boolean; readonly place: Box; readonly seen: Box }[]; readonly raised: (Box & { readonly uid: number }) | null };

/** The turn with these cards in her hand, and mana for all of them. */
const CARDS = ["krill", "goatfish", "moray", "grouper", "nip", "herring_ball", "sinking", "old_bones", "lanternfish", "stir_the_silt", "wreckfish", "light_up"];
function handOf(s: PgState, ids: readonly string[]): PgState {
  const inner = structuredClone(s.inner) as unknown as { run: { deck: Record<string, { uid: number; card: string; tier: number }> }; screen: { enc: { piles: { hand: { uid: number; paired: boolean }[] }; mech: { fall: { mana: object } } } } };
  const first = Object.values(inner.run.deck)[0]!, from = Math.max(...Object.keys(inner.run.deck).map(Number)) + 1;
  inner.screen.enc.piles.hand = ids.map((card, i) => {
    inner.run.deck[String(from + i)] = { ...structuredClone(first), uid: from + i, card, tier: 0 };
    return { uid: from + i, paired: false };
  });
  inner.screen.enc.mech.fall.mana = { glow: 9, drift: 9, heat: 9, any: 9 };
  return { ...s, inner: inner as unknown as PgState["inner"] };
}

const browser = await launch();
let faults = 0;
const fault = (...a: unknown[]): void => void (faults++, console.log("FAULT", ...a));
const start = busyTurn(engine);
for (const [w, h] of [[1728, 934], [1440, 900]] as const) {
  const page = await (await browser.newContext({ viewport: { width: w, height: h } })).newPage();
  page.on("pageerror", (e) => fault("page error", (e.stack ?? e.message).split("\n").slice(0, 7).join(" | ")));
  // Its animals drawn flat: with no graphics card the 3D ones take seconds a frame.
  await page.goto(`${o.url}index.html?hooks=1&nowebgl`);
  await page.waitForFunction(() => "__yard" in window, null, { timeout: 120_000 });
  await page.evaluate(() => (window as unknown as Win).__yard.ready());
  /** The hand once what the mouse did is drawn; `stands`: and once nothing of it is on its way. */
  const hand = (stands = false): Promise<Hand> =>
    page.evaluate(async (stands) => {
      const frame = (): Promise<unknown> => new Promise((r) => requestAnimationFrame(r));
      await frame();
      await frame();
      // One move of a card is followed by the next where the row has changed again meanwhile.
      const moves = (): boolean => [...document.querySelectorAll("[data-hand-card], [data-raised]")].some((e) => e.getAnimations({ subtree: true }).some((a) => a.playState === "running" && Number(a.effect?.getComputedTiming().endTime) < 5000));
      for (let quiet = 0; stands && quiet < 4; quiet = moves() ? 0 : quiet + 1) await frame();
      const box = (e: Element) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; };
      const up = document.querySelector<HTMLElement>("[data-raised]:not([data-fx])");
      return { cards: [...document.querySelectorAll<HTMLElement>("[data-hand-card]")].map((e) => ({ uid: Number(e.dataset["handCard"]), up: "up" in e.dataset, place: box(e), seen: box(e.querySelector(".card")!) })), raised: up === null ? null : { uid: Number(up.dataset["raised"]), ...box(up) } };
    }, stands);
  const load = async (s: PgState): Promise<Hand> => {
    await page.mouse.move(w / 2, 40);
    await page.evaluate((x) => (window as unknown as Win).__yard.loadSave(x), s as unknown);
    await still(page);
    return hand(true);
  };
  const see = async (name: string): Promise<void> => {
    if (o.shots === undefined) return;
    mkdirSync(o.shots, { recursive: true });
    await page.screenshot({ path: join(o.shots, `${w}-${name}.jpg`), type: "jpeg", quality: 86 });
  };

  for (const n of o.n?.map(Number) ?? [5, 8, 10, 12]) {
    if (n === 0) continue;
    const at = `${n} cards at ${w}x${h}:`;
    const { cards } = await load(handOf(start, CARDS.slice(0, n)));
    if (cards.length !== n) fault(at, "the hand holds", cards.length);
    const y = cards[0]!.place.y + cards[0]!.place.h * 0.6, ends = [cards[0]!.place.x + 2, cards.at(-1)!.place.x + cards.at(-1)!.place.w - 2] as const;
    for (const [from, to, want] of [[ends[0], ends[1], cards], [ends[1], ends[0], [...cards].reverse()]] as const) {
      const seen: (number | null)[] = [];
      for (let i = 0, steps = Math.ceil(Math.abs(to - from) / 9); i <= steps; i++) {
        await page.mouse.move(from + ((to - from) * i) / steps, y);
        const up = (await hand()).raised?.uid ?? null;
        if (seen.at(-1) !== up) seen.push(up);
      }
      if (seen.join() !== want.map((c) => c.uid).join()) fault(at, "going along the row had up", seen.join(" "), "for", want.map((c) => c.uid).join(" "));
    }
    for (const [i, c] of cards.entries()) {
      for (const x of [c.place.x + 3, c.place.x + c.place.w - 3]) {
        await page.mouse.move(x, y, { steps: 3 });
        const now = await hand(true);
        const up = now.raised;
        if (up?.uid !== c.uid) fault(at, `card ${i + 1} is not up at its own place`);
        else if (up.w < c.place.w * 1.2 || up.y >= c.place.y) fault(at, `card ${i + 1} comes up no larger, or not over the row`, JSON.stringify(up));
        else for (const [k, other] of now.cards.entries()) {
          // By no more than a card that leans reaches past its place.
          const lies = Math.min(other.seen.x + other.seen.w, up.x + up.w) - Math.max(other.seen.x, up.x);
          if (k !== i && lies > 9) fault(at, `card ${i + 1} lies ${Math.round(lies)} px over card ${k + 1}`);
        }
        await page.mouse.down();
        await page.mouse.up();
        const taken = (await hand()).cards.filter((q) => q.up).map((q) => q.uid);
        if (taken.join() !== String(c.uid)) fault(at, `a press at card ${i + 1}'s place took`, taken.join() || "none");
        await page.keyboard.press("Escape");
        await page.mouse.move(x + 1, y);
      }
    }
    await see(`${n}`);
  }

  // The mouse at rest on Moray, the third of seven, while the others are played, and some of those draw.
  const deck = ["nip", "krill", "moray", "sinking", "grouper", "sinking", "herring_ball"];
  const { cards } = await load(handOf(start, deck));
  const rests = cards[2]!, at = { x: rests.place.x + rests.place.w * 0.7, y: rests.place.y + rests.place.h * 0.6 };
  await page.mouse.move(at.x, at.y, { steps: 4 });
  let held = cards.length;
  for (const other of cards.filter((c) => c !== rests)) {
    const key = await page.evaluate((uid) => (window as unknown as Win).__yard.legal().find((l) => l.key === `play:${uid}` || l.key.startsWith(`play:${uid}>`))?.key ?? null, other.uid);
    if (key === null) continue;
    const r = await page.evaluate((k) => (window as unknown as Win).__yard.act(k), key);
    if (!r.ok) fault("at rest:", key, "was refused:", r.reason);
    await still(page);
    const now = await hand(true);
    const under = await page.evaluate(({ x, y }) => Number(document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-hand-card]")?.dataset["handCard"] ?? -1), at);
    console.log(`  ${w}: after ${key} she holds ${now.cards.length}; up is ${now.raised?.uid === rests.uid ? "the same" : `another, ${now.raised?.uid}`}`);
    if (now.raised?.uid !== rests.uid || under !== rests.uid) fault("at rest:", key, "left up", now.raised?.uid, "and under the mouse", under, "for", rests.uid);
    held = now.cards.length;
  }
  if (held === cards.length) fault("at rest: nothing was played");
  await see("rests");
  await page.close();
}
await browser.close();
console.log(faults === 0 ? "her hand answers as it stands" : `${faults} faults`);
process.exit(faults === 0 ? 0 : 1);
