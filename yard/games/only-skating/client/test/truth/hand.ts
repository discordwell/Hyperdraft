// What each card of the hand says it brings to the line, read off its face as the page prints it, and what lies there once it
// is played on a copy (hand-points.test.tsx in every fight and with every part; truth.test.tsx as fights go).

import type { GameState } from "../../../../../packages/core/src/index.ts";
import { gameForRun, legalActions, step } from "../../../../../packages/core/src/index.ts";
import { game } from "../../../content/index.ts";
import { numberWord } from "../../../mechanics/line/say.ts";
import { LINE_EV } from "../../../mechanics/types.ts";
import { flat } from "../../../test/helpers/fight.ts";
import { handNote, herOf, holdsPart, stampOf, stamped } from "../../fight.tsx";
import client from "../../index.tsx";
import { scoresNothing } from "../../line.tsx";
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
const WORDS = Array.from({ length: 21 }, (_, n) => numberWord(n));
export type Named = { readonly card: string; /** On its name's strip. */ readonly own: number; readonly raised: string | undefined; /** All it says it brings, or null where its words count something that is no points. */ readonly says: number | null; readonly brings: number; readonly text: string; readonly note: string | undefined };
/** Every card of the hand, or the one asked for, that can be played and joins the line: what it says, and what it brings. */
export function named(s: GameState, only: number | null = null): Named[] {
  const g = gameForRun(game, s.run), o = client.engine.observe(s), mech = mechOf(o), legal = legalActions(g, s);
  const lay = (uid: number): number => mech!.line.cards.filter((c) => c.uid === uid).length;
  return (encounterOf(o)?.hand ?? []).filter((h) => only === null || (h.uid as number) === only).flatMap((h) => {
    const play = legal.find((k) => k.action.t === "play" && (k.action.card as number) === h.uid), r = play === undefined ? null : step(g, s, play.action);
    if (r === null || !r.ok) return [];
    const stamp = stampOf(h, mech, holdsPart(o, "locals_only")), face = stamped(faceOf(h, h.uid, herOf(o, mech)), stamp), points = pinnedOf(face.pinned ?? "").points;
    const chips = mechOf(client.engine.observe(done(r.state)))?.line.cards.filter((c) => c.uid === h.uid).slice(lay(h.uid)) ?? [];
    if (chips.length === 0) return [];
    // "(3 now)" after "a spin on the bar and 5 to the line for each foe" is how many foes there are, and 15 points.
    const nothing = scoresNothing(stamp), each = / on the bar (?:for every [^.]*? )?and (?:add |\+)([\d.]+) to the line for each(?:[^.]|\.\d)*\((\d+) now\)/.exec(h.text);
    const counts = nothing ? undefined : each !== null ? String(Number(each[1]) * Number(each[2])) : / to the line(?:[^.]|\.\d)*\((\d+|\?) now\)/.exec(h.text)?.[1];
    // Points another card of hers lays on this one as it is played (Grudge, for the Grip it spends) are in that one's words, and so
    // is that it happens again for a hit it brings on her (Stunt Double); so are those it has once it has landed the line (Hair Trigger, with Bolts).
    const others = flat(r.events).some((e) => e.e === "mech" && e.ev === LINE_EV.landed || e.e === "mech" && e.ev === LINE_EV.fired && (e.about as { readonly card?: number } | undefined)?.card !== (h.uid as number) && / (?:in)?to the line|foe hits you, .* happens again/.test(e.told ?? ""));
    // How often it goes off stands on its stamp, or under the pointer where the stamp has something else to say.
    const note = handNote(h, mech, stamp), told = /goes off (\d+) times|happens (?:(twice)|(\w+) times)/.exec(note ?? ""), often = /^\u00d7(\d+)$/.exec(stamp?.says ?? "")?.[1] ?? (told === null ? 1 : told[1] ?? (told[2] !== undefined ? 2 : WORDS.indexOf(told[3]!)));
    // Three times, one of them for nothing or for double: the card has its number and its note says which. And the board of The Same Ten makes it better each time.
    const uneven = (chips.length > 2 && / time scores(?: nothing)?\.|third trick (?:counts|scores)/.test(note ?? "")) || (chips.length > 1 && mech!.line.board?.on === "the-same-ten");
    const elsewhere = others || uneven || !nothing && counts === undefined && /add [\d.]+ to the line for each|\+[\d.]+ to the line(?: and [^.]*)? (?:for|equal)|plus [\d.]+ (?:for|equal)|points|Add /.test(h.text);
    // What it counts may be more by the second time it happens (the tricks of this turn): that is not said, and it brings no less.
    const says = elsewhere || counts === "?" || (counts !== undefined && often !== 1) ? null : ((points?.n ?? 0) + Number(counts ?? 0)) * Number(often);
    return [{ card: `${h.card}${h.tier > 0 ? "+" : ""}`, own: points?.n ?? 0, raised: points?.up, says, text: h.text, brings: chips.reduce((n, c) => n + c.points, 0), note }];
  });
}
