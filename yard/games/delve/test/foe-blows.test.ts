// What a foe's sign says is what its blow lands for (2026-12-24). The King's Miner's pick has a most: with his Rise past it
// the pick struck for nothing while his sign said the Rise, and a Hard Hat took off his sign what it left on his blow. The
// Lamp-eater puts out the light by which that hat was counted, and a foe that has struck in her Work was read again once
// she had blinded it. So every move of every foe, on Regular and on Hard, at no Rise and at one past any most, with each
// keepsake that makes a foe's hit smaller and with all of them: before nothing, before a row that lights it and hits it,
// and before one that blinds it at its last block.

import { describe, expect, it } from "vitest";
import type { EncSim, GameState, RelicId } from "../../../packages/core/src/index.ts";
import { changeStacks, observe, relicId } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { RISE } from "../content/statuses.ts";
import { signIn } from "../mechanics/course/forecast.ts";
import { FOES } from "../mechanics/course/foes/index.ts";
import { KEEP, keepsakeId } from "../mechanics/course/keepsakes.ts";
import type { CourseView } from "../mechanics/course/words.ts";
import type { CourseState, FoeSign, FoeState } from "../mechanics/types.ts";
import { COURSE } from "../mechanics/types.ts";
import { flat, work } from "./helpers/course-fixture.ts";
import type { FoeFight, FoePut, Row } from "./helpers/foe-fight.ts";
import { asShown, foeFight, headOf, shown } from "./helpers/foe-fight.ts";

const SMALLER = (["hardhat", "apron", "pocketmirror"] as const).map((k) => relicId(keepsakeId(k)));
const HELD: readonly (readonly RelicId[])[] = [[], ...SMALLER.map((k) => [k]), SMALLER];
const BEFORE: readonly (readonly [string, Row])[] = [
  ["nothing laid", []],
  ["a row that lights it and hits it", [{ stands: "lamp" }, "pick"]],
  ["a row that blinds it at its last block", [{ stands: "lamp" }, null, null, null, { stands: "wall" }, "penin"]],
];
/** What a foe has on the course where its blow comes from there: one under the ground, a staff in a block, two feet over them. */
const ON_COURSE: Readonly<Record<string, Partial<FoeState>>> = { delver: { under: true, at: 1 }, delver2: { under: true, at: 1 }, stowe: { at: 1 }, kinghouse: { at: 0, next: 2 } };
const keyOf = (id: string): string => id.replace(/^delve_/, "");
/** Every move of every foe. */
const MOVES = Object.values(game.content.enemies).flatMap(({ id, pattern }) => pattern.actions.map(({ name }) => ({ id, name })));
/** A fight with one foe at one move of its own, before a row, with what she holds. */
const fightOf = (id: string, name: string, row: Row, hard: boolean, rise: number, held: readonly RelicId[]) =>
  foeFight([{ key: keyOf(id), move: name }], row, {
    hard, len: 6,
    before: (es, c) => {
      es.run.hp = es.run.maxHp = 1e6;
      es.run.relics.push(...held);
      const e = es.enc.enemies[0]!;
      e.hp = e.maxHp = 5000;
      if (rise > 0) changeStacks(es, { unit: "enemy", uid: e.uid }, RISE, rise);
      if (name !== "Heave") Object.assign(c.foes![e.uid] ?? {}, ON_COURSE[keyOf(id)]);
    },
  });
/** The hits on her of a turn as it was played, in order; `snap`: that is no hit of a foe's (rule course.snaps), nor is what goes off by a card of hers (the toad's gas). */
const hitsOn = (f: FoeFight): readonly { readonly n: number; readonly snap: boolean }[] => {
  let snap = false;
  return flat(work(f.s, f.payload, game).events).flatMap((e) => {
    if (e.e === "mech") snap = e.by === COURSE && (e.ev === "snapped" || signIn(e)?.kind === "snaps");
    if (e.e !== "hit" || e.target.unit !== "player") return [];
    const hit = { n: e.amount, snap: snap || !e.attack };
    snap = false;
    return [hit];
  });
};
/** What each keepsake takes off a foe's hit. */
const OFF: readonly (readonly [RelicId, readonly number[]])[] = [[SMALLER[0]!, [KEEP.hardhat.every, KEEP.hardhat.less]], [SMALLER[1]!, [0, KEEP.apron.less]], [SMALLER[2]!, [KEEP.pocketmirror.less]]];

/** What the page is given of the course. */
const viewOf = (s: GameState): CourseView => {
  const o = observe(game, s).screen;
  if (o.view !== "encounter") throw new Error("no fight");
  return o.mech![COURSE] as unknown as CourseView;
};

describe("a foe's sign and its blow are one number", () => {
  it.each(BEFORE)("before %s, whatever its Rise and whatever she holds", (_, row) => {
    const apart: string[] = [];
    for (const { id, name } of MOVES)
      for (const hard of [false, true])
        for (const rise of [0, 255])
          for (const held of HELD) {
            const f = fightOf(id, name, row, hard, rise, held), me = viewOf(f.s).foes[0]!, lands = hitsOn(f).map((h) => h.n);
            const head = (headOf(f)?.parts ?? []).flatMap((p) => (p.part === "hit" && p.hits > 0 ? [p.perHit] : []));
            // Its own number, where that is what a foot of it strikes for: as things stand before her row, so not where that blinds it.
            if (FOES[keyOf(id)]?.strikesFor === true && lands.length > 0 && !row.includes("penin")) head.push(me.n!);
            // A snap is no move and has a number of its own (rule course.snaps).
            const said = new Set([...head, ...shown(f).signs.map((s) => s.n), me.snaps]);
            if (lands.some((n) => !said.has(n)) || head.some((n) => n > 0 && !lands.includes(n))) apart.push(`${id} ${name}, ${hard ? "hard" : "regular"}, Rise ${rise}, with ${held.join(" ") || "nothing"}: says ${head}, lands ${lands}`);
          }
    expect(apart).toEqual([]);
  });

  it.each(BEFORE.slice(0, 2))("each keepsake takes its number off every hit of a foe's, before %s", (_, row) => {
    const apart: string[] = [];
    for (const { id, name } of MOVES)
      for (const hard of [false, true]) {
        const plain = hitsOn(fightOf(id, name, row, hard, 255, []));
        for (const [keepsake, off] of OFF) {
          const now = hitsOn(fightOf(id, name, row, hard, 255, [keepsake]));
          if (now.length !== plain.length || now.some((h, i) => !h.snap && !off.includes(plain[i]!.n - h.n))) apart.push(`${id} ${name}, ${hard ? "hard" : "regular"}, ${keepsake}: ${plain.map((h) => h.n)} without, ${now.map((h) => h.n)} with`);
        }
      }
    expect(apart).toEqual([]);
  });
});

/**
 * Every foe with a blow beside its move (foe.ts `beside`), in a fight where that blow comes. As asked (2026-12-24), the
 * keepsakes take from it as from any hit of a foe's. A foe strikes beside its move by `beside` alone, so a new one that is not
 * here fails the first test.
 */
const BESIDE: Readonly<Record<string, { readonly foes: readonly FoePut[]; readonly row: Row; readonly sign: FoeSign["kind"]; readonly set?: (es: EncSim, c: CourseState) => void }>> = {
  watch: { foes: [{ key: "watch" }], row: [null, null, null, null, null, "pick"], sign: "spear" },
  maren: { foes: [{ key: "maren" }], row: [], sign: "treads", set: (es, c) => void (c.stones = { 2: es.enc.enemies[0]!.uid }) },
  rider: { foes: [{ key: "shell", hp: 1 }, { key: "climber" }], row: ["pick"], sign: "jumps", set: (es, c) => void (c.foes![es.enc.enemies[1]!.uid]!.as = "rider") },
};

describe("a blow beside a foe's move is a hit like any other", () => {
  it("is tried here for every foe that has one", () => {
    expect(Object.keys(BESIDE).sort()).toEqual(Object.keys(FOES).filter((k) => FOES[k]!.beside !== undefined).sort());
  });

  it.each(Object.entries(BESIDE))("%s: its sign, its question and what she loses have the keepsake's number off, lit and in the dark", (key, { foes, row, sign, set }) => {
    for (const hard of [false, true])
      for (const lit of [false, true]) {
        const lands = (held: readonly RelicId[]): number => {
          const f = foeFight(foes, row, { hard, len: 6, ...(lit ? { lit } : {}), before: (es, c) => (es.run.relics.push(...held), set?.(es, c)) });
          const t = asShown(f), n = t.signs.find((s) => s.kind === sign)?.n ?? NaN, me = viewOf(f.s).foes.at(-1)!;
          // One that comes to nothing is marked as no blow.
          expect([hitsOn(f).some((h) => h.n === n), t.blows.find(([, kind]) => kind === sign)?.[2] ?? 0, me.beside], `${key} with ${held}`).toEqual([true, n, n]);
          expect([me.says, me.brief].map((x) => new RegExp(`\\b${n}\\b`).test(x!)), `${key} with ${held}: ${me.says}`).toEqual([true, true]);
          return n;
        };
        const plain = lands([]), [hat, apron, mirror] = SMALLER.map((k) => plain - lands([k]));
        // A lamp he carries lights him (watch.ts).
        expect([hat, apron, mirror, plain], key).toEqual([lit || key === "watch" ? KEEP.hardhat.every : KEEP.hardhat.less, KEEP.apron.less, KEEP.pocketmirror.less, FOES[key]!.beside!.n[hard ? 1 : 0]]);
        expect(plain - lands(SMALLER), key).toBe(Math.min(plain, hat! + apron! + mirror!));
      }
  });
});
