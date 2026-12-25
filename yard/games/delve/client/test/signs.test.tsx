// What the foes will do to Wren's things, drawn on them before Work (signs.tsx; the foes' round, 2026-12-22). Held here:
// the page's marks are the turn's own signs with the row as laid, so they move as a card is laid and lifted; a thing wears
// one mark, its worst, and its hover says each; every kind of sign has a look and words a player reads.

import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import { observe } from "../../../../packages/core/src/index.ts";
import type { Log, LogEntry } from "../../../../packages/shell/src/game.ts";
import type { Foe } from "../../mechanics/course/foes/foe.ts";
import { FOES } from "../../mechanics/course/foes/index.ts";
import type { FoeFight, FoePut, Row } from "../../test/helpers/foe-fight.ts";
import { foeFight } from "../../test/helpers/foe-fight.ts";
import { blockWords } from "../course.tsx";
import { glyphs } from "../glyphs.tsx";
import { engine } from "../engine.tsx";
import type { DelveEvent, DelveObs, DelveState, DelveView, Laid } from "../shape.tsx";
import { KEY } from "../shape.tsx";
import type { Sign, SignKind } from "../signs.tsx";
import { SIGN, SeamTaken, blowsOf, each, namesOn, rimePath, seamTaken, signsAt, signsListed, signsNow, signsOf, signsOn, tagOf } from "../signs.tsx";
import { INK } from "../skin.tsx";
import { courseNow, courseOf } from "../table.tsx";
import { turnOf } from "../turn.tsx";

const table = FOES as Record<string, Foe>;
const was = { ...table };
afterEach(() => {
  for (const k of Object.keys(table)) if (was[k] === undefined) delete table[k];
  Object.assign(table, was);
});

/** The page of a fight with one foe's question in it, for any row of its hand; the foe is a Hod-carrier with a question of the test's. */
const laysOf = (f: FoeFight): readonly Laid[] => f.payload.split(",").filter((x) => x !== "").map((x) => ({ uid: Number(x.split("@")[0]), at: Number(x.split("@")[1]) }));
function pageOf(foe: Partial<Foe>, row: Row, more: readonly FoePut[] = [], opts: Parameters<typeof foeFight>[2] = {}) {
  table["hod"] = { says: () => "It asks.", ...foe };
  const f = foeFight([{ key: "hod", move: "Tip the Hod" }, ...more], row, opts);
  const lays = laysOf(f);
  const at = (laid: readonly Laid[]) => ({ obs: { inner: observe(f.game, f.s), row: laid, turn: turnOf(f.game, f.s, laid) } as unknown as DelveObs, shown: null, view: null });
  return { f, lays, at };
}

/** A foe that drops a stone on each block left empty, in its turn. */
const drops: Partial<Foe> = { acts: (x) => {
  const full = new Set(x.c.built.map((b) => b.at));
  for (let b = 0; b < x.c.len; b++) if (!full.has(b) && !(x.me.holds ?? []).includes(b)) x.sign("stone", { block: b });
}, counted: (x, done) => void (x.me.holds = done.laid.flatMap((l) => Array.from({ length: l.width }, (_, i) => l.at + i))) };

describe("the signs on the page", () => {
  it("are the turn's own with the row as laid: a card laid over a stone's outline takes it away, and lifted, it is back", () => {
    const { lays, at } = pageOf(drops, ["pick", null, "brace"]);
    const stones = (laid: readonly Laid[]) => [...signsOn(signsOf(at(laid))).block.keys()];
    expect(stones([])).toEqual([0, 1, 2, 3, 4]);
    expect(stones(lays)).toEqual([1, 3, 4]);
    expect(stones(lays.slice(1))).toEqual([0, 1, 3, 4]);
  });

  it("hold what a foe does in the Work and in its turn, with the number that will happen", () => {
    const { f, lays, at } = pageOf({
      beside: { n: [12, 12], flags: ["reach"] },
      fired: (x, b) => void (b.block === 0 && x.strike("spear", { card: b.card! })),
      after: (x) => x.sign("comes", { block: 1 }),
    }, ["pick"]);
    expect(signsOf(at(lays))).toEqual([{ foe: f.foes[0], kind: "spear", on: { card: lays[0]!.uid }, n: 12 }, { foe: f.foes[0], kind: "comes", on: { block: 1 } }]);
    const on = signsOn(signsOf(at(lays)));
    expect(signsListed(on.card.get(lays[0]!.uid), namesOn(at(lays))), "in the words its log will use").toMatchObject([{ title: "Spear", n: 12, line: "Hod-carrier's spear answers Pick for 12." }]);
    expect(signsListed(on.block.get(1), namesOn(at(lays)))[0]!.line).toBe("Hod-carrier comes to block 2.");
  });

  it("draw what a foe holds over the course before a card is laid, and its own sign in place of it once the Work makes one", () => {
    const foe = (ask: string, more: object) => ({ uid: 7, name: "", front: true, lit: true, night: false, snaps: 0, ask, ...more });
    expect(signsNow({ blocks: [{ at: 0 }], foes: [foe("watch", { at: 3, next: 2 }), foe("bearer", { from: 3, to: 5 }), foe("shell", {})] })).toEqual([{ foe: 7, kind: "lit", on: { block: 3 } }, { foe: 7, kind: "covers", on: { block: 3, to: 5 } }]);
    // His spear is up: a card laid under his lamp draws nothing this turn, so the block wears nothing (2026-12-24).
    expect(signsNow({ blocks: [], foes: [foe("watch", { at: 3, next: 2, up: true })] })).toEqual([]);
    // A rock's block has the ore marked that is hers if she fells it from there; one with none in it has its mark in the turn it rolls.
    expect(signsNow({ blocks: [], foes: [foe("pebble", { at: 2 }), foe("pebble", { at: 1, n: 3 })] })).toEqual([{ foe: 7, kind: "faces", on: { block: 1 }, n: 3 }]);
    const pick = signsNow({ blocks: [], foes: [foe("household", { at: 3 })] });
    expect(pick.map((s) => s.kind)).toEqual(["laid-pick"]);
    expect(each([...pick, { foe: 7, kind: "pick", on: { block: 3 }, n: 24 }]).map((s) => [s.kind, s.n])).toEqual([["pick", 24]]);
  });
});

describe("a block a foe holds shut", () => {
  // 2026-12-22: every block with no room and nothing on it was drawn frozen, so the King's Miner's pick lay under frost.
  it("is not frozen, and says who holds it; a card laid left of his pick raises its number", () => {
    const f = foeFight([{ key: "household" }], ["cairn"], { hard: true, len: 6 });
    const at = (laid: readonly Laid[]) => ({ obs: { inner: observe(f.game, f.s), row: laid, turn: turnOf(f.game, f.s, laid) } as unknown as DelveObs, shown: null, view: null });
    const course = courseOf(at([]).obs)!;
    const his = course.blocks[3]!;
    expect([his.free, his.rime, his.shut]).toEqual([false, false, "King's Miner"]);
    expect(course.blocks.filter((b) => b.at !== 3).every((b) => b.free && b.shut === undefined)).toBe(true);
    expect(blockWords(his, course, null).line).toBe("King's Miner holds this block. No card can be laid here this turn.");
    const n = (laid: readonly Laid[]) => tagOf(signsAt(signsOn(signsOf(at(laid))), 3, null))?.n;
    expect([n([]), n(laysOf(f))]).toEqual([18, 24]);
  });
});

describe("a light a foe still has", () => {
  // 2026-12-22, seen on the page: a light shaken out of the Lamp-thief's sack was his again by the turn's end, and the
  // page said only that it fell out.
  it("wears its mark on the foe's head: the one that falls out is taken back, and hers on the row is left", () => {
    const f = foeFight([{ key: "thief" }], [{ stands: "lamp" }, null, { kind: "mattock", tier: 4 }], { hard: true, len: 6 });
    const at = (row: readonly Laid[]) => {
      const m = { obs: engine.observe({ inner: f.s, row }), shown: null, view: null };
      const on = signsOn(signsOf(m));
      return { head: signsListed(on.foe.get(f.foes[0]!), namesOn(m)).map((x) => x.line), lamp: tagOf(on.light.get(f.uids[0]!))?.kind };
    };
    expect(at([])).toEqual({ head: [], lamp: "takes" });
    expect(at(laysOf(f))).toEqual({ head: ["Lamp-thief takes back the light that falls out."], lamp: undefined });
  });

  it("says once that all it has are hers again as it falls", () => {
    const f = foeFight([{ key: "thief", hp: 5 }, { key: "household" }], ["pick"], { hard: true });
    const m = { obs: engine.observe({ inner: f.s, row: laysOf(f) }), shown: null, view: null };
    expect(signsListed(signsOn(signsOf(m)).foe.get(f.foes[0]!), namesOn(m)).map((x) => x.line)).toEqual(["Each light Lamp-thief has is yours again, lit."]);
  });
});

describe("a Work as it is replayed", () => {
  /** A log's events in the order the shell's replay folds them. */
  const told = (log: Log<DelveEvent>): readonly DelveEvent[] => log.flatMap((x: LogEntry<DelveEvent>): readonly DelveEvent[] => ("children" in x ? told(x.children) : [x]));

  // 2026-12-22: the King's Miner's number stood on his block after his pick had struck and gone, and the marks of a Work
  // came back once it had ended, for the foes' turn after it.
  it("takes each mark away as its thing happens, and brings none back before her next turn's page", () => {
    const f = foeFight([{ key: "household" }, { key: "hound" }], [null, null, "swing"], { hard: true, len: 6 });
    const s: DelveState = { inner: f.s, row: laysOf(f) };
    const r = engine.step(s, KEY.work);
    if (!r.ok) throw new Error(r.reason);
    const shown = engine.observe(s);
    const at = (view: DelveView) => signsOf({ obs: engine.observe(r.state), shown, view }).filter((x) => x.kind !== "lies").map((x) => x.kind);
    let view = engine.present(s);
    const seen = [at(view)];
    for (const e of told(engine.shown(r.log, shown, engine.observe(r.state)))) {
      view = engine.fold(view, e);
      const now = at(view);
      if (now.join() !== seen.at(-1)!.join()) seen.push(now);
    }
    expect(seen).toEqual([["bite", "pick", "nears"], ["pick", "nears"], ["nears"], []]);
    expect(signsOf({ obs: engine.observe(r.state), shown: null, view }).length, "the next turn's own").toBeGreaterThan(0);
  });

  // Regression (2026-12-22, seen part way through his turn): the shield slid to the other half and its shade stayed on the old one.
  it("takes the shade under a shield to the half its bearer turns it to", () => {
    const f = foeFight([{ key: "bearer" }], ["pick", "pick"], { hard: true, len: 6, lit: true, before: (es, c) => void (c.foes = { [es.enc.enemies[0]!.uid]: { ask: "bearer", from: 3, to: 5 } } as never) });
    const s: DelveState = { inner: f.s, row: laysOf(f) };
    const obs = engine.observe(s), turn = (obs.inner.screen as { readonly turn: number }).turn, { signs } = obs.turn!.after;
    const turned = signs.findIndex((x) => x.kind === "turns");
    const shade = (done: number) => signsOf({ obs, shown: null, view: { ...engine.present(s), signs: signs.slice(0, done).map((sign) => ({ turn, sign })) } }).filter((x) => x.kind === "covers").map((x) => x.on);
    expect(signs[turned]?.on).toEqual({ block: 0, to: 2 });
    expect(shade(turned)).toEqual([{ block: 3, to: 5 }]);
    expect(shade(turned + 1)).toEqual([{ block: 0, to: 2 }]);
  });

  it("takes the shade away as the shield comes down, and says so before Work", () => {
    const f = foeFight([{ key: "bearer", move: "Shove" }], ["pick"], { hard: true, len: 6, lit: true, before: (es, c) => void (c.foes = { [es.enc.enemies[0]!.uid]: { ask: "bearer", from: 3, to: 5 } } as never) });
    const s: DelveState = { inner: f.s, row: laysOf(f) };
    const obs = engine.observe(s), turn = (obs.inner.screen as { readonly turn: number }).turn, { signs } = obs.turn!.after;
    const lowered = signs.findIndex((x) => x.kind === "lowers");
    const kinds = (done: number) => signsOf({ obs, shown: null, view: { ...engine.present(s), signs: signs.slice(0, done).map((sign) => ({ turn, sign })) } }).map((x) => x.kind);
    expect([kinds(0), signs[lowered]?.on]).toEqual([expect.arrayContaining(["covers", "lowers"]), { block: 3, to: 5 }]);
    expect(kinds(lowered + 1)).not.toContain("covers");
  });

  // As asked, 2026-12-24: the ore a foe digs is no harm to her.
  it("counts the ore a foe will dig in plain ink, not in the colour of harm", () => {
    const html = renderToStaticMarkup(<SeamTaken n={1} />);
    expect([html.includes("−"), html.includes("var(--plate)"), html.includes(INK.rose)]).toEqual([true, true, false]);
  });

  it("marks on the seam the ore the Mason's Break will shake loose, in her green, and counts the seam up as it does", () => {
    const f = foeFight([{ key: "maren", move: "Break" }], [], { hard: true });
    const s: DelveState = { inner: f.s, row: [] };
    const shown = engine.observe(s), last = courseOf(shown)!.len - 1;
    expect(seamTaken(signsOn(signsOf({ obs: shown, shown: null, view: engine.present(s) })), last)).toBe(-4);
    expect(SIGN.loosens.good).toBe(true);
    const r = engine.step(s, KEY.work);
    if (!r.ok) throw new Error(r.reason);
    const obs = engine.observe(r.state);
    let view = engine.present(s);
    const from = courseNow({ obs, shown, view })!.seam.ore;
    for (const e of told(engine.shown(r.log, shown, obs))) {
      view = engine.fold(view, e);
      if (view.seam !== undefined) break;
    }
    expect(courseNow({ obs, shown, view })!.seam.ore).toBe(from + 4);
    expect(courseOf(obs)!.seam.ore).toBe(from + 4);
  });

  // 2026-12-22, the coordinator: the ore a Digger takes has to be seen to leave, with the seam's count going down as it does.
  it("counts the seam down as her Pick digs, and again as the Digger does", () => {
    const f = foeFight([{ key: "noonman" }], [null, null, null, "pick"], { meadow: true });
    const s: DelveState = { inner: f.s, row: laysOf(f) };
    const r = engine.step(s, KEY.work);
    if (!r.ok) throw new Error(r.reason);
    const shown = engine.observe(s), obs = engine.observe(r.state);
    const ore = (m: Parameters<typeof courseNow>[0]) => courseNow(m)!.seam.ore;
    let view = engine.present(s);
    const seen = [ore({ obs, shown, view })];
    for (const e of told(engine.shown(r.log, shown, obs))) {
      view = engine.fold(view, e);
      if (ore({ obs, shown, view }) !== seen.at(-1)) seen.push(ore({ obs, shown, view }));
    }
    expect(seen).toEqual([4, 2, 1]);
    expect(ore({ obs, shown: null, view }), "the next turn's own").toBe(1);
  });
});

describe("one mark a thing", () => {
  const s = (kind: SignKind, on: Sign["on"], n?: number, foe = 1): Sign => ({ foe, kind, on, ...(n === undefined ? {} : { n }) });

  it("wears the worst, by what it does and then by its number, and says each on its hover", () => {
    const on = signsOn([s("bite", { block: 2 }, 16), s("shakes", { card: 5 }), s("pick", { block: 2 }, 24), s("bite", { block: 2 }, 22, 2), s("takes", { card: 5 })]);
    expect(tagOf(on.block.get(2))).toMatchObject({ kind: "pick", n: 24 });
    expect(tagOf(on.card.get(5))?.kind).toBe("takes");
    expect(signsListed(on.block.get(2), { foe: (foe) => (foe === 1 ? "King's Miner" : "Stone Hound"), thing: () => "Pick" }).map((x) => [x.line, x.n])).toEqual([["King's Miner's pick activates on block 3 for 24.", 24], ["Stone Hound bites at block 3 for 22.", 22], ["King's Miner bites at block 3 for 16.", 16]]);
  });

  it("counts each blow: two Hounds' bites on one wide card, one foe's two on one block, and no other kind twice", () => {
    const bites = signsAt(signsOn(each([s("bite", { block: 2 }, 16), s("bite", { block: 3 }, 16, 2), s("bite", { block: 4 }, 18, 3)])), 2, 5, 2);
    expect(blowsOf(tagOf(bites)!, bites)).toBe("2×16");
    const more = signsAt(signsOn(each([s("bite", { block: 2 }, 16), s("bite", { block: 3 }, 18, 2)])), 2, 5, 2);
    expect(blowsOf(tagOf(more)!, more)).toBe("18 + 16");
    const twice = signsOn(each([s("pick", { block: 3 }, 18), s("pick", { block: 3 }, 18)])).block.get(3)!;
    expect(blowsOf(tagOf(twice)!, twice)).toBe("2×18");
    const stops = signsOn(each([s("stops", { card: 5 }), s("stops", { card: 5 })])).card.get(5)!;
    expect(blowsOf(tagOf(stops)!, stops)).toBeUndefined();
  });

  it("names all that will happen to a card, over each block it lies on, and the lamp's light not again beside its spear", () => {
    const on = signsOn([s("lit", { block: 3 }), s("spear", { card: 5 }, 12), s("stretch", { block: 1, to: 3 }, 18, 2), s("frost", { block: 2 }, undefined, 3), s("frost", { block: 4 }, undefined, 3)]);
    expect(signsAt(on, 2, 5, 2).map((x) => x.kind)).toEqual(["spear", "stretch", "frost"]);
    expect(signsAt(on, 3, null).map((x) => x.kind), "the bare block").toEqual(["stretch", "lit"]);
  });

  it("is a 0 on a card spent on a stone, and none on one that digs through it; the stone lies there until one is laid", () => {
    const { f, at } = pageOf({}, ["pick", "brace", null], [], { before: (_es, c) => void (c.stones = { 0: 1, 1: 1, 2: 1 }) });
    const lays = laysOf(f);
    const bare = signsOn(signsOf(at([])));
    expect([0, 1, 2].map((b) => signsAt(bare, b, null).map((x) => x.kind))).toEqual([["lies"], ["lies"], ["lies"]]);
    const on = signsOn(signsOf(at(lays)));
    expect(lays.map((x) => tagOf(signsAt(on, x.at, x.uid))?.kind)).toEqual([undefined, "breaks"]);
    expect(signsListed(signsAt(on, 1, lays[1]!.uid), namesOn(at(lays))).map((x) => [x.title, x.line])).toEqual([["Spent on the stone", "Brace is spent on the stone and does not activate."]]);
  });

  it("is drawn once for a card whose every hit is stopped", () => {
    expect(each([s("stops", { card: 5 }), s("stops", { card: 5 }), s("stops", { card: 6 })])).toHaveLength(2);
  });
});

describe("every kind of sign", () => {
  const kinds = Object.keys(SIGN) as SignKind[];

  it("has a glyph, a title and a sentence, whatever it is on", () => {
    const names = { foe: () => "Lake Eel", thing: () => "Lampstone" };
    for (const kind of kinds) {
      expect(glyphs[SIGN[kind].glyph], kind).toBeDefined();
      for (const on of [{ block: 1 }, { block: 1, to: 2 }, { card: 3 }, { light: 4 }] as const) {
        const [said] = signsListed([{ foe: 1, kind, on, n: 12 }], names);
        expect(said!.title.length, kind).toBeGreaterThan(3);
        expect(said!.line, kind).toMatch(/^\S.*\.$/);
        expect(said!.line, kind).not.toMatch(/undefined|null/);
      }
    }
  });
});

describe("rime round a card", () => {
  it("covers none of its middle, where its name and its numbers are", () => {
    const points = rimePath(128, 164, 20).split("M")[2]!.replace("Z", "").split("L").map((p) => p.split(" ").map(Number) as [number, number]);
    for (const [x, y] of points) expect(x > 20.01 && x < 107.99 && y > 10.01 && y < 143.99, `${x},${y}`).toBe(false);
  });
});
