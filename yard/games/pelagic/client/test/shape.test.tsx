// The contract's own names (../shape.tsx): every key the client makes reads back as itself, a draft's END TURN key is
// the pack's own payload, every figure id reads back, and the glyphs and composed screens are closed lists with no
// name twice. The units code against these; a change that breaks one breaks them all.

import { describe, expect, it } from "vitest";
import { COMPOSED, FIG, GLYPHS, KEY, STOP_KINDS, draftOf, readFig, readKey } from "../shape.tsx";
import type { FallPayload, OrderChoice } from "../shape.tsx";
import { game } from "../../content/index.ts";

describe("the client's own keys", () => {
  const orders: readonly OrderChoice[] = [{ kind: "s" }, { kind: "e" }, { kind: "w" }, { kind: "g", guards: "h" }, { kind: "g", guards: "h2" }, { kind: "g", guards: 12 }, { kind: "s", guards: "h" }, { kind: "e", guards: 12 }];

  it("read back as what made them", () => {
    for (const o of orders) expect(readKey(KEY.order(3, o))).toEqual({ t: "order", follower: 3, order: o });
    expect(readKey(KEY.spend(17))).toEqual({ t: "spend", card: 17 });
    expect(readKey(KEY.spendOpen)).toEqual({ t: "spendOpen" });
    expect(readKey(KEY.spendBack)).toEqual({ t: "spendBack" });
  });

  it("are never read from a key of the pack's", () => {
    for (const k of ["play:4", "play:4:e2", "endTurn:", "endTurn:3:s;ink", "travel:1a", "mech:fall:stones:glow", "mech:fall:ink:c4", "setting:fall:home:4", "mech:fall:rise:f3", "order:3:t", "order:3:r"]) expect(readKey(k)).toBeNull();
  });
});

describe("a draft", () => {
  it("makes the pack's own end of the turn, which the module reads back as the same draft", () => {
    const d: FallPayload = { orders: [{ follower: 3, kind: "s" }, { follower: 5, kind: "g", guards: "h" }, { follower: 6, kind: "e", guards: "h2" }, { follower: 7, kind: "w" }], spend: [12, 17] };
    const key = KEY.endTurn(d);
    expect(key.startsWith("endTurn:")).toBe(true);
    expect(draftOf(key.slice("endTurn:".length))).toEqual(d);
  });
});

describe("the names the files share", () => {
  it("read every figure id back", () => {
    expect(readFig(FIG.hero)).toEqual({ t: "hero" });
    expect(readFig(FIG.follower(7))).toEqual({ t: "follower", id: 7 });
    expect(readFig(FIG.foe(2))).toEqual({ t: "foe", uid: 2 });
  });

  it("hold no glyph or composed screen twice", () => {
    expect(new Set(GLYPHS).size).toBe(GLYPHS.length);
    expect(new Set(COMPOSED).size).toBe(COMPOSED.length);
  });

  it("give a mark to every kind of stop the pack's map declares", () => {
    const kinds = Object.keys(game.content.map?.kinds ?? {});
    expect(kinds.length).toBeGreaterThan(0);
    for (const k of kinds) expect(STOP_KINDS as readonly string[]).toContain(k);
  });
});
