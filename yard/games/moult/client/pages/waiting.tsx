// What the road has left waiting in the fights ahead, on the bar: for each thing the sign it has in a fight, how much of it,
// and a small square for every fight it still lasts; what lasts for good has none. On pointing at one, the event she came by
// it at, what it does and for how many fights. Until 2026-12-23 the event had a sign there too, which was that of some foe's rule.

import type { Observation } from "../../../../packages/core/src/index.ts";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import type { Lasts, Owed } from "../../mechanics/road.ts";
import { useTipOn } from "./meaning.tsx";
import { moreOf } from "./more.ts";

type Mark = { readonly key: string; readonly glyph: string; readonly foes: boolean; /** The most of it, not what she has: the number stands under a line, as her most health does. */ readonly most?: boolean; readonly n: string; readonly title: string; readonly line: string; readonly lasts: Lasts };

const into = (lasts: Lasts): string => (lasts === "run" ? "every fight" : lasts === 1 ? "your next fight" : `your next ${lasts} fights`);
/** The same beside a sign in an event, where one small square said nothing (a player on Hard, 2026-12-28). */
export const forHowLong = (lasts: Lasts): string => (lasts === "run" ? "every fight" : lasts === 1 ? "next fight" : `${lasts} fights`);
const more = (n: number): string => `${Math.abs(n)} ${n < 0 ? "less" : "more"}`;
export const signed = (n: number): string => (n < 0 ? `−${-n}` : `+${n}`);

/** One thing owed, `n` of it, as its mark. */
export function markOf(what: Owed["what"], n: number, lasts: Lasts): Pick<Mark, "glyph" | "foes" | "most" | "n" | "line"> {
  const at = into(lasts);
  switch (what) {
    case "wears": return { glyph: "guard", foes: false, n: signed(n), line: `You walk into ${at} wearing ${more(n)} Shell.` };
    case "limb": return { glyph: "limb", foes: false, n: signed(-n), line: `You walk into ${at} ${n === 1 ? "a limb" : `${n} limbs`} short. A moult grows ${n === 1 ? "it" : "them"} back for that fight.` };
    case "holds": return { glyph: "guard", foes: false, most: true, n: signed(n), line: `In ${at} your shell holds ${more(n)}.` };
    case "might": return { glyph: "grit", foes: false, n: signed(n), line: `You walk into ${at} with ${n} Might.` };
    case "stands": return { glyph: "stand", foes: false, n: String(n), line: `An old shell in front of you takes the first ${n} damage in ${typeof lasts === "number" && lasts > 1 ? `each of ${at}` : at}.` };
    case "foesWear": return { glyph: "guard", foes: true, n: signed(n), line: `Every foe wears ${n} Shell at the start of ${at}.` };
    case "foesMight": return { glyph: "grit", foes: true, n: signed(n), line: `Every foe starts ${at} with ${n} Might.` };
    case "foesCracked": return { glyph: "exposed", foes: true, n: String(n), line: `Every foe starts ${at} Cracked ${n}.` };
    case "foesLeaking": return { glyph: "bleeding", foes: true, n: String(n), line: `Every foe starts ${at} Leaking ${n}.` };
  }
}

/** Everything owed, one mark a thing: only what is alike, lasts alike and comes from one place is added up. What lasts for good first, then the longest. */
export function marksOf(owed: readonly Owed[]): readonly Mark[] {
  const all = new Map<string, Owed>();
  for (const o of owed) {
    if (typeof o.lasts === "number" && o.lasts <= 0) continue;
    const key = `${o.from}/${o.what}/${o.lasts}`;
    all.set(key, { ...o, n: o.n + (all.get(key)?.n ?? 0) });
  }
  const long = (l: Lasts): number => (l === "run" ? Infinity : l);
  return [...all].filter(([, o]) => o.n !== 0).sort(([, a], [, b]) => (long(a.lasts) === long(b.lasts) ? 0 : long(b.lasts) - long(a.lasts))).map(([key, o]) => ({ key, lasts: o.lasts, title: o.from, ...markOf(o.what, o.n, o.lasts) }));
}

export function Waiting(props: { readonly of: Observation; /** On a phone with little room: so high each, and no more than so many. */ readonly high?: number; readonly most?: number }) {
  const marks = marksOf(moreOf(props.of).owed).slice(0, props.most);
  if (marks.length === 0) return null;
  return <span className="m-waits" data-region="waiting" style={props.high === undefined ? undefined : { ["--wait" as string]: `${props.high}px` }}>{marks.map((m) => <Waits key={m.key} mark={m} />)}</span>;
}

/** A small square for every fight a thing still lasts; none for what lasts for good. */
const Lasting = ({ lasts }: { readonly lasts: Lasts }) => (lasts === "run" ? null : <i aria-hidden="true">{Array.from({ length: lasts }, (_, i) => <s key={i} />)}</i>);

function Waits(props: { readonly mark: Mark }) {
  const { glyph, foes, most, n, title, line, lasts } = props.mark;
  const tip = useTipOn({ title, line }, line);
  return (
    <span {...tip} role="img" aria-label={`${title}: ${line}`} className="m-owed" data-foes={foes ? "" : undefined} data-most={most === true ? "" : undefined}>
      <Glyph name={glyph} size={24} />
      <b>{n}</b>
      <Lasting lasts={lasts} />
    </span>
  );
}
