// What the foes' own rules do to her things is on the page before Work, from the fight's own signs (2026-12-22, the
// foes' round): the mark on the course and the number on the foe's head, changed by every card laid.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { drags } from "../../../../packages/shell/src/ui/drag.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import type { FoePut, Row } from "../../test/helpers/foe-fight.ts";
import { foeFight } from "../../test/helpers/foe-fight.ts";
import { GOLD, KING, stepOf } from "../../content/act3/index.ts";
import { FOE_KEYS } from "../../content/foes.ts";
import { game } from "../../content/index.ts";
import { FOES, shade } from "../../mechanics/course/foes/index.ts";
import { signText } from "../../mechanics/course/foes/words.ts";
import { edit } from "../../test/helpers/course-fixture.ts";
import { hints } from "../../wiki/hints.ts";
import { QUESTIONS } from "../../wiki/questions.ts";
import client from "../index.tsx";
import { rowFace, stoppedOn } from "../course.tsx";
import { engine } from "../engine.tsx";
import type { DelveState, Shape } from "../shape.tsx";
import { DROP, KEY, ZONE } from "../shape.tsx";
import { namesOn, signsAt, signsListed, signsOf, signsOn } from "../signs.tsx";
import { INK } from "../skin.tsx";
import { intentOf, layoutOfModel } from "../table.tsx";
import { figureBox } from "../fight.tsx";
import { figureAspect, look } from "../art.tsx";

const BOXES = { desk: { w: 1280, h: 800 }, phone: { w: 750, h: 340 } } as const;

function render(state: DelveState, box: keyof typeof BOXES, /** The card picked up. */ aim: number | null = null, /** The card dragged, and the block under it. */ held: { readonly uid: number; readonly at: number } | null = null): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state);
  if (aim !== null) store.send({ kind: "local", msg: { t: "aim", card: aim } });
  const b = boxFor(BOXES[box], box);
  if (!b.ok) throw new Error("no box");
  if (held !== null) drags.set({ uid: held.uid, from: ZONE.hand, x: 0, y: 0, grab: { x: 0, y: 0 }, w: 96, h: 134, over: DROP.block(held.at), on: null });
  try {
    return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, createElement(Page, { box: b.box }))));
  } finally {
    drags.set(null);
  }
}

/** A Hard fight with the foes `puts` and the row of the hand's cards laid. */
function laid(puts: readonly FoePut[], row: Row, more: Parameters<typeof foeFight>[2] = {}): DelveState {
  const f = foeFight(puts, row, { hard: true, lit: true, ...more });
  let s: DelveState = { inner: f.s, row: [] };
  for (const pair of f.payload.split(",").filter(Boolean)) {
    const [uid, at] = pair.split("@").map(Number) as [number, number];
    const r = engine.step(s, KEY.lay(uid, at));
    if (!r.ok) throw new Error(r.reason);
    s = r.state;
  }
  return s;
}

/** The chips over the first foe's head, as [glyph, number]. */
function head(s: DelveState): (readonly [string, number | null])[] {
  const o = engine.observe(s);
  if (o.inner.screen.view !== "encounter") throw new Error("no fight");
  const e = o.inner.screen.enemies[0]!;
  return intentOf(o.turn!.after.foes[0]!.counted ?? e.intent, e.intentHidden === true, e.justIn)!.chips.map((c) => [c.glyph, c.n] as const);
}

// Regression (a first player, 2026-12-22): the Crawlers over the blocks covered the figures there.
describe("a Crawler over a wall", () => {
  it("hangs in the row of marks on a phone, whose block is all chips, and on the wall itself at a desk", () => {
    const s = laid([{ key: "crawler" }], [null, null, { stands: "wall" }, { stands: "wall" }]);
    const rows = (box: "desk" | "phone") => [...render(s, box).matchAll(/<div data-marks-at="(\d+)".*?<\/div>/gs)].filter((m) => m[0].includes('data-foe-thing="crawler"')).map((m) => [m[1], m[0].includes("opacity:0.42")]);
    expect(rows("phone")).toEqual([["2", true], ["3", false]]);
    expect(rows("desk")).toEqual([]);
    for (const box of ["desk", "phone"] as const) expect(render(s, box).split('data-foe-thing="crawler"'), box).toHaveLength(3);
  });
});

// Regression (every sign held by a finger, 2026-12-23): the pick's head stands over its block, where a finger near it was
// answered and a mouse was not.
describe("a Miner's pick in a block", () => {
  it.each(["desk", "phone"] as const)("is the block's to answer for, its head over the block too: %s", (box) => {
    const page = render(laid([{ key: "household" }], []), box);
    const top = (tag: string) => Number(/top:(-?[\d.]+)px/.exec(new RegExp(`<[^>]*${tag}[^>]*>`).exec(page)![0])![1]);
    expect(top('data-block="3"') + top('data-block-reach="3"')).toBeLessThanOrEqual(top('data-foe-thing="pick"') + 0.01);
  });
});

describe("the Lake Eel on the page", () => {
  const EEL: FoePut = { key: "eel", move: "Shock" };

  it("has the number of its Shock on its head and under the stretch, both the fight's, and both change with the row", () => {
    for (const [row, n] of [[["pick", "pick", "pick", "pick", "pick"], 30], [["pick", "pick", null, "pick", "pick"], 12]] as const) {
      const s = laid([EEL], row);
      expect(head(s)).toEqual([["hit", n], ["stretch", null]]);
      expect(engine.observe(s).turn!.after.signs.map((x) => x.n)).toEqual([n]);
      for (const box of ["desk", "phone"] as const) {
        const page = render(s, box);
        const sign = /data-sign="stretch".*?<\/div>/s.exec(page)?.[0] ?? "";
        expect(sign, box).toContain(`>${n}<`);
        expect(page, box).toContain("longest unbroken stretch.");
      }
    }
  });

  // Regression (2026-12-24, seen at 844x390 and 667x331): the line of its blow ran through the "+1" of a Temper's, which could not be read.
  it("leaves what one card lifts the next by above its line and its number on a phone", () => {
    const page = render(laid([EEL], ["temper", "pick", "pick", "pick"]), "phone"), px = (style: string, of: string): number => Number(new RegExp(`(?:^|;)${of}:(-?[\\d.]+)px`).exec(style)![1]);
    const line = /data-sign-range="stretch"[^>]*style="([^"]*)"/.exec(page)![1]!, gives = /style="([^"]*)"><span[^>]*><span data-gives=/.exec(page)![1]!, down = Number(/data-sign-range="stretch".*?translate\(-50%, ?([\d.]+)%\)/s.exec(page)![1]) / 100;
    // The number is 20 px high, the "+1" 16, about its middle.
    expect(px(gives, "top") + 8).toBeLessThanOrEqual(px(line, "top") + px(line, "height") - (1 - down) * 20);
  });

  it("with nothing laid shows its Shock at 0, never a move that fizzles", () => {
    const s = laid([EEL], [null]);
    expect(head(s)).toEqual([["hit", 0], ["stretch", null]]);
    expect(render(s, "desk")).not.toContain("data-sign=");
  });
});

describe("a move that her row changes", () => {
  it("is over the foe's head as the row will bring it: the Climber's arm, the Horn-blower's horn", () => {
    const CLIMBER: FoePut = { key: "climber" };
    expect(head(laid([CLIMBER], [null]))).toEqual([["reach", 29]]);
    expect(head(laid([CLIMBER], ["pick"]))).toEqual([["hit", 14]]);
    const HORN: FoePut = { key: "hornblower" };
    expect(head(laid([HORN], ["pick"])).map(([glyph]) => glyph)).not.toContain("hit");
    expect(head(laid([HORN], [null, null, null, null, { kind: "pick", tier: 3 }]))).toEqual([["hit", 12]]);
  });
});

// 2026-12-24, as asked of Shell and Climber: "Before the press everything is told: with a row that fells the Shell-Beast her
// forecast has the jump in it (health and Guard), and it goes away as soon as something of hers hits him earlier in the row. A
// card in the air shows the same", and "he is hit where he sits ... the two plates stay apart".
describe("the Climber on the Shell-Beast's back, on the page before Work", () => {
  const PAIR: readonly FoePut[] = [{ key: "shell", hp: 1, stilled: true }, { key: "climber" }];
  const pair = (row: Row): DelveState => laid(PAIR, row, { room: "delve_a2_mid_rope" });
  const JUMPS = 'data-sign="jumps" data-sign-n="14"', loses = (s: DelveState): number => (({ hp, struck }) => s.inner.run.hp - hp + struck)(engine.observe(s).turn!.after.hero);

  it("has his jump on the card that fells the Shell-Beast and in her health, and neither once a card before that hits him", () => {
    for (const box of ["desk", "phone"] as const) expect([["pick"], ["chisel", "pick"], ["pick", "chisel"]].map((row) => render(pair(row as Row), box).includes(JUMPS)), box).toEqual([true, false, true]);
    expect([pair(["pick"]), pair(["chisel", "pick"])].map(loses)).toEqual([28, 14]);
  });

  it("says the same of a card in the air", () => {
    const f = foeFight(PAIR, ["pick", "chisel"], { hard: true, lit: true, room: "delve_a2_mid_rope" }), [pick, chisel] = f.uids as readonly number[];
    const over = (s: DelveState, uid: number, at: number): string => render(s, "desk", null, { uid, at });
    expect(over({ inner: f.s, row: [] }, pick!, 1)).toContain(JUMPS);
    const r = engine.step({ inner: f.s, row: [] }, KEY.lay(pick!, 1));
    if (!r.ok) throw new Error(r.reason);
    expect(over(r.state, chisel!, 0)).not.toContain(JUMPS);
    expect(over(r.state, chisel!, 2)).toContain(JUMPS);
  });

  it("sits over the Shell-Beast's back, pointed at in a place of his own, his plate where it was, till that has fallen", () => {
    for (const [form, size] of [["desk", BOXES.desk], ["phone", { w: 844, h: 390 }], ["phone", { w: 667, h: 331 }]] as const) {
      const b = boxFor(size, form);
      if (!b.ok) throw new Error("no box");
      const at = (s: DelveState) => layoutOfModel({ obs: engine.observe(s), shown: null, view: engine.present(s) }, b.box);
      const s = pair([]), up = at(s), [, shell, rider] = up.figures as [unknown, (typeof up.figures)[number], (typeof up.figures)[number]], where = `${form} ${size.w}`;
      const [under, over] = (["delve_shell", "delve_climber"] as const).map((k, i) => figureBox([shell, rider][i]!, figureAspect(look.figureArt(k)))) as [ReturnType<typeof figureBox>, ReturnType<typeof figureBox>];
      expect(over.y + over.h, where).toBeLessThan(shell.feet.y - shell.height / 3);
      expect(over.x, where).toBeGreaterThan(under.x);
      expect(over.x, where).toBeLessThan(under.x + under.w);
      expect(shell.plate.x + shell.plate.w, where).toBeLessThanOrEqual(rider.plate.x);
      // What is said over each: the Shell-Beast's ends before him, over its own head, and his is above it or beside.
      expect(shell.intent.ends, where).toBe(true);
      expect(shell.intent.x, where).toBeLessThan(rider.feet.x);
      expect(rider.intent.y <= shell.intent.y - 26 || rider.intent.x - 50 >= shell.intent.x, where).toBe(true);
      const plain = at({ ...s, inner: foeFight(PAIR, [], { hard: true, lit: true }).s });
      expect(up.figures.map((f) => f.plate), where).toEqual(plain.figures.map((f) => f.plate));
      expect(plain.figures[2]!.feet.y, where).toBe(plain.ground);
    }
    const page = render(pair([]), "phone"), climber = foeFight(PAIR, [], { hard: true, lit: true, room: "delve_a2_mid_rope" }).foes[1]!;
    expect(page.split(`data-column-of="e${climber}"`)).toHaveLength(3);
  });
});

// 2026-12-22, asked for Act 3's rooms that cost nothing: what a foe does there is "shown on the block or the foe before Work".
describe("the King's Miner's pick under her wall, on the page before Work", () => {
  const miner = (turn: number, first: "cairn" | null = null) => laid([{ key: "household" }], [first, { stands: { kind: "wall", tier: 4, health: 40 } }], { len: 6, before: (es, c) => { es.enc.turn = turn; Object.assign(c, { place: "hall" }); } });

  it("has its number on the wall's block and says why the wall is no help", () => {
    const s = miner(2);
    for (const box of ["desk", "phone"] as const) for (const say of ['data-sign="pick" data-sign-n="18"', "His pick is under your Drystone Wall+++, which does not meet it."]) expect(render(s, box), box).toContain(say);
    expect(signsListed(engine.observe(s).turn!.after.signs, { foe: () => "The Miner", thing: () => "your wall" }).map((x) => [x.title, x.line])).toEqual([
      ["Dug under", "The Miner strikes from under your wall, which does not meet it."],
      ["Pick", "The Miner's pick activates on block 2 for 18."],
    ]);
  });

  // Regression (2026-12-22, seen on a phone): a wall that fires has marks of its own over it, and in their row the pick's 16 was squeezed to 1.
  it("keeps its whole number out of a phone's row of marks, at the wall's foot", () => {
    const page = render(miner(2, "cairn"), "phone");
    expect(/<div data-marks-at="1".*?<\/div>/s.exec(page)?.[0] ?? "").not.toContain('data-sign="pick"');
    expect(page).toContain('data-sign="pick" data-sign-n="24"');
  });

  // Regression (2026-12-23): the block said the Miner's 18 alone, of the 46 that came up there.
  it("has a mark of its own for the Hound that goes in after him, beside his", () => {
    const s = laid([{ key: "household" }, { key: "hound" }], [null, { stands: { kind: "wall", tier: 4, health: 40 } }], { len: 6, before: (es, c) => { es.enc.turn = 2; Object.assign(c, { place: "hall" }); } });
    for (const box of ["desk", "phone"] as const) expect(render(s, box), box).toMatch(/data-sign="pick" data-sign-n="18".{0,2400}data-sign="bite" data-sign-n="28"/s);
  });

  it("is said on his plate the turn before", () => {
    for (const box of ["desk", "phone"] as const) {
      for (const turn of [1, 3]) expect(render(miner(turn), box), `${box} ${turn}`).toContain("Next turn he digs under");
      expect(render(miner(5), box), box).not.toContain("Next turn he digs under");
    }
  });
});

describe("the harder foes of the caves on the page", () => {
  it("the Foreman's blows change with the cards laid", () => {
    const blows = (n: number) => laid([{ key: "foreman", move: "Sweep" }], Array.from({ length: n }, () => "brace" as const));
    expect([1, 2, 3, 4].map((n) => engine.observe(blows(n)).turn!.after.foes[0]!.counted!.parts.map((p) => (p.part === "hit" ? [p.perHit, p.hits] : p.part)))).toEqual([[[14, 2]], [[14, 1]], [[14, 2]], [[14, 3]]]);
  });

  it("the Foreman's Drive wears that it passes her walls while the cards laid are off his number, on Hard alone", () => {
    const heads = (on: "regular" | "hard") => [2, 3, 4].map((n) => head(laid([{ key: "foreman", move: "Drive" }], Array.from({ length: n }, () => "brace" as const), { hard: on === "hard" }))[0]![0]);
    expect([heads("hard"), heads("regular")]).toEqual([["reach", "batter", "reach"], ["batter", "batter", "batter"]]);
  });

  it("the Lake Serpent's health is cut in six", () => {
    for (const box of ["desk", "phone"] as const) expect([...render(laid([{ key: "serpent" }], [null]), box).matchAll(/data-hp-cut="(\d+)"/g)].map((m) => Number(m[1])), box).toEqual([40, 80, 120, 160, 200]);
  });
});

describe("the Lamp-eater on the page", () => {
  it("its blow of 28 on its head turns to a hand and a grasp of 14 as a light is laid, with a hand on that light, and its hover says it eats and grabs", () => {
    const EATER: FoePut = { key: "hungry" };
    expect(head(laid([EATER], [null]))[0]).toEqual(["reach", 28]);
    const s = laid([EATER], ["lamp"]);
    expect(head(s)).toEqual([["reach", 14], ["eats-light", null]]);
    for (const box of ["desk", "phone"] as const) {
      const page = render(s, box);
      expect(page, box).toContain('data-sign="eats"');
      expect(page, box).toContain("Feed: it hits you past your walls for 14 and eats your newest light.");
      expect(page, box).toContain("It eats your newest light as it grabs you; with none to eat it grabs twice as hard.");
    }
  });
});

describe("the Mender on the page", () => {
  const FOES: readonly FoePut[] = [{ key: "household", hp: 1 }, { key: "tender", move: "Hammer" }];

  it("wears from the first turn that he gets the fallen up, and the Miner the row will fell wears that he will be up again", () => {
    const [idle, fells] = [laid(FOES, [null]), laid(FOES, ["pick"])];
    for (const box of ["desk", "phone"] as const) {
      const [before, after] = [render(idle, box), render(fells, box)];
      for (const page of [before, after]) {
        expect(page, box).toContain("Each turn he gets a fallen foe up again, as good as new, once each, and strikes as well.");
        expect(page, box).toContain('data-rule="got-up"');
      }
      const onMiner = (page: string) => /data-head-of="[^"]*"[^>]*>.*?data-sign="raises"/s.test(page);
      expect([onMiner(before), onMiner(after)], box).toEqual([false, true]);
    }
  });
});

// Regression (a stranger, 2026-12-23): "Against the stone man my Mattock lost its hit number. I took it for a fault of the
// row. A small red sign meant that he keeps the first card that strikes him, and my best card was gone."
describe("a laid card that a foe stops", () => {
  /** The uid of the card laid from block `at`. */
  const from = (s: DelveState, at: number): number => Number(s.row.find((x) => x.at === at)!.uid);

  it("keeps the hit's number, struck through, where the Risen Stone keeps the card, which is seen in him, and has the sign on him alone", () => {
    const s = laid([{ key: "stone", move: "Settle" }], ["mattock", null, "pick"], { meadow: true });
    const o = engine.observe(s), mattock = from(s, 0), pick = from(s, 3);
    expect([o.turn!.dealt[mattock], o.turn!.stopped[pick]]).toEqual([undefined, undefined]);
    const n = o.turn!.stopped[mattock]![0]!.amount;
    // As much as it deals where another card is the first to strike him.
    const other = laid([{ key: "stone", move: "Settle" }], ["pick", "mattock"], { meadow: true });
    expect(engine.observe(other).turn!.dealt[from(other, 1)]![0]!.amount).toBe(n);
    expect([stoppedOn(o, mattock), stoppedOn(o, pick)]).toEqual(["hit", null]);
    expect(rowFace(o, mattock)!.face).toMatchObject({ first: `Hit ${n}`, stopped: true });
    for (const box of ["desk", "phone"] as const) {
      const page = render(s, box);
      expect([...page.matchAll(/ data-stopped="(\w+)"/g)].map((x) => x[1]), box).toEqual(["hit"]);
      // In the place of his rule's (2026-12-24, as asked: "a card laid that will stick shows ON HIM that it will").
      expect([...page.matchAll(/data-sign="sticks" data-sign-n="([^"]*)"/g)].map((x) => x[1]), box).toEqual(["1/3"]);
      expect(page.split("data-marks-of=")[1]!.split("</div>")[0], box).toContain('data-sign="sticks"');
    }
    // Its words say it, on the card's hover and in a phone's list.
    const m = { obs: o, shown: null, view: engine.present(s) };
    expect(signsListed(signsAt(signsOn(signsOf(m)), 0, mattock), namesOn(m)).map((x) => x.title)).toEqual(["Sticks"]);
  });

  it("keeps all its numbers where it is spent on a stone, and does so for a shut shell's second card", () => {
    const spent = laid([{ key: "maren" }], ["brace"], { before: (es, c) => void (c.stones = { 0: es.enc.enemies[0]!.uid as unknown as number }) });
    const o = engine.observe(spent), brace = from(spent, 0);
    expect([stoppedOn(o, brace), rowFace(o, brace)!.face]).toEqual(["all", expect.objectContaining({ first: expect.stringMatching(/^Guard [1-9]/), stopped: true })]);
    const shell = laid([{ key: "shell" }], ["pick", "mattock"]), shut = engine.observe(shell), second = from(shell, 1);
    expect([stoppedOn(shut, second), rowFace(shut, second)!.face]).toEqual(["hit", expect.objectContaining({ first: expect.stringMatching(/^Hit [1-9]/), stopped: true })]);
  });

  // Regression (a run by mouse, 2026-12-24): the stroke lay through numbers alone, so "Guard hits" and "Level up" on a stone looked as if they worked.
  it.each([["counterweight", "Guard hits", true], ["drawedge", "Level up", true], ["brace", "Guard 6", false]] as const)("strikes the first thing of a %s on a stone, its words where it has no number", (kind, first, words) => {
    const on = (stone: boolean) => laid([{ key: "maren" }], [kind, "brace"], { before: (es, c) => void (stone && (c.stones = { 0: es.enc.enemies[0]!.uid as unknown as number })) });
    const s = on(true);
    expect([rowFace(engine.observe(s), from(s, 0))!.face.first, render(s, "desk").includes('data-stopped-first=""'), render(on(false), "desk").includes('data-stopped-first=""')]).toEqual([first, words, false]);
  });

  it("strikes out the sentence that says its hit, where the card says another thing first", () => {
    const s = laid([{ key: "stone", move: "Settle" }], ["spalling"], { meadow: true }), page = render(s, "desk");
    expect([rowFace(engine.observe(s), from(s, 0))!.face.stopped, /data-stopped="hit" data-stopped-line="(\d)"/.exec(page)?.[1]]).toEqual([undefined, "1"]);
  });
});

// Regression (a stranger, 2026-12-24): of eight signs on a first turn one was "a boulder without a number on block 3 ... Missing:
// that the boulder without a number does nothing this turn". As asked: "A block on which nothing happens THIS turn wears no sign
// this turn", and "what hurts her THIS turn is the only thing in the colour of harm. Everything that comes later, sleeps, waits
// or belongs to a rule is quiet: no filled red".
describe("every sign on the page, whoever stands there", () => {
  /** The marks drawn, each with its kind and whether its ground is the foes' rose. */
  const drawn = (page: string) => [...page.matchAll(/data-sign="([\w-]+)"[^>]*?style="([^"]*)"/g)].map((m) => ({ kind: m[1]!, rose: m[2]!.includes(`background:${INK.rose}`) }));
  /** What is drawn under another name than it comes by: what sticks breaks him, and what a wall holds. */
  const AS: { readonly [kind: string]: readonly string[] } = { splits: ["sticks"], holds: ["heaves"], trips: ["stomps", "kicks"] };
  /** What comes only next turn or takes nothing of hers. */
  const QUIET = ["cracks", "turns", "foot-next", "calls", "raises", "rounds", "beds", "stirs", "faces"];

  it.each(FOE_KEYS)("%s: is of something that happens this turn, and none in the colour of harm that comes later or costs nothing", (key) => {
    let turns = 0;
    for (const hard of [false, true]) {
      const f = foeFight(key.startsWith("tender") ? [{ key: "wolf" }, { key }] : [{ key }, { key }], ["pick", null, { stands: "wall" }, null, "brace", null], { hard, lit: true });
      const first = f.payload.split(",").reduce((s: DelveState, pair) => {
        const [uid, at] = pair.split("@").map(Number) as [number, number], r = engine.step(s, KEY.lay(uid, at));
        return r.ok ? r.state : s;
      }, { inner: f.s, row: [] });
      let s = first;
      for (let turn = 0; turn < 4; turn++) {
        const o = engine.observe(s);
        if (o.turn === null || o.inner.screen.view !== "encounter") break;
        turns++;
        const comes = new Set<string>(o.turn.after.signs.map((x) => x.kind)), ore = o.turn.course.foes.some((x) => x.ask === "pebble" && (x.n ?? 0) > 0);
        for (const box of ["desk", "phone"] as const)
          for (const { kind, rose } of drawn(render(s, box))) {
            const where = `${key}${hard ? " on Hard" : ""}, turn ${turn + 1}, ${box}: ${kind}`;
            expect(comes.has(kind) || AS[kind]?.some((k) => comes.has(k)) === true || (kind === "faces" && ore) || kind === "foot-next", `${where} is drawn and nothing of it happens`).toBe(true);
            if (QUIET.includes(kind)) expect(rose, `${where} is in the colour of harm`).toBe(false);
          }
        const r = engine.step(s, KEY.work);
        if (!r.ok) break;
        s = r.state;
      }
    }
    expect(turns).toBeGreaterThan(1);
  });

  it("no mark on the block of a Fieldstone that settles, and the roll with its number on that of one that rolls", () => {
    for (const box of ["desk", "phone"] as const) {
      const on = (move: string) => drawn(render(laid([{ key: "pebble", move }], [null]), box));
      expect([on("Settle"), on("Roll")], box).toEqual([[], [{ kind: "rolls", rose: true }]]);
    }
  });
});

// Regression (a test player, 2026-12-24): "with two cards stuck in him the third says Hit 0 in plain ink and wears the rose
// sign of a lost card", the belt's pile counted the two as "out of the fight", and the mark of a card held over the row stood
// over its empty place in the hand.
describe("the cards a Risen Stone keeps", () => {
  /** A Risen Stone with `n` of her cards stuck in him, and this hand. */
  const stone = (n: number, hand: Row = ["drive", "pick"]): { readonly s: DelveState; readonly uids: readonly number[] } => {
    const f = foeFight([{ key: "stone", move: "Settle", hp: 40 }], hand, { hard: true, lit: true, meadow: true, before: (es, c) => {
      const got = es.enc.piles.unseen.splice(0, n);
      es.enc.piles.exhausted.push(...got);
      Object.assign(Object.values(c.foes!)[0]!, { n, holds: got.map(Number) });
    } });
    return { s: { inner: f.s, row: [] }, uids: f.uids.map(Number) };
  };
  const lay = (s: DelveState, uid: number): DelveState => {
    const r = engine.step(s, KEY.lay(uid, 0));
    if (!r.ok) throw new Error(r.reason);
    return r.state;
  };
  const marks = (page: string, kind: string) => [...page.matchAll(new RegExp(`data-sign="${kind}"(?: data-sign-n="([^"]*)")?`, "g"))].map((m) => m[1]);

  it("the third is the one that breaks him apart: its hit whole, his 3/3 on it in her green, and nothing of it lost", () => {
    const { s, uids } = stone(2), drive = uids[0]!, third = lay(s, drive), o = engine.observe(third);
    const n = engine.observe(lay(stone(0).s, drive)).turn!.stopped[drive]![0]!.amount;
    expect(n).toBeGreaterThan(0);
    expect([stoppedOn(o, drive), rowFace(o, drive)!.face.first, rowFace(o, drive)!.face.stopped]).toEqual([null, `Hit ${n}`, undefined]);
    for (const box of ["desk", "phone"] as const) {
      const page = render(third, box);
      expect([marks(page, "sticks"), marks(page, "splits"), page.includes("data-stopped=")], box).toEqual([[], ["3/3", "3/3"], false]);
    }
  });

  // Regression (a stranger, 2026-12-24): "0/3", "three stuck cards split it. Into two foes? ... Missing: dies". As asked: "the sign
  // itself becomes the Risen Stone in two halves on the ground", and the word is "dies", on him, in the wiki and in the hint.
  it("counts them beside a picture of him in halves, and says he dies", () => {
    const pictures = (s: DelveState, box: "desk" | "phone") => {
      const page = render(s, box), plate = page.split("data-marks-of=")[1]!.split("</div>")[0]!;
      return [/data-glyph="([\w-]+)"/.exec(plate)?.[1], /\d\/3/.exec(plate.replace(/<[^>]*>/g, ""))?.[0], plate.includes(`background:${INK.rose}`)];
    };
    for (const box of ["desk", "phone"] as const) for (const n of [0, 1, 2]) {
      const { s, uids } = stone(n);
      expect([pictures(s, box), pictures(lay(s, uids[0]!), box)], `${box}, ${n} in him`).toEqual([["halves", `${n}/3`, false], ["halves", `${n + 1}/3`, false]]);
    }
    const dies = "At three stuck cards it breaks apart and dies.", stoneOf = FOES["stone"]!;
    expect([stoneOf.says(false), stoneOf.brief!(false), JSON.stringify(hints).includes(dies), JSON.stringify(QUESTIONS["e:delve_stone"]).includes(dies)].map((x) => (typeof x === "string" ? x.endsWith(dies) : x))).toEqual([true, true, true, true]);
    expect(signText({ kind: "splits", foe: 1, on: { foe: 1 } }, "Risen Stone", () => "", () => "")).toContain("breaks apart and dies");
  });

  it("wears its mark on the card in the air, and not over its empty place in the hand", () => {
    for (const box of ["desk", "phone"] as const) for (const [n, kind] of [[0, "sticks"], [2, "splits"]] as const) {
      const { s, uids } = stone(n), page = render(s, box, null, { uid: uids[0]!, at: 0 });
      // One on him, and the one on the card.
      expect([marks(page, kind).length, page.split(`data-held-mark="${uids[0]!}"`).length - 1, new RegExp(`data-held-mark="${uids[0]!}"[^>]*><span data-sign="${kind}"`).test(page)], `${box} ${kind}`).toEqual([2, 1, true]);
    }
  });

  // Regression (the same round, by finger): a phone's card in the air had no stroke in the foes' rose, and its tile on the block had.
  it("strikes the card in the air through where it strikes the one that lies, desk and phone", () => {
    for (const box of ["desk", "phone"] as const) for (const [n, stopped] of [[0, "hit"], [2, null]] as const) {
      const { s, uids } = stone(n), page = render(s, box, null, { uid: uids[0]!, at: 0 }), ghost = page.slice(page.indexOf("data-drag-ghost=")), held = ghost.slice(0, ghost.indexOf("data-held-mark="));
      expect([/data-stopped="(\w+)"/.exec(held)?.[1] ?? null, held.includes("--stopped:")], `${box}, ${n} in him`).toEqual([stopped, true]);
    }
  });

  it("are not counted among the cards out of the fight, since each comes back as he falls", () => {
    for (const box of ["desk", "phone"] as const) expect(/Out of the fight (\d*)/.exec(render(stone(2).s, box))?.[1], box).toBe("0");
  });
});

describe("the Shield-bearer on the page", () => {
  it("strikes out what lies under his shield and does nothing, laid or standing, as whatever else a foe stops, and a card that digs there not", () => {
    const s = laid([{ key: "bearer" }], ["pick", null, null, "wall", { stands: "cairn" }, { kind: "pick", tier: 3 }], {
      before: (es, c) => {
        Object.assign(c.foes![es.enc.enemies[0]!.uid]!, { from: 3, to: 5 });
        shade(c);
      },
    });
    const [, wall, cairn] = Object.keys(s.inner.run.deck).map(Number);
    for (const box of ["desk", "phone"] as const) {
      const page = render(s, box);
      expect([...page.matchAll(/ data-stopped="(\w+)"/g)].map((x) => x[1]), box).toEqual(["all"]);
      expect([...page.matchAll(/ data-stands-stopped="(\d+)"/g)].map((x) => Number(x[1])), box).toEqual([cairn]);
      expect(page, box).not.toContain('data-sign="stops"');
      expect(page, box).toContain('data-sign-ground="covers"');
      expect(page, box).toContain("While the shield is over it, it does nothing.");
      expect(page, box).toContain("His shield is over blocks 4 to 6.");
    }
    const o = engine.observe(s);
    expect([stoppedOn(o, wall!), stoppedOn(o, cairn!), rowFace(o, wall!)!.face]).toEqual(["all", "all", expect.objectContaining({ first: expect.stringMatching(/^Wall [1-9]/), stopped: true })]);
    // What an empty block under it says of itself, on its hover and in a phone's list.
    const named = { thing: () => "", foe: () => "Shield-bearer" };
    expect(signsListed([{ foe: 1, kind: "covers", on: { block: 3, to: 5 } }], named).map((x) => x.line)).toEqual(["Shield-bearer's shield is over this block. Nothing here does anything but dig."]);
  });
});

// 2026-12-23, as asked: "what lies there plainly stilled, and said before the press: which blocks each notch of this Work will cost her".
describe("a notch of The King's on the page before Work", () => {
  it("strikes out what lies on the last block, stands a man on it faint, and says which card breaks the notch", () => {
    const s = laid([{ key: "stowe" }], ["pick", "pick", null, "brace"], { len: 4, before: (es) => void Object.assign(es.enc.enemies[0]!, { hp: 201, maxHp: 300 }) }), brace = s.row.at(-1)!.uid;
    for (const box of ["desk", "phone"] as const) {
      const page = render(s, box);
      expect([[...page.matchAll(/ data-stopped="(\w+)"/g)].map((x) => x[1]), stoppedOn(engine.observe(s), brace)], box).toEqual([["all"], "all"]);
      expect([...page.matchAll(/data-foe-thing="man" data-over="(\d+)"/g)].map((x) => Number(x[1])), box).toEqual([3]);
    }
    // What the card's hover lists, a phone's hold too.
    const m = { obs: engine.observe(s), shown: null, view: engine.present(s) };
    expect(signsListed(signsAt(signsOn(signsOf(m)), 3, brace), namesOn(m)).map((x) => x.line)).toContain("Pick breaks a notch. Hall Miner steps onto block 4: nothing there activates until he is felled.");
  });
});

// As asked on 2026-12-23: "Before the press the page says what it will cost NOW: the number on the slab, struck out the moment
// something of hers lies on it, and counted in what END TURN / Work says she will lose."
describe("The King's staff on the page before Work", () => {
  /** The King about to strike 19 and 19, his staff's crack on block 2, and Guard for all that comes over the course; these cards in her hand, the row empty. */
  const cracked = (hand: Row, more: Parameters<typeof foeFight>[2] = {}, move = "Blow"): DelveState & { readonly uids: readonly number[] } => {
    const f = foeFight([{ key: "stowe", move }], hand, { hard: true, lit: true, len: 5, ...more, before: (es, c) => {
      es.enc.player.block = 300;
      Object.values(c.foes!)[0]!.at = 1;
      more.before?.(es, c);
    } });
    return { inner: f.s, row: [], uids: f.uids.map(Number) };
  };
  const lay = (s: DelveState, uid: number, at: number): DelveState => {
    const r = engine.step(s, KEY.lay(uid, at));
    if (!r.ok) throw new Error(r.reason);
    return r.state;
  };
  const slab = (s: DelveState, box: "desk" | "phone", aim: number | null = null) => {
    const page = render(s, box, aim);
    return [...page.matchAll(/data-slab="(\w+)" data-over="(\d+)"[^>]*><span data-sign="(\w+)" data-sign-n="(\d+)"(.*?)<\/span><\/span>/gs)].map((m) => [m[1], Number(m[2]), Number(m[4]), m[5]!.includes("line-through")]);
  };
  const loses = (s: DelveState): number => engine.observe(s).turn!.after.hero.struck;
  /** A wall of more health than his first blow takes, and what is left of that blow past any other thing that stands. */
  const WALL = { kind: "wall", tier: 3 } as const, LEFT = 19 - KING.held;

  it("says on the slab what it takes, counts it in what she loses, and strikes it out as something that stands is laid there", () => {
    const s = cracked([WALL, "pick", "cairn"]), [wall, pick, cairn] = s.uids as [number, number, number];
    for (const box of ["desk", "phone"] as const) {
      expect(slab(s, box), box).toEqual([["open", 1, 19, false]]);
      expect(slab(lay(s, wall, 1), box), box).toEqual([["holds", 1, 19, true]]);
      expect(slab(lay(s, cairn, 1), box), box).toEqual([["open", 1, LEFT, false]]);
      // A card that fires and is gone holds nothing, and the mark of what he takes does not hide the number.
      const over = lay(s, pick, 1);
      expect(slab(over, box), box).toEqual([["open", 1, 19, false]]);
      expect(render(over, box), box).toContain('data-sign="takes"');
    }
    expect([s, lay(s, wall, 1), lay(s, cairn, 1), lay(s, pick, 1), lay(s, wall, 3)].map(loses)).toEqual([19, 0, LEFT, 19, 19]);
  });

  it("shows what would be left of it while a card that stands is picked up, and nothing for one that does not", () => {
    const s = cracked([WALL, "pick", "cairn"]), [wall, pick, cairn] = s.uids as [number, number, number];
    expect(engine.observe(s).turn!.holders).toEqual({ [wall]: 0, [cairn]: LEFT });
    for (const box of ["desk", "phone"] as const) expect([wall, pick, cairn].map((uid) => slab(s, box, uid)[0]!.slice(0, 4)), box).toEqual([["would", 1, 19, true], ["open", 1, 19, false], ["less", 1, LEFT, false]]);
    // Nothing is left to hold once something does.
    expect(engine.observe(lay(s, wall, 1)).turn!.holders).toEqual({});
  });

  // 2026-12-23: his blow gains each time he sets his staff again, and a thing that is no wall holds off only so much of it.
  it("shows what is left of it for her under a thing that holds only a part, picked up and laid", () => {
    const s = cracked(["cairn", "pick"], { before: (es, c) => void (Object.values(c.foes!)[0]!.own = { deep: 1 }) }), cairn = s.uids[0]!;
    const up = 19 + KING.deeper[1], left = up - KING.held;
    expect([engine.observe(s).turn!.holders, [s, lay(s, cairn, 1)].map(loses)]).toEqual([{ [cairn]: left }, [up, left]]);
    for (const box of ["desk", "phone"] as const) expect([slab(s, box), slab(s, box, cairn), slab(lay(s, cairn, 1), box)], box).toEqual([[["open", 1, up, false]], [["less", 1, left, false]], [["open", 1, left, false]]]);
  });

  it("says in words what comes, what holds it, and where his staff goes next", () => {
    const s = cracked([WALL, null, null, "pick"]), [wall, , , pick] = s.uids as [number, number, number, number];
    const says = (x: DelveState, at: number, uid: number | null) => {
      const m = { obs: engine.observe(x), shown: null, view: engine.present(x) };
      return signsListed(signsAt(signsOn(signsOf(m)), at, uid), namesOn(m)).map((l) => l.line);
    };
    expect(says(s, 1, null)).toEqual([`The King's blow comes up through block 2 at you for 19, past your walls and your Guard. What stands here holds off ${KING.held}, a wall as much as it has health if that is more.`, "The King's staff breaks block 2 open. His next blow comes up through it, harder than the last, unless something stands there."]);
    expect(says(lay(s, wall, 1), 1, wall)).toContain("Drystone Wall++ holds 19 of The King's blow off you.");
    expect(says(lay(s, pick, 3), 3, pick)).toContain("The King's staff breaks block 4 open. His next blow comes up through it, harder than the last, unless something stands there.");
  });

  it("leaves over his head only what comes over the course: of a move of one hit none", () => {
    const over = (move: string) => head(cracked([], {}, move));
    expect(over("Blow")).toContainEqual(["batter", 19]);
    expect(over("Stand in the Dark").filter(([glyph]) => ["hit", "reach", "batter"].includes(glyph))).toEqual([]);
  });

  it("is broken open and no more in a turn nothing comes up: no rim and no number", () => {
    const s = cracked([], { before: (es) => void (es.enc.enemies[0]!.intent = { ...es.enc.enemies[0]!.intent!, hesitate: true }) });
    for (const box of ["desk", "phone"] as const) expect([slab(s, box), render(s, box).includes("data-slab="), render(s, box).includes('data-foe-thing="slab" data-over="1"')], box).toEqual([[], false, true]);
  });
});

// As asked on 2026-12-23: "What the player must see before the blow, without a word: which block he comes up through (the crack, and
// the ground moving under what stands on it as a card is held over that block) ... The block's own number says what would be lost there."
describe("the Great Digger on the page before Work", () => {
  /** He is under block 2 of five and comes up through it this turn; `row` stands or is in her hand. */
  const under = (key: string, row: Row, hod: Partial<FoePut> = {}): DelveState & { readonly uids: readonly number[] } => {
    const f = foeFight([{ key, move: "Break Ground" }, { key: "hod", ...hod }], row, { hard: true, lit: true, len: 5, before: (es, c) => void Object.assign(c.foes![es.enc.enemies[0]!.uid]!, { under: true, at: 1 }) });
    return { inner: f.s, row: [], uids: f.uids.map(Number) };
  };
  const slabs = (page: string) => [...page.matchAll(/data-slab="(\w+)" data-over="(\d+)"[^>]*><span data-sign="(\w+)" data-sign-n="(\d+)"/g)].map((m) => [m[1], Number(m[2]), m[3], Number(m[4])]);
  const ground = (page: string) => [...page.matchAll(/data-block="(\d+)"[^>]*data-cracked="(\w+)"/g)].map((m) => [Number(m[1]), m[2]]);
  /** The page with a card dragged, over a block or none. */
  const dragging = (s: DelveState, box: keyof typeof BOXES, uid: number, at: number | null): string => {
    drags.set({ uid, from: ZONE.hand, x: 0, y: 0, grab: { x: 0, y: 0 }, w: 96, h: 134, over: at === null ? null : DROP.block(at) });
    try {
      return render(s, box);
    } finally {
      drags.set(null);
    }
  };

  it.each([["delver", 8, "bursts"], ["delver2", 28, "erupts"]] as const)("says on the block he comes up through (%s) what she would lose there, whatever lies on it", (key, n, kind) => {
    for (const box of ["desk", "phone"] as const) {
      expect(slabs(render(under(key, ["pick", { stands: { kind: "wall", health: 90 } }]), box)), box).toEqual([["dug", 1, kind, n]]);
      const s = under(key, ["pick"]), r = engine.step(s, KEY.lay(s.uids[0]!, 1));
      if (!r.ok) throw new Error(r.reason);
      expect(slabs(render(r.state, box)), box).toEqual([["dug", 1, kind, n]]);
    }
  });

  // As asked: "that hits do not reach him while he is under ... If a card is held whose blow would find nobody, that shows as it does anywhere else."
  it("strikes out the hit of a card that would find nobody while he is under, and not where another foe stands or, of the King's own, right of the block he comes up through", () => {
    const struck = (at: number, more: readonly FoePut[] = []) => {
      const s = laid([{ key: "delver2", move: "Break Ground" }, ...more], [...Array<null>(at).fill(null), "pick"], { len: 5, before: (es, c) => void Object.assign(c.foes![es.enc.enemies[0]!.uid]!, { under: true, at: 1 }) });
      return stoppedOn(engine.observe(s), s.row[0]!.uid);
    };
    expect([struck(0), struck(1), struck(2), struck(0, [{ key: "hod" }])]).toEqual(["hit", "hit", null, null]);
  });

  // 2026-12-23, as asked, of the King's: "in the forecast what gets through, counted from the Guard she has by the time the row
  // reaches that block. The words are behind the pointer: two sentences, about 30 words."
  it("the King's own: the forecast takes off his 28 the Guard laid left of him and none laid right, a hit right of him finds him, and the block's hover says so", () => {
    const s = under("delver2", ["brace", { stands: { kind: "wall", health: 90 } }, "pick"], { stilled: true }), [brace, , pick] = s.uids;
    const lay = (...laid: readonly (readonly [number, number])[]) => laid.reduce<DelveState>((x, [uid, at]) => {
      const r = engine.step(x, KEY.lay(uid, at));
      if (!r.ok) throw new Error(r.reason);
      return r.state;
    }, { inner: s.inner, row: [] });
    // The Hod-carrier strikes nobody here.
    const loses = (...laid: readonly (readonly [number, number])[]): number => s.inner.run.hp - engine.observe(lay(...laid)).turn!.after.hero.next;
    expect([loses(), loses([brace!, 0]) < 28, loses([brace!, 4])]).toEqual([28, true, 28]);
    const left = (at: number) => engine.observe(lay([pick!, at])).turn!.after.foes[0]!.hp;
    expect(left(0) - left(2)).toBeGreaterThan(0);
    const m = { obs: engine.observe(lay()), shown: null, view: null } as never;
    expect(signsListed(signsAt(signsOn(signsOf(m)), 1, null), namesOn(m)).map((x) => [x.title, x.n, x.line])).toEqual([["Comes up here", 28, "Great Digger comes up through block 2 for 28. It does so in your Work, right after this block activates, and only the Guard you have by then meets it."], ["Breaks open next", undefined, "Great Digger goes under. Next turn block 2 breaks open, and it comes up there."]]);
  });

  // Regression (2026-12-23, seen in The Low Gallery): with a card picked up the 28 lay under the mark of the wall he throws down.
  it("keeps the number of what comes up clear of the mark on the wall he throws down, on the desk with a card picked up", () => {
    const s = under("delver2", ["pick", { stands: { kind: "wall", health: 90 } }]), page = dragging(s, "desk", s.uids[0]!, 3);
    const px = (at: string, side: string): number => Number(at.match(new RegExp(`${side}:([\\d.]+)px`))![1]);
    const slab = page.match(/data-slab="dug"[^>]*style="([^"]*)"/)![1]!;
    const marks = [...page.matchAll(/<span style="([^"]*)"><span data-sign="(\w+)"/g)].map((m) => ({ kind: m[2]!, left: px(m[1]!, "left"), foot: px(m[1]!, "top") + px(m[1]!, "height") })).filter((m) => m.left === px(slab, "left"));
    expect(marks).toHaveLength(1);
    // The number stands within the block's foot, 38 px at .8 high.
    expect(marks[0]!.foot).toBeLessThanOrEqual(px(slab, "top") + px(slab, "height") - 38 * 0.8);
  });

  it("shakes the ground of that block as a card is held over it, and of no other", () => {
    const s = under("delver2", ["pick", null, null, { stands: "cairn" }]), pick = s.uids[0]!;
    for (const box of ["desk", "phone"] as const) {
      expect(ground(render(s, box)), box).toEqual([]);
      expect(ground(dragging(s, box, pick, null)), box).toEqual([[1, "cracked"]]);
      expect(ground(dragging(s, box, pick, 1)), box).toEqual([[1, "stirs"]]);
      expect(ground(dragging(s, box, pick, 2)), box).toEqual([[1, "cracked"]]);
    }
  });
});

// As asked on 2026-12-23: "It must be SEEN on turn three that a card on a step breaks it: the step's sign, what it does to
// him or to the blow, and the forecast that falls as the card is held over it." A card held over a place counts as laid there.
describe("the Mason's steps on the page before Work", () => {
  it("breaks the step under any card, strikes out what he would tread it for, and takes that off what she will lose", () => {
    const f = foeFight([{ key: "maren", move: "Spear" }], ["brace", "pick"], { hard: true, lit: true, before: (es, c) => void (c.stones = { 0: es.enc.enemies[0]!.uid, 1: es.enc.enemies[0]!.uid }) });
    const bare: DelveState = { inner: f.s, row: [] }, [brace, pick] = f.uids.map(Number) as [number, number];
    const lay = (uid: number): DelveState => {
      const r = engine.step(bare, KEY.lay(uid, 0));
      if (!r.ok) throw new Error(r.reason);
      return r.state;
    };
    const loses = (s: DelveState): number => engine.observe(s).turn!.after.hero.struck;
    for (const box of ["desk", "phone"] as const) {
      const shows = (s: DelveState) => {
        const page = render(s, box);
        return {
          steps: [...page.matchAll(/data-foe-thing="(step[\w-]*)" data-over="(\d+)"/g)].map((m) => [m[1], Number(m[2])]),
          treads: [...page.matchAll(/data-sign="treads" data-sign-n="(\d+)"/g)].map((m) => Number(m[1])),
          spared: [...page.matchAll(/data-spared="(\d+)"[^>]*><span data-sign="breaks" data-sign-n="(\d+)"(.*?)<\/span><\/span>/gs)].map((m) => [Number(m[1]), Number(m[2]), m[3]!.includes("line-through")]),
          spent: page.includes('data-stopped="all"'),
        };
      };
      expect(shows(bare), box).toEqual({ steps: [["step", 0], ["step", 1]], treads: [8, 8], spared: [], spent: false });
      const broken = { steps: [["step-broken", 0], ["step", 1]], treads: [8], spared: [[0, 8, true]] };
      expect(shows(lay(brace)), box).toEqual({ ...broken, spent: true });
      expect(shows(lay(pick)), `${box}, one that digs`).toEqual({ ...broken, spent: false });
    }
    expect([brace, pick].map((uid) => loses(bare) - loses(lay(uid)))).toEqual([8, 8]);
    // Regression (a test player, 2026-12-24): the card that breaks a step showed a rose stone with a 0 while it was held. It
    // wears what she is spared itself on a desk, where it lies over the block's foot; a phone's card is held clear of it.
    for (const box of ["desk", "phone"] as const) for (const uid of [brace, pick]) {
      const page = render(bare, box, null, { uid, at: 0 });
      expect([[...page.matchAll(/data-sign="breaks"(?: data-sign-n="(\d+)")?/g)].map((x) => x[1]), page.includes("data-held-mark="), page.includes("data-spared=")], box).toEqual([["8"], box === "desk", box === "phone"]);
    }
    const s = lay(brace), m = { obs: engine.observe(s), shown: null, view: engine.present(s) };
    expect(signsListed(signsAt(signsOn(signsOf(m)), 0, brace), namesOn(m)).map((l) => l.line)).toEqual(["Brace is spent on the stone and does not activate.", "The Mason's step on block 1 breaks, so he won't tread it for 8."]);
  });
});

describe("the Lamp-thief on the page", () => {
  it("wears the number one card must take from him, 40 and then 80, and none with an empty sack", () => {
    const asks = (more: object): readonly string[] => {
      const s = laid([{ key: "thief" }], ["pick"]);
      const inner = edit(s.inner, (_es, c) => void Object.assign(Object.values(c.foes!)[0]!, more), game);
      return (["desk", "phone"] as const).flatMap((box) => [...render({ ...s, inner }, box).matchAll(/data-rule="sack"[^]*?<\/svg>(?:<span>(\d+))?/g)].flatMap((x) => (x[1] === undefined ? [] : [x[1]])));
    };
    expect([asks({}), asks({ asks: 80 }), asks({ n: 0 })]).toEqual([["40", "40"], ["80", "80"], []]);
  });

  // As asked, 2026-12-24: with none of her lights lit he takes her thickest wall on Hard, and that is seen before Work.
  it("has his mark on the wall he will take, and on the light in its place once one is laid", () => {
    const f = foeFight([{ key: "thief", move: "Snatch" }], [{ stands: { kind: "wall", health: 9 } }, { stands: { kind: "wall", health: 40 } }, "lamp"], { hard: true, lit: true, len: 5, before: (es) => void (es.enc.turn = 2) });
    const [, thick, lamp] = f.uids.map(Number) as [number, number, number], s: DelveState = { inner: f.s, row: [] };
    const laidIt = engine.step(s, KEY.lay(lamp, 3));
    if (!laidIt.ok) throw new Error(laidIt.reason);
    const taken = (x: DelveState) => signsOf({ obs: engine.observe(x), shown: null, view: engine.present(x) }).filter((y) => y.kind === "takes").map((y) => y.on);
    expect([taken(s), taken(laidIt.state)]).toEqual([[{ card: thick }], [{ light: lamp }]]);
    for (const box of ["desk", "phone"] as const) expect(render(s, box), box).toContain('data-sign="takes"');
  });
});

// As asked on 2026-12-22: "the row must show where each Hound stands next turn before he commits a card."
describe("a Stone Hound on the page", () => {
  const next = (s: DelveState, box: "desk" | "phone") => [...render(s, box).matchAll(/data-marks-at="(\d+)".*?(?=data-marks-at=|data-laid=|$)/gs)].filter((m) => m[0].includes("bites there next turn")).map((m) => Number(m[1]) + 1);

  it("has a mark over the block it runs on to, over what is laid there too, and none once the row will fell it", () => {
    for (const box of ["desk", "phone"] as const) {
      expect(next(laid([{ key: "hound" }, { key: "hound" }], [null]), box), box).toEqual([2, 3]);
      expect(next(laid([{ key: "hound", hp: 1 }, { key: "hound" }], [null, "pick", "brace"]), box), box).toEqual([3]);
    }
  });
});

describe("the Shell-Beast on the page", () => {
  it("wears its rings, and each card its shut shell stops wears the ring it breaks and what the blow loses by it", () => {
    const row = (cards: Row): DelveState => {
      const s = laid([{ key: "shell", move: "Snap" }], cards);
      return { ...s, inner: edit(s.inner, (_es, c) => void (Object.values(c.foes!)[0]!.n = 2), game) };
    };
    expect([row(["pick"]), row(["pick", "pick"])].map((s) => head(s)[0])).toEqual([["hit", 30 + 12], ["hit", 30 + 6]]);
    for (const box of ["desk", "phone"] as const) {
      expect([...render(row(["pick", "pick"]), box).matchAll(/data-sign="ring" data-sign-n="([^"]+)"/g)].map((m) => m[1]), box).toEqual(["−6"]);
    }
  });
});

// 2026-12-24: "One number for skin and blow, on his breastplate, and nowhere a second time", and it falls as she lays cards.
describe("the King in gold on the page", () => {
  const he = (move: string, row: Row): DelveState => laid([{ key: "kinggold", move }], row, { len: 6, before: (_, c) => { for (const me of Object.values(c.foes!)) me.n = me.whole = 24; } });
  /** The numbers on breastplates, and what stands over his head: each blow, with a number where it has one. */
  const seen = (s: DelveState, box: "desk" | "phone") => {
    const html = render(s, box), head = html.slice(html.indexOf("data-head-of="), html.indexOf("data-region=\"course\"") < 0 ? undefined : html.indexOf("data-region=\"course\""));
    return { gold: [...html.matchAll(/data-gold-n="(\d+)"/g)].map((m) => Number(m[1])), blows: [...head.matchAll(/data-chip-glyph="(hit|reach)"( data-chip-n="\d+")?/g)].map((m) => [m[1], m[2] !== undefined]) };
  };
  it.each(["desk", "phone"] as const)("wears its number on the breastplate alone, less by each hit laid that is too small (%s)", (box) => {
    expect(seen(he("Two Blows", []), box)).toEqual({ gold: [24], blows: [["hit", false], ["hit", false]] });
    expect(seen(he("Two Blows", ["pick", "hail"]), box)).toEqual({ gold: [9], blows: [["hit", false], ["hit", false]] });
    expect(seen(he("The Great Blow", ["pick"]), box)).toEqual({ gold: [19], blows: [["reach", false]] });
  });
  // 2026-12-24, as asked: "as long as it stands on the page a turn before". On turn two of Hard his Great Blow of turn three is over him, and falls with each small hit.
  it.each(["desk", "phone"] as const)("has the number of his next turn on him, as the cards laid leave it (%s)", (box) => {
    const second = (row: Row): DelveState => laid([{ key: "kinggold", move: "First Blow" }], row, { len: 6, hard: true, before: (es, c) => { Object.assign(Object.values(c.foes!)[0]!, { n: 24, whole: 24, own: { past: 0, hung: 1 } }); es.enc.turn = 2; } });
    const next = (row: Row) => [...render(second(row), box).matchAll(/data-sign="gilds" data-sign-n="([^"]+)"/g)].map((m) => m[1]);
    const [bare, hit] = [next([]), next(["pick"])].map(([n]) => Number(n));
    expect(hit!, `${hit} of ${bare}`).toBeLessThan(bare!);
  });
  it("says on each card what it takes off the number, all its hits together, and nothing on one that gets in", () => {
    const marks = (row: Row) => [...render(he("Two Blows", row), "desk").matchAll(/data-sign="chips" data-sign-n="([^"]+)"/g)].map((m) => m[1]);
    expect(marks(["pick", "hail", { kind: "mattock", tier: 3 }])).toEqual(["−5", "−10"]);
  });
  // As asked: before the press, the forecast on him goes to the notch and no further, his number stands full again beside it, and what is lost of the hit is struck through.
  it("at a notch stops the hit there, has its lost part struck through on the card and his number full again", () => {
    const s = laid([{ key: "kinggold", move: "Two Blows" }], [{ kind: "mattock", tier: 3 }], { len: 6, before: (es, c) => {
      const he = es.enc.enemies[0]!;
      he.hp = he.maxHp - he.maxHp / GOLD.parts + 10;
      Object.assign(Object.values(c.foes!)[0]!, { n: 5, whole: 24 });
    } });
    for (const box of ["desk", "phone"] as const) {
      const lost = [...render(s, box).matchAll(/data-sign="closes" data-sign-n="(\d+)"(.*?)<\/span><\/span>/gs)].map((m) => [m[1], m[2]!.includes("line-through")]);
      expect({ lost, gold: seen(s, box).gold }).toEqual({ lost: [["16", true]], gold: [24] });
    }
  });
});

describe("the King's walking house on the page", () => {
  const steps = (row: Row): DelveState => laid([{ key: "kinghouse", move: "Step" }], row, { len: 6, before: (_, c) => void Object.assign(Object.values(c.foes!)[0]!, { at: 0, next: 2, own: { past: 0, stepped: 0 } }) });
  const seen = (row: Row, box: "desk" | "phone") => {
    const html = render(steps(row), box);
    return { feet: [...html.matchAll(/data-foot="(\w+)" data-over="(\d)"/g)].map((m) => [Number(m[2]) + 1, m[1]]), numbers: [...html.matchAll(/data-sign="(stomps|trips)" data-sign-n="(\d+)"/g)].map((m) => [m[1], Number(m[2])]), over: /data-sign="falls"/.test(html) };
  };
  it.each(["desk", "phone"] as const)("has each foot over its block with its number, struck out where a wall laid there holds it, and says then that it falls over (%s)", (box) => {
    const n = stepOf(true, 0);
    expect(seen([], box)).toEqual({ feet: [[1, "falls"], [3, "falls"]], numbers: [["stomps", n], ["stomps", n]], over: false });
    expect(seen([{ kind: "wall", tier: 5 }], box)).toEqual({ feet: [[1, "held"], [3, "falls"]], numbers: [["trips", n], ["stomps", n]], over: true });
  });

  // As asked, 2026-12-24: "The block and its number stand on the page before she lays a card."
  it.each(["desk", "phone"] as const)("has on turn one on Hard the left foot alone over block 1 with its 30, struck out where a wall laid there holds it (%s)", (box) => {
    const first = (row: Row) => {
      const f = foeFight([{ key: "kinghouse", move: "Come Nearer" }], row, { hard: true, lit: true, len: 6 });
      const html = render(row.length === 0 ? { inner: f.s, row: [] } : laid([{ key: "kinghouse", move: "Come Nearer" }], row, { hard: true, lit: true, len: 6 }), box);
      return { feet: [...html.matchAll(/data-foot="(\w+)" data-over="(\d)"/g)].map((m) => [Number(m[2]) + 1, m[1]]), numbers: [...html.matchAll(/data-sign="(stomps|trips)" data-sign-n="(\d+)"/g)].map((m) => [m[1], Number(m[2])]), over: /data-sign="falls"/.test(html) };
    };
    expect(first([])).toEqual({ feet: [[1, "falls"]], numbers: [["stomps", 30]], over: false });
    expect(first([{ kind: "wall", tier: 5 }])).toEqual({ feet: [[1, "held"]], numbers: [["trips", 30]], over: true });
  });

  // As asked (2026-12-24): "If the two blocks are not marked, mark them with the same foot's shadow as an outline only, with its number".
  it.each(["desk", "phone"] as const)("marks while it lies the block it kicks in full, and the two blocks its next step comes down on as an outline with the number they are struck for then (%s)", (box) => {
    const lies = (row: Row = []) => laid([{ key: "kinghouse", move: "Kick" }], row, { len: 6, before: (es, c) => void Object.assign(Object.values(c.foes!)[0]!, { down: true, at: undefined, next: 2, own: { past: 0, stepped: 1, first: es.enc.turn - 1 } }) });
    const html = render(lies(), box), marks = [...html.matchAll(/data-foot="(\w+)" data-over="(\d)"[^>]*style="([^"]*)"/g)];
    expect(marks.map((m) => [Number(m[2]) + 1, m[1], /dashed/.test(m[3]!), /gradient/.test(m[3]!)])).toEqual([[2, "next", true, false], [4, "next", true, false], [3, "falls", false, true]]);
    expect([...html.matchAll(/data-sign="foot-next" data-sign-n="(\d+)"/g)].map((m) => Number(m[1]))).toEqual([stepOf(true, 2), stepOf(true, 2)]);
    const kick = (of: string) => [...of.matchAll(/data-sign="(kicks|trips)" data-sign-n="(\d+)"/g)].map((m) => [m[1], Number(m[2])]);
    expect(kick(html)).toEqual([["kicks", stepOf(true, 1)]]);
    // A wall there holds it, and nothing falls over for that.
    const held = render(lies([null, null, { stands: { kind: "wall", health: 2 * stepOf(true, 1) } }]), box);
    expect([kick(held), /data-foot="held" data-over="2"/.test(held), /data-sign="falls"/.test(held)]).toEqual([[["trips", stepOf(true, 1)]], true, false]);
  });
});
