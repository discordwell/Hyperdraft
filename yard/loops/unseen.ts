// `node loops/unseen.ts --out DIR GAME...`: which acts of the rules does a person not see on the page? The interface
// names every act there is, and a player at it wins by one that a person never found, for on the page it is part of the
// picture: the windows of Santa Claude's last fight had no word, no number and no frame (the owner, 2026-12-25). On the
// states `told.ts` keeps, each act the interface lists is looked for on the page: what does it, what is drawn there
// before anything is pointed at (the page is photographed with it and without it), and what it says once pointed at.
//
//   node loops/unseen.ts --out DIR [--times N] [--flat] GAME...
//
//   --times N   how many states show each kind of act on the page (1); how many have it is counted over all of them
//   --flat      draws no 3D: for a page whose 3D takes a processor minutes
//
// Into DIR: a table `seen-GAME.md`, one row for each kind of act, those a person overlooks first, and a picture of each.
// It judges by what is drawn and not by what it means: look at the picture before you call an act unseen.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { launch } from "../packages/client/gfx/browser.ts";
import { readManifest } from "../packages/core/node/manifest.ts";
import { observe } from "../packages/core/src/index.ts";
import { actionNames } from "../packages/protocol/src/index.ts";
import { serve } from "../packages/shell/gfx/serve.ts";
import { coreIn } from "./heads.ts";
import { type Picture, decodePng } from "./picture-diff.ts";
import { appHooks } from "./told-app.ts";
import { type T, call, openOn, said, toldPage } from "./told-page.ts";
import { atHand } from "./told-states.ts";
import { SIZE, openPage } from "./touch-state.ts";
import { type Spot, type UnseenPage, unseenPage } from "./unseen-page.ts";
import type { Page } from "./whole.ts";

const { values: v, positionals: games } = parseArgs({ allowPositionals: true, options: { out: { type: "string" }, times: { type: "string", default: "1" }, flat: { type: "boolean", default: false } } });
if (v.out === undefined || games.length === 0) throw new Error("usage: node loops/unseen.ts --out DIR [--times N] [--flat] GAME...");
const out = v.out;
mkdirSync(out, { recursive: true });

type Act = { readonly key: string; readonly name: string };
/** One act as it was met on the page. `level`: 0 nothing does it, 1 nothing is drawn, 2 a picture alone, 3 it is marked but small, dim, by a number alone or by words beside it, 4 seen. */
type Met = { readonly kind: string; readonly act: Act; readonly state: number; readonly page: string; readonly spot: Spot; readonly drawn: { readonly share: number; readonly contrast: number } | null; readonly says: string | null; readonly picture: string | null; readonly level: number };

/** The acts of one kind have one key but for what they name: `mech:limit:light:*`, whoever's window it is. `beside`: the keys of the same state. */
function kindOf(key: string, beside: readonly string[]): string {
  const parts = key.split(":"), t = parts[0]!;
  if (t === "play" || t === "endTurn") return key.replace(/\d+/g, "#").replace(/>[a-z]\w*/g, ">*").replace(/(?:,#:[^,;]*)+/g, ",…");
  if (t !== "mech") return parts.length === 1 ? t : `${t}:*`;
  const up = parts.slice(0, -1).join(":");
  return (/\d/.test(parts.at(-1)!) || (parts.length > 3 && beside.some((k) => k !== key && k.startsWith(`${up}:`) && k.split(":").length === parts.length)) ? `${up}:*` : key).replace(/\d+/g, "#");
}

const unseen = <R, A>(page: Page, f: (u: UnseenPage, a: A) => R, a: A): Promise<Awaited<R>> => page.evaluate(`(${f.toString()})(window.__unseen, ${JSON.stringify(a)})`) as Promise<Awaited<R>>;
const MARGIN = 10;
type Here = Extract<Spot, { at: "here" }>;
/** A piece of the page round a box, no further than its edges. */
const round = (b: Here["box"], more: number, least = 0): { x: number; y: number; width: number; height: number } => {
  const [w, h] = [Math.max(b.w + 2 * more, least), Math.max(b.h + 2 * more, least * 0.6)];
  const x = Math.max(0, Math.min(SIZE.width - 8, b.x + b.w / 2 - w / 2)), y = Math.max(0, Math.min(SIZE.height - 8, b.y + b.h / 2 - h / 2));
  return { x, y, width: Math.max(4, Math.min(w, SIZE.width - x)), height: Math.max(4, Math.min(h, SIZE.height - y)) };
};

/** A piece of the page as it is drawn. A page whose 3D the processor draws may take a minute for it on a full machine. */
const photo = (page: Page, clip: ReturnType<typeof round>, path?: string): Promise<Buffer> => page.screenshot({ clip, timeout: 120_000, ...(path === undefined ? {} : { path }) });

/** What of the page goes when the control does: how much of its box, and how far that stands out from what is under it (0 to 255). */
async function drawnFor(page: Page, key: string, box: Here["box"]): Promise<{ share: number; contrast: number }> {
  const clip = round(box, MARGIN), shot = async (): Promise<Picture> => decodePng(await photo(page, clip));
  const a = await shot(), b = await shot();
  await unseen(page, (u, k: string) => u.hide(k, true), key);
  const without = await shot();
  await unseen(page, (u, k: string) => u.hide(k, false), key);
  let n = 0, sum = 0;
  const far = (p: Picture, q: Picture, i: number): number => Math.max(...[0, 1, 2].map((c) => Math.abs(p.rgba[i + c]! - q.rgba[i + c]!)));
  for (let i = 0; i < b.rgba.length; i += 4) {
    const d = far(b, without, i);
    // What moves by itself is no sign of the control's.
    if (d > 16 && far(a, b, i) < 10) (n++, (sum += d));
  }
  return { share: n / Math.max(1, box.w * box.h), contrast: n === 0 ? 0 : sum / n };
}

/** Takes a card of the hand up, or lets it go: a place of its own for it is shown from then on. */
async function takeUp(page: Page, key: string, up: boolean): Promise<void> {
  if (!up) return void (await page.keyboard.press("Escape"), await page.mouse.up(), await page.mouse.move(2, 400), await page.waitForTimeout(400));
  const uid = Number(/^\w+:(\d+)/.exec(key)?.[1]);
  const at = await page.evaluate(`window.__touch.point('[data-card-uid="${uid}"]')`) as { readonly x: number; readonly y: number } | null;
  if (at === null) return;
  await page.mouse.move(at.x, at.y);
  await page.mouse.down();
  await page.mouse.move(at.x, at.y * 0.75, { steps: 5 });
  await page.waitForTimeout(400);
}

/** What has to be pressed before an act is on the page at all, where the page does not say so itself: each press is tried, on the state opened anew. */
async function pressFor(page: Page, state: unknown, key: string): Promise<string | null> {
  for (const c of await unseen(page, (u) => u.presses(), null)) {
    const sel = `[data-control="${c}"]`, at = await page.evaluate(`window.__touch.point(${JSON.stringify(sel)})`) as { readonly x: number; readonly y: number } | null;
    if (at === null) continue;
    await page.mouse.click(at.x, at.y);
    await page.waitForTimeout(600);
    const now = await unseen(page, (u, k: string) => u.spot(k), key);
    await openOn(page, state);
    if (now.at === "here") return c;
  }
  return null;
}

/** What the page says of it while it is pointed at: its note, or what is drawn anew. */
async function saidOf(page: Page, at: { readonly x: number; readonly y: number }): Promise<string | null> {
  await page.mouse.move(2, 400);
  await page.waitForTimeout(80);
  const was = new Set((await said(page)).flatMap((s) => s.runs));
  await page.mouse.move(at.x - 3, at.y);
  await page.mouse.move(at.x, at.y);
  await page.waitForTimeout(700);
  const box = await call(page, (t: T["__told"]) => t.open(1));
  const news = box !== null ? box.text : [...new Set((await said(page)).flatMap((s) => s.runs).filter((r) => !was.has(r)))].join(" / ");
  await page.mouse.move(2, 400);
  return news === "" ? null : news.replace(/\n/g, " / ");
}

const FINGER = 44;
function levelOf(s: Spot, drawn: Met["drawn"]): number {
  if (s.at !== "here") return s.at === "none" ? 0 : 4;
  const words = s.words.some((x) => /[\p{L}\d]/u.test(x)), marked = s.marks.some((m) => m === "ground" || m === "frame");
  if (!words && !marked && s.near.length > 0) return s.drop ? 4 : 3;
  if (!words && !marked) return drawn !== null && drawn.share < 0.03 ? 1 : 2;
  // A number on a picture says how many, and not that it can be pressed.
  const says = marked || s.card || s.words.some((x) => /\p{L}{2}/u.test(x));
  return !says || Math.min(s.box.w, s.box.h) < FINGER || s.solid < 0.6 || (drawn !== null && drawn.contrast < 40) ? 3 : 4;
}

for (const id of games) {
  const m = readManifest(id), t0 = performance.now();
  const say = (s: string): void => console.error(`unseen: ${id}: ${s} (${Math.round((performance.now() - t0) / 1000)} s)`);
  const { dist, build, kept, pack, app, e, stands } = await atHand(m, 50, say);
  const acts: (readonly Act[])[] = stands.map((s) => {
    const core = coreIn(e, s.state);
    const legal = core !== null ? actionNames(observe(pack, core)).map((n) => ({ key: `${n.legal.key}`, name: n.name })) : (e.legal(e.observe(s.state)) as readonly { readonly key: string; readonly name?: string }[]).map((l) => ({ key: l.key, name: l.name ?? l.key }));
    return legal;
  });
  const kinds = acts.map((as) => as.map((a) => kindOf(a.key, as.map((x) => x.key))));
  const states = new Map<string, number>();
  for (const ks of kinds) for (const k of new Set(ks)) states.set(k, (states.get(k) ?? 0) + 1);

  // The fewest states that show each kind as often as is asked.
  const times = Number(v.times), left = new Map([...states].map(([k, n]) => [k, Math.min(n, times)]));
  const chosen: number[] = [];
  for (;;) {
    const worth = kinds.map((ks, i) => (chosen.includes(i) ? 0 : [...new Set(ks)].filter((k) => (left.get(k) ?? 0) > 0).length));
    const best = worth.indexOf(Math.max(...worth));
    if (best < 0 || worth[best] === 0) break;
    chosen.push(best);
    for (const k of new Set(kinds[best])) left.set(k, (left.get(k) ?? 0) - 1);
  }
  say(`${states.size} kinds of act in ${stands.length} states, ${chosen.length} of them opened`);

  // What was looked at of this build is kept, and a run that was cut off goes on from there.
  const file = join(kept, `seen-${build}-${v.times}${v.flat ? "-flat" : ""}.json`);
  const had = existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as { readonly states: number[]; readonly met: Met[] }) : { states: [], met: [] };
  const met = had.met;
  const server = await serve(0, dist);
  const browser = await launch();
  try {
    let next = 0;
    const looker = async (): Promise<void> => {
      for (let n = next++; n < chosen.length; n = next++) {
        const i = chosen[n]!;
        if (had.states.includes(i)) continue;
        const here: Met[] = [];
        const page = await openPage(browser, server.url, { held: false, flat: v.flat, made: (p) => (app && void p.addInitScript(appHooks), void p.addInitScript(toldPage), void p.addInitScript(unseenPage)) });
        await openOn(page, stands[i]!.state);
        const by = new Map<string, number>();
        for (const [k, act] of acts[i]!.entries()) {
          const kind = kinds[i]![k]!, nth = by.get(kind) ?? 0;
          by.set(kind, nth + 1);
          if (nth > 1) continue;
          const find = (): Promise<Spot> => unseen(page, (u, key: string) => u.spot(key), act.key);
          let lies = await find();
          if (lies.at === "none" && nth === 0) {
            const press = await pressFor(page, stands[i]!.state, act.key);
            if (press !== null) (await unseen(page, (u, a: readonly [string, string]) => u.behind(...a), [act.key, press] as const), (lies = await find()));
          }
          if (lies.at === "as ever") continue;
          // Where a card goes is no secret before it is taken up: it is judged from then on.
          const held = lies.at === "here" && lies.drop;
          // The places of one card are alike, and one picking up in a state is enough.
          if (held && nth > 0) continue;
          if (held) await takeUp(page, act.key, true);
          const spot = held ? await find() : lies;
          const plain = spot.at === "here" && !spot.words.some((x) => /[\p{L}\d]/u.test(x));
          const drawn = plain ? await drawnFor(page, act.key, spot.box) : null;
          let picture: string | null = null;
          if (spot.at === "here") {
            picture = `${id}-${kind.replace(/#/g, "n").replace(/\*/g, "x").replace(/[^\w]+/g, "-").replace(/^-|-$/g, "").slice(0, 60)}-${i}-${nth}.png`;
            await photo(page, round(spot.box, 70, 300), join(out, picture));
          }
          if (held) await takeUp(page, act.key, false);
          here.push({ kind, act, state: i, page: stands[i]!.name, spot, drawn, says: spot.at === "here" && !held && spot.meets !== null ? await saidOf(page, spot.meets) : null, picture, level: levelOf(spot, drawn) });
        }
        await page.context().close();
        say(`${n + 1} of ${chosen.length}: ${stands[i]!.name}`);
        met.push(...here);
        had.states.push(i);
        writeFileSync(file, JSON.stringify(had));
      }
    };
    await Promise.all([looker(), looker()]);
  } finally {
    await browser.close();
    server.close();
  }

  const LEVEL = ["nothing on the page does it", "nothing is drawn there", "a picture alone", "marked, but easily missed", "seen"];
  const where = (s: Here): string => {
    const [x, y] = [(s.box.x + s.box.w / 2) / SIZE.width, (s.box.y + s.box.h / 2) / SIZE.height];
    return `${y < 0.33 ? "top" : y < 0.66 ? "middle" : "bottom"} ${x < 0.33 ? "left" : x < 0.66 ? "middle" : "right"}${s.region === null ? "" : `, in ${s.region}`}, ${Math.round(s.box.w)} by ${Math.round(s.box.h)}${s.under ? ", under the figures" : ""}${s.behind === null ? "" : `, after a press on ${s.behind}`}${s.drop ? ", where the card is let go: judged with the card in the hand of the mouse" : ""}`;
  };
  const cell = (s: string, most = 260): string => (s.length > most ? `${s.slice(0, most)}…` : s).replace(/\|/g, "/").replace(/\n/g, " / ");
  // One row for each kind of act and each way it was seen: what is a button on one page may be a picture on another.
  const alike = new Map<string, Met[]>();
  for (const x of met) alike.set(`${x.kind} ${x.level}`, [...(alike.get(`${x.kind} ${x.level}`) ?? []), x]);
  const rows = [...alike.values()].map((g) => ({ g, one: g.find((x) => x.picture !== null) ?? g[0]! })).sort((a, b) => a.one.level - b.one.level || (states.get(b.one.kind) ?? 0) - (states.get(a.one.kind) ?? 0));
  writeFileSync(join(out, `seen-${id}.md`), [
    `# ${m.title}: what a person sees of each act before pointing at it (build ${build})`,
    "",
    "| | act | where | drawn there | pointed at, it says | states | picture |",
    "|---|---|---|---|---|---|---|",
    ...rows.map(({ g, one }) => {
      const s = one.spot, names = [...new Set(g.map((x) => x.act.name))];
      const drawn = s.at !== "here" ? "" : [s.words.length > 0 ? `words: "${s.words.join(" / ")}"` : "no word, no number", s.near.filter((n) => !s.words.includes(n)).length > 0 ? `beside it: "${s.near.filter((n) => !s.words.includes(n)).slice(0, 4).join(" / ")}"` : "", s.marks.join(", "), s.picture ? "a picture" : "", one.drawn === null ? "" : `${Math.round(one.drawn.share * 100)}% of its box, contrast ${Math.round(one.drawn.contrast)}`, s.solid < 0.99 ? `${Math.round(s.solid * 100)}% solid` : "", s.called === null ? "" : `(for a screen reader: "${s.called}")`].filter((x) => x !== "").join("; ");
      return `| ${LEVEL[one.level]} | \`${one.kind}\`: ${cell(names.slice(0, 2).join("; "), 160)} | ${s.at === "here" ? cell(where(s)) : "nowhere"} (${one.page}) | ${cell(drawn)} | ${cell(one.says ?? "nothing")} | ${states.get(one.kind)} | ${one.picture ?? ""} |`;
    }),
    "",
  ].join("\n"));
  say(`${rows.length} rows`);
}
