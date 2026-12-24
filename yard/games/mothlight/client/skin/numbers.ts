// The numbers of a fight, over whom they happen to: how much health a blow takes, what a shield takes of it, what
// Bleeding takes, what one that burns down loses by itself, what comes back. A number is as large as what it says, is
// there within a tenth of a second of the blow, and stands until it is read; the next one stands beside it, never on
// it. They keep the page's own time, so the last blow of a turn is read as long as the first.

import { glyphs } from "../glyphs.tsx";

/** `none`: a blow that took nothing and that no shield held; `missed`: one that went past. */
export type Kind = "hit" | "held" | "none" | "missed" | "bleeds" | "burns" | "heal" | "guard";
export type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };

const LOOKS: Readonly<Record<Kind, { readonly ink: string; readonly glyph: string | null; readonly sign: string; /** Beside the size of a blow's. */ readonly size: number }>> = {
  hit: { ink: "#fff6dc", glyph: null, sign: "−", size: 1 },
  held: { ink: "#a9d4ff", glyph: "guard", sign: "−", size: 0.8 },
  none: { ink: "#c4d0e2", glyph: null, sign: "", size: 1 },
  missed: { ink: "#c4d0e2", glyph: null, sign: "Miss", size: 1 },
  bleeds: { ink: "#9df07c", glyph: "bleeding", sign: "−", size: 0.9 },
  burns: { ink: "#ffbe6a", glyph: "foe-burns", sign: "−", size: 0.9 },
  heal: { ink: "#7cf0c2", glyph: "health", sign: "+", size: 0.8 },
  guard: { ink: "#a9d4ff", glyph: "guard", sign: "+", size: 0.8 },
};
/** The ink round a number, and round one that is Pip's own loss. */
const EDGE = "#04101e", WOUND = "#a11428";
/** How far down a figure its numbers stand: on a foe's body, under what it means to do; over Pip's head, for whoever strikes stands before the rest. */
export const DOWN = { foe: 0.4, pip: 0.02 } as const;

/** How long it slams in, stands and goes, in ms. */
export const STANDS = { in: 100, all: 1100, goes: 180 } as const;
/** After this long it is read, and goes as another comes down by it, in ms. */
const READ_MS = 700;

/** How large a number is drawn on a screen of the desk's size: 36 px for a 5, 90 for a 36. */
export const sizeOf = (n: number): number => Math.min(104, Math.max(30, 36 + ((n - 5) * (90 - 36)) / (36 - 5)));

const meet = (a: Box, b: Box): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/** The room between two numbers side by side, in their heights: the edge round each is a tenth of it, and the next one begins with its sign. Closer, two blows of 6 read as "−6−6" (from film, 2026-12-24). */
const APART = 0.45;

/** Where a number `w` by `h` stands over a figure, `down` it: there, or beside the numbers that stand there already, inside the stage. */
export function placeFor(over: Box, down: number, w: number, h: number, stand: readonly Box[], stage: { readonly w: number; readonly h: number }): Box {
  const gap = APART * h;
  const put = (across: number, row: number): Box => ({
    x: Math.min(stage.w - w - 4, Math.max(4, over.x + over.w / 2 - w / 2 + across * (w + gap))),
    y: Math.min(stage.h - h - 4, Math.max(4, over.y + over.h * down - h / 2 + row * (h + 2))), w, h,
  });
  const ways = [0, -1, 1, -2].flatMap((row) => [0, 1, -1, 2, -2].map((across) => put(across, row)));
  // Beside is measured in its own width, and one that stands there may be wider: a little further each time.
  const near = [1.25, 1.5, 1.75].flatMap((k) => [put(k, 0), put(-k, 0)]);
  return [ways[0]!, ways[1]!, ways[2]!, ...near, ...ways.slice(3)].find((b) => !stand.some((s) => meet({ ...b, x: b.x - 0.9 * gap, w: b.w + 1.8 * gap }, s))) ?? ways[0]!;
}

export type Numbers = ReturnType<typeof makeNumbers>;

/** Draws them into `host`, a box over the stage. `now`: the page's clock. */
export function makeNumbers(host: HTMLElement, now: () => number) {
  let live: { readonly box: Box; readonly lands: number; until: number; readonly el: HTMLElement; readonly leave: () => void }[] = [];
  return {
    /** `on`: the end of its health on its plate. What Bleeding takes stands there: the foe leaves its place to strike right after. `k`: the screen beside the desk's; `pace`: the speed asked for; `after`: how much later it lands. */
    say(kind: Kind, n: number, own: boolean, over: Box, on: Box | null, stage: { readonly w: number; readonly h: number }, k: number, pace: number, after = 0) {
      if (n <= 0 && kind !== "none" && kind !== "missed") return;
      const look = LOOKS[kind], size = sizeOf(n) * look.size * k, says = kind === "missed" ? look.sign : `${look.sign}${n}`, drop = look.glyph === null ? 0 : size * 0.86;
      const t = now();
      live = live.filter((x) => x.until > t);
      const box = placeFor(kind === "bleeds" && on !== null ? { ...on, y: on.y - size * 0.42, h: 0 } : over, own ? DOWN.pip : DOWN.foe, size * 0.6 * says.length + drop, size, live.map((x) => x.box), stage);
      // At a faster speed it stands less long, and still long enough to be read.
      const large = { x: box.x - box.w / 2, y: box.y - box.h / 2, w: 2 * box.w, h: 2 * box.h };
      for (const x of live) if (t - x.lands > READ_MS * pace && x.until - t > STANDS.goes && meet(large, x.box)) x.leave();
      const all = STANDS.all * Math.max(0.6, pace), el = document.createElement("div");
      el.dataset["says"] = kind;
      Object.assign(el.style, {
        position: "absolute", left: `${box.x}px`, top: `${box.y}px`, width: `${box.w}px`, height: `${box.h}px`, display: "flex", alignItems: "center", justifyContent: "center", whiteSpace: "nowrap",
        fontSize: `${size}px`, lineHeight: "1", fontWeight: "700", letterSpacing: "0.02em", color: look.ink, webkitTextStroke: `${size * 0.2}px ${kind === "hit" && own ? WOUND : EDGE}`, paintOrder: "stroke fill", willChange: "transform",
      });
      el.className = "display";
      if (look.glyph !== null) el.innerHTML = `<svg viewBox="0 0 24 24" width="${drop}" height="${drop}" style="overflow:visible;stroke:${EDGE};stroke-width:3.4;paint-order:stroke;flex:none">${glyphs[look.glyph]!.svg}</svg>`;
      el.append(says);
      host.append(el);
      const slam = STANDS.in / all;
      const going = el.animate([
        // Whole from its first frame: it came as a pale ghost on the glare of the blow (from film, 2026-12-24). Unseen only until it lands.
        { transform: "scale(1.7)", opacity: 0, easing: "cubic-bezier(.5,0,.9,.4)" },
        { opacity: 1, offset: 0.001 },
        { transform: "scale(0.9)", opacity: 1, offset: slam },
        { transform: "scale(1)", opacity: 1, offset: slam * 1.8 },
        { transform: "scale(1)", opacity: 1, offset: 1 - STANDS.goes / all, easing: "ease-in" },
        { transform: `translateY(${-size * 0.35}px)`, opacity: 0 },
      ], { duration: all, delay: after, fill: "both" });
      const it = { box, lands: t + after, until: t + after + all, el, leave() { going.currentTime = after + all - STANDS.goes; it.until = now() + STANDS.goes; } };
      live.push(it);
      const done = () => { el.remove(); live = live.filter((x) => x !== it); };
      going.onfinish = done;
      going.oncancel = done;
    },
    clear() { for (const x of live) x.el.remove(); live = []; },
  };
}
