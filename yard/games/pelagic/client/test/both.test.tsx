// One that can strike or eat and still guard is given both, through the page's own gestures, and either is taken back alone.
// Regression (a stranger, 2026-12-24, in two hunts of one run): Bosun's practised card said he could strike and still
// guard, and by drag, by click and by key he only did the one or the other. He could it only in a turn in which a trick had
// been played, which the card said as if it were always so. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/both.test.tsx

import { describe, expect, it } from "vitest";
import { game } from "../../content/index.ts";
import { cardOf } from "../../mechanics/fall/data.ts";
import { Water } from "../../test/helpers/water.ts";
import { engine } from "../engine.tsx";
import { fightKeys } from "../fight.tsx";
import { gestures } from "../gestures.tsx";
import type { Model, Msg, OrderChoice, PgObs, PgState, Shape } from "../shape.tsx";
import { DROP, KEY, orderText } from "../shape.tsx";
import { namespaceOf } from "../../../../packages/shell/src/game.ts";
import type { ActionKey, Input } from "../../../../packages/shell/src/game.ts";
import type { CardId } from "../../../../packages/core/src/index.ts";
import { Session } from "../../../../packages/shell/src/session/session.ts";
import { NO_DRAFT, orderOf, putAt } from "../turn.tsx";
import { backKey, undoFace } from "../undo.tsx";

const GAME = { id: "pelagic", engine, ns: namespaceOf("pelagic") };
/** Whom a card that says "still guard" says it of, and the water in which it is so. A card that says it another way is to be added here. */
const SAID: readonly (readonly [RegExp, (key: string) => { readonly w: Water; readonly who: readonly string[] }])[] = [
  [/^(?:He|She|It) can strike and still guard/, (key) => ({ w: new Water({ hunt: "a1-shark", floor: [key] }), who: [key] })],
  [/Its host .*can strike and still guard/, (key) => ({ w: new Water({ hunt: "a1-shark", floor: ["wreckfish"], hand: [key] }).board("wreckfish", key), who: ["wreckfish"] })],
  [/another follower .*can still guard/, (key) => ({ w: new Water({ hunt: "a1-shark", floor: ["wreckfish"], hand: [key] }).cast(key, { name: ["wreckfish"] }), who: ["wreckfish"] })],
  [/all followers can strike and still guard/, (key) => ({ w: new Water({ hunt: "a1-shark", floor: ["wreckfish", "rockfish"], hand: [key] }).cast(key), who: ["wreckfish", "rockfish"] })],
];
const CARDS = Object.keys(game.content.cards).flatMap((id) => (cardOf(game, id as CardId)?.faces ?? []).flatMap((f, tier) => (/still guard/.test(f.text) ? [{ key: `${id.replaceAll("_", "-")}${tier === 0 ? "" : "+"}`, text: f.text }] : [])));

const stateOf = (w: Water): PgState => ({ inner: w.state, draft: NO_DRAFT, spending: false });
const step = (s: PgState, key: ActionKey): PgState => {
  const r = engine.step(s, key);
  if (!r.ok) throw new Error(`${key} was refused: ${r.reason}`);
  return r.state;
};
/** What it is told now, as the draft writes it. */
const told = (s: PgState, id: number): string => orderText(orderOf(s.draft!, id));
/** Where a drag lets it go, back into the order that place is. */
const placeOf = (s: PgState, id: number, drop: string): OrderChoice => engine.observe(s).turn!.choices[id]!.map((c) => c.order).find((o) => DROP.place(o) === drop)!;
/** It is let go at a place, as the water sends it (board/live.ts `drop`). */
const put = (s: PgState, id: number, place: OrderChoice): PgState => step(s, KEY.order(id, putAt(engine.observe(s).turn!, id, place)));
/** A letter with its number taken up, as the fight's keys send it. */
function letter(s: PgState, id: number, key: string): PgState {
  const obs = engine.observe(s) as PgObs;
  let sent: ActionKey | null = null;
  fightKeys!({ key, ctrlKey: false, metaKey: false, altKey: false } as KeyboardEvent, { obs, legal: engine.legal(obs), local: { pick: id } } as unknown as Model, (x: Input<Msg>) => void (x.kind === "act" && (sent = x.key)));
  return sent === null ? s : step(s, sent);
}

describe("one that can strike and still guard", () => {
  it("is said by these cards, and the page gives whom each says it of both orders", () => {
    expect(CARDS.length).toBeGreaterThan(5);
    for (const { key, text } of CARDS) {
      const { w, who } = SAID.find(([says]) => says.test(text))![1](key);
      const s = stateOf(w);
      for (const of of who) {
        const { id } = w.follower(of), both: OrderChoice = { kind: "s", guards: "h" };
        // By drag, as the page itself is told to do it.
        const l = engine.legal(engine.observe(s)).find((x) => x.key === KEY.order(id, both));
        expect(l, `${key}: ${text}`).toBeDefined();
        const g = gestures(l!, engine.observe(s) as PgObs);
        const drags = g.kind === "steps" ? g.steps : [g];
        const drops = drags.map((d) => (d.kind === "drag" ? /data-drop="([^"]+)"/.exec(d.to)?.[1] ?? "" : ""));
        expect(told(drops.reduce((at, drop) => put(at, id, placeOf(at, id, drop)), s), id), `${key} by drag`).toBe("s>h");
        // Whichever comes first, by hand and by its letters.
        expect(told(put(put(s, id, { kind: "g", guards: "h" }), id, { kind: "s" }), id)).toBe("s>h");
        expect(told(letter(letter(s, id, "a"), id, "g"), id), `${key} by A and G`).toBe("s>h");
        expect(told(letter(letter(s, id, "g"), id, "a"), id), `${key} by G and A`).toBe("s>h");
        // Either is taken back alone: home it still guards, as with its first letter again; past the last strike by G it still strikes.
        const two = step(s, KEY.order(id, both));
        expect(told(put(two, id, { kind: "w" }), id)).toBe("g>h");
        expect(told(letter(two, id, "a"), id)).toBe("g>h");
        expect(told(put(put(two, id, { kind: "w" }), id, { kind: "w" }), id)).toBe("w");
        const strikes = engine.observe(s).turn!.choices[id]!.filter((c) => c.order.kind === "g").length;
        expect(told(Array.from({ length: strikes }).reduce<PgState>((at) => letter(at, id, "g"), two), id), `${key} by G past the last`).toBe("s");
      }
    }
  });

  it("has on UNDO the sign of the order its press takes back, a press at a time", () => {
    // Regression (the lead, 2026-12-24): Bosun struck, then guarded besides, and UNDO wore the fin, though its press took the guard back.
    const w = new Water({ hunt: "a1-shark", floor: ["grouper+"] }), { id } = w.follower("grouper+"), h = { kind: "g", guards: "h" } as const;
    for (const [places, signs] of [
      [[{ kind: "s" }, h, { kind: "w" }], ["strike", "guard", "wait"]],
      [[h, { kind: "s" }, { kind: "w" }, { kind: "w" }], ["guard", "strike", "wait", "wait"]],
    ] as const) {
      const p = new Session(GAME, stateOf(w), { mode: "fixture", store: null, profile: engine.profiles.fresh });
      const turn = () => (p.obs() as PgObs).turn!, now = (): string => orderText(orderOf(turn().draft, id));
      const stood = places.map((place) => {
        const was = now();
        expect(p.act(KEY.order(id, putAt(turn(), id, place))).ok).toBe(true);
        return was;
      });
      const wore = stood.toReversed().map((was) => {
        const on = p.undoTo() as PgObs, key = backKey(on, p.undoKey() as ActionKey);
        expect(p.undoDone()).not.toMatch(/ and guard/);
        expect(p.undo()).toBe(true);
        expect(now()).toBe(was);
        return undoFace(key, engine.name(on, key)).did;
      });
      expect(wore.toReversed()).toEqual(signs);
    }
  });
});
