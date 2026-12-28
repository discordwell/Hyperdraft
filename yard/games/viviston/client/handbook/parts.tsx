// Parts: all of them at a glance, sifted and put in order; and a page for each, with both ways it grows further beside it.

import type { ReactNode } from "react";
import { useContext, useMemo, useState } from "react";
import type { Shown, Way } from "../../rules/types.ts";
import { inField, among, atPort, onWreck, othersOn, partsOf, poolOf, reckon } from "../../wiki/odds.ts";
import type { Hers } from "../../wiki/hers.ts";
import type { Made, Step } from "../../wiki/odds.ts";
import { EXACT_PARTS } from "../../wiki/exact.ts";
import { formerNow } from "../../wiki/former.ts";
import { RULED_PARTS } from "../../wiki/rulings.ts";
import { ACTS, FIGHT_RULES, PART_IDS, RULE_LIST, carriersOf, entryAt, leadsTo, once, rankOf, rests, signalsWith, startsWith } from "../../wiki/pages.ts";
import { actsOf, book, nameOf, tongue } from "../../wiki/source.ts";
import { USUAL } from "../../wiki/usual.ts";
import { HERS_SAY, PARTS_SAY, words } from "../../wiki/words.ts";
import { makerOf } from "../../content/parts/peoples.ts";
import { PEOPLES } from "../whose.ts";
import { Craft } from "../craft.tsx";
import { Mark } from "../marks.tsx";
import { Grain } from "../card.tsx";
import { faceOf } from "../face.ts";
import { Steps } from "../steps/draw.tsx";
import { steps } from "../steps/play.ts";
import { Asked, Answers, Chance, Changed, FormerNow, HersNow, Leaf, OnNow, PartArt, Say, To, Weighs, bare, StopSign } from "./bits.tsx";

const { numbers, cards } = book;
const ALL = PART_IDS;
const shown = new Set(partsOf(book));
type From = keyof typeof PARTS_SAY.from;
const pools = { port: new Set(ACTS.flatMap((_, i) => [...atPort(book, i + 1).keys()])), graveyard: new Set(ACTS.flatMap((_, i) => poolOf(book, "graveyard", i + 1))), quiet: new Set(poolOf(book, "quiet")) };
/** Signals that hand it over and that anybody can meet. */
const openSignals = (id: string): string[] => signalsWith(id).filter((s) => book.signals[s]?.after === undefined);
/** Signals show parts of a family and a rarity; a few parts are never among them. */
const bySome = (id: string): boolean => (cards[id]?.family === "grown" || cards[id]?.family === "taken") && book.mayShow(id, "signal") && Object.values(book.signals).some((s) => s.after === undefined && s.choices.some((c) => c.gain.some((u) => u.v === "parts" && (u["family"] == null || u["family"] === cards[id]?.family) && (u["rarity"] == null || u["rarity"] === cards[id]?.rarity))));
/** A ship that has none of these of its own and whose wreck can show this one beside it: a ship of the people who made it, or of anybody, where it was the city's. It stands for all of them, in a plain fight. */
const wreckOf = (id: string): string | null => Object.keys(book.foes).find((f) => { const { made, stolen } = book.beside(f), who = makerOf(id); return rankOf(f) === "fight" && !carriersOf(id).includes(f) && (who === null ? stolen : made).includes(id); }) ?? null;
const sourcesOf = (id: string): From[] => [
  ...(cards[id]?.rarity === "burden" ? (["made"] as const) : []), ...(book.starter.includes(id) ? (["start"] as const) : []), ...(shown.has(id) && (carriersOf(id).length > 0 || wreckOf(id) !== null) ? (["wreck"] as const) : []), ...(["quiet", "port", "graveyard"] as const).filter((k) => pools[k].has(id)), ...(signalsWith(id).length > 0 || bySome(id) ? (["signal"] as const) : []),
];
/** The words of the fight that a part's own words use, as it comes or further. */
const speaks = once((): ReadonlyMap<string, ReadonlySet<string>> => new Map(ALL.map((id) => [id, new Set((tongue.more(id) ? ([null, "own", "metal"] as const) : [null]).flatMap((way) => leadsTo(tongue.card(id, way).text, `c:${id}`, true)))])));
const terms = once(() => [...FIGHT_RULES, ...RULE_LIST].filter((r) => ALL.some((id) => speaks().get(id)?.has(`t:${r.id}`))).sort((a, b) => a.name.localeCompare(b.name)));
const RARITIES = ["starter", "common", "uncommon", "rare", "burden"] as const;
const rank = (id: string): number => RARITIES.indexOf((cards[id]?.rarity ?? "common") as (typeof RARITIES)[number]);
const gripOf = (id: string): number => cards[id]?.grip ?? 0;
const placesOf = (id: string): number => cards[id]?.places ?? 1;
const [GRIPS, PLACES] = [gripOf, placesOf].map((of) => [...new Set(ALL.map(of))].sort((a, b) => a - b)) as [number[], number[]];

/** How likely each is seen in a run that goes the usual way: what "easiest to meet" goes by. */
let seen: ReadonlyMap<string, number> | null = null;
const easy = (id: string): number => {
  seen ??= new Map([...reckon(book, USUAL.map((a) => a.stops.flatMap((kind): Step[] => (kind === "boss" ? [] : [{ kind: kind as Made }]))), { held: 1, containers: numbers.start.containers })].map(([k, c]) => [k, c.seen.at(-1) ?? 0]));
  return seen.get(id) ?? (book.starter.includes(id) ? 2 : 0);
};

type Sort = keyof typeof PARTS_SAY.sorts;
type Sift = { /** Only what she has now. */ readonly hers: boolean; readonly from: From | null; readonly carrier: string | null; readonly rarity: string | null; readonly grip: number | null; readonly places: number | null; readonly says: string | null; readonly sort: Sort; readonly view: "faces" | "list" };
const OPEN: Sift = { hers: false, from: null, carrier: null, rarity: null, grip: null, places: null, says: null, sort: "rarity", view: "list" };
/** Kept while another page is open. */
let kept = OPEN;

const SORTS: Readonly<Record<Sort, (a: string, b: string) => number>> = {
  rarity: (a, b) => rank(a) - rank(b) || nameOf(a).localeCompare(nameOf(b)), name: (a, b) => nameOf(a).localeCompare(nameOf(b)),
  grip: (a, b) => gripOf(b) - gripOf(a) || rank(a) - rank(b), odds: (a, b) => easy(b) - easy(a),
};
const passes = (s: Sift, hers: Hers | null) => (id: string): boolean =>
  (!s.hers || hers === null || hers.parts.has(id)) && (s.from === null || sourcesOf(id).includes(s.from)) && (s.carrier === null || (book.foes[s.carrier]?.parts.includes(id) ?? false)) && (s.rarity === null || cards[id]?.rarity === s.rarity)
  && (s.grip === null || gripOf(id) === s.grip) && (s.places === null || placesOf(id) === s.places) && (s.says === null || (speaks().get(id)?.has(s.says) ?? false));

export function Pick<T extends string | number>({ title, of, at, set, face }: { readonly title: string; readonly of: readonly T[]; readonly at: T | null; readonly set: (to: T | null) => void; readonly face: (t: T) => ReactNode }) {
  return <fieldset><legend>{title}</legend>{of.map((t) => <button key={t} type="button" aria-pressed={at === t} onClick={() => set(at === t ? null : t)}>{face(t)}</button>)}</fieldset>;
}

/** Inside a run: only what she has now. */
export function OnlyHers({ on, set }: { readonly on: boolean; readonly set: (on: boolean) => void }) {
  return useContext(HersNow) === null ? null : <Pick title={HERS_SAY.title} of={["hers"] as const} at={on ? "hers" : null} set={(to) => set(to !== null)} face={() => HERS_SAY.only} />;
}

export function PartsShelf() {
  const [sift, setSift] = useState(kept), hers = useContext(HersNow);
  const set = (more: Partial<Sift>): void => { kept = { ...sift, ...more }; setSift(kept); };
  const list = useMemo(() => ALL.filter(passes(sift, hers)).sort(SORTS[sift.sort]), [sift, hers]);
  const sifted = list.length < ALL.length;
  return (
    <div className="hb-parts">
      <div className="hb-sift">
        <OnlyHers on={sift.hers} set={(on) => set({ hers: on })} />
        <Pick title={PARTS_SAY.filters.from} of={["start", "wreck", "quiet", "port", "graveyard", "signal", "made"] as const} at={sift.from} set={(from) => set({ from })} face={(f) => PARTS_SAY.from[f]} />
        <Pick title={PARTS_SAY.filters.rarity} of={RARITIES.filter((r) => r !== "burden" && ALL.some((id) => cards[id]?.rarity === r))} at={sift.rarity as (typeof RARITIES)[number] | null} set={(rarity) => set({ rarity })} face={(r) => <>{PARTS_SAY.rarity[r]}<Grain rarity={r} /></>} />
        <Pick title={PARTS_SAY.filters.grip} of={GRIPS} at={sift.grip} set={(grip) => set({ grip })} face={(n) => n} />
        <Pick title={PARTS_SAY.filters.places} of={PLACES} at={sift.places} set={(places) => set({ places })} face={(n) => n} />
        <label>{PARTS_SAY.filters.says}<select value={sift.says ?? ""} onChange={(e) => set({ says: e.currentTarget.value || null })}><option value="">{PARTS_SAY.anything}</option>{terms().map((t) => <option key={t.id} value={`t:${t.id}`}>{t.name}</option>)}</select></label>
        <label>{PARTS_SAY.carrier}<select value={sift.carrier ?? ""} onChange={(e) => set({ carrier: e.currentTarget.value || null })}><option value="">{PARTS_SAY.anyone}</option>{ACTS.map((a, i) => <optgroup key={a} label={a}>{Object.keys(book.foes).filter((f) => actsOf(f).includes(i + 1) && (book.foes[f]?.parts.length ?? 0) > 0).map((f) => <option key={f} value={f}>{nameOf(f)}</option>)}</optgroup>)}</select></label>
        <label>{PARTS_SAY.sort}<select value={sift.sort} onChange={(e) => set({ sort: e.currentTarget.value as Sort })}>{(Object.keys(PARTS_SAY.sorts) as Sort[]).map((k) => <option key={k} value={k}>{PARTS_SAY.sorts[k]}</option>)}</select></label>
        <fieldset className="hb-views">{(["list", "faces"] as const).map((v) => <button key={v} type="button" aria-pressed={sift.view === v} onClick={() => set({ view: v })}>{PARTS_SAY.views[v]}</button>)}</fieldset>
        <p>{PARTS_SAY.count(list.length, ALL.length)}{hers !== null && sift.hers && HERS_SAY.inAll(list.reduce((n, id) => n + (hers.parts.get(id)?.all ?? 0), 0))}{sifted && <button type="button" onClick={() => set({ ...OPEN, sort: sift.sort, view: sift.view })}>{PARTS_SAY.clear}</button>}</p>
      </div>
      {list.length === 0 ? <p className="hb-nothing">{PARTS_SAY.none}</p> : sift.view === "faces" ? <div className="hb-leaves">{list.map((id) => <To key={id} to={`c:${id}`} className="hb-lift"><Leaf id={id} w={172} foot={hers?.parts.has(id) ? <OnNow id={id} /> : startsWith(id) > 0 ? PARTS_SAY.has(startsWith(id)) : undefined} /></To>)}</div> : <Side list={list} />}
    </div>
  );
}

/** Every part a line: its grip and what it says as it comes and both ways further, one beside the other. */
function Side({ list }: { readonly list: readonly string[] }) {
  const hers = useContext(HersNow);
  return (
    <div className="hb-scroll"><table className="hb-side">
      <thead><tr><th /><th><small>{PARTS_SAY.filters.grip}</small>{PARTS_SAY.as.null}</th><th><Mark name="own" size={18} />{PARTS_SAY.as.own}</th><th><Mark name="metal" size={18} />{PARTS_SAY.as.metal}</th><th>{PARTS_SAY.source}</th></tr></thead>
      <tbody>{list.map((id) => (
        <tr key={id}>
          <th><To to={`c:${id}`} className="hb-row"><PartArt id={id} /><span><b>{nameOf(id)}</b><small><Grain rarity={cards[id]?.rarity ?? ""} /><OnNow id={id} />{startsWith(id) > 0 && !hers?.parts.has(id) && <span>{PARTS_SAY.has(startsWith(id))}</span>}</small></span></To></th>
          {([null, "own", "metal"] as const).map((way) => <td key={`${way}`}>{way === null || tongue.more(id) ? <span className="hb-way-line"><Weighs id={id} way={way} size={14} /><span><Changed id={id} way={way} /> <OnNow id={id} way={way} /></span>{way !== null && <Mark name={way} size={16} />}</span> : null}</td>)}
          <td className="hb-from">{rests(id) ? PARTS_SAY.restsShort : sourcesOf(id).map((s) => (s === "wreck" ? words.list(carriersOf(id).map(nameOf)) : PARTS_SAY.from[s])).join("; ")}</td>
        </tr>
      ))}</tbody>
    </table></div>
  );
}

// ---------------------------------------------------------------------------
// One part.

function Sources({ id }: { readonly id: string }) {
  const { port } = numbers, rarity = cards[id]?.rarity as Shown;
  const starts = startsWith(id);
  const carriers = shown.has(id) ? carriersOf(id).map((f) => ({ f, p: onWreck(book, f, rankOf(f)).get(id) ?? 0 })).sort((a, b) => (actsOf(a.f)[0] ?? 0) - (actsOf(b.f)[0] ?? 0) || b.p - a.p) : [];
  /** Graveyards of the later acts hold more, so an act without it does not count. */
  const grave = ACTS.findIndex((_, i) => poolOf(book, "graveyard", i + 1).includes(id)) + 1;
  const at = (kind: "graveyard" | "quiet", n: number): number | null => (pools[kind].has(id) ? ((kind === "graveyard" ? inField(book, grave) : among(book, poolOf(book, kind, grave), n)).get(id) ?? 0) : null);
  const rows: { readonly to: string; readonly p: number; readonly line: string }[] = [];
  const add = (to: string, p: number | null, line: string): void => { if (p !== null) rows.push({ to, p, line }); };
  const other = shown.has(id) ? wreckOf(id) : null, who = makerOf(id);
  add("t:wreck", other === null ? null : (othersOn(book, other, "fight").get(id) ?? 0), who === null ? PARTS_SAY.perStolen : PARTS_SAY.perOther(PEOPLES[who]));
  /** What a port can sell changes with the act: a line for each chance there is, with the acts it holds in. */
  const inPorts = new Map<number, string[]>();
  for (const [i, act] of ACTS.entries()) { const p = atPort(book, i + 1).get(id) ?? 0; if (p > 0) inPorts.set(p, [...(inPorts.get(p) ?? []), act]); }
  for (const [p, acts] of inPorts) add("t:port", p, PARTS_SAY.perPort(acts.length === ACTS.length ? null : acts, ...(port.part[rarity] ?? [0, 0]), port.grown.some((x) => x > 0) ? port.furthered : 0));
  add("t:graveyard", at("graveyard", numbers.graveyard.parts), PARTS_SAY.perGrave(numbers.graveyard.hands[rarity] ?? 0, grave > 1 ? (ACTS[grave - 1] ?? null) : null));
  add("t:quiet", at("quiet", numbers.rules.grown), PARTS_SAY.perGrow);
  return (
    <section className="hb-sources">
      <h2>{PARTS_SAY.source}</h2>
      {starts > 0 && <p><Say text={PARTS_SAY.start(starts)} own={`c:${id}`} /></p>}
      <ul>
        {carriers.map(({ f, p }) => (
          <li key={f}><To to={`e:${f}`} className="hb-from-foe"><Craft id={f} w={86} /><b>{nameOf(f)}</b></To><Chance p={p} /><span>{PARTS_SAY.perWreck}<small>{actsOf(f).map((a) => ACTS[a - 1]).join(", ")}{rankOf(f) === "fight" ? "" : `. ${PARTS_SAY.ranks[rankOf(f) as "hard" | "boss"]}`}</small></span></li>
        ))}
        {rows.map((r) => <li key={r.line}><To to={r.to} className="hb-from-stop"><StopSign kind={bare(r.to)} size={34} /><b>{entryAt(r.to)?.title}</b></To><Chance p={r.p} /><span>{r.line}</span></li>)}
        {openSignals(id).map((s) => <li key={s}><To to={`u:${s}`} className="hb-from-stop"><Mark name="signal" size={30} /><b>{entryAt(`u:${s}`)?.title}</b></To><i /><span>{PARTS_SAY.bySignal}</span></li>)}
        {bySome(id) && <li><To to="t:signal" className="hb-from-stop"><Mark name="signal" size={30} /><b>{entryAt("t:signal")?.title}</b></To><i /><span>{PARTS_SAY.bySome}</span></li>}
      </ul>
      {starts === 0 && carriers.length === 0 && rows.length === 0 && openSignals(id).length === 0 && !bySome(id) && <p>{rests(id) ? PARTS_SAY.rests : PARTS_SAY.signalOnly}</p>}
    </section>
  );
}

/** What its words leave open, answered: as it comes, and each way further. */
function Exactly({ id }: { readonly id: string }) {
  const x = EXACT_PARTS[id], r = RULED_PARTS[id], rows = ([["null", x?.as, r?.as], ["own", x?.own, r?.own], ["metal", x?.metal, r?.metal]] as const).filter(([, line, more]) => line !== undefined || more !== undefined);
  if (rows.length === 0) return null;
  return <section className="hb-exact"><h2>{PARTS_SAY.exact}</h2><dl>{rows.map(([way, line, more]) => <div key={way}><dt>{way === "null" ? PARTS_SAY.as.null : <><Mark name={way} size={18} />{faceOf({ id, way }).way ?? PARTS_SAY.as[way]}</>}</dt><dd><Answers line={line} more={more} own={`c:${id}`} /></dd></div>)}</dl></section>;
}

export function PartPage({ id }: { readonly id: string }) {
  const c = cards[id], ways: readonly (Way | null)[] = tongue.more(id) ? [null, "own", "metal"] : [null];
  const was = useContext(FormerNow) ? formerNow(id, new Date()) : null;
  if (c === undefined) return null;
  return (
    <article className="hb-page" data-kind="part">
      <header><h1>{nameOf(id)}</h1><p><OnNow id={id} />{c.rarity === "burden" ? PARTS_SAY.made : `${PARTS_SAY.rarity[c.rarity]}. ${PARTS_SAY.family[c.family]}`}</p>{was !== null && <p>{PARTS_SAY.former(was)}</p>}</header>
      <div className="hb-first"><div className="hb-three">{ways.map((way) => <figure key={`${way}`}><Leaf id={id} way={way} w={300} linked /><figcaption>{PARTS_SAY.as[`${way}`]}<OnNow id={id} way={way} /></figcaption><Steps frames={steps(id, way)} /></figure>)}{ways.length === 1 && <p>{PARTS_SAY.same}</p>}</div></div>
      <Exactly id={id} />
      <Asked of={`c:${id}`} inFight />
      {c.rarity !== "burden" && <Sources id={id} />}
    </article>
  );
}
