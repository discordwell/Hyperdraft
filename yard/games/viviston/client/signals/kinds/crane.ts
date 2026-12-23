// The crane of a dock. Its joint gives, and what it holds hangs askew; or it hangs there as it was left, and the surgeon's
// craft comes, shut. Units: from the lower left corner of the room, x to the right and y down, some 860 across.

import { picture } from "../../fight/foes.ts";
import { closed } from "../closed.ts";
import { painting } from "../draw.ts";
import { AT } from "../moments.ts";
import type { G, Palm, Place, Shows, Spot } from "../scene.ts";
import { AFTER, clamp, comes, falls, hangs, mix, nearest, nears, passes, rings, soft } from "../scene.ts";
import type { Happens } from "../table.ts";

/** Points of the station's painting (`art/dock/station.webp`) to a unit. */
const FINE = 2;
/** Its left end with one tower on the deck, and a beam between two towers. */
const SIDE = { w: 1106, h: 1200, deck: 384, tower: [612, 758] } as const, BEAM = { x: 770, y: 8, w: 1050, h: 78 } as const;
/** Where the dock ends, how high its deck lies, and how far its wall goes on. */
const END = 344, DECK = -74, LEFT = END - SIDE.w / FINE, TOP = DECK - SIDE.deck / FINE;
/** The mast is the tower; the boom leaves it here, has its joint there, and is so long from there on. */
const FOOT = { x: 164, y: -226 }, JOINT = { x: 372, y: -240 }, OUTER = 226, HEAD = { x: 134, y: -308 };
const HELD = { w: 114, line: 32, legs: 20 } as const;
const IRON = { dark: "#12191b", shade: "#2c393c", plain: "#51625f", lit: "#8d9d98", edge: "#c9d2c8", rust: "#7d4a35" } as const;

type Sheets = { readonly fine: number; readonly side: HTMLCanvasElement; readonly wall: HTMLCanvasElement; readonly beam: HTMLCanvasElement };
let sheets: Sheets | null = null;
const sheet = (w: number, h: number): readonly [HTMLCanvasElement, G] => { const c = document.createElement("canvas"); c.width = Math.ceil(w); c.height = Math.ceil(h); const g = c.getContext("2d") as G; g.imageSmoothingQuality = "high"; return [c, g]; };
/** The pieces of the painting, cut once for this size: `fine` dots to a unit; null while it is not here. */
export function cut(fine: number): Sheets | null {
  const im = picture("dock/station"), s = Math.min(1, fine / FINE);
  if (im === null || (sheets !== null && sheets.fine >= s * 0.95 && sheets.fine <= s * 1.6)) return im === null ? null : sheets;
  const [side, a] = sheet(SIDE.w * s, SIDE.h * s), [beam, b] = sheet(BEAM.w * s, BEAM.h * s), [wall, c] = sheet(SIDE.w * s, (SIDE.h - SIDE.deck) * s);
  a.scale(s, s); a.drawImage(im, 0, 0, SIDE.w, SIDE.h, 0, 0, SIDE.w, SIDE.h);
  // Without the beams that join it to the next tower.
  a.clearRect(0, 0, SIDE.tower[0], 306); a.clearRect(SIDE.tower[1], 0, SIDE.w, SIDE.deck);
  // It goes down into the dark, where the page has its buttons.
  a.globalCompositeOperation = "source-atop";
  const deep = a.createLinearGradient(0, SIDE.deck, 0, SIDE.deck + 330);
  deep.addColorStop(0, "rgba(9,15,18,0)"); deep.addColorStop(1, "rgba(9,15,18,.72)"); a.fillStyle = deep; a.fillRect(0, SIDE.deck, SIDE.w, SIDE.h);
  c.drawImage(side, 0, -SIDE.deck * s);
  b.scale(s, s); b.drawImage(im, BEAM.x, BEAM.y, BEAM.w, BEAM.h, 0, 0, BEAM.w, BEAM.h);
  sheets = { fine: s, side, wall, beam };
  return sheets;
}

const flat = (g: G, color: string, pts: readonly (readonly [number, number])[]): void => { g.fillStyle = color; g.beginPath(); pts.forEach(([x, y], i) => (i === 0 ? g.moveTo(x, y) : g.lineTo(x, y))); g.closePath(); g.fill(); };
/** A round plate of iron with a bolt in it, the light on it from the upper left. */
function plate(g: G, x: number, y: number, r: number, bolt = true): void {
  g.fillStyle = IRON.dark; g.beginPath(); g.arc(x, y, r + 1.6, 0, 7); g.fill();
  g.fillStyle = IRON.shade; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  g.fillStyle = IRON.plain; g.beginPath(); g.arc(x - r * 0.1, y - r * 0.12, r * 0.84, 0, 7); g.fill();
  g.strokeStyle = IRON.edge; g.lineWidth = 1.3; g.beginPath(); g.arc(x, y, r - 0.6, 2.7, 5.1); g.stroke();
  g.fillStyle = IRON.dark; g.beginPath(); g.arc(x, y, r * 0.4, 0, 7); g.fill();
  if (bolt) { g.fillStyle = IRON.lit; g.beginPath(); g.arc(x - 0.6, y - 0.8, r * 0.27, 0, 7); g.fill(); }
}
/** A steel line through these places, hanging `slack` out of the straight in its middle. */
function steel(g: G, a: Spot, b: Spot, slack: number, w = 2.4): void {
  for (const [wide, color, off] of [[w + 2, IRON.dark, 0.5], [w, "#77848a", 0], [w * 0.4, "#d3dbdc", -0.6]] as const) {
    g.lineWidth = wide; g.strokeStyle = color; g.beginPath(); g.moveTo(a.x + off, a.y + off); g.quadraticCurveTo((a.x + b.x) / 2 + off, (a.y + b.y) / 2 + slack * 2 + off, b.x + off, b.y + off); g.stroke();
  }
}
/** A length of beam from 0, 0 to the right, thinner at its end. */
function beam(g: G, m: Sheets, from: number, long: number, high: number): void {
  const s = m.beam.width / BEAM.w, zoom = high / BEAM.h;
  g.drawImage(m.beam, from * s, 0, (long / zoom) * s, m.beam.height, 0, -high / 2, long, high);
}
const from = (o: Spot, a: number, along: number, over = 0): Spot => ({ x: o.x + Math.cos(a) * along + Math.sin(a) * over, y: o.y + Math.sin(a) * along - Math.cos(a) * over });

/** The dock and its crane at this moment of its breaking (`AFTER`: broken), and where the end of its boom is. `holds`: the container's picture. */
function broken(g: G, m: Sheets, t: number, now: number, left: number, holds: HTMLImageElement | null): { readonly box: Spot; readonly tip: Spot } {
  for (let x = LEFT - SIDE.w / FINE + 46; x + SIDE.w / FINE > left; x -= SIDE.w / FINE - 46) g.drawImage(m.wall, x, DECK, SIDE.w / FINE, (SIDE.h - SIDE.deck) / FINE);
  // The end of the dock is turned from the sun.
  flat(g, "#0d1416", [[END - 1, DECK + 1], [END + 15, DECK + 8], [END + 15, 420], [END - 1, 420]]);
  g.drawImage(m.side, LEFT, TOP, SIDE.w / FINE, SIDE.h / FINE);
  const base = Math.atan2(JOINT.y - FOOT.y, JOINT.x - FOOT.x), down = falls(AT.gives, AT.hung, t, 1.9);
  // It falls a little further than it stays, and is thrown back.
  const jerk = t < AT.hung ? down : rings(AT.hung, 520, t, 2), bends = mix(-0.02, 0.48, down) + 0.05 * jerk, dips = 0.012 * down + 0.02 * jerk;
  const a = base + dips, joint = from(FOOT, a, Math.hypot(JOINT.x - FOOT.x, JOINT.y - FOOT.y)), b = a + bends, tip = from(joint, b, OUTER);
  // What stands on the tower holds the boom by two lines; the longer one tears.
  flat(g, IRON.dark, [[112, TOP - 7], [178, TOP - 7], [178, TOP + 5], [112, TOP + 5]]);
  flat(g, IRON.plain, [[113, TOP - 6], [177, TOP - 6], [177, TOP + 1], [113, TOP + 1]]);
  flat(g, IRON.shade, [[HEAD.x + 2, HEAD.y - 5], [HEAD.x + 7, HEAD.y - 5], [164, TOP - 6], [153, TOP - 6]]);
  flat(g, IRON.plain, [[HEAD.x - 5, HEAD.y - 5], [HEAD.x + 4, HEAD.y - 5], [HEAD.x + 5, TOP - 6], [HEAD.x - 6, TOP - 6]]);
  flat(g, IRON.edge, [[HEAD.x - 5, HEAD.y - 5], [HEAD.x - 3.6, HEAD.y - 5], [HEAD.x - 4.6, TOP - 6], [HEAD.x - 6, TOP - 6]]);
  steel(g, HEAD, from(joint, a, -26, 15), 0);
  const holdsIt = from(joint, b, OUTER * 0.62, 12);
  if (t < AT.gives) steel(g, HEAD, holdsIt, 0);
  else {
    const swing = 0.5 * rings(AT.gives, 1500, t, 2.2), long = 104, hang = 1.42 + swing;
    steel(g, HEAD, { x: HEAD.x + Math.cos(hang) * long, y: HEAD.y + Math.sin(hang) * long }, 9 * swing);
    const whip = 1 - comes(AT.gives, AT.gives + 420, t);
    steel(g, holdsIt, from(holdsIt, mix(0.95, -0.9, whip), 44), -7 * whip);
  }
  // The outer part hangs under the inner one.
  g.save(); g.translate(joint.x, joint.y); g.rotate(b); beam(g, m, 430, OUTER, 29); g.restore();
  g.save(); g.translate(FOOT.x - 8, FOOT.y); g.rotate(a); beam(g, m, 0, Math.hypot(JOINT.x - FOOT.x, JOINT.y - FOOT.y) + 10, 36); g.restore();
  // A short line over the joint catches it: loose until then.
  const near = from(joint, a, -44, 17), far = from(joint, b, 40, 14);
  steel(g, near, far, -(1 - down) * 15 + 3 * jerk, 3);
  plate(g, near.x, near.y, 4.5, false); plate(g, far.x, far.y, 4.5, false);
  plate(g, joint.x, joint.y, 17, t < AT.gives); plate(g, FOOT.x, FOOT.y, 13); plate(g, tip.x, tip.y, 9);
  // Its bolt.
  const flies = t - AT.gives;
  if (flies >= 0 && flies < 1400) {
    const q = comes(0, 1400, flies), x = joint.x + 34 + 128 * q, y = joint.y - 12 - 92 * q;
    g.save(); g.globalAlpha = 1 - soft(900, 1400, flies); g.translate(x, y); g.rotate(q * 9);
    flat(g, IRON.dark, [[-8, -6], [7, -6], [7, 6], [-8, 6]]); flat(g, IRON.lit, [[-7, -5], [-1, -5], [-1, 5], [-7, 5]]); flat(g, IRON.plain, [[-1, -3], [6, -3], [6, 3], [-1, 3]]); g.restore();
    for (let i = 0; i < 12; i++) {
      const w = i * 2.399, r = (12 + 54 * ((i * 0.618) % 1)) * comes(0, 900, flies), size = 1.3 + 2 * ((i * 0.38) % 1);
      g.fillStyle = i % 3 === 0 ? `rgba(206,190,166,${0.8 * (1 - soft(300, 900, flies))})` : `rgba(125,74,53,${0.95 * (1 - soft(300, 900, flies))})`; g.fillRect(joint.x + Math.cos(w) * r, joint.y + Math.sin(w) * r, size, size);
    }
  }
  // What hangs from it is left behind as it falls, and swings back and out, twice, less each time.
  const late = AT.hung - 40, swing = -0.28 * (t < late ? falls(AT.gives, late, t, 1.6) : rings(late, 1000, t, 2)) + 0.012 * Math.sin(now * 0.9) * soft(AT.hung, AT.hung + 1200, t), hook = { x: tip.x - Math.sin(swing) * HELD.line, y: tip.y + Math.cos(swing) * HELD.line };
  steel(g, tip, hook, 0);
  const askew = 0.2 * comes(AT.hung, AT.hung + 130, t), turn = swing * 0.8 + askew, h = HELD.w * 0.76;
  const mid = { x: hook.x - Math.sin(turn) * (HELD.legs + h / 2), y: hook.y + Math.cos(turn) * (HELD.legs + h / 2) };
  if (holds !== null) {
    const corner = (x: number): Spot => ({ x: mid.x + Math.cos(turn) * x + Math.sin(turn) * h * 0.43, y: mid.y + Math.sin(turn) * x - Math.cos(turn) * h * 0.43 });
    painting(g, holds, mid.x, mid.y, h, h, turn);
    steel(g, hook, corner(-HELD.w * 0.4), 0, 2); steel(g, hook, corner(HELD.w * 0.4), 0, 2);
  } else {
    // An empty claw of iron, half open.
    for (const s of [-1, 1]) { g.save(); g.translate(hook.x, hook.y); g.rotate(swing); g.scale(s, 1); flat(g, IRON.dark, [[1, 2], [15, 13], [13, 32], [4, 38], [7, 29], [8, 17], [0, 11]]); flat(g, s < 0 ? IRON.lit : IRON.plain, [[2, 4], [13, 14], [11.4, 30], [8, 33], [9.4, 17], [1, 9]]); g.restore(); }
  }
  plate(g, hook.x, hook.y, 6);
  return { box: mid, tip };
}

const unit = (at: Place): number => Math.min(at.k, (at.room.bottom - at.room.top) / 312, (at.room.right - at.room.left) / 860);
export const crane = (what: Extract<Happens, { readonly is: "crane" }>): Shows => (at, t, behind) => {
  const { room, k } = at, u = unit(at), m = cut(u * Math.min(2, devicePixelRatio)), gives = what.does === "gives";
  if (m === null) return [];
  behind.save(); behind.translate(room.left, room.bottom); behind.scale(u, u); behind.globalAlpha = soft(0, 160, t);
  const { box, tip } = broken(behind, m, gives ? t : AFTER, at.now, -room.left / u, gives ? picture(`box/${3}`) : null);
  behind.restore();
  if (gives) {
    // Nobody has asked her yet: her hand stops half way.
    const x = room.left + box.x * u, y = room.bottom + (box.y - HELD.w * 0.38) * u, arm = nearest(at, room.left + tip.x * u), hang = hangs(at, arm), root = at.roots[arm];
    if (hang === null || root == null) return [];
    return [passes(hang, { arm, x: mix(root.x, x, 0.56), y: mix(root.y, y, 0.6), size: 17 * clamp(u / k, 0.6), shut: 0, on: { x, y, r: 30 * u } }, soft(AT.hung + 30, AT.half, t))];
  }
  const craft = closed("clinic"), to = { x: room.left + 712 * u, y: room.bottom - 176 * u }, him = nears({ x: room.right + 60 * u, y: room.bottom - 60 * u }, to, t, 600), high = 150 * u;
  behind.save(); behind.globalAlpha = soft(0, 120, t);
  painting(behind, craft, him.x, him.y + 3 * u * Math.sin(at.now * 0.55) * soft(700, 1900, t), high * him.size, high, 0, him.dark); behind.restore();
  const arm = nearest(at, to.x), hang = hangs(at, arm), root = at.roots[arm];
  if (hang === null || root == null) return [];
  const shuts: Palm = { ...hang, size: 11, shut: 0.95 }, up: Palm = { ...shuts, x: root.x - 22 * k, y: mix(root.y, hang.y, 0.42) };
  return [t < AT.closes ? passes(hang, shuts, soft(AT.closes - 160, AT.closes, t)) : passes(shuts, up, comes(AT.closes, AT.closes + 380, t))];
};
