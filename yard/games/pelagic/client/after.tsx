// What END TURN does to each figure, in a sentence: the words behind the numbers on the water (the owner, 2026-12-21:
// "these sorts of games are better when they give precise combat calculations"). Each is read off the engine's own run of
// the turn (turn.tsx `afterOf`) and said in the tooltip of the thing it is about, on a hover, a hold or a focus.
// Where she falls in the hunt's turn the run ends there: only the turn's end is said, and her fall.

import type { After } from "./shape.tsx";

/** Whether the run ends in the hunt's turn: only the turn's end is drawn then (the hunt's turn after her fall never comes). */
export const falls = (a: After): boolean => a.hp === 0;

/** What may differ from what the marks say, in words, or null: a dark strike. */
export const doubtLine = (a: After): string | null => (a.hidden ? "A strike of the hunt's is dark, so it may do more than this says." : null);

/** A follower's numbers in words, for its plate's tooltip; null where END TURN does nothing to it. */
export function followerLine(a: After, id: number, foeName: (uid: number) => string): string | null {
  const f = a.followers[id];
  if (f === undefined) return null;
  const end = falls(a);
  const parts = [
    f.strike === null ? null : `strikes ${f.strike.at === "h" ? "the hunter" : foeName(f.strike.at)} for ${f.strike.n}`,
    f.eats > 0 ? `eats ${f.eats}` : null,
    f.dies === "end" ? "dies as the turn ends" : f.dies === "hunt" && !end ? "dies in the hunt's turn" : f.takes > 0 && !end ? `takes ${f.takes}` : null,
  ].filter((x) => x !== null);
  const said = parts.length === 0 ? null : `If you end the turn now, it ${parts.join(", ")}.`;
  return f.doubt && !end ? `${said === null ? "" : `${said} `}A dark strike may pull it in front of Maren.` : said;
}

/** A foe's numbers in words, for its plate's tooltip; null where END TURN does nothing to it. */
export function foeLine(a: After, uid: number, hunter: boolean): string | null {
  const f = a.foes[uid];
  if (f === undefined) return null;
  const end = falls(a);
  if (f.dies === "end") return "If you end the turn now, it dies as the turn ends.";
  if (end) return null;
  if (f.dies === "hunt") return "If you end the turn now, it dies before your next turn.";
  const parts = [f.loses > 0 ? (hunter ? `loses ${f.loses}, to ${f.hp}` : `loses ${f.loses}`) : null, f.eats > 0 ? `eats ${f.eats} from the fall and gets +${f.eats}/+${f.eats}` : null].filter((x) => x !== null);
  return parts.length === 0 ? null : `If you end the turn now, it ${parts.join(" and ")}.${hunter ? "" : " A kin's wounds wear off as your next turn starts."}`;
}

/** Maren's numbers in words, for her plate's tooltip; `bill`, the ink's bill in health as her next turn starts (0: none). */
export function heroLine(a: After, hpNow: number, bill: number): string {
  const doubt = doubtLine(a);
  if (falls(a)) return `If you end the turn now, the hunt's strikes take the last of your health.${doubt === null ? "" : ` ${doubt}`}`;
  return `If you end the turn now, you start your next turn at ${a.hp} health${bill > 0 ? `, the ink's ${bill} paid` : ""}.${doubt === null ? "" : ` ${doubt}`}`;
}

/** The fall's numbers in words, for its tooltip; null where END TURN leaves it as it is. */
export function fallLine(a: After, now: number): string | null {
  if (falls(a) || (a.fall === now && !a.hidden)) return null;
  return `If you end the turn now, ${a.fall} is left in it as your next turn starts${a.hidden ? ", or more if a dark strike kills" : ""}.`;
}

/** A shown strike's numbers in words, for its guard chip's tooltip; null where it lands nothing. */
export function reachLine(a: After, foe: number, followerName: (id: number) => string): string | null {
  const h = a.hunt.find((x) => x.foe === foe);
  if (h === undefined || h.hits === 0 || falls(a)) return null;
  const guards = h.guards.map((g) => `${followerName(g.follower)} takes ${g.takes}`);
  return `If you end the turn now, it strikes for ${h.hits}${guards.length === 0 ? "" : `: ${guards.join(", ")}`}, and ${h.reaches} reaches you.`;
}

/** A tooltip's line with the forecast's sentence after it, where there is one. */
export const withLine = (line: string, more: string | null): string => (more === null ? line : line === "" ? more : `${line} ${more}`);
