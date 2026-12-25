// The pictures and what moves by itself: there in time, never kept waiting for, and never a flicker (KEPT.md B28, B30, R17).
//
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/pictures.test.tsx

import { globSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Box3, MeshBasicMaterial, Vector3 } from "three";
import { afterAll, describe, expect, it } from "vitest";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape, Rect } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { fakeReplayer, ManualClock } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { BOSSES_LATER } from "../acts.ts";
import { CorridorAlive } from "../alive.tsx";
import { ACT_PLATE, artWith, FINAL_NAMES, look, ROOMS, stage } from "../art.tsx";
import { formOf } from "../camera-menu.tsx";
import { blinkBy, givesAt, nextIn } from "../gives-way.tsx";
import client from "../index.tsx";
import { ART, type Shape } from "../shape.tsx";
import { keyOf } from "../skin/acts.ts";
import { paceOf, STEPS } from "../skin/body/fur-much.ts";
import type { Part, Pose } from "../skin/moves.ts";
import { pictureQueue } from "../skin/queue.ts";
import { ROOMS as MOVING } from "../skin/rooms/index.ts";
import { BORROWED, SHOTS } from "../skin/shots.ts";
import { STAGED } from "../skin/staged.ts";
import { buildTrophy } from "../skin/trophies.ts";
import { turnsCss } from "../skin/turns.ts";
import { type End, ENDS, moveOf, turn } from "../turns.ts";

// Every card wears its picture the first time it is seen (skin/queue.ts, cards-next.ts; a first-time player, 2026-12-22:
// a reward and a card just drawn stood as bare signs for some seconds). Which cards' pictures are drawn first, and that
// one on its way back from the graphics card holds up no other; the drawing itself is looked at on the page.
describe("which picture is drawn next", () => {
  const settled = async (): Promise<void> => { for (let k = 0; k < 50; k++) await Promise.resolve(); };

  /** A queue whose pictures come back only when told, on a page with `idle` ms to spare in every moment. */
  function desk(idle: number) {
    const begun: string[] = [], back = new Map<string, () => void>();
    let moments = 0, dones = 0;
    const queue = pictureQueue(
      async (card, pause) => {
        await pause();
        begun.push(card);
        await new Promise<void>((then) => back.set(card, then));
        return { url: card };
      },
      // A page that is never idle is looked at for a while and no longer, so that a test of it ends.
      async () => (++moments > 200 ? new Promise<number>(() => {}) : idle),
      () => void dones++,
    );
    return { queue, begun, back, dones: () => dones };
  }

  describe("which picture is drawn next", () => {
    // Regression (2026-12-22): on a page busy with a fight a picture came back after 2 to 7 s, and the next was begun only then.
    it("has several on their way back at once, and on a page never idle still draws those that come next", async () => {
      const { queue, begun } = desk(0);
      queue.soon(["a", "b", "c", "d"], ["rest"]);
      await settled();
      expect(begun).toEqual(["a", "b", "c", "d"]);
    });
  });
});

// The game's two typefaces are cut to the signs it writes (client/fonts/cut.py, signs.txt): a sign outside them would stand
// in the device's own face in the middle of a word. Every sign that stands in the game's sources outside a comment, in the
// shell's and in what the wiki's pages in the game are made of, is in the list. The files are small, for a player on a slow
// line waits for them (at most 40 KB each and 90 together, as asked, 2026-12-24), and their licences lie beside them.
describe("the typefaces", () => {
  const FONTS = join(import.meta.dirname, "../fonts");
  const YARD = join(import.meta.dirname, "../../../..");
  const signs = new Set([...readFileSync(join(FONTS, "signs.txt"), "utf8")]);

  const written = (globs: readonly string[]) => globs.flatMap((g) => globSync(g, { cwd: YARD })).filter((f) => !/\/(test|node_modules|fonts)\/|^packages\/wiki\/src\/site\//.test(f));
  /** A source's lines without its comments. */
  const codeOf = (f: string): readonly string[] =>
    readFileSync(join(YARD, f), "utf8")
      .replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ""))
      .replace(/(^|[^:"'`\\])\/\/.*$/gm, "$1")
      .split("\n");

  describe("the letters", () => {
    it("have every sign the game writes", () => {
      const missing = written(["games/beast/**/*.{ts,tsx}", "packages/shell/src/**/*.{ts,tsx}", "packages/wiki/src/**/*.{ts,tsx}"]).flatMap((f) =>
        codeOf(f).flatMap((line, i) => [...new Set(line)].filter((c) => c > "~" && !signs.has(c)).map((c) => `${c} (U+${c.codePointAt(0)!.toString(16).toUpperCase().padStart(4, "0")}) in ${f}:${i + 1}`)),
      );
      expect(missing).toEqual([]);
    });
  });
});

// The trophies as the things they are (skin/trophies.ts): each has a build of its own, so none is left a flat drawing
// among them in a locker. So has each section of the wiki, by the name the wiki's page asks for it (skin/wiki-things.ts).
describe("the trophies", () => {
  it("builds every trophy the game has", () => {
    const material = new MeshBasicMaterial();
    const ids = Object.keys(game.content.relics);
    expect(ids.length).toBeGreaterThan(50);
    for (const id of ids) {
      const root = buildTrophy(id, material);
      expect(root, id).not.toBeNull();
      const size = new Box3().setFromObject(root!, true).getSize(new Vector3());
      expect(Math.min(size.x, size.y, size.z), id).toBeGreaterThan(5);
    }
  });
});

// The look unit's tests (T7, 2026-12-11; round 10 on the cage, 2026-12-15): every glyph is drawn, in the skin's inks;
// every final the art run keeps is named and loads its own file, and every final the art tables name is on disk; every
// thing of the pack draws idle, attack, hit and defeat as a final or as a stand-in that is no figure of boxes, and a
// painted thing never swaps to a drawing for a pose it lacks; the fallen lie on the floor, in code on the 2D stage and
// laid flat in the 3D cast, and the tables list them and every fight's damaged room for the 3D redo; the drawings made
// in code (a place, the plan, the host's face, the open cage, the shut cell, his tally) draw in the skin's inks; the plan
// numbers the rows the map draws; and the skin reads (its text on its fills), with no lead ink red, orange or
// near-black, and the guards' red pencil on the Hard room's mark alone. G2 (2026-12-17): what the later acts name with no
describe("the rooms' pictures", () => {
  /** The game's pictures as they are put together: a page of the story painted whole (whole.test.tsx) is nothing drawn here. */
  const art = artWith({});

  // ---- colour, as the art check measures it (tools/art/check/measure.py) -------------------------------------------------

  // ---- a skin's contrast (packages/shell/test/contrast.test.ts, which a T7 copies for its own skin) -----------------------

  // ---- a 3D rig's extent ---------------------------------------------------------------------------------------------------

  // ---- the tests ----------------------------------------------------------------------------------------------------------

  describe("the finals", () => {
    // Regression (the three lookers, T7 r5 to r7; LN165): every fight stood in the one corridor, the laundry, the boiler
    // room, the lockers and Cell Nine too. A fight in a room the story names stands in that room's own plate.
    it("stands each fight in the room the story names, and every other in its act's hall, each on the style's own plate or on its hall's", () => {
      // SCP-3125's is no act's hall: scp-3125.test.tsx has it.
      const its = new Set<string>(BOSSES_LATER.cases.last);
      for (const [c, def] of Object.entries(game.content.cases).filter(([c]) => !its.has(c))) {
        const b = look.backdrop(c);
        const hall = def.act > 1 ? ACT_PLATE[def.act]! : ART.hall;
        expect(b, c).toBe(ROOMS[c] === undefined ? hall : `bg/cells/${ROOMS[c]}`);
        // A room drawn in code alone has no flat plate: where the 3D cannot be, its fight stands in its act's hall.
        expect(stage.backdrop(b), c).toEqual({ picture: ROOMS[c] === undefined || FINAL_NAMES.includes(b.replaceAll("/", ".")) ? b : hall });
        expect(art.picture(b), c).not.toBeNull();
      }
      for (const c of Object.keys(ROOMS)) expect(Object.keys(game.content.cases), c).toContain(c);
      expect(look.backdrop("beast_laundry")).toBe("bg/cells/laundry");
      expect(look.backdrop("beast_cell_nine")).toBe("bg/cells/nine");
      expect(look.backdrop("beast_monitor")).toBe(ART.hall);
    });
  });
});

// The Beast's fur (skin/body/fur.ts): what can break with nobody seeing it. How it looks is looked at; no test says anything
describe("his fur", () => {
  const folder = mkdtempSync(join(tmpdir(), "fur-"));
  afterAll(() => rmSync(folder, { recursive: true }));

  describe("how much fur a page draws", () => {
    const frames = (pace: ReturnType<typeof paceOf>, ms: number, many: number): readonly number[] => Array.from({ length: many }, () => { pace.saw(ms); return pace.many; });
    // Regression (2026-12-24): a frame of 0.4 s or more was not looked at, so the slowest pages alone kept all of it.
    it("is none at once where three frames running take 0.4 s or more, and all of it after one or two such", () => {
      const pace = paceOf();
      expect([...frames(pace, 4000, 2), ...frames(pace, 16, 5), ...frames(pace, 700, 2)]).toEqual(Array(9).fill(STEPS[0]));
      expect(frames(pace, 700, 1)).toEqual([0]);
      expect(pace.saw(700)).toBe(false);
    });
  });
});

// What moves in the rooms (skin/moves.ts), over some time of each part of each room. Asked for so (2026-12-23): small and slow,
describe("the rooms' moving parts", () => {
  const FPS = 30, FRAMES = 24 * FPS;
  const parts: readonly (readonly [string, Part])[] = Object.entries(MOVING).flatMap(([name, { moves }]) => moves.map((p, k) => [`${name} ${k}`, p] as const));

  /** How fast the middle of any of its four sides goes at its fastest while it is seen, in the wall's px a second. */
  function fastest({ w, h, hold = [w / 2, h / 2] }: Part, poses: readonly Pose[]): number {
    const sides = [[0, h / 2], [w, h / 2], [w / 2, 0], [w / 2, h]].map(([x, y]) => [x! - hold[0], y! - hold[1]] as const);
    const at = ({ turn = 0, open = 0, right = 0, down = 0, wide = 1, tall = 1 }: Pose): readonly (readonly [number, number])[] => sides.map(([x, y]) => { const u = x * wide * Math.cos(open), v = y * tall; return [right + u * Math.cos(turn) - v * Math.sin(turn), down + u * Math.sin(turn) + v * Math.cos(turn)] as const; });
    let most = 0;
    poses.forEach((p, k) => {
      const last = poses[k - 1];
      if (last === undefined || Math.min(p.seen ?? 1, last.seen ?? 1) < 0.03) return;
      const was = at(last);
      at(p).forEach(([x, y], n) => { most = Math.max(most, Math.hypot(x - was[n]![0], y - was[n]![1]) * FPS); });
    });
    return most;
  }

  /** How often in a second a part goes dark and comes back by more than a tenth of its light, at its busiest. */
  function blinks(seen: readonly number[]): number {
    const most = Math.max(...seen), turns: number[] = [];
    let up = true, last = seen[0]!;
    seen.forEach((s, k) => {
      if (up ? s > last : s < last) last = s;
      else if (Math.abs(s - last) > most / 10) {
        if (!up) turns.push(k);
        up = !up;
        last = s;
      }
    });
    return Math.max(0, ...turns.map((k) => turns.filter((n) => n >= k && n < k + FPS).length));
  }

  describe("what moves in a room", () => {
    it("blinks no faster than twice a second, goes no faster than a creature, and is somewhere at every time", () => {
      expect(parts.length).toBeGreaterThan(100);
      const wrong = parts.flatMap(([name, part]) => {
        const { w, h, does, falls = false } = part;
        if (does === undefined) return [];
        const poses = Array.from({ length: FRAMES }, (_, k) => does(k / FPS));
        return [
          ...(poses.every((p) => Object.values(p).every(Number.isFinite)) ? [] : [`${name} is nowhere`]),
          ...(blinks(poses.map((p) => p.seen ?? 1)) <= 2 ? [] : [`${name} blinks`]),
          // All but what falls: a drop, which is small, and a ball.
          ...(falls || (w <= 24 && h <= 56) || fastest(part, poses) < 200 ? [] : [`${name} goes too fast`]),
        ];
      });
      expect(wrong).toEqual([]);
    });
  });
});

// How lit the window is while one page becomes the next (turns.ts, skin/turns.ts), worked out from the sheet the page wears.
// Regression (filmed, 2026-12-23): the turn into the page after a won fight was dark, on for 40 ms, dim and on again, and
// in two takes of three its one bright frame was read as a page that flickers.
describe("one page into the next", () => {
  /** The shortest a light may be on between two darks, in ms at Normal (as asked, 2026-12-23). */
  const STAYS = 120;

  type Step = { readonly at: number; readonly seen: number };
  const css = turnsCss();

  /** How much of a page is seen in one step of its keyframes: by its opacity, what it is cut to, and how far it is off the window. */
  function seen(style: string): number {
    const all = (is: RegExp): number[] => [...style.matchAll(is)].map((m) => Number(m[1]));
    const opacity = all(/opacity: ([\d.]+)/g)[0] ?? 1;
    const [top = 0] = all(/inset\(([\d.]+)/g), foot = all(/inset\([\d.]+%? 0 ([\d.]+)/g)[0] ?? top;
    const circle = all(/circle\(([\d.]+)/g)[0] ?? 76;
    const off = [...all(/translate[XY]\((-?[\d.]+)%/g), ...all(/translate: (-?[\d.]+)vw/g), ...all(/translate: \S+ (-?[\d.]+)vh/g)];
    return opacity * Math.max(0, 1 - (top + foot) / 100) * Math.min(1, circle / 76) * off.reduce((of, x) => of * Math.max(0, 1 - Math.abs(x) / 100), 1);
  }

  /** The steps of one of the sheet's keyframes, in order. */
  function stepsOf(name: string, sheet = css): readonly Step[] {
    const body = new RegExp(`@keyframes ${name} \\{((?:[^{}]*\\{[^{}]*\\})*)`).exec(sheet)?.[1];
    if (body === undefined) throw new Error(`no keyframes ${name}`);
    return [...body.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
      .flatMap(([, when, style]) => when!.split(",").map((w) => ({ at: w.trim() === "from" ? 0 : w.trim() === "to" ? 1 : parseFloat(w) / 100, seen: seen(style!) })))
      .sort((a, b) => a.at - b.at);
  }

  function at(steps: readonly Step[], t: number): number {
    const next = steps.findIndex((s) => s.at >= t);
    if (next <= 0) return steps[next === 0 ? 0 : steps.length - 1]!.seen;
    const [a, b] = [steps[next - 1]!, steps[next]!];
    return a.seen + ((b.seen - a.seen) * (t - a.at)) / (b.at - a.at);
  }

  /** How lit the window is, ms by ms: the page that goes over the page that comes, with the dark behind both; lit before and after. */
  function litOver(old: readonly Step[], next: readonly Step[], ms: number): readonly number[] {
    const during = Array.from({ length: ms + 1 }, (_, i) => { const o = at(old, i / ms); return o + (1 - o) * at(next, i / ms); });
    return [1, ...during, 1];
  }

  /** How long each light that is on between two darks stays on, in ms. A change of under a tenth is no light. */
  function lightsBetween(lit: readonly number[]): readonly number[] {
    const turns: { readonly i: number; readonly v: number }[] = [];
    let way = -1, far = { i: 0, v: lit[0]! };
    lit.forEach((v, i) => {
      if (way < 0 ? v < far.v : v > far.v) far = { i, v };
      else if (Math.abs(v - far.v) > 0.1) { turns.push(far); way = -way; far = { i, v }; }
    });
    // It was lit before, so they go dark, light, dark: every second one is a light, and the last has no dark after it.
    return turns.flatMap((x, n) => {
      if (n % 2 === 0 || turns[n + 1] === undefined) return [];
      const half = (x.v + Math.max(turns[n - 1]!.v, turns[n + 1]!.v)) / 2;
      return [lit.slice(turns[n - 1]!.i, turns[n + 1]!.i + 1).filter((v) => v > half).length];
    });
  }

  const steps = (...xs: readonly (readonly [number, number])[]): readonly Step[] => xs.map(([p, v]) => ({ at: p / 100, seen: v }));
  const nameOf = (e: End): string => /"(.*)"/.exec(ENDS[e][0]!)![1]!;

  describe("the window's light as one page becomes the next", () => {
    it("comes on for 120 ms or not at all between two darks, in every turn there is", () => {
      const ends = Object.keys(ENDS) as End[];
      const moves = new Set<string>();
      for (const from of ends)
        for (const to of ends)
          for (const lost of to === "ending" ? [false, true] : [false]) {
            const move = moveOf(from, to, lost), ms = turn(nameOf(from), nameOf(to))?.ms;
            if (move === null || ms === undefined) continue;
            moves.add(move);
            for (const on of lightsBetween(litOver(stepsOf(`beast-${move}-old`), stepsOf(`beast-${move}-new`), ms))) expect(on, `${from} to ${to}: ${move}`).toBeGreaterThanOrEqual(STAYS);
          }
      expect([...moves].sort()).toEqual(["back", "falls", "freezes", "leaf", "lights", "opens", "shuts", "shutter", "swing"]);
    });
  });
});

// The room of SCP-3125 gives way (client/gives-way.tsx). The owner's ruling, BRIEF 5.168 (2026-12-25): “the world will occasionally
// flicker to show 3125's horrible native dimension”, never more than three flashes in a second, and not at all with motion off; and
// the little window on the sleeping computer (skin/computer.ts) goes exactly into its corner once in a fight.
describe("the last room gives way", () => {
  const DICE = Array.from({ length: 11 }, (_, k) => k / 10);

  describe("the room gives way", () => {
    it("is over within half a second, flashes no more than three times in any, and stays away for some seconds after", () => {
      for (const a of DICE) for (const b of DICE) for (const c of DICE) {
        const blink = blinkBy(a, b, c), on: number[] = [];
        let was = 0;
        for (let ms = 0; ms < 2000; ms += 5) { const now = givesAt(blink, ms) ?? 0; if (now > 0 && was === 0) on.push(ms); if (now > 0) expect(ms).toBeLessThanOrEqual(500); was = now; }
        expect(on.length).toBeGreaterThan(0);
        expect(on.length).toBeLessThanOrEqual(3);
      }
      for (const d of DICE) expect(nextIn(d)).toBeGreaterThan(1000);
    });
  });
});

// What lives on a page while nobody does anything (alive.tsx, skin/lives.ts). Regression (2026-12-23): between four
// pictures of the plan, of the Rest room and of the machine, eight seconds apart, not one pixel was another.
describe("a page nobody touches", () => {
  class RunningClock extends ManualClock {
    override frozen(): boolean {
      return false;
    }
  }
  const drawn = (what: ReactNode, clock: ManualClock, motion: "full" | "reduced", speed: "normal" | "instant" = "normal"): string => {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage: null, replayer: fakeReplayer });
    store.setSettings({ motion, speed });
    return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: null }, what)));
  };
  const corridor = (clock: ManualClock, motion: "full" | "reduced"): string => drawn(createElement(CorridorAlive, { place: "a1", w: 1710, h: 850 }), clock, motion);

  describe("the corridor behind a page", () => {
    it("lives on a running page, and is as it was painted with motion off and on a page held still", () => {
      expect(corridor(new RunningClock(), "full")).toContain("data-alive");
      expect(corridor(new RunningClock(), "reduced")).toBe("");
      expect(corridor(new ManualClock(), "full")).toBe("");
    });
  });
});

// The settings as his camera's own menu (camera-menu.tsx): all there is to set stands on the page in every window, each
// value one press away, and the close stands where the menu was opened.
describe("the camera's menu", () => {
  const WINDOWS = [
    [1728, 934, "desk"], [1280, 720, "desk"], [1024, 768, "desk"], [2560, 1300, "desk"],
    [844, 390, "phone"], [667, 375, "phone"], [740, 360, "phone"], [932, 430, "phone"],
  ] as const;
  const boxOf = (w: number, h: number, form: "desk" | "phone") => {
    const b = boxFor({ w, h }, form, true);
    if (!b.ok) throw new Error("no box");
    return b.box;
  };

  const inside = (r: Rect, w: number, h: number) => r.x >= 0 && r.y >= 0 && r.x + r.w <= w && r.y + r.h <= h;
  const meet = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

  describe("the settings as his camera's menu", () => {
    it.each(WINDOWS)("has every setting and every way out on the page, a finger high on a phone: %i by %i", (w, h, kind) => {
      const { size } = boxOf(w, h, kind), form = formOf(size, kind === "phone", 7, 4), all = [form.head, ...form.rows, ...form.ways];
      for (const r of all) expect(inside(r, size.w, size.h), JSON.stringify(r)).toBe(true);
      // With the words larger a desk's lines are longer, for the note beside one.
      for (const r of formOf(size, kind === "phone", 7, 4, true).rows) expect(inside(r, size.w, size.h), JSON.stringify(r)).toBe(true);
      all.forEach((a, i) => all.slice(i + 1).forEach((b) => expect(meet(a, b), `${JSON.stringify(a)} on ${JSON.stringify(b)}`).toBe(false)));
      for (const r of [...form.rows, ...form.ways]) expect(r.h).toBeGreaterThanOrEqual(44);
      expect(form.sign + form.title + form.bars).toBeLessThanOrEqual(form.rows[0]!.w);
    });
  });
});

// Each card's picture is a still of his own act for it (skin/shots.ts, skin/stills.ts; 2026-12-22: "14 of 15 cards only a
// sign"), or one staged from a place of its own (skin/staged.ts; 2026-12-23: "the images get samey"). What a picture looks like is looked at on the page; here, that no card is left without one, and that a page
describe("the shots", () => {
  const CARDS = Object.keys(game.content.cards);

  describe("the cards' pictures", () => {
    it("has one picture planned for every card of the pack, and none for anything else", () => {
      expect([...Object.keys(SHOTS), ...Object.keys(STAGED), ...Object.keys(BORROWED)].sort()).toEqual(CARDS.map(keyOf).sort());
    });
  });
});
