// What the road has left waiting in the fights ahead, on the bar: for each thing a mark, how much of it, and a small
// square for every fight it still lasts; what lasts for good has none. On pointing at one, the whole of it in words.

import type { Observation } from "../../../../packages/core/src/index.ts";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import type { Lasts, Owed } from "../../mechanics/road.ts";
import { useTipOn } from "./meaning.tsx";
import { moreOf } from "./more.ts";

type Mark = { readonly key: string; readonly glyph: string; readonly foes: boolean; readonly n: string; readonly title: string; readonly line: string; readonly lasts: Lasts };

const into = (lasts: Lasts): string => (lasts === "run" ? "every fight" : lasts === 1 ? "your next fight" : `your next ${lasts} fights`);
const more = (n: number): string => `${Math.abs(n)} ${n < 0 ? "less" : "more"}`;
const signed = (n: number): string => (n < 0 ? `−${-n}` : `+${n}`);

/** One thing owed, `n` of it, as its mark. */
function markOf(what: Owed["what"], n: number, lasts: Lasts): Omit<Mark, "key" | "lasts"> {
  const at = into(lasts);
  switch (what) {
    case "wears": return { glyph: "guard", foes: false, n: signed(n), title: `${more(n)} Shell`, line: `You walk into ${at} wearing ${more(n)} Shell.` };
    case "limb": return { glyph: "limb", foes: false, n: signed(-n), title: n === 1 ? "A limb short" : `${n} limbs short`, line: `You walk into ${at} ${n === 1 ? "a limb" : `${n} limbs`} short. A moult grows ${n === 1 ? "it" : "them"} back for that fight.` };
    case "holds": return { glyph: "holds", foes: false, n: signed(n), title: `Your shell holds ${more(n)}`, line: `In ${at} your shell holds ${more(n)}.` };
    case "might": return { glyph: "grit", foes: false, n: signed(n), title: `${n} Might`, line: `You walk into ${at} with ${n} Might.` };
    case "stands": return { glyph: "cast", foes: false, n: String(n), title: `A cast with ${n} Shell in it`, line: `It stands in front of you as ${at} ${typeof lasts === "number" && lasts > 1 ? "begin" : "begins"}.` };
    case "foesWear": return { glyph: "guard", foes: true, n: signed(n), title: `Foes wear ${n} Shell`, line: `Every foe wears ${n} Shell at the start of ${at}.` };
    case "foesMight": return { glyph: "grit", foes: true, n: signed(n), title: `Foes have ${n} Might`, line: `Every foe starts ${at} with ${n} Might.` };
    case "foesCracked": return { glyph: "exposed", foes: true, n: String(n), title: `Foes start Cracked ${n}`, line: `Every foe starts ${at} Cracked ${n}.` };
    case "foesLeaking": return { glyph: "bleeding", foes: true, n: String(n), title: `Foes start Leaking ${n}`, line: `Every foe starts ${at} Leaking ${n}.` };
  }
}

/** Everything owed, what is alike and lasts alike added up; what lasts for good first, then the longest. */
export function marksOf(owed: readonly Owed[]): readonly Mark[] {
  const all = new Map<string, Owed>();
  for (const o of owed) {
    if (typeof o.lasts === "number" && o.lasts <= 0) continue;
    const key = `${o.what}/${o.lasts}`;
    all.set(key, { ...o, n: o.n + (all.get(key)?.n ?? 0) });
  }
  const long = (l: Lasts): number => (l === "run" ? Infinity : l);
  return [...all].filter(([, o]) => o.n !== 0).sort(([, a], [, b]) => (long(a.lasts) === long(b.lasts) ? 0 : long(b.lasts) - long(a.lasts))).map(([key, o]) => ({ key, lasts: o.lasts, ...markOf(o.what, o.n, o.lasts) }));
}

export function Waiting(props: { readonly of: Observation }) {
  const marks = marksOf(moreOf(props.of).owed);
  if (marks.length === 0) return null;
  return <span className="m-waits" data-region="waiting">{marks.map((m) => <Waits key={m.key} mark={m} />)}</span>;
}

function Waits(props: { readonly mark: Mark }) {
  const { glyph, foes, n, title, line, lasts } = props.mark;
  const tip = useTipOn({ title, line }, `${title}. ${line}`);
  return (
    <span {...tip} role="img" aria-label={line} className="m-owed" data-foes={foes ? "" : undefined}>
      <Glyph name={glyph} size={20} />
      <b>{n}</b>
      {lasts !== "run" && <i aria-hidden="true">{Array.from({ length: lasts }, (_, i) => <s key={i} />)}</i>}
    </span>
  );
}
