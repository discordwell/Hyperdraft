// What each card of the hand says it brings to the line, read off its face as the page prints it, and what lies there once it
// is played on a copy (hand-points.test.tsx in every fight and with every part; truth.test.tsx as fights go).

import type { GameState } from "../../../../../packages/core/src/index.ts";
import { gameForRun, legalActions, step } from "../../../../../packages/core/src/index.ts";
import { game } from "../../../content/index.ts";
import { LINE_EV } from "../../../mechanics/types.ts";
import { flat } from "../../../test/helpers/fight.ts";
import { handNote, herOf, holdsPart, stampOf, stamped, withIdle } from "../../fight.tsx";
import client from "../../index.tsx";
import { scoresNothing } from "../../line.tsx";
import type { SkateObs } from "../../shape.tsx";
import { mechOf } from "../../shape.tsx";
import { pinnedOf } from "../../signs.tsx";
import { encounterOf, faceOf } from "../../table.tsx";

/** What a card that asks something, or draws, waits for: answered as it comes, till the play is over. */
export function done(s: GameState): GameState {
  const g = gameForRun(game, s.run);
  for (let i = 0; i < 12 && s.screen.screen === "encounter" && s.screen.enc.pending !== null; i++) {
    const r = step(g, s, legalActions(g, s).at(-1)!.action);
    if (!r.ok) break;
    s = r.state;
  }
  return s;
}
export type Named = { readonly card: string; /** On its name's strip. */ readonly own: number; readonly raised: string | undefined; /** All it says it brings, or null where its words count something that is no points. */ readonly says: number | null; readonly brings: number; readonly text: string; readonly note: string | undefined };
/** What a card says it does to all else she has as it is played, read off its narrow face and its plates: `null` where it has no figure for it. */
export type Says = { readonly name: string; readonly text: string; readonly cost: number; readonly block: number; readonly draw: number; readonly energy: number; readonly health: number | null; readonly coin: number | null; readonly grip: number | null };
export function saysOf(o: SkateObs, uid: number): Says | null {
  const h = encounterOf(o)?.hand.find((c) => (c.uid as number) === uid), mech = mechOf(o);
  if (h === undefined) return null;
  const stamp = stampOf(h, mech, holdsPart(o, "locals_only")), face = withIdle(stamped(faceOf(h, h.uid, herOf(o, mech)), stamp), mech), takes = pinnedOf(face.pinned ?? "").takes;
  // A rule in signs, for each of something or as something comes, has no figure for now ("(4 now)" in its words does).
  const marks = (face.marks ?? []).flat().filter((m) => m.faint !== true), rule = marks.some((m) => m.text === ":");
  const mark = (glyph: string): number => (rule ? [] : marks).reduce((n, m) => n + (m.glyph === glyph && m.text !== undefined ? Number(m.text) : 0), 0);
  const plate = (of: string): number | null => takes.reduce<number | null>((n, t) => (t.of !== of ? n : t.n === null || n === null ? null : n + t.n), 0);
  // The health on its stamp (a sign's hit, the net, energy she is short of) comes on top of what its words take.
  const health = plate("health"), worth = stamp?.coin === undefined && stamp?.says?.startsWith("\u2212") === true ? Number(stamp.says.slice(1)) : 0;
  return { name: `${h.card}${h.tier > 0 ? "+" : ""}`, text: h.text, cost: Number(face.cost ?? 0), block: mark("guard"), draw: mark("draw"), energy: mark("energy"), health: health === null || stamp?.coin !== undefined ? null : health + worth, coin: stamp?.coin ?? plate("coin"), grip: plate("grip") };
}
/** Every card of the hand, or the one asked for, that can be played and joins the line: what it says, and what it brings. */
export function named(s: GameState, only: number | null = null, o: SkateObs = client.engine.observe(s)): Named[] {
  const g = gameForRun(game, s.run), mech = mechOf(o), legal = legalActions(g, s);
  const lay = (uid: number): number => mech!.line.cards.filter((c) => c.uid === uid).length;
  return (encounterOf(o)?.hand ?? []).filter((h) => only === null || (h.uid as number) === only).flatMap((h) => {
    const play = legal.find((k) => k.action.t === "play" && (k.action.card as number) === h.uid), r = play === undefined ? null : step(g, s, play.action);
    if (r === null || !r.ok) return [];
    const stamp = stampOf(h, mech, holdsPart(o, "locals_only")), face = stamped(faceOf(h, h.uid, herOf(o, mech)), stamp), points = pinnedOf(face.pinned ?? "").points;
    const chips = mechOf(client.engine.observe(done(r.state)))?.line.cards.filter((c) => c.uid === h.uid).slice(lay(h.uid)) ?? [];
    // The turn's first trick is in the long hand, with what it brings (line/marks.ts).
    const has = mechOf(client.engine.observe(done(r.state)))?.line.mark?.has, taken = has?.uid === (h.uid as number) && mech!.line.mark?.has?.uid !== has.uid ? has.points : 0;
    if (chips.length === 0) return [];
    // "(3 now)" after "a spin on the bar and 5 to the line for each foe" is how many foes there are, and 15 points.
    const nothing = scoresNothing(stamp), each = / in your line (?:for every [^.]*? )?and (?:add |\+)([\d.]+) to the line for each(?:[^.]|\.\d)*\((\d+) now\)/.exec(h.text);
    const counts = nothing ? undefined : each !== null ? String(Number(each[1]) * Number(each[2])) : / to the line(?:[^.]|\.\d)*\((\d+|\?) now\)/.exec(h.text)?.[1];
    // Points another card of hers lays on this one as it is played (Grudge, for the Grip it spends) are in that one's words, and so
    // is that it happens again for a hit it brings on her (Stunt Double); so are those it has once it has landed the line (Hair Trigger, with Bolts).
    const others = flat(r.events).some((e) => e.e === "mech" && e.ev === LINE_EV.landed || e.e === "mech" && e.ev === LINE_EV.fired && (e.about as { readonly card?: number } | undefined)?.card !== (h.uid as number) && / (?:in)?to the line|foe hits you, .* happens again/.test(e.told ?? ""));
    const elsewhere = others || !nothing && counts === undefined && /add [\d.]+ to the line for each|\+[\d.]+ to the line(?: and [^.]*)? (?:for|equal)|plus [\d.]+ (?:for|equal)|points|Add /.test(h.text);
    const says = elsewhere || counts === "?" ? null : (points?.n ?? 0) + Number(counts ?? 0);
    return [{ card: `${h.card}${h.tier > 0 ? "+" : ""}`, own: points?.n ?? 0, raised: points?.up, says, text: h.text, brings: taken + chips.reduce((n, c) => n + c.points, 0), note: handNote(h, mech, stamp) }];
  });
}
