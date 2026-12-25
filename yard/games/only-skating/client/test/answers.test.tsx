// Whatever the game asks can be answered on the page it stands on: every legal action has the control it is made with
// (gestures.tsx) drawn, at a desk and on a phone, and while something is asked her turn cannot be ended behind it. Asked
// of every scripted page, and of every card, part and gift, played, ridden with and landed with. (`pnpm yard touch`
// presses each card in a browser; it neither rides nor lands.)
// Regressions: Long Game asked to sort the draw pile in the middle of the foes' turn and nothing on the page answered; RIDE
// ON could be pressed while the Last Park's crowd asked, and their turn was played behind the question (2026-12-23).

import { expect, it } from "vitest";
import type { GameState, LegalAction } from "../../../../packages/core/src/index.ts";
import { gameForRun, legalActions, observe, step } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { CARD_KEYS, STARTER, fight } from "../../content/keys.ts";
import { BLESSINGS } from "../../mechanics/types.ts";
import { edit, fightOf, holding } from "../../test/helpers/fight.ts";
import { tricksFor, unhurt } from "../../test/helpers/spots.ts";
import { gestures } from "../gestures.tsx";
import client from "../index.tsx";
import { plantHand } from "./pack.tsx";
import type { El, Form } from "./page.tsx";
import { FORMS, boxAt, elements, markup, storeAt } from "./page.tsx";

/** Whether a control of the page answers a selector: every `[name="value"]` of it on one element, and it is not off. */
function draws(page: readonly El[], selector: string): boolean {
  const wants = [...selector.matchAll(/\[([\w-]+)="([^"]*)"\]/g)];
  return page.some(({ attrs }) => !("disabled" in attrs) && wants.every(([, k, v]) => attrs[k!] === v));
}
/** What the page of a state has no control for: of each legal action the first thing it is made with, and what it is dragged onto. */
function unanswered(s: GameState, form: Form): readonly string[] {
  const g = gameForRun(game, s.run), page = elements(markup(storeAt(s), boxAt(form))), o = observe(g, s), legal = legalActions(g, s), ends = legal.some((l) => l.action.t === "endTurn");
  const lacks = (l: LegalAction): boolean => {
    const how = gestures(l as never, o as never);
    return !(how.kind === "drag" ? [how.from, how.to] : how.kind === "click" ? [how.via?.[0] ?? how.at] : []).every((x) => draws(page, x));
  };
  // The draw pile is sorted by hand, and one button takes it as it then lies.
  const sorts = legal.filter((l) => l.action.t === "scryPlace"), sorted = sorts.length > 0 && !sorts.every(lacks);
  return [...legal.filter((l) => lacks(l) && !(sorted && sorts.includes(l))).map((l) => `${form}: ${l.key} has no control`), ...(!ends && draws(page, '[data-control="end-turn"]') ? [`${form}: the turn can be ended`] : [])];
}
const both = (s: GameState): readonly string[] => FORMS.flatMap((form) => unanswered(s, form));

it("draws a control for every legal action of every scripted page", () => {
  // One of each kind: the page, and what can be done there.
  const pages = [...new Map(client.frames.scripted().flatMap((f) => {
    const s = f.save as GameState | null;
    return s === null || f.tags.some((t) => t === "intro" || t === "page:newRun" || t.startsWith("drawer:")) ? [] : [[`${s.screen.screen} ${[...new Set(legalActions(gameForRun(game, s.run), s).map((l) => l.key.replace(/\d+/g, "#")))].sort().join()}`, f] as const];
  })).values()];
  expect(pages.length).toBeGreaterThan(20);
  expect(pages.flatMap((f) => both(f.save as GameState).map((x) => `${f.id}, ${x}`))).toEqual([]);
});

it("draws an answer to everything a card, a part or a gift asks, as it is played, ridden with and landed with", () => {
  const out: string[] = [], met = new Set<string>();
  /** Goes on from a state by an action and holds the page to every question it comes to, answered by the first way there is. */
  const goes = (s: GameState, l: LegalAction | undefined, of: string): GameState | null => {
    for (let i = 0; l !== undefined && i < 12; i++) {
      const done = step(game, s, l.action);
      if (!done.ok) throw new Error(`${of}: ${l.key} was refused`);
      s = done.state;
      const legal = legalActions(game, s), asks = s.screen.screen === "encounter" && !legal.some((x) => x.action.t === "endTurn");
      if (!asks) return s;
      // One page for each kind of question a thing asks.
      const kind = `${of} asks ${[...new Set(legal.map((x) => x.key.replace(/\d+/g, "#")))].join()}`;
      if (!met.has(kind)) out.push(...both(s).map((x) => `${kind}, ${x}`));
      met.add(kind);
      l = legal[0];
    }
    return s;
  };
  const ends = (s: GameState | null, of: string): void => {
    if (s === null || s.screen.screen !== "encounter") return;
    for (const l of legalActions(game, s).filter((x) => x.action.t === "endTurn")) goes(s, l, `${of}, ${l.key.replace(/\d+/g, "#")}`);
  };
  const opens = (deck: readonly string[], more: object = {}): GameState => tricksFor(unhurt(fightOf(game, fight("a3-boss"), deck, { act: 3, ...more })), [[5, "spin"], [5, "flip"]]);
  for (const k of CARD_KEYS) {
    const s = edit(game, plantHand(opens([k, ...STARTER, ...STARTER]), [k, "ollie", "brace", "kickflip", "ollie", "brace"], 9), (es) => {
      const p = es.enc.piles as unknown as { unseen: number[]; discard: number[] };
      p.discard = [...p.discard, ...p.unseen.splice(0, 5)];
    });
    ends(goes(s, legalActions(game, s).find((l) => l.action.t === "play" && (s.run.deck as unknown as Record<number, { readonly card: string }>)[l.action.card as number]!.card === k), k), k);
  }
  for (const part of Object.keys(game.content.relics)) ends(opens([...STARTER, ...STARTER], { parts: [part] }), part);
  for (const gift of BLESSINGS) ends(opens([...STARTER, ...STARTER], { debt: holding([gift]) }), gift);
  // The Last Park's crowd as the fight opens, and on Hard what the Receiver asks for getting up out of Velvet.
  const crowd = fightOf(game, fight("a4-park"), STARTER, { act: 4, asks: true });
  expect(legalActions(game, crowd).map((l) => l.action.t)).not.toContain("endTurn");
  out.push(...both(crowd).map((x) => `the crowd, ${x}`));
  const velvet = edit(game, unhurt(fightOf(game, fight("a4-park"), STARTER, { act: 4, difficulty: "hard" })), (es) => {
    es.enc.enemies.splice(1);
    es.enc.enemies[0]!.hp = 1;
  });
  ends(tricksFor(velvet, [[4000, "flip"]]), "Velvet");
  expect(out).toEqual([]);
}, 300_000);
