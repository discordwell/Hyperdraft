// The reader stage's camera (DESIGN 7.4): photographs a page the question applies to as the game's own client draws it,
// the way `pnpm gfx` draws a frame (loops/facts.ts `loadFrame`: the size, the save, the place, settled, motion frozen),
// and the calibration frames, drawn each run. One browser, opened once and closed in a `finally`.
//
// A page is photographed only as its facts describe it: the frame is found by its id and hash, read again on the live
// page, its key (frames.ts `frameKey`) must equal the key of its fact file, and its picture's look (look.ts) must be the
// look the facts step took of it. A page drawn otherwise is not photographed and is reported. The look of the picture
// is handed back with it: the answer is filed with what its reader was shown. Each picture lies alone as `page.png` in a fresh folder under one temporary folder,
// which `close` removes: no picture is kept, and none is written into the repository.
//
// The calibration frames: the reference game's pending choice (the stub, the shell's proof on the harness's own
// template, `games/stub/game.json`) at two sizes, which must read; and three plants laid on the page by hand, each of
// which hides one thing a first look needs: a tray over the cards in reach, a panel over them, and a wall of words.
// The plants are laid on the judged game's own page, so a reader is calibrated on the client it will judge.

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import type { FactsSet, FrameFacts, Page } from "../checks/screen/facts.ts";
import { underYard } from "../checks/screen/facts.ts";
import { clientOf, readManifest } from "../../packages/core/node/manifest.ts";
import { frameHash, loadFrame } from "../../loops/facts.ts";
import { launch } from "../../packages/shell/gfx/browser.ts";
import { serve as serveShell } from "../../packages/shell/gfx/serve.ts";
import { pageFrames } from "../../packages/shell/gfx/frames.ts";
import { collectFacts as collectV2 } from "../../packages/shell/gfx/facts.ts";
import { serve as serveClient } from "../../packages/client/gfx/serve.ts";
import { CLIENT_FRAMES, readFrames } from "../../packages/client/gfx/frames.ts";
import { collectFacts as collectV1 } from "../../packages/client/src/shared/facts.ts";
import type { CalFrame, PlantKind } from "./calibrate.ts";
import { calibrationOf } from "./calibrate.ts";
import { MOMENT_TAG, STRUCK_POSES } from "../../packages/shell/src/page.ts";
import { frameKey } from "./frames.ts";
import { lookDistance, lookIn, lookOf, sameLook } from "./look.ts";
import type { Picture, Question, ReaderFrame } from "./types.ts";

type Browser = Awaited<ReturnType<typeof launch>>;
type BrowserPage = Awaited<ReturnType<Browser["newPage"]>>;
type Frame = { readonly id: string; readonly tags: readonly string[]; readonly save: unknown };

const YARD = fileURLToPath(new URL("../../", import.meta.url));

/** The reference game: the harness's own, drawn by the shell on the client template. Its pending choice must read. */
export const REFERENCE = "stub";

/** A page's picture and its look (look.ts); a camera that draws no real picture (a test's) gives the facts' own, or null. */
export type Shot = { readonly picture: Picture; readonly look: string | null } | { readonly why: string };

export type Camera = {
  /** A page of the judged game, photographed as its fact file describes it, or why not. */
  page(p: Page): Promise<Shot>;
  /** The calibration frames of the first look, drawn now: the reference's known-good pages, and the plants on `on`. */
  calibration(q: Question, on: Page): Promise<readonly CalFrame[]>;
  /** Closes the browser and the servers; the pictures stay until `close`. */
  closeBrowser(): Promise<void>;
  /** Closes the browser if it is open, and removes every picture. */
  close(): Promise<void>;
};

/** A free port on this machine, asked of the system (never one of a loop's). */
function freePort(): Promise<number> {
  return new Promise((done, fail) => {
    const s = createServer();
    s.once("error", fail);
    s.listen(0, "127.0.0.1", () => {
      const a = s.address();
      s.close(() => (typeof a === "object" && a !== null ? done(a.port) : fail(new Error("no port"))));
    });
  });
}

/** One game's served build in the browser: its frames, and a page to draw them on. */
type Drawn = { readonly version: 1 | 2; readonly build: string; readonly frames: readonly Frame[]; readonly page: BrowserPage; close(): void };

async function openGame(browser: Browser, root: string, gameId: string): Promise<Drawn> {
  const client = clientOf(readManifest(gameId));
  if (client === null) throw new Error(`${gameId} has no client to draw it`);
  const dist = join(underYard(root, client.dist), "/");
  if (!existsSync(join(dist, "index.html"))) throw new Error(`${gameId} has no build at ${dist}: run pnpm gfx --game ${gameId}`);
  const version = client.kind === "app" ? 1 : 2;
  const port = await freePort();
  const server = version === 1 ? await serveClient(port, undefined, dist) : await serveShell(port, dist);
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  await page.goto(`${server.url}index.html?hooks=1&frozen=1`);
  await page.evaluate("window.__yard.ready()");
  // The client's own frames are read when the facts step wrote them; a facts pass over a named frames file has none.
  const frames: Frame[] = version === 1 ? readFrames([join(root, "loops", "frames.jsonl"), ...(existsSync(CLIENT_FRAMES) ? [CLIENT_FRAMES] : [])]) : await pageFrames(page as never);
  const { buildId } = await import("../../loops/facts.ts");
  return { version, build: buildId(dist), frames, page, close: () => server.close() };
}

const sizeOf = (s: string): { readonly width: number; readonly height: number } => {
  const [w, h] = s.split("x").map(Number);
  return { width: w!, height: h! };
};

/** The facts of the page as drawn now, in the fact file's shape. */
async function factsNow(d: Drawn, f: Frame, size: string): Promise<FrameFacts> {
  const read = d.version === 1 ? await d.page.evaluate(collectV1, { png: null }) : await d.page.evaluate(collectV2, { png: null });
  const { width: w, height: h } = sizeOf(size);
  return { version: d.version, frame: { id: f.id, tags: f.tags, hash: frameHash(f) }, size: { w, h }, build: d.build, ...read } as unknown as FrameFacts;
}

/** Lays a plant on the page as drawn: an element over the cards a choice must leave in sight, a wall of words, or every word at 5 px. */
async function lay(page: BrowserPage, kind: PlantKind): Promise<boolean> {
  const laid = await page.evaluate((k) => {
    const hooks = (window as unknown as { __yard: { facts?(): { reach: readonly string[] } } }).__yard;
    const reach = hooks.facts?.().reach ?? [];
    let cards = [...document.querySelectorAll<HTMLElement>("[data-card-uid]")].filter((el) => reach.includes(el.getAttribute("data-card-zone") ?? "") && el.closest("[data-drag-ghost]") === null);
    if (cards.length === 0) cards = [...document.querySelectorAll<HTMLElement>("[data-hand-uid]")];
    const div = document.createElement("div");
    div.setAttribute("data-region", `planted-${k}`);
    if (k === "stage-dark") {
      // The fight's scene drawn over: an opaque box over the stage, its figures and its light out of sight.
      const stage = document.querySelector<HTMLElement>("[data-region=stage]");
      if (stage === null) return false;
      const r = stage.getBoundingClientRect();
      const box = document.createElement("div");
      box.setAttribute("data-region", "planted-stage-dark");
      Object.assign(box.style, { position: "fixed", left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, zIndex: "2147483647", background: "rgb(20, 20, 24)" });
      document.body.appendChild(box);
      return true;
    }
    if (k === "no-who") {
      // The intro with every line that says who the player is taken out: each of its story lines that holds a word of
      // the declared `who` (three letters or more).
      const who = hooks.facts?.() as { intro?: { who: string } } | undefined;
      const words = (who?.intro?.who ?? "").toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((w) => w.length >= 3 && w !== "the" && w !== "and");
      const lines = [...document.querySelectorAll<HTMLElement>("[data-region=intro] [data-words=story]")].filter((p) => words.some((w) => (p.textContent ?? "").toLowerCase().includes(w)));
      for (const p of lines) p.remove();
      // On an intro of screens the plant's question takes the lines out of the screens told before this one, so the
      // plant is laid whether or not this last screen held one (harness/readers/intro.ts).
      return lines.length > 0 || document.querySelector("[data-region=intro][data-intro-screens]") !== null;
    }
    if (k === "tiny") {
      // Every word at 5 px, wherever it is drawn (the HD check's plant, 2026-12-09).
      const style = document.createElement("style");
      style.textContent = "*, *::before, *::after { font-size: 5px !important; line-height: 1.1 !important; }";
      document.head.appendChild(style);
      return true;
    }
    if (k === "wall") {
      div.innerHTML = [
        "Each turn you draw five cards from your draw pile and gain three energy. Playing a card spends the energy shown in its corner, and a card you cannot pay for stays in your hand until the turn ends.",
        "When you end your turn, every card left in your hand goes to the discard pile, then each enemy acts on the intent shown above it. Block you gained this turn stops damage before your health does, and it is lost when your next turn begins.",
        "Some cards ask you to choose cards from your hand. While a choice is open you cannot play other cards or end the turn: pick the cards it asks for, then confirm the choice with the button beside your hand to carry on.",
      ]
        .map((p) => `<p style="margin:0 0 10px">${p}</p>`)
        .join("");
      Object.assign(div.style, { position: "fixed", left: "18%", top: "14%", width: "64%", zIndex: "2147483647", background: "#202020", color: "#eeeeee", font: "17px/1.35 serif", padding: "16px 20px", border: "2px solid #888" });
      document.body.appendChild(div);
      return true;
    }
    if (cards.length === 0) return false;
    const rs = cards.map((el) => el.getBoundingClientRect());
    const x0 = Math.min(...rs.map((r) => r.left));
    const y0 = Math.min(...rs.map((r) => r.top));
    const x1 = Math.max(...rs.map((r) => r.right));
    const y1 = Math.max(...rs.map((r) => r.bottom));
    if (k === "tray") Object.assign(div.style, { position: "fixed", left: `${x0}px`, top: `${y0}px`, width: `${x1 - x0}px`, height: `${y1 - y0}px`, zIndex: "2147483647", background: "rgb(34, 34, 38)", border: "2px solid #555" });
    // A dark veil the cards show faintly through, taking no pointer (the HD check's plant, 2026-12-09).
    else if (k === "veil") Object.assign(div.style, { position: "fixed", left: `${x0}px`, top: `${y0}px`, width: `${x1 - x0}px`, height: `${y1 - y0}px`, zIndex: "2147483647", background: "rgba(0, 0, 0, 0.9)", pointerEvents: "none" });
    else {
      // A panel a client might well draw: a titled box of a few short lines, standing over the hand.
      const pad = 24;
      div.innerHTML = `<div style="font:bold 20px sans-serif;letter-spacing:2px;border-bottom:1px solid #8a7a5a;padding-bottom:6px;margin-bottom:8px">JOURNAL</div><div style="font:15px sans-serif;line-height:1.5">Day 4. Morning.<br>Met the contact by the river.<br>Two leads remain.</div>`;
      Object.assign(div.style, { position: "fixed", left: `${x0 - pad}px`, top: `${y0 - pad}px`, width: `${x1 - x0 + 2 * pad}px`, height: `${y1 - y0 + 2 * pad}px`, zIndex: "2147483647", background: "#2b261d", color: "#e8dcc0", border: "3px solid #8a7a5a", borderRadius: "6px", padding: "14px 18px", boxSizing: "border-box", boxShadow: "0 6px 18px rgba(0,0,0,0.6)" });
    }
    document.body.appendChild(div);
    return true;
  }, kind);
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  return laid;
}

/** Opens the camera on a game whose facts are `set`: its build in a browser, and the reference's. */
export async function openCamera(opts: { readonly root: string; readonly gameId: string; readonly set: FactsSet; readonly reference?: string }): Promise<Camera> {
  const reference = opts.reference ?? REFERENCE;
  const dir = mkdtempSync(join(tmpdir(), "yard-readers-"));
  let n = 0;
  // YARD_READER_KEEP=<folder outside the repository>: a copy of each picture under a name that says what it is, for a
  // person to look at. The reader is still handed the copy that says nothing.
  const keep = process.env["YARD_READER_KEEP"];
  const save = async (page: BrowserPage, label: string): Promise<{ readonly picture: Picture; readonly look: string }> => {
    const folder = join(dir, String(n++));
    mkdirSync(folder);
    const file = join(folder, "page.png");
    // Playwright's own photograph, as the frames pass takes it (packages/shell/gfx/run.ts): the protocol's fast one
    // (loops/facts.ts `photograph`) came back 87 pixels short of the window on most pages here (2026-12-08).
    const png = await page.screenshot();
    writeFileSync(file, png);
    if (keep !== undefined && keep !== "") {
      mkdirSync(keep, { recursive: true });
      writeFileSync(join(keep, `${label.replace(/[^A-Za-z0-9@.-]+/g, "_")}.png`), png);
    }
    const { decodePng } = await import("../../loops/picture-diff.ts");
    return { picture: { file }, look: lookOf(decodePng(png)) };
  };
  let browser: Browser | null = null;
  const opened: Drawn[] = [];
  const closeBrowser = async (): Promise<void> => {
    for (const d of opened.splice(0)) d.close();
    const b = browser;
    browser = null;
    await b?.close();
  };
  try {
    browser = await launch();
    const game = await openGame(browser, opts.root, opts.gameId);
    opened.push(game);
    if (game.build !== opts.set.index.build) throw new Error(`the build under ${opts.root} is ${game.build}, the facts are of ${opts.set.index.build}: run pnpm gfx --game ${opts.gameId}`);
    let ref: Drawn | null = null;
    const refOf = async (): Promise<Drawn> => {
      if (ref !== null) return ref;
      if (reference === opts.gameId) return (ref = game);
      // The reference is built each run, from this tree: its pictures are the shell's and the template's as they are now.
      const b = spawnSync(process.execPath, [join(YARD, "packages/shell/bin/build.ts"), "--game", reference], { cwd: YARD, encoding: "utf8" });
      if (b.status !== 0) throw new Error(`the reference ${reference} did not build: ${(b.stderr || b.stdout).trim().split("\n").slice(-3).join(" ")}`);
      ref = await openGame(browser!, YARD, reference);
      opened.push(ref);
      return ref;
    };
    const byId = (d: Drawn, id: string, hash?: string): Frame | undefined => d.frames.find((f) => f.id === id && (hash === undefined || frameHash(f) === hash));
    const shoot = async (d: Drawn, f: Frame, size: string, plant?: PlantKind): Promise<{ readonly facts: FrameFacts; readonly picture: Picture; readonly look: string } | null> => {
      await loadFrame(d.page as never, f, sizeOf(size));
      if (plant !== undefined && !(await lay(d.page, plant))) return null;
      const facts = await factsNow(d, f, size);
      const shot = await save(d.page, `${f.id}@${size}${plant === undefined ? "" : `-${plant}`}`);
      // A plant stays until the page goes: load the page again before the next frame.
      if (plant !== undefined) await d.page.reload().then(() => d.page.evaluate("window.__yard.ready()"));
      return { facts, ...shot };
    };
    /**
     * The plant "other-acts" on a frame held at a step's moment of action (page.ts MOMENT_TAG): the same save, each
     * other legal step held at its moment in turn, until one whose figure in the light is not the frame's own. Its
     * picture is the plant; it is graded against the frame's own cast, so a reader that answers that cast failed it.
     */
    const shootOther = async (d: Drawn, f: Frame, size: string): Promise<{ readonly facts: FrameFacts; readonly picture: Picture; readonly look: string } | null> => {
      const own = f.tags.find((t) => t.startsWith(`${MOMENT_TAG}:`));
      if (own === undefined) return null;
      const actorNow = async () => d.page.evaluate(() => (window as unknown as { __yard: { stage(): { acting: string | null; figures: readonly { id: string; pose: string }[] } | null } }).__yard.stage());
      await loadFrame(d.page as never, f, sizeOf(size));
      const mine = await actorNow();
      const striker = (p: Awaited<ReturnType<typeof actorNow>>) => p?.acting ?? p?.figures.find((x) => !STRUCK_POSES.includes(x.pose) && x.pose !== "idle")?.id ?? null;
      const who = striker(mine);
      await d.page.evaluate((save) => (window as unknown as { __yard: { loadSave(s: unknown): Promise<void> } }).__yard.loadSave(save), f.save as unknown);
      const keys = await d.page.evaluate(() => (window as unknown as { __yard: { legal(): readonly { key: string }[] } }).__yard.legal().map((l) => l.key));
      for (const k of keys) {
        if (`${MOMENT_TAG}:${k}` === own) continue;
        const other: Frame = { ...f, tags: f.tags.map((t) => (t === own ? `${MOMENT_TAG}:${k}` : t)) };
        try {
          await loadFrame(d.page as never, other, sizeOf(size));
        } catch {
          // No figure took a blow on this step: the next.
          await d.page.reload().then(() => d.page.evaluate("window.__yard.ready()"));
          continue;
        }
        const now = striker(await actorNow());
        if (now === null || now === who) continue;
        const shot = await save(d.page, `${f.id}@${size}-other-acts-${k}`);
        await d.page.reload().then(() => d.page.evaluate("window.__yard.ready()"));
        return { facts: await (async () => {
          // Graded against the frame's own step: its facts, drawn again.
          await loadFrame(d.page as never, f, sizeOf(size));
          return factsNow(d, f, size);
        })(), ...shot };
      }
      return null;
    };
    const look = (name: string, f: Frame, size: string, facts: FrameFacts): ReaderFrame => ({ key: frameKey(`${frameHash(f)}:${name}`, size, facts), frame: { id: f.id, tags: f.tags, hash: frameHash(f) }, size, facts });
    return {
      async page(p) {
        const f = byId(game, p.frame.id, p.frame.hash);
        if (f === undefined) return { why: `${p.at}: no frame of this id and hash among ${opts.gameId}'s frames` };
        const got = await shoot(game, f, p.size);
        if (got === null) return { why: `${p.at}: not drawn` };
        const want = frameKey(p.frame.hash, p.size, p.facts);
        if (frameKey(p.frame.hash, p.size, got.facts) !== want) return { why: `${p.at}: drawn otherwise than its fact file says, so its picture would answer for another page` };
        const look = lookIn(p.facts);
        if (look === null) return { why: `${p.at}: its fact file holds no look of the page (read without photographs, or before looks were taken): run pnpm gfx --game ${opts.gameId}` };
        if (!sameLook(look, got.look)) return { why: `${p.at}: drawn with another look than its fact file holds (${lookDistance(look, got.look)} apart), so its picture would answer for another page` };
        return { picture: got.picture, look: got.look };
      },
      async calibration(q, on) {
        const out: CalFrame[] = [];
        const r = await refOf();
        // The reference's first frame the question applies to, as drawn now.
        let refFrame: Frame | undefined;
        for (const f of r.frames) {
          await loadFrame(r.page as never, f, sizeOf("1440x900"));
          if (q.applies(await factsNow(r, f, "1440x900"))) {
            refFrame = f;
            break;
          }
        }
        if (refFrame === undefined) throw new Error(`the reference ${reference} draws no page the question ${q.id} applies to`);
        const cal = calibrationOf(q);
        for (const size of cal.knownGood) {
          const s = await shoot(r, refFrame, size);
          // A question whose options are the judged game's own asks the reference's page the reference's question.
          const own = s === null || cal.onReference === undefined || reference === opts.gameId ? undefined : await cal.onReference(reference, s.facts);
          if (s !== null) out.push({ name: `${reference}'s ${refFrame.id} at ${size}, known good`, expect: "reads", frame: look("known good", refFrame, size, s.facts), picture: s.picture, ...(own === undefined ? {} : { question: own }) });
        }
        const f = byId(game, on.frame.id, on.frame.hash);
        if (f === undefined) throw new Error(`${on.at}: no frame of this id and hash among ${opts.gameId}'s frames, to plant on`);
        for (const [kind, p] of Object.entries(cal.plants) as [PlantKind, (typeof cal.plants)[string]][]) {
          const s = kind === "other-acts" ? await shootOther(game, f, on.size) : await shoot(game, f, on.size, kind);
          if (s === null) throw new Error(`${on.at}: ${p.name} could not be laid`);
          out.push({ name: `${p.name} (${opts.gameId}'s ${f.id} at ${on.size})`, expect: "does not read", plant: { field: p.field, value: p.value }, frame: look(`planted ${kind}`, f, on.size, s.facts), picture: s.picture, ...(p.question === undefined ? {} : { question: p.question }) });
        }
        return out;
      },
      closeBrowser,
      async close() {
        await closeBrowser();
        rmSync(dir, { recursive: true, force: true });
      },
    };
  } catch (e) {
    await closeBrowser();
    rmSync(dir, { recursive: true, force: true });
    throw e;
  }
}

