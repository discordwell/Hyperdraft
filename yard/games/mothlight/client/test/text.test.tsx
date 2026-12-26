import { expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { cardLabel, gameForRun, newRun, observe, relicId, seed } from "../../../../packages/core/src/index.ts";
import { renderObservation } from "../../../../packages/protocol/src/index.ts";
import { cardKey } from "../../content/cards.ts";
import { game } from "../../content/index.ts";
import { drawsNext } from "../../mechanics/tells.ts";
import { wickOf } from "../../mechanics/wick.ts";
import client from "../index.tsx";
import { signOf } from "../lantern.tsx";
import { FORMS, onPage, tagsWith, valueOf } from "./on-page.tsx";

/** Cards that leave something standing for the rest of the turn, wait for the next one, or put a known card on the pile. */
const DECK = ["wave", "raft", "twins", "lookthere", "blowout", "leftlight", "wisp", "third", "current", "beam", "fold", "ripples"].map((k) => ({ card: cardKey(k), upgraded: false }));

const plain = (s: string): string => s.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").toLowerCase();
/** The signs a page is asked for: its small tokens (what stands, what comes, the lantern on the chart), and a rest. */
const SIGNS: Readonly<Record<string, (tag: string) => boolean>> = {
  token: (tag) => tag.includes(' class="token'),
  rest: (tag) => / data-control="(pick-)?rest"/.test(tag),
};
/** What each says once its name is said, sentence by sentence. */
const said = (html: string): readonly (readonly [string, string])[] =>
  tagsWith(html, "aria-label").flatMap((tag) => Object.keys(SIGNS).filter((k) => SIGNS[k]!(tag)).flatMap((k) => plain(valueOf(tag, "aria-label")).split(/(?<=\.) /).slice(1).map((s) => [k, s.replace(/\.$/, "")] as const)));
/** What the sign over End turn draws of a win, in words. */
const ofAWin = (wick: ReturnType<typeof wickOf>, energy: number): readonly (readonly [string, string])[] =>
  signOf(wick, null, energy).lines.filter((l) => l.on === "win").flatMap((l) => l.sums).flatMap(([sign, n]) => (sign === "most" ? [["win", `gain ${n!.slice(1)} max health`]] : sign === "flame" ? [["win", `gives you ${n!.slice(1)} flame`]] : []) as [string, string][]);

// Regression (26 December 2026): the sign counted one light too many for a lantern that holds only one (North Star, held in the second run).
// KEEP 68 (BRIEF 5.174, 2026-12-25): the text had nothing of what a play left standing, of what a win does to the lantern, or of what a rest heals.
it("what the page's signs say in a fight, on the chart and in a cove is told in the text too", () => {
  const untold = new Set<string>(), met = new Set<string>();
  for (const [n, difficulty] of (["regular", "hard"] as const).entries()) {
    let state: GameState = newRun(game, { seed: seed(40 + n), difficulty, deck: DECK, relics: [relicId("moth_jar"), ...(n === 1 ? [relicId("moth_star")] : [])], hp: 2000 });
    for (let i = 0; i < 700 && state.screen.screen !== "over"; i++) {
      const o = observe(gameForRun(game, state.run), state), keys = o.legal.map((l) => l.key), { screen } = o, fights = screen.view === "encounter";
      if (fights || keys.some((k) => /^(travel|offDuty)/.test(k))) {
        const text = plain(renderObservation(o, { viewsSaid: true }));
        const all = [
          ...said(onPage(state).html(FORMS[i % 2]!)),
          ...(fights && screen.pending === null ? ofAWin(wickOf(screen), screen.energy) : []),
          // The draw pile's words are in its note, which no page has open.
          ...(fights && screen.window.length > 0 ? [["pile", plain(drawsNext(screen.window.map(cardLabel), wickOf(screen)!.takes))] as const] : []),
        ];
        for (const [of, s] of all) { met.add(of); if (!text.includes(s)) untold.add(`${screen.view}, ${of}: ${s}`); }
      }
      const plays = keys.filter((k) => k.startsWith("play:"));
      const next = client.engine.step(state as never, (plays[(i * 7) % (plays.length + 1)] ?? keys.find((k) => k.startsWith("endTurn")) ?? keys.find((k) => /^(take|travel|mech:wick|offDuty)/.test(k)) ?? keys[0]!) as never);
      if (!next.ok) throw new Error(next.reason);
      state = next.state;
    }
  }
  expect([...untold]).toEqual([]);
  expect([...met].sort(), "a sign was never met").toEqual(["pile", "rest", "token", "win"]);
});
