// Wheels's cart, the Shop (shop.tsx): what each thing costs is what the engine's step takes, a card is taken out behind a
// press with a way back, and only leaving ends the visit.

import { expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { TAKE_OUT } from "../../../../packages/shell/src/ui/TakeOut.tsx";
import { engine } from "../engine.tsx";
import { gestures } from "../gestures.tsx";
import client from "../index.tsx";
import type { Form } from "./page.tsx";
import { FORMS, boxAt, elements, markup, storeAt } from "./page.tsx";

const shop = client.frames.scripted().map((f) => f.save as GameState | null).find((s) => s?.screen.screen === "fence")!;
const withCoin = (gold: number): GameState => ({ ...shop, run: { ...shop.run, gold } }), legalIn = (s: GameState) => engine.legal(engine.observe(s)), page = (s: GameState, form: Form) => elements(markup(storeAt(s), boxAt(form)));
const after = (s: GameState, key: string): GameState => {
  const r = engine.step(s, key as never);
  if (!r.ok) throw new Error(r.reason);
  return r.state;
};
/** Coin enough for everything, so every card, every part and the removal are on sale at once. */
const rich = withCoin(2000);

// A price her coin does not reach said "You don't have the coin for it yet, or it's gone." (the owner's sheet, 2026-12-24).
it.each(FORMS)("each thing says what it costs, as the step takes it, and one she cannot pay that it is too dear (%s)", (form) => {
  const on = page(rich, form), sold = legalIn(rich).filter(({ action: a }) => a.t === "buyCard" || a.t === "buyRelic" || a.t === "removeCard");
  expect(sold.length).toBeGreaterThan(5);
  for (const { key } of sold) {
    const said = on.filter(({ attrs: a }) => a["data-says"] === "costs" && a["data-says-of"] === "gold" && (a["data-says-on"] ?? "").split(" ").includes(encodeURIComponent(key as string)));
    expect(said.map((e) => Number(e.attrs["data-says-n"])), key as string).toEqual([rich.run.gold - after(rich, key as string).run.gold]);
  }
  const dear = page(withCoin(0), form).filter((e) => e.attrs["aria-disabled"] === "true" && "data-tip-line" in e.attrs).map((e) => e.attrs["data-tip-line"]!);
  expect([dear.length > 3, dear.filter((line) => !line.startsWith("Too dear for now."))]).toEqual([true, []]);
});

// The owner, 2026-12-19: "card removal (should only show your deck when you click and should allow you to back out)".
it("shows none of her deck until its tile is pressed, takes a card out behind that, and only leaving ends the visit", () => {
  const out = legalIn(rich).filter((l) => l.action.t === "removeCard");
  for (const form of FORMS) expect(page(rich, form).filter(({ attrs: a }) => a["data-control"]?.startsWith("pick-out:") || out.some((l) => l.key === a["data-action-key"])), form).toEqual([]);
  for (const l of out) expect(gestures(l as never, null as never)).toMatchObject({ kind: "click", via: [`[data-control="${TAKE_OUT.open}"]`, `[data-control="${TAKE_OUT.pick((l.action as unknown as { card: number }).card)}"]`] });
  // With nothing left she can pay for.
  const broke = withCoin((shop.screen as { readonly removalPrice?: number }).removalPrice ?? rich.run.gold - after(rich, out[0]!.key as string).run.gold), then = after(broke, legalIn(broke).find((l) => l.action.t === "removeCard")!.key as string);
  expect([then.screen.screen, legalIn(then).map((l) => l.action.t)]).toEqual(["fence", ["leaveFence"]]);
});
