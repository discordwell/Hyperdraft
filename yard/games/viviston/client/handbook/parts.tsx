// Parts: all of them at a glance, sifted and put in order; and a page for each, with both ways it grows further beside it.

import type { ReactNode } from "react";
import { useMemo, useState } from "react";
import type { Shown, Way } from "../../rules/types.ts";
import { among, partsOf, poolOf, reckon, showsOf } from "../../wiki/odds.ts";
import type { Made, Step } from "../../wiki/odds.ts";
import { ACTS, actsOf, carriersOf, entryAt, rankOf, signalsWith } from "../../wiki/pages.ts";
import { book, nameOf, tongue } from "../../wiki/source.ts";
import { USUAL } from "../../wiki/usual.ts";
import { PARTS_SAY, words } from "../../wiki/words.ts";
import { useWhole } from "../art.ts";
import { withMaybe } from "../her.ts";
import { Hands, Mark } from "../marks.tsx";
import { STARTER_BODY } from "../start.ts";
import { Grain } from "../card.tsx";
import { Chance, Changed, FoeArt, Leaf, PartArt, Say, To, bare, stopMark } from "./bits.tsx";

const { numbers, cards } = book;
const ALL = Object.keys(cards);
const shown = new Set(partsOf(book));
type From = keyof typeof PARTS_SAY.from;
const pools = { port: new Set(poolOf(book, "port")), graveyard: new Set(poolOf(book, "graveyard")), quiet: new Set(poolOf(book, "quiet")) };
/** Signals that hand it over and that anybody can meet. */
const openSignals = (id: string): string[] => signalsWith(id).filter((s) => book.signals[s]?.after === undefined);
const sourcesOf = (id: string): From[] => [
  ...(book.starter.includes(id) ? (["start"] as const) : []), ...(shown.has(id) && carriersOf(id).length > 0 ? (["wreck"] as const) : []), ...(["quiet", "port", "graveyard"] as const).filter((k) => pools[k].has(id)), ...(signalsWith(id).length > 0 ? (["signal"] as const) : []),
];
/** What a verb does, in the game's own words, with n for its number. */
const verbWords = (v: string): string => tongue.words([{ v, n: 1 }]).replace(/\b1\b/g, "n").replace(/\.$/, "");
const VERBS = [...new Set(ALL.flatMap((id) => (cards[id]?.does ?? []).map((u) => u.v)))];
const RARITIES = ["starter", "common", "uncommon", "rare", "burden"] as const;
const rank = (id: string): number => RARITIES.indexOf((cards[id]?.rarity ?? "common") as (typeof RARITIES)[number]);
const handsOf = (id: string): number => tongue.card(id, null).hands ?? 99;
const HANDS = [...new Set(ALL.map(handsOf))].sort((a, b) => a - b);

/** How likely each is seen in a run that goes the usual way: what "easiest to meet" goes by. */
let seen: ReadonlyMap<string, number> | null = null;
const easy = (id: string): number => {
  seen ??= new Map([...reckon(book, USUAL.map((a) => a.stops.flatMap((kind): Step[] => (kind === "boss" ? [] : [{ kind: kind as Made }]))), { held: 1, containers: numbers.start.containers })].map(([k, c]) => [k, c.seen.at(-1) ?? 0]));
  return seen.get(id) ?? (book.starter.includes(id) ? 2 : 0);
};

type Sort = keyof typeof PARTS_SAY.sorts;
type Sift = { readonly from: From | null; readonly carrier: string | null; readonly rarity: string | null; readonly hands: number | null; readonly does: string | null; readonly sort: Sort; readonly view: "faces" | "list" };
const OPEN: Sift = { from: null, carrier: null, rarity: null, hands: null, does: null, sort: "rarity", view: "faces" };
/** Kept while another page is open. */
let kept = OPEN;

const SORTS: Readonly<Record<Sort, (a: string, b: string) => number>> = {
  rarity: (a, b) => rank(a) - rank(b) || nameOf(a).localeCompare(nameOf(b)), name: (a, b) => nameOf(a).localeCompare(nameOf(b)),
  hands: (a, b) => handsOf(a) - handsOf(b) || rank(a) - rank(b), odds: (a, b) => easy(b) - easy(a),
};
const passes = (s: Sift) => (id: string): boolean =>
  (s.from === null || sourcesOf(id).includes(s.from)) && (s.carrier === null || (book.foes[s.carrier]?.parts.includes(id) ?? false)) && (s.rarity === null || cards[id]?.rarity === s.rarity)
  && (s.hands === null || handsOf(id) === s.hands) && (s.does === null || (cards[id]?.does ?? []).some((u) => u.v === s.does));

function Pick<T extends string | number>({ title, of, at, set, face }: { readonly title: string; readonly of: readonly T[]; readonly at: T | null; readonly set: (to: T | null) => void; readonly face: (t: T) => ReactNode }) {
  return <fieldset><legend>{title}</legend>{of.map((t) => <button key={t} type="button" aria-pressed={at === t} onClick={() => set(at === t ? null : t)}>{face(t)}</button>)}</fieldset>;
}

export function PartsShelf() {
  const [sift, setSift] = useState(kept);
  const set = (more: Partial<Sift>): void => { kept = { ...sift, ...more }; setSift(kept); };
  const list = useMemo(() => ALL.filter(passes(sift)).sort(SORTS[sift.sort]), [sift]);
  const sifted = list.length < ALL.length;
  return (
    <div className="hb-parts">
      <div className="hb-sift">
        <Pick title={PARTS_SAY.filters.from} of={["start", "wreck", "quiet", "port", "graveyard", "signal"] as const} at={sift.from} set={(from) => set({ from })} face={(f) => PARTS_SAY.from[f]} />
        <Pick title={PARTS_SAY.filters.rarity} of={RARITIES.filter((r) => ALL.some((id) => cards[id]?.rarity === r))} at={sift.rarity as (typeof RARITIES)[number] | null} set={(rarity) => set({ rarity })} face={(r) => <>{PARTS_SAY.rarity[r]}<Grain rarity={r} /></>} />
        <Pick title={PARTS_SAY.filters.hands} of={HANDS} at={sift.hands} set={(hands) => set({ hands })} face={(n) => (n === 99 ? "–" : n)} />
        <label>{PARTS_SAY.filters.does}<select value={sift.does ?? ""} onChange={(e) => set({ does: e.currentTarget.value || null })}><option value="">{PARTS_SAY.anything}</option>{VERBS.map((v) => <option key={v} value={v}>{verbWords(v)}</option>)}</select></label>
        <label>{PARTS_SAY.carrier}<select value={sift.carrier ?? ""} onChange={(e) => set({ carrier: e.currentTarget.value || null })}><option value="">{PARTS_SAY.anyone}</option>{ACTS.map((a, i) => <optgroup key={a} label={a}>{Object.keys(book.foes).filter((f) => actsOf(f).includes(i + 1) && (book.foes[f]?.parts.length ?? 0) > 0).map((f) => <option key={f} value={f}>{nameOf(f)}</option>)}</optgroup>)}</select></label>
        <label>{PARTS_SAY.sort}<select value={sift.sort} onChange={(e) => set({ sort: e.currentTarget.value as Sort })}>{(Object.keys(PARTS_SAY.sorts) as Sort[]).map((k) => <option key={k} value={k}>{PARTS_SAY.sorts[k]}</option>)}</select></label>
        <fieldset className="hb-views">{(["faces", "list"] as const).map((v) => <button key={v} type="button" aria-pressed={sift.view === v} onClick={() => set({ view: v })}>{PARTS_SAY.views[v]}</button>)}</fieldset>
        <p>{PARTS_SAY.count(list.length, ALL.length)}{sifted && <button type="button" onClick={() => set({ ...OPEN, sort: sift.sort, view: sift.view })}>{PARTS_SAY.clear}</button>}</p>
      </div>
      {list.length === 0 ? <p className="hb-nothing">{PARTS_SAY.none}</p> : sift.view === "faces" ? <div className="hb-leaves">{list.map((id) => <To key={id} to={`c:${id}`} className="hb-lift"><Leaf id={id} w={172} /></To>)}</div> : <Side list={list} />}
    </div>
  );
}

/** Every part a line: what it says as it comes and both ways further, one beside the other. */
const Side = ({ list }: { readonly list: readonly string[] }) => (
  <div className="hb-scroll"><table className="hb-side">
    <thead><tr><th /><th>{PARTS_SAY.as.null}</th><th><Mark name="own" size={18} />{PARTS_SAY.as.own}</th><th><Mark name="metal" size={18} />{PARTS_SAY.as.metal}</th><th>{PARTS_SAY.source}</th></tr></thead>
    <tbody>{list.map((id) => (
      <tr key={id}>
        <th><To to={`c:${id}`} className="hb-row"><span className="hb-art"><PartArt id={id} /></span><span><b>{nameOf(id)}</b><small><Hands n={tongue.card(id, null).hands} size={16} /><Grain rarity={cards[id]?.rarity ?? ""} /></small></span></To></th>
        {([null, "own", "metal"] as const).map((way) => <td key={`${way}`}>{way === null || tongue.more(id) ? <Changed id={id} way={way} /> : null}</td>)}
        <td className="hb-from">{sourcesOf(id).map((s) => (s === "wreck" ? words.list(carriersOf(id).map(nameOf)) : PARTS_SAY.from[s])).join("; ")}</td>
      </tr>
    ))}</tbody>
  </table></div>
);

// ---------------------------------------------------------------------------
// One part.

/** Her with the part grafted on, drawn as the game draws her; nothing until it is there. */
function OnHer({ id }: { readonly id: string }) {
  const url = useWhole(`wiki:${id}`, () => withMaybe(STARTER_BODY, { is: "card", card: { id, level: 0, way: null } }).parts, 760, 380);
  return url === null ? null : <figure className="hb-on-her"><img src={url} alt="" /><figcaption>{PARTS_SAY.onHer}</figcaption></figure>;
}

function Sources({ id }: { readonly id: string }) {
  const { port } = numbers, rarity = cards[id]?.rarity as Shown;
  const starts = book.starter.filter((x) => x === id).length;
  const carriers = shown.has(id) ? carriersOf(id).map((f) => ({ f, p: among(book, book.foes[f]?.parts ?? [], showsOf(book, rankOf(f))).get(id) ?? 0 })).sort((a, b) => (actsOf(a.f)[0] ?? 0) - (actsOf(b.f)[0] ?? 0) || b.p - a.p) : [];
  const at = (kind: "port" | "graveyard" | "quiet", n: number): number | null => (pools[kind].has(id) ? (among(book, poolOf(book, kind), n).get(id) ?? 0) : null);
  const rows: { readonly to: string; readonly p: number; readonly line: string }[] = [];
  const add = (to: string, p: number | null, line: string): void => { if (p !== null) rows.push({ to, p, line }); };
  add("t:port", at("port", port.deals.part), PARTS_SAY.perPort(...(port.part[rarity] ?? [0, 0]), numbers.furthered.some((x) => x > 0) ? port.furthered : 0));
  add("t:graveyard", at("graveyard", numbers.graveyard.parts), PARTS_SAY.perGrave(numbers.graveyard.hands[rarity] ?? 0));
  add("t:quiet", at("quiet", numbers.rules.grown), PARTS_SAY.perGrow);
  return (
    <section className="hb-sources">
      <h2>{PARTS_SAY.source}</h2>
      {starts > 0 && <p><Say text={PARTS_SAY.start(starts)} own={`c:${id}`} /></p>}
      <ul>
        {carriers.map(({ f, p }) => (
          <li key={f}><To to={`e:${f}`} className="hb-from-foe"><FoeArt id={f} w={86} /><b>{nameOf(f)}</b></To><Chance p={p} /><span>{PARTS_SAY.perWreck}<small>{actsOf(f).map((a) => ACTS[a - 1]).join(", ")}{rankOf(f) === "fight" ? "" : `. ${PARTS_SAY.ranks[rankOf(f) as "hard" | "boss"]}`}</small></span></li>
        ))}
        {rows.map((r) => <li key={r.to}><To to={r.to} className="hb-from-stop"><Mark name={stopMark(bare(r.to))} size={30} /><b>{entryAt.get(r.to)?.title}</b></To><Chance p={r.p} /><span>{r.line}</span></li>)}
        {openSignals(id).map((s) => <li key={s}><To to={`u:${s}`} className="hb-from-stop"><Mark name="signal" size={30} /><b>{nameOf(s)}</b></To><i /><span>{PARTS_SAY.bySignal}</span></li>)}
      </ul>
      {starts === 0 && carriers.length === 0 && rows.length === 0 && openSignals(id).length === 0 && <p>{PARTS_SAY.signalOnly}</p>}
    </section>
  );
}

export function PartPage({ id }: { readonly id: string }) {
  const c = cards[id], ways: readonly (Way | null)[] = tongue.more(id) ? [null, "own", "metal"] : [null];
  if (c === undefined) return null;
  return (
    <article className="hb-page" data-kind="part">
      <header><h1>{nameOf(id)}</h1><p>{PARTS_SAY.rarity[c.rarity]}. {PARTS_SAY.family[c.family]}</p></header>
      <div className="hb-three">{ways.map((way) => <figure key={`${way}`}><Leaf id={id} way={way} w={262} linked /><figcaption>{PARTS_SAY.as[`${way}`]}</figcaption></figure>)}{ways.length === 1 && <p>{PARTS_SAY.same}</p>}</div>
      <div className="hb-two"><Sources id={id} /><OnHer id={id} /></div>
    </article>
  );
}
