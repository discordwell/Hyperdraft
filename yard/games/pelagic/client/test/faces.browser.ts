// Every face of the pool in the hand, plain and practised, in a real browser: at 1728 by 934, or with --phone at 844 by 390,
// in hands of one to twelve (each width a card has there once), and on a desk of 16, 18 and 25. Every card has its name but in that last. By the browser's own boxes its
// letters touch neither the card's numbers nor its cost nor its pearls and are all inside the box they are drawn in, and
// cost and numbers stand apart. The same of the four small cards a fight can open on, one to be taken. On a desk its words stand at 16 px wherever the hand keeps them so (client/table.tsx
// `wordsAt`). With --phone, in the hand of one, the card read over it is held to the same. Then it says how large the words stand and what
// the pictures keep. Regressions (2026-12-23): with the numbers at the card's top, "Wreckfish" ran 15 px under its own 4/4 in
// a hand of seven; in a phone's hand of eight The Shoal Turns had no name; and of four to choose from, "WR" was left of Wreckfish.
// On a page served by `pnpm yard play --game pelagic --live --port 5301`, from yard/:
//   node games/pelagic/client/test/faces.browser.ts [--url http://127.0.0.1:5301/] [--phone] [--n 7 | --look] [--card wreckfish] [--css "..."] [--shots DIR]

import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { launch } from "../../../../packages/shell/gfx/browser.ts";
import { readManifest } from "../../../../packages/core/node/manifest.ts";
import { loadClientWith } from "../../../../packages/shell/node/load.ts";
import type { GameClient } from "../../../../packages/shell/src/game.ts";
import type { ShellHooks } from "../../../../packages/shell/src/page.ts";
import { NAMED_CARDS } from "../../content/cards.ts";
import { idOf } from "../../mechanics/fall/data.ts";
import { Water } from "../../test/helpers/water.ts";
import type { Shape } from "../shape.tsx";

const { values: o } = parseArgs({ options: { url: { type: "string", default: "http://127.0.0.1:5301/" }, phone: { type: "boolean", default: false }, n: { type: "string", multiple: true }, look: { type: "boolean", default: false }, card: { type: "string", multiple: true }, css: { type: "string" }, shots: { type: "string" } } });
const { engine } = (await loadClientWith<typeof import("../play.ts")>(readManifest("pelagic"), join(import.meta.dirname, "../play.ts"))).client as unknown as GameClient<Shape>;
type Win = { __yard: ShellHooks };
const [W, H] = o.phone ? [844, 390] : [1728, 934];
/** The largest hand of a desk whose cards have names; and in Act 3 a deck that draws itself has held 25, which must show price and numbers still. */
const NAMED = 18;
const COUNTS = o.look ? [] : o.n?.map(Number) ?? [...Array.from({ length: 12 }, (_, i) => i + 1), ...(o.phone ? [] : [16, NAMED, 25])];
const POOL = Object.entries(NAMED_CARDS).filter(([id]) => o.card === undefined || o.card.includes(id));
/** Every card plain, then every one practised, a source having one face: a phone's face laid after its own plain one in the same place keeps that one's size (the shell's ui/card/Brief.tsx, whose key leaves the upgrade out). */
const FACES = [...POOL.map(([id]) => id), ...POOL.flatMap(([id, c]) => (c.data["kind"] === "source" ? [] : [`${id}+`]))];

const browser = await launch();
const page = await (await browser.newContext(o.phone ? { viewport: { width: W, height: H }, hasTouch: true, isMobile: true } : { viewport: { width: W, height: H } })).newPage();
let faults = 0;
const fault = (...a: unknown[]): void => void (faults++, console.log("FAULT", ...a));
page.on("pageerror", (e) => fault("page error", e.message.slice(0, 200)));
await page.goto(`${o.url}?hooks=1&motion=off&nowebgl`);
await page.waitForFunction(() => "__yard" in window, null, { timeout: 90_000 });
await page.evaluate(() => (window as unknown as Win).__yard.ready());
// A fan's cards lean, and a leaning box is larger than what it holds: they stand upright to be measured.
await page.addStyleTag({ content: `[data-hand-card], [data-hand-card] *, [data-peek] { rotate: none !important; } [data-hand-card], :has(> [data-hand-card]) { transform: none !important; } ${o.css ?? ""}` });

type Seen = { readonly card: string; readonly w: number; readonly h: number; readonly px: number; readonly step: string; readonly words: number; readonly art: number; readonly wrong: readonly string[] };
/** Each card `sel` finds: its size, its name's and its words', the picture's share of it, and what its name's letters touch. */
const read = (sel: string): Promise<readonly Seen[]> =>
  page.evaluate((s) =>
    [...document.querySelectorAll(s)].map((at) => {
      const card = at.matches("[data-card]") ? (at as HTMLElement) : at.querySelector<HTMLElement>("[data-card]")!;
      const name = card.querySelector<HTMLElement>("[data-card-name], [data-fit-name]");
      const k = card.getBoundingClientRect().width / card.offsetWidth;
      const wrong: string[] = [];
      const px = name === null ? 0 : Number.parseFloat(getComputedStyle(name).fontSize);
      if (name === null) wrong.push("no name");
      const title = name?.closest(".card-bar") !== null && name?.parentElement != null ? name.parentElement : name;
      if (title != null && name !== null) {
        const letters: DOMRect[] = [];
        const walk = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
        for (let n = walk.nextNode(); n !== null; n = walk.nextNode()) {
          const r = document.createRange();
          r.selectNodeContents(n);
          // Capitals: a line's box has a fifth of the letter's size free over them and under them.
          letters.push(...[...r.getClientRects()].filter((b) => b.width > 0.5).map((b) => new DOMRect(b.x, b.y + 0.2 * px * k, b.width, b.height - 0.4 * px * k)));
        }
        const box = name.getBoundingClientRect();
        // A face of a full hand draws a long word closer together, and cuts none (ui/hand/NarrowFace.tsx).
        const cuts = getComputedStyle(name).overflow !== "visible";
        for (const l of letters) if (cuts && (l.left < box.left - 1.5 || (l.right > box.right + 1.5 && title === name) || l.bottom > box.bottom + 1.5)) wrong.push(`cut by its own box (${Math.round(Math.max(l.right - box.right, l.bottom - box.bottom))})`);
        if (cuts && name.scrollWidth > name.clientWidth + 1) wrong.push(`${name.scrollWidth - name.clientWidth} px wider than its box`);
        for (const [what, q] of [["numbers", "[data-body]"], ["cost", "[data-cost]"], ["pearls", "[data-pearls]"]] as const) for (const el of card.querySelectorAll(q)) {
          const b = el.getBoundingClientRect();
          for (const l of letters) {
            const [x, y] = [Math.min(l.right, b.right) - Math.max(l.left, b.left), Math.min(l.bottom, b.bottom) - Math.max(l.top, b.top)];
            if (x > 0.5 && y > 0.5) wrong.push(`${Math.round(x)} by ${Math.round(y)} px under its ${what}`);
          }
        }
      }
      const [price, numbers] = [card.querySelector("[data-cost]")?.getBoundingClientRect(), card.querySelector("[data-body]")?.getBoundingClientRect()];
      if (price !== undefined && numbers !== undefined && price.right > numbers.left - 1 && price.bottom > numbers.top && numbers.bottom > price.top) wrong.push(`its cost and its numbers ${Math.round(numbers.left - price.right)} px apart`);
      const text = card.querySelector<HTMLElement>("[data-fit-text]");
      const art = card.querySelector<HTMLElement>(".card-window");
      return { card: card.getAttribute("data-card") ?? "", w: card.offsetWidth, h: card.offsetHeight, px, step: name?.getAttribute("data-fit-name") ?? "", words: text === null ? 0 : Number.parseFloat(getComputedStyle(text).fontSize), art: Math.round((100 * (art?.offsetHeight ?? 0)) / card.offsetHeight), wrong };
    }), sel);
/** The same, once two readings in a row agree: a name and its words step down until they fit. */
async function settled(sel: string, n: number): Promise<readonly Seen[]> {
  let was = "";
  for (let i = 0; i < 40; i++) {
    await page.waitForTimeout(80);
    const got = await read(sel);
    const now = JSON.stringify(got);
    if (got.length === n && now === was) return got;
    was = now;
  }
  throw new Error(`no ${n} cards that stand still at ${sel}`);
}
const tally = (xs: readonly (number | string)[]): string => [...xs.reduce((m, x) => m.set(x, (m.get(x) ?? 0) + 1), new Map<number | string, number>())].sort((a, b) => Number(b[0]) - Number(a[0])).map(([x, n]) => `${n} at ${x}`).join(", ");

function report(where: string, seen: readonly (Seen & { readonly id: string })[]): void {
  if (seen.length === 0) return;
  const bad = seen.filter((f) => f.wrong.length > 0);
  console.log(`${where}: ${seen.length} faces ${seen[0]!.w} x ${seen[0]!.h}; names ${tally(seen.map((f) => f.px))}; names by step ${tally(seen.map((f) => f.step))}; words ${tally(seen.map((f) => f.words))}; picture under a third on ${seen.filter((f) => f.art < 33).length}; ${bad.length} faces with something that touches`);
  for (const f of bad) fault(`${where}, ${f.id}: ${f.wrong.join(", ")} (${f.px} px, step ${f.step})`);
}

const done = new Set<string>();
for (const n of COUNTS) {
  const all: (Seen & { readonly id: string })[] = [];
  const look: (Seen & { readonly id: string })[] = [];
  for (let i = 0; i < FACES.length; i += n) {
    const ids = Array.from({ length: n }, (_, j) => FACES[(i + j) % FACES.length]!);
    const s = engine.pack!.enter!(new Water({ hunt: "a1-first-stragglers", floor: ["rockfish"], hand: ids, food: 2 }).state as never);
    await page.evaluate((x) => (window as unknown as Win).__yard.loadSave(x as never), s as unknown);
    const got = await settled("[data-hand-card]", n);
    const size = `${got[0]!.w} x ${got[0]!.h}`;
    if (i === 0 && done.has(size)) {
      console.log(`${n} in the hand: ${size}, measured above`);
      break;
    }
    done.add(size);
    all.push(...got.map((g, j) => ({ id: ids[j]!, ...g, wrong: n > NAMED ? g.wrong.filter((x) => x !== "no name") : g.wrong })));
    if (o.phone && n === 1) for (const [j, id] of ids.entries()) {
      await page.locator("[data-hand-card]").nth(j).tap({ timeout: 5000 });
      look.push(...(await settled("[data-peek]", 1)).map((g) => ({ id, ...g })));
      await page.locator("[data-hand-card]").nth(j).tap({ timeout: 5000 });
    }
    if (o.shots !== undefined && (o.card !== undefined || got.some((g) => g.wrong.length > 0))) {
      mkdirSync(o.shots, { recursive: true });
      await page.screenshot({ path: join(o.shots, `${o.phone ? "phone-" : ""}${n}-${ids[0]}.jpg`), type: "jpeg", quality: 88, clip: { x: 0, y: H - Math.min(H, 280), width: W, height: Math.min(H, 280) } });
    }
  }
  report(`${n} in the hand`, all);
  report(`${n} read over it`, look);
}
/** Four cards to take one from, as the Fishing Float has a fight open: `ids` in place of the four its deck had on top. */
function looking(ids: readonly string[]): unknown {
  const w = new Water({ hunt: "a1-first-stragglers", keepsakes: ["fishing-float"], first: "dealt", deck: Array.from({ length: 14 }, () => "nip") });
  const asked = w.es.enc.pending?.choice;
  if (asked?.choice !== "scryPlace" || asked.revealed.length !== 4) throw new Error("the fight does not open on four cards");
  for (const [i, uid] of asked.revealed.entries()) {
    const [id, up] = [ids[i]!.replace("+", ""), ids[i]!.endsWith("+")];
    Object.assign(w.es.run.deck[uid]!, { card: idOf(id), upgraded: up, tier: up ? 1 : 0 });
  }
  return engine.pack!.enter!(w.state as never);
}
if (o.look || o.n === undefined) {
  const all: (Seen & { readonly id: string })[] = [];
  for (let i = 0; i < FACES.length; i += 4) {
    const ids = Array.from({ length: 4 }, (_, j) => FACES[(i + j) % FACES.length]!);
    await page.evaluate((x) => (window as unknown as Win).__yard.loadSave(x as never), looking(ids));
    const got = await settled("[data-looked]", 4);
    all.push(...got.map((g, j) => ({ id: ids[j]!, ...g })));
    if (o.shots !== undefined && (o.card !== undefined || got.some((g) => g.wrong.length > 0))) {
      mkdirSync(o.shots, { recursive: true });
      await page.screenshot({ path: join(o.shots, `${o.phone ? "phone-" : ""}look-${ids[0]}.jpg`), type: "jpeg", quality: 88 });
    }
  }
  report("four to choose from", all);
}
await browser.close();
console.log(faults === 0 ? "every name, cost and number stands clear" : `\n${faults} to look at`);
process.exit(faults === 0 ? 0 : 1);
