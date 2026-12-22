// The numbers on the board before END TURN (the owner, 2026-12-21: "these sorts of games are better when they give
// precise combat calculations"; his standing rules: combat read visually with few words, intents as a mark and a number,
// a preview as accurate as the fight). Each number of `Outcome.after` (turn.tsx `afterOf`, read on core's forecast's own
// run of the turn) is drawn on the figure it is about, as small marks along the top of its plate:
// - a follower: at the left its strike as it lands (the strike's mark and the number, on the kin that blocks it or the
//   hunter), at the right what it eats (+n), what it takes (-n) or that it dies;
// - a foe: at the left what its strikes in the hunt's turn land on Maren (the health mark and -n), at the right a kin's
//   loss (-n) or death and what it eats (+n, a bite is +1/+1), the hunter's health after (the arrow and the number);
// - Maren: her health after the hunt's turn, or that she falls; the dark mark where the hunt may do more than it says;
// - the fall: what is left in it.
// So every plate says the same way round: what the figure does at the left, what is done to it at the right.
// The marks take no press: the figure's plate or anchor under them carries the words (`*Line`), by hover, a tap or a hold.
// Where she falls in the hunt's turn the run ends there: only the turn's end is drawn, and her fall.

import type { CSSProperties, ReactNode } from "react";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import type { After, GlyphName } from "./shape.tsx";
import { VALUE } from "./shape.tsx";

/** How a mark reads: a blow dealt, health or food lost, food gained, a health after, a death. */
type Tone = "deal" | "loss" | "gain" | "after" | "dies";

const TONE: Readonly<Record<Tone, CSSProperties>> = {
  deal: { background: "var(--ink)", color: "var(--paper)" },
  loss: { background: "var(--hot)", color: "var(--on-hot)" },
  gain: { background: "var(--paper)", color: "var(--on-paper)" },
  after: { background: "var(--paper)", color: "var(--on-paper)" },
  dies: { background: "var(--hot)", color: "var(--on-hot)" },
};

/** One mark: a glyph and a number (or the glyph alone), its number marked as the forecast's field. */
export type AfterMark = { readonly key: string; readonly tone: Tone; readonly glyph?: GlyphName; readonly text?: string; readonly field?: string; readonly doubt?: boolean };

function Mark(props: { readonly m: AfterMark; readonly h: number }) {
  const { m, h } = props;
  const g = Math.round(h * 0.72);
  return (
    <span data-after={m.key} className="display" style={{ ...TONE[m.tone], display: "inline-flex", alignItems: "center", gap: 1, height: h, minWidth: h, padding: `0 ${Math.round(h * 0.22)}px`, boxSizing: "border-box", borderRadius: h / 2, border: "1.5px solid var(--line)", fontSize: Math.round(h * 0.72), lineHeight: 1, whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums", justifyContent: "center" }}>
      {m.glyph !== undefined && <Glyph name={m.glyph} size={g} />}
      {m.text !== undefined && (m.field === undefined ? <span>{m.text}</span> : <span data-value-of={m.field}>{m.text}</span>)}
      {m.doubt === true && <Glyph name="hidden" size={g} />}
    </span>
  );
}

/**
 * A row of marks along the top of `rect` (a plate), or along its foot (`foot`: the fall's box, whose top the intents'
 * guard chips may reach on a phone): `left` from its left end, `right` to its right. `lift`: how much higher it stands,
 * over a phone's status row on top of a plate (fight.tsx `PhoneStatuses`).
 */
export function MarksOn(props: { readonly rect: Rect; readonly left?: readonly AfterMark[]; readonly right?: readonly AfterMark[]; readonly of: string; readonly foot?: boolean; readonly lift?: number }) {
  const phone = useForm() === "phone";
  const h = phone ? 18 : 20;
  const left = props.left ?? [];
  const right = props.right ?? [];
  if (left.length === 0 && right.length === 0) return null;
  const row = (ms: readonly AfterMark[]): ReactNode => ms.map((m) => <Mark key={m.key} m={m} h={h} />);
  // Straddling the edge, as wide as what it stands on and a little more, taking no press.
  const top = (props.foot === true ? props.rect.y + props.rect.h - Math.round(h * 0.3) : props.rect.y - Math.round(h * 0.7)) - (props.lift ?? 0);
  return (
    <div data-after-of={props.of} aria-hidden="true" style={{ position: "absolute", left: props.rect.x - 4, top, width: props.rect.w + 8, height: h, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 2, pointerEvents: "none", zIndex: 12 }}>
      <span style={{ display: "inline-flex", gap: 2 }}>{row(left)}</span>
      <span style={{ display: "inline-flex", gap: 2 }}>{row(right)}</span>
    </div>
  );
}

// ---- each figure's marks and words -------------------------------------------------------------------------------------

/** Whether the run ends in the hunt's turn: only the turn's end is drawn then (the hunt's turn after her fall never comes). */
export const falls = (a: After): boolean => a.hp === 0;

/** What may differ from what the marks say, in words, or null: a dark strike. */
export const doubtLine = (a: After): string | null => (a.hidden ? "A strike of the hunt's is dark, so it may do more than this says." : null);

/** The dark sign alone, on a figure a dark strike may yet change where no other mark stands (the undo check, 2026-12-21: a guess is never drawn as a fact). */
const GUESS: AfterMark = { key: "doubt", tone: "after", glyph: "hidden" };

/** A follower's marks: its strike at the left; what it eats, takes, or its death at the right. */
export function followerMarks(a: After, id: number): { readonly left: AfterMark[]; readonly right: AfterMark[] } {
  const f = a.followers[id];
  if (f === undefined) return { left: [], right: [] };
  const end = falls(a);
  const left: AfterMark[] = f.strike === null ? [] : [{ key: "strike", tone: "deal", glyph: "strike", text: String(f.strike.n), field: VALUE.strikes(id) }];
  const right: AfterMark[] = [];
  if (f.eats > 0) right.push({ key: "eats", tone: "gain", glyph: "eat", text: `+${f.eats}`, field: VALUE.eats(id) });
  if (f.dies === "end" || (f.dies === "hunt" && !end)) right.push({ key: "dies", tone: "dies", glyph: "dies" });
  else if (f.takes > 0 && !end) right.push({ key: "takes", tone: "loss", text: `−${f.takes}`, field: VALUE.takes(id) });
  if (f.doubt && !end) right.push(GUESS);
  return { left, right };
}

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

/** A foe's marks: the hunter's health after; a kin's loss or death, and what it eats. */
export function foeMarks(a: After, uid: number, hunter: boolean): AfterMark[] {
  const f = a.foes[uid];
  if (f === undefined) return [];
  const end = falls(a);
  if (f.dies === "end" || (f.dies === "hunt" && !end)) return [{ key: "dies", tone: "dies", glyph: "dies" }];
  if (hunter) return f.loses > 0 && !end ? [{ key: "after", tone: "after", text: `→${f.hp}`, field: VALUE.foeAfter(uid) }] : [];
  if (end) return [];
  const out: AfterMark[] = [];
  if (f.eats > 0) out.push({ key: "eats", tone: "gain", glyph: "eat", text: `+${f.eats}`, field: VALUE.foeEats(uid) });
  if (f.loses > 0) out.push({ key: "loses", tone: "loss", text: `−${f.loses}`, field: VALUE.foeLoses(uid) });
  return out;
}

/** A foe's numbers in words, for its plate's tooltip; null where END TURN does nothing to it. */
export function foeLine(a: After, uid: number, hunter: boolean): string | null {
  const f = a.foes[uid];
  if (f === undefined) return null;
  const end = falls(a);
  if (f.dies === "end") return "If you end the turn now, it dies as the turn ends.";
  if (end) return null;
  if (f.dies === "hunt") return "If you end the turn now, it dies in its own turn, on your guards.";
  const parts = [f.loses > 0 ? (hunter ? `loses ${f.loses}, to ${f.hp}` : `loses ${f.loses}`) : null, f.eats > 0 ? `eats ${f.eats} from the fall and gets +${f.eats}/+${f.eats}` : null].filter((x) => x !== null);
  return parts.length === 0 ? null : `If you end the turn now, it ${parts.join(" and ")}.${hunter ? "" : " A kin's wounds wear off as your next turn starts."}`;
}

/** Maren's mark: her health as her next turn starts, the ink's bill in it, or her fall; dark where the hunt may do more. */
export function heroMarks(a: After, hpNow: number): AfterMark[] {
  if (falls(a)) return [{ key: "dies", tone: "dies", glyph: "dies" }];
  if (a.hp === hpNow && !a.hidden) return [];
  return [{ key: "after", tone: "after", text: `→${a.hp}`, field: VALUE.hpAfter, doubt: a.hidden }];
}

/** Maren's numbers in words, for her plate's tooltip; `bill`, the ink's bill in health as her next turn starts (0: none). */
export function heroLine(a: After, hpNow: number, bill: number): string {
  const doubt = doubtLine(a);
  if (falls(a)) return `If you end the turn now, the hunt's strikes take the last of your health.${doubt === null ? "" : ` ${doubt}`}`;
  return `If you end the turn now, you start your next turn at ${a.hp} health${bill > 0 ? `, the ink's ${bill} paid` : ""}.${doubt === null ? "" : ` ${doubt}`}`;
}

/** The fall's mark: what is left in it as the hunt's turn ends. */
export function fallMarks(a: After, now: number): AfterMark[] {
  if (falls(a) || (a.fall === now && !a.hidden)) return [];
  return a.fall === now ? [GUESS] : [{ key: "after", tone: "after", text: `→${a.fall}`, field: VALUE.fallAfter, doubt: a.hidden }];
}

/** The fall's numbers in words, for its tooltip; null where END TURN leaves it as it is. */
export function fallLine(a: After, now: number): string | null {
  if (falls(a) || (a.fall === now && !a.hidden)) return null;
  return `If you end the turn now, ${a.fall} is left in it after the hunt's turn${a.hidden ? ", or more if a dark strike kills" : ""}.`;
}

/** A foe's strikes' mark on its plate: what of them reaches Maren's health in the hunt's turn (0 where the guards stop all). */
export function reachMarks(a: After, foe: number): AfterMark[] {
  const h = a.hunt.find((x) => x.foe === foe);
  if (h === undefined || h.hits === 0 || falls(a)) return [];
  return [{ key: "reaches", tone: h.reaches > 0 ? "loss" : "gain", glyph: "health", text: h.reaches > 0 ? `−${h.reaches}` : "0", field: VALUE.reaches(foe) }];
}

/** A shown strike's numbers in words, for its guard chip's tooltip; null where it lands nothing. */
export function reachLine(a: After, foe: number, followerName: (id: number) => string): string | null {
  const h = a.hunt.find((x) => x.foe === foe);
  if (h === undefined || h.hits === 0 || falls(a)) return null;
  const guards = h.guards.map((g) => `${followerName(g.follower)} takes ${g.takes}`);
  return `If you end the turn now, it strikes for ${h.hits}${guards.length === 0 ? "" : `: ${guards.join(", ")}`}, and ${h.reaches} reaches you.`;
}

// ---- the board's marks ---------------------------------------------------------------------------------------------------

/** Where each figure's marks stand: its plate, and the fall's box. */
export type AfterPlaces = {
  readonly hero: { readonly plate: Rect; readonly lift: number };
  readonly followers: readonly { readonly id: number; readonly plate: Rect }[];
  readonly foes: readonly { readonly uid: number; readonly hunter: boolean; readonly plate: Rect; readonly lift: number }[];
  readonly fall: Rect;
};

/** Every mark of `after` on the board: on each plate and on the fall. */
export function AfterMarks(props: { readonly after: After; readonly at: AfterPlaces; readonly hpNow: number; readonly fallNow: number }) {
  const { after: a, at: p } = props;
  return (
    <>
      <MarksOn of="hero" rect={p.hero.plate} lift={p.hero.lift} right={heroMarks(a, props.hpNow)} />
      {p.followers.map((f) => (
        <MarksOn key={`f${f.id}`} of={`f${f.id}`} rect={f.plate} {...followerMarks(a, f.id)} />
      ))}
      {p.foes.map((e) => (
        <MarksOn key={`e${e.uid}`} of={`e${e.uid}`} rect={e.plate} lift={e.lift} left={reachMarks(a, e.uid)} right={foeMarks(a, e.uid, e.hunter)} />
      ))}
      <MarksOn of="fall" rect={p.fall} foot right={fallMarks(a, props.fallNow)} />
    </>
  );
}

/** A tooltip's line with the forecast's sentence after it, where there is one. */
export const withLine = (line: string, more: string | null): string => (more === null ? line : line === "" ? more : `${line} ${more}`);
