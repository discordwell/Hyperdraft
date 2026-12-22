// A click never spends a card (row LN4015, the owner, 2026-12-12): "If I pick a card I should be able to drop it back in
// my hand unless I've moved it into the play area ... I need to drag it fully to make it clear that I want to play,
// instead of releasing it back into my hand just because I'm clicking."
//
// What it reads is the hand pass's record (loops/hand-facts.ts, `pnpm gfx:hand --game <id>`, loops/.cache/<id>/facts/
// hand.json): every scripted fight of the game at rest, in a real browser, by a mouse at 1440 by 900 and by a finger in
// WebKit at 750 by 340 (1024 by 768 for a game with no phone form). Each card of each hand:
//
// - pressed, and pressed again in the same place, leaves the game where it was (`screen.click-spends-card`) and is still
//   in the hand (`screen.click-hides-card`);
// - lifted past the hand and let go over the hand, or where nothing takes it, goes back (`screen.let-go-spends-card`);
// - and, once a card and a kind of place, is still played by a drag to its place (`screen.drag-plays-nothing`), and by a
//   press on it and then on its place: the page has a place for it while it is picked (`screen.picked-place-unshown`), one
//   a player sees (`screen.picked-place-unseen`), that plays it (`screen.picked-place-dead`). A card with no target needs
//   one too: the play area.
//
// It is advice and stops nothing. A frame where the fight waits on a choice from the hand is passed over: there a press
// on a card is the answer.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { HandFaultKind, HandFile, HandIndex, HandWayRead } from "../../../packages/shell/gfx/hand-walk.ts";
import type { Check, Ctx, Fault } from "../types.ts";
import { MAX_FAULTS, clientOfGame, factsSubdir, tally, underYard } from "./facts.ts";

const ROW = "LN4015";
export const HAND_FILE = "hand.json";

/** Each fault of the walk, by its code, and what mends it. */
export const HAND_CODES: Readonly<Record<HandFaultKind, { readonly code: string; readonly fix: string }>> = {
  "click-spends": { code: "screen.click-spends-card", fix: "a press on a card of the hand picks it, and a second press puts it back; only a drag to its place or a press on its place plays it (the hand of cards in packages/shell/src/ui/hand/Hand.tsx does this)" },
  "click-hides": { code: "screen.click-hides-card", fix: "keep a picked card drawn in the hand, marked as picked" },
  "let-go-spends": { code: "screen.let-go-spends-card", fix: "start the drag with the shell's startDrag (packages/shell/src/ui/drag.ts): let go over the hand, or on no drop, the card goes back" },
  "drag-dead": { code: "screen.drag-plays-nothing", fix: "the place the card's gesture names (`gesture(key).to`) takes the drop: a `data-drop` the drag's `drops` lists" },
  "place-unshown": { code: "screen.picked-place-unshown", fix: "while a card is picked, draw a control over each place it goes (the open table for a card with no target) that carries the card's action, as the shell's hand does (packages/shell/src/ui/hand/Hand.tsx)" },
  "place-unseen": { code: "screen.picked-place-unseen", fix: "draw the place: a ring, a ground or words a player sees while the card is picked" },
  "place-dead": { code: "screen.picked-place-dead", fix: "a press on the place dispatches the card's action" },
};

/** One way's faults, each kind once a card's name, with how many hands had it. */
export function handFaults(w: HandWayRead): Fault[] {
  const by = new Map<string, { readonly kind: HandFaultKind; readonly name: string; readonly frame: string; readonly what: string; n: number }>();
  for (const f of w.frames)
    for (const c of f.cards)
      for (const x of c.faults) {
        const k = `${x.kind}\u0000${c.name}`;
        const e = by.get(k);
        if (e === undefined) by.set(k, { kind: x.kind, name: c.name, frame: f.frame, what: x.what, n: 1 });
        else e.n++;
      }
  return [...by.values()].map((e) => ({ code: HAND_CODES[e.kind].code, path: `${e.frame} (${w.way} at ${w.size})`, message: `${e.name}: ${e.what}${e.n > 1 ? ` (${e.n} hands)` : ""}`, row: ROW, fix: HAND_CODES[e.kind].fix }));
}

type HandOpen = { readonly index: HandIndex; readonly path: string } | { readonly state: "blind" | "untrusted"; readonly why: string };

/** The hand pass's record of `ctx.gameId` under `ctx.root`, or why there is none to read. */
export async function openHand(ctx: Pick<Ctx, "root" | "gameId">): Promise<HandOpen> {
  const c = clientOfGame(ctx.gameId);
  if (!("client" in c)) return c;
  const again = `run \`pnpm gfx:hand --game ${ctx.gameId}\``;
  const path = join(ctx.root, factsSubdir(ctx.gameId), HAND_FILE);
  if (!existsSync(path))
    return c.client.kind === "shell"
      ? { state: "untrusted", why: `not read: the hand pass runs when it is asked for: ${again}` }
      : { state: "blind", why: `${ctx.gameId} is drawn by the first game's own client, not the shell: the hand pass finds none of the shell's hooks there` };
  const file = JSON.parse(readFileSync(path, "utf8")) as HandFile;
  if (file.game !== ctx.gameId) return { state: "untrusted", why: `the hands are ${file.game}'s, not ${ctx.gameId}'s: ${again}` };
  // A record of another build or another walker is not trusted, where the client's build is here to say so.
  const dist = join(underYard(ctx.root, c.client.dist), "/");
  if (existsSync(join(dist, "index.html"))) {
    // Both import the browser at their top: only here, inside a run.
    const [{ buildId }, { HAND_WALKER }] = await Promise.all([import("../../../loops/facts.ts"), import("../../../loops/hand-facts.ts")]);
    const now = buildId(dist);
    if (file.build !== now) return { state: "untrusted", why: `the hands are of client build ${file.build}, the client under the root is ${now}: ${again}` };
    if (file.index.walker !== HAND_WALKER) return { state: "untrusted", why: `the hands were walked by hand walker ${file.index.walker}, the pass is now ${HAND_WALKER}: ${again}` };
  }
  return { index: file.index, path };
}

const check: Check = {
  id: "screen.a-click-keeps-the-card",
  rows: [ROW],
  level: "data",
  cls: "advisory",
  side: { is: "advice", why: "a card played by a press on it; UNDO takes it back and the game plays" },
  stages: ["T7", "G2", "G4", "J1", "F1", "F6"],
  plants: ["screen.click-spends-card", "screen.let-go-plays-card", "screen.picked-place-gone"],
  reads: ["facts"],
  needs: "a fight page that plays a card by a drag to its place or a press on its place while it is picked, and never by a press on the card",
  async run(_game, ctx) {
    const got = await openHand(ctx);
    if ("state" in got) return { check: check.id, state: got.state, examined: 0, stamp: ctx.stamp, evidence: got.why };
    const { index, path } = got;
    const cards = index.ways.flatMap((w) => w.frames.flatMap((f) => f.cards.map((c) => ({ ...c, at: `${f.frame} (${w.way} at ${w.size})` }))));
    const blind = index.ways.filter((w) => w.blind !== null).map((w): Fault => ({ code: "screen.hand-way-blind", path, message: `the ${w.way} walked nothing: ${w.blind}`, row: null, fix: `run \`pnpm gfx:hand --game ${ctx.gameId}\` on a machine where the browser starts` }));
    const failed = index.ways.flatMap((w) => w.failed.map((f): Fault => ({ code: "screen.hand-unwalked", path, message: f, row: null, fix: `run \`pnpm gfx:hand --game ${ctx.gameId} --force\`` })));
    const unreached = cards.filter((c) => !c.reached).map((c): Fault => ({ code: "screen.hand-card-unreached", path: c.at, message: `${c.name}: no point of it could be pressed`, row: ROW, fix: "a card of the hand shows a part of its own that takes a press" }));
    if (cards.length === 0 && blind.length === 0 && failed.length === 0) return { check: check.id, state: "blind", examined: 0, stamp: ctx.stamp, evidence: `no scripted fight of ${ctx.gameId} has a card in the hand at rest: script one (its client's frames)` };
    const faults = [...blind, ...failed, ...index.ways.flatMap(handFaults), ...unreached];
    const evidence = [
      ...index.ways.map((w) => `${w.way} (${w.browser} at ${w.size}): ${w.frames.reduce((n, f) => n + f.cards.length, 0)} cards on ${w.frames.length} fights, ${w.passed.length} passed over, ${w.frames.reduce((n, f) => n + f.cards.filter((c) => c.drag !== undefined).length, 0)} played by a drag and by a press on their place`),
      faults.length === 0 ? "no fault" : `${faults.length} faults, by code: ${tally(faults.map((f) => f.code))}`,
      `hand walker ${index.walker}`,
    ].join("; ");
    return { check: check.id, state: faults.length === 0 ? "pass" : "fail", examined: cards.length, stamp: ctx.stamp, faults: faults.slice(0, MAX_FAULTS), evidence };
  },
};

export default check;
