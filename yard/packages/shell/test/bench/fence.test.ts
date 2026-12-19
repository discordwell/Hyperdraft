// The bench's shop removal behind a press (fence.tsx; ledger row LN539): each removal's gesture stands behind REMOVE A
// CARD; the deck's being open is the slice's, shut by BACK and by Escape; a frame draws it open by its tag. In a
// browser, opened, backed out of and taken: gfx/input/play.spec.ts and phone-play.touch.spec.ts (input/behind-proof.ts).

import { describe, expect, it } from "vitest";
import type { Legal } from "../../src/game.ts";
import client from "./index.tsx";
import type { Msg, Shape } from "./engine.tsx";
import { REMOVING_OPEN, frames } from "./facts.tsx";
import { REMOVE_OPENER } from "./fence.tsx";
import { slice } from "./slice.tsx";

const removal = { key: "removeCard:5", action: { t: "inner", action: { t: "removeCard", card: 5 } } } as unknown as Legal<Shape>;
const buy = { key: "buyCard:strike", action: { t: "inner", action: { t: "buyCard", card: "strike" } } } as unknown as Legal<Shape>;

describe("the bench's shop removal", () => {
  it("is clicked in the deck REMOVE A CARD opens; buying is clicked where it is", () => {
    expect(client.gestures(removal)).toEqual({ kind: "click", at: '[data-action-key="removeCard:5"]', behind: REMOVE_OPENER });
    expect(client.gestures(buy)).toEqual({ kind: "click", at: '[data-action-key="buyCard:strike"]' });
  });

  it("opens and shuts as the slice holds it: by its press, by BACK, by Escape", () => {
    const shut = slice.init();
    expect(shut.removing).toBe(false);
    const open = slice.update(shut, { t: "removing", open: true }, null);
    expect(open.removing).toBe(true);
    expect(slice.update(open, { t: "removing", open: false }, null).removing).toBe(false);
    expect(slice.cancel?.(open)?.removing).toBe(false);
    expect(slice.cancel?.(shut)).toBeNull();
  });

  it("is drawn open by the frame tagged so, and only by it", () => {
    const scripted = frames.scripted();
    const shop = scripted.find((f) => f.id === "fence");
    const open = scripted.find((f) => f.id === "fence-remove");
    expect(open?.tags).toEqual([...(shop?.tags ?? []), REMOVING_OPEN]);
    expect(open?.save).toEqual(shop?.save);
    const sent: Msg[] = [];
    const send = (i: { readonly kind: string; readonly msg?: Msg }) => void (i.kind === "local" && i.msg !== undefined && sent.push(i.msg));
    frames.place(open!.tags, send as never);
    frames.place(shop!.tags, send as never);
    expect(sent).toEqual([{ t: "removing", open: true }]);
  });
});

