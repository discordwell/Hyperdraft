// One moment filmed: the page brought to where the moment starts, off camera; the hand's part done on the page's own
// time, a picture for every 33 ms of it, until the page is at rest again.

import type { FrameRecord, ShellHooks } from "../../../../packages/shell/src/page.ts";
import type { Browser, Heard, Now, Point, View } from "./camera.ts";
import { Camera, FRAME, TICK, VIEWS } from "./camera.ts";
import type { Do, Moment, Place } from "./moments.ts";
import type { Hand } from "./pictures.ts";

/** A frame as it was taken. `at`: the page's ms since the film began. `busy`: at work, by the page's own word; `easing`: a transition or an animation of its style runs on; `stirs`: it wrote something, a figure moves, or it eases. `did`: what the hand did since the one before. */
export type Taken = { readonly at: number; readonly busy: boolean; readonly easing: boolean; readonly stirs: boolean; readonly hand: Hand; readonly cursor: string; readonly did: string | null; readonly heard: readonly Heard[] };
export type Take = { readonly frames: readonly Taken[]; readonly errors: readonly string[]; readonly pcm: Buffer | null; readonly began: number; readonly waited: readonly string[]; /** Whether the page came to rest before the film's most was up. */ readonly rested: boolean };

/** The page is at rest once it has been still this long. */
const REST_MS = 400;
/** What a page gets, off camera, to stand whole before a film of it begins: a fight's plates come up a second after its figures. */
const STAND_MS = 2600;

/** An ease a hand has: slow to leave, slow to arrive. */
const eased = (t: number): number => t * t * t * (t * (t * 6 - 15) + 10);

/** Where the hand goes for a place: the middle of the first element drawn for it, or a share of the way across and down it. */
async function where(cam: Camera, p: Place): Promise<Point> {
  if (typeof p === "object" && "x" in p) return p;
  const { on, at = [0.5, 0.5], nth = 0 } = typeof p === "string" ? { on: p } : p;
  const to = await cam.ask(
    ([s, [fx, fy], n]) => {
      const drawn = [...document.querySelectorAll(s)].map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0 && r.height > 0 && r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight);
      const r = drawn.at(n);
      if (r === undefined) return null;
      return { x: Math.min(innerWidth - 2, Math.max(2, r.x + r.width * fx)), y: Math.min(innerHeight - 2, Math.max(2, r.y + r.height * fy)) };
    },
    [on, at, nth] as const,
  );
  if (to === null) throw new Error(`nothing is drawn for ${on}${nth === 0 ? "" : ` (the ${nth}th)`}`);
  return to;
}

export type Setting = { readonly url: string; readonly view: View; readonly speed: "normal" | "fast" };

export type Shots = { readonly add: (png: Buffer) => Promise<void> };

/**
 * Off camera: the page brought to where a moment starts, whole and still. The first press of a page wakes its sound, so a
 * key that does nothing is pressed.
 */
export async function reach(cam: Camera, m: Moment, speed: Setting["speed"]): Promise<void> {
  const { from } = m;
  if (from === "load") return;
  await cam.through((y) => y.ready(), null);
  if (speed === "fast") await cam.ask(() => (window as unknown as { __yard: ShellHooks }).__yard.setSpeed("fast"), null);
  if (from !== "title") {
    const frame = "frame" in from ? from.frame : null;
    const save = "state" in from ? { inner: from.state(), seam: [] } : null;
    const found = await cam.through(
      async (y, [id, own]) => {
        const f: Pick<FrameRecord, "save" | "tags"> | undefined = id === null ? { save: own as FrameRecord["save"], tags: [] } : y.frames().find((x) => x.id === id);
        if (f === undefined) return false;
        await y.loadSave(f.save);
        await y.place(f.tags);
        await y.settled();
        return true;
      },
      [frame, save] as const,
    );
    if (!found) throw new Error(`the page has no frame ${frame}`);
  }
  await cam.key("Shift");
  for (let t = 100; t <= STAND_MS; t += 100) await cam.tick(100, t % 500 === 100 ? "whole" : "none");
}

/**
 * Films a moment. `untouched`: the same start with nobody's hand on it, a frame for as long as it says one more is wanted,
 * which shows what the page does by itself.
 */
export async function take(browser: Browser, m: Moment, o: Setting, shots: Shots, untouched: ((frame: number) => Promise<boolean>) | null = null): Promise<Take> {
  const cam = await Camera.open(browser, o.url, o.view, { seed: m.seed ?? 1 });
  try {
    const waited = new Set<string>();
    const frames: Taken[] = [];
    let filming = false;
    let unseen = 0;
    let began = 0;
    let did: string | null = null;
    let still = 0;
    let last: Now | null = null;
    let kept: Buffer | null = null;
    /** Lets one frame pass, taking its picture when the film runs. */
    const pass = async (half?: () => Promise<void>): Promise<void> => {
      let heard: readonly Heard[] = [];
      let wrote = false;
      if (half === undefined && !filming) last = await cam.tick(FRAME, unseen++ % 3 === 2 ? "whole" : "page");
      else {
        const first = await cam.tick(TICK, "page");
        heard = first.heard;
        wrote = first.stirred;
        await half?.();
        last = await cam.tick(TICK);
      }
      const n = last;
      n.waited.forEach((x) => waited.add(x));
      still = n.busy || n.moving || n.easing > 0 ? 0 : still + FRAME;
      if (!filming) return;
      const [from, to] = (process.env["FILM_SHOTS"] ?? "0-1e9").split("-").map(Number) as [number, number];
      const now = n.now - began;
      const png = kept !== null && (now < from || now > to) ? kept : await cam.picture();
      kept = png;
      await shots.add(png);
      frames.push({ at: n.now - began, busy: n.busy || n.moving, easing: n.easing > 0, stirs: wrote || n.stirred || n.moving || n.easing > 0, hand: { ...cam.hand }, cursor: n.cursor, did, heard: [...heard, ...n.heard] });
      did = null;
    };
    const say = (what: string): void => void (did = did === null ? what : `${did}, ${what}`);
    const lasts = async (ms: number): Promise<void> => {
      for (let t = 0; t < ms - 1; t += FRAME) await pass();
    };
    /** Takes the hand to a place over `ms`, on a mouse's way or a finger's. */
    const goTo = async (to: Point, ms: number): Promise<void> => {
      const from = { ...cam.hand };
      const steps = Math.max(1, Math.round(ms / TICK));
      const at = (i: number): Point => ({ x: from.x + (to.x - from.x) * eased(Math.min(1, i / steps)), y: from.y + (to.y - from.y) * eased(Math.min(1, i / steps)) });
      for (let i = 1; i <= steps; i += 2) {
        await cam.moveTo(at(i));
        await pass(async () => cam.moveTo(at(i + 1)));
      }
    };
    const finger = o.view === "phone";
    const act = async (d: Do): Promise<void> => {
      if ("wait" in d) return lasts(d.wait);
      if ("rest" in d) {
        still = 0;
        const from = last?.now ?? 0;
        do await pass();
        while (still < (d.still ?? REST_MS) && last!.now - from < d.rest);
        return;
      }
      if ("key" in d) {
        say(`presses ${d.key}`);
        await cam.key(d.key);
        return pass();
      }
      if ("move" in d) {
        if (finger) throw new Error("a finger off the glass points at nothing: give this moment's phone another way");
        const to = await where(cam, d.move);
        if (typeof d.move !== "object" || !("x" in d.move)) say(d.says ?? "points");
        return goTo(to, d.ms ?? 260);
      }
      if ("press" in d) {
        const to = await where(cam, d.press);
        if (finger) {
          // Chrome tells a tap from a hold by the machine's time, so a tap lands and lifts with none between.
          Object.assign(cam.hand, to);
          say(d.says ?? "taps");
          await cam.down();
          await cam.up();
          return pass();
        }
        if (Math.hypot(to.x - cam.hand.x, to.y - cam.hand.y) > 1) await goTo(to, d.ms ?? 260);
        await lasts(d.after ?? 66);
        say(d.says ?? "presses");
        await cam.down(d.button);
        await pass();
        await pass();
        await cam.up(d.button);
        return pass();
      }
      const from = await where(cam, d.drag);
      if (finger) Object.assign(cam.hand, from);
      else if (Math.hypot(from.x - cam.hand.x, from.y - cam.hand.y) > 1) await goTo(from, 260);
      say("takes hold");
      await cam.down();
      await pass();
      for (const [i, p] of (Array.isArray(d.to) ? (d.to as readonly Place[]) : [d.to as Place]).entries()) {
        if (i > 0) await lasts(d.stay ?? 0);
        await goTo(await where(cam, p), d.ms ?? 400);
      }
      await lasts(d.stay ?? 0);
      if (d.keep === true) return;
      say("lets go");
      await cam.up();
      await pass();
    };

    await reach(cam, m, o.speed);
    for (const d of m.first ?? []) await act(d);
    await cam.begin();
    filming = true;
    // The film's first picture is of the end of its first frame: that is its beginning.
    began = FRAME + (await cam.ask(() => (window as unknown as { __film: { now(): number } }).__film.now(), null));
    did = null;
    let rested = true;
    if (untouched !== null) while (await untouched(frames.length)) await pass();
    else {
      // The page as it stands, before the hand does anything.
      await lasts(FRAME * (m.lead ?? 4));
      for (const d of m.acts) await act(d);
      await act({ rest: m.most ?? 9000 });
      rested = still >= REST_MS;
    }
    const pcm = untouched === null ? await cam.heard(began, frames.length * FRAME) : null;
    return { frames, errors: cam.errors, pcm: pcm === null ? null : Buffer.from(pcm, "base64"), began, waited: [...waited], rested };
  } finally {
    await cam.close();
  }
}

export const sizeOf = (v: View): { readonly w: number; readonly h: number } => ({ w: VIEWS[v].w * VIEWS[v].scale, h: VIEWS[v].h * VIEWS[v].scale });
