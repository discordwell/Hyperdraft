// The cards: all of them by what they are about, cut down by what one looks for, as found or as they become; one of them
// with its upgrade beside it, what goes with it and how likely one sees it; and up to four held beside each other.
//
// The owner's Mac, 2026-12-24, of the design the owner had seen: "a card beside its upgrade, with what goes with it and the
// odds of seeing it".

import type { ReactNode } from "react";
import type { CardEntry } from "../../../../../wiki/src/entries.ts";
import { cardsWith, find } from "../../../../../wiki/src/find.ts";
import { CARD_W, CardBox, Chance, Copy, Exact, Friends, Head, Plain, Rar, SmallAsks, To, WordList, cls, rarityName, useListWide } from "../bits.tsx";
import type { Wiki } from "../made.ts";
import { cap, entry, headOf, once, rarer, sideOf, untold } from "../made.ts";
import type { Filter, Reading, Sort } from "../state.ts";
import { NO_FILTER, SORTS, reading, useFrame, useReading } from "../state.ts";
import { Sign as FrameSign } from "../../signs.tsx";
import type { WikiForm } from "../../room.ts";

const COUNT = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"] as const;
const count = (n: number): string => COUNT[n] ?? String(n);

/** What an address says of the list of cards (`/cards?group=heat&both=1`), as the reader's choices. */
export function filterOf(query: URLSearchParams): Partial<Reading> | null {
  const got = Object.keys(NO_FILTER).filter((k) => query.has(k));
  if (got.length === 0 && !query.has("both")) return null;
  return { filter: { ...NO_FILTER, ...Object.fromEntries(got.map((k) => [k, query.get(k)!])) }, ...(query.has("both") ? { side: "both" as const } : {}) };
}

const saidCost = (t: CardEntry["tiers"][number] | undefined): string | undefined => (t?.worth === undefined ? t?.cost : String(t.worth));
/** What a card costs, as the list is cut down and sorted by it: the number where its cost is written in signs or words. */
export const costOf = (c: CardEntry, up: boolean): string => (up ? saidCost(c.tiers[1]) : undefined) ?? saidCost(c.tiers[0]) ?? "";
/** Costs as they are counted, what is no number after them. */
const cheaper = (a: string, b: string): number => (Number.isNaN(Number(a || "x")) ? 99 : Number(a)) - (Number.isNaN(Number(b || "x")) ? 99 : Number(b)) || a.localeCompare(b);

/** The cards that are all of what is asked for. */
export function passing(w: Wiki, f: Filter, up: boolean): readonly CardEntry[] {
  const hits = f.q === "" ? null : new Set(find(w.index(), f.q)?.hits.filter((h) => h.doc.section === "cards").map((h) => h.doc.to));
  const having = f.word === "" ? null : new Set(cardsWith(w.e, f.word).map((c) => c.id));
  return w.e.cards.filter(
    (c) =>
      (f.group === "" || c.group === f.group) && (f.cost === "" || costOf(c, up) === f.cost) && (f.rarity === "" || c.rarity === f.rarity) && (f.does === "" || c.does?.includes(f.does) === true) && (f.kind === "" || c.kind === f.kind) && (having === null || having.has(c.id)) && (hits === null || hits.has(`c:${c.id}`)),
  );
}

const byName = (a: CardEntry, b: CardEntry): number => a.name.localeCompare(b.name);
const ORDER: Readonly<Record<Sort, (up: boolean) => (a: CardEntry, b: CardEntry) => number>> = {
  group: (up) => (a, b) => rarer(a.rarity) - rarer(b.rarity) || cheaper(costOf(a, up), costOf(b, up)) || byName(a, b),
  cost: (up) => (a, b) => cheaper(costOf(a, up), costOf(b, up)) || byName(a, b),
  rarity: () => (a, b) => rarer(a.rarity) - rarer(b.rarity) || byName(a, b),
  name: () => byName,
};

function Chip(props: { readonly on: keyof Filter; readonly is: string; readonly title?: string; readonly children: ReactNode }) {
  const { filter } = useReading();
  const lit = filter[props.on] === props.is;
  return (
    <button type="button" className="wk-chip" aria-pressed={lit} {...(props.title === undefined ? {} : { title: props.title })} onClick={() => reading.set({ filter: { ...filter, [props.on]: lit ? "" : props.is } })}>
      {props.children}
    </button>
  );
}

const SIDES = [["found", "As found"], ["up", null], ["both", "Side by side"]] as const;

export function CardsPage() {
  const { w } = useFrame();
  const { filter, side, sort } = useReading();
  const all = w.e.cards, up = side === "up";
  const by: Sort = sort ?? (w.e.groups.length > 0 ? "group" : "rarity");
  const xs = passing(w, filter, up), wide = useListWide(side === "both");
  const groups = w.e.groups.filter((g) => all.some((c) => c.group === g.id));
  const costs = once(all.map((c) => costOf(c, up))).filter((c) => c !== "").sort(cheaper);
  const rarities = once(all.map((c) => c.rarity ?? "")).filter((r) => r !== "" && all.filter((c) => c.rarity === r).length > 4).sort((a, b) => rarer(a) - rarer(b));
  const does = once(all.flatMap((c) => c.does ?? []));
  const kinds = does.length > 0 ? [] : once(all.map((c) => c.kind)).filter((k) => k !== "");
  const one = (c: CardEntry) =>
    side === "both" ? (
      <div key={c.id} className="wk-pairbox">
        <CardBox id={c.id} at="list" wide={wide} />
        {c.tiers.length > 1 && <CardBox id={c.id} at="list" wide={wide} tier={1} hold />}
      </div>
    ) : (
      <CardBox key={c.id} id={c.id} at="list" wide={wide} tier={up ? 1 : 0} hold />
    );
  const cut = Object.values(filter).some((v) => v !== "");
  const loose = xs.filter((c) => !groups.some((g) => g.id === c.group));
  return (
    <div className="wk-cards">
      <Head name={headOf(w, "cards")}>
        {all.some((c) => c.tiers.length > 1) && (
          <div className="wk-switch" role="group" aria-label="Which side">
            {SIDES.map(([id, name]) => (
              <button key={id} type="button" className="wk-sw" aria-pressed={side === id} onClick={() => reading.set({ side: id })}>
                {name ?? w.e.say.upgraded ?? "Upgraded"}
              </button>
            ))}
          </div>
        )}
        <label className="wk-sorter">
          Sort{" "}
          <select value={by} onChange={(e) => reading.set({ sort: e.currentTarget.value as Sort })}>
            {(Object.keys(SORTS) as Sort[]).filter((s) => s !== "group" || groups.length > 0).map((s) => (
              <option key={s} value={s}>
                {SORTS[s]}
              </option>
            ))}
          </select>
        </label>
      </Head>
      <div className="wk-filters">
        <div className="wk-ways">
          {groups.map((g) => (
            <Chip key={g.id} on="group" is={g.id} title={g.line}>
              {g.chip ?? g.name}
            </Chip>
          ))}
        </div>
        <div className="wk-more">
          {costs.length > 1 && (
            <span className="wk-fg">
              <i>Costs</i>
              {costs.map((c) => (
                <Chip key={c} on="cost" is={c}>
                  <Plain text={c} />
                </Chip>
              ))}
            </span>
          )}
          {rarities.length > 1 && (
            <span className="wk-fg">
              {rarities.map((r) => (
                <Chip key={r} on="rarity" is={r}>
                  <Rar id={r} />
                  {rarityName(w.e.say, r)}
                </Chip>
              ))}
            </span>
          )}
          {(does.length > 0 || kinds.length > 1) && (
            <span className="wk-fg">
              {does.map((d) => (
                <Chip key={d} on="does" is={d}>
                  {cap(d)}
                </Chip>
              ))}
              {kinds.map((k) => (
                <Chip key={k} on="kind" is={k}>
                  {k}
                </Chip>
              ))}
            </span>
          )}
        </div>
      </div>
      <div className={cls(side === "both" && "wk-both")}>
        {cut && (
          <p className="wk-count">
            <b>{xs.length}</b> of {all.length}
            {filter.word !== "" && ` with ${cap(entry(w, "t", filter.word)?.name ?? filter.word)}`}
            {filter.q !== "" && ` with “${filter.q}”`}
            <button type="button" className="wk-word" onClick={() => reading.set({ filter: NO_FILTER })}>
              Show all
            </button>
          </p>
        )}
        {xs.length === 0 && <p className="wk-none">No card is all of that at once. Take one of the filters off.</p>}
        {by === "group" ? (
          [...groups.map((g) => ({ id: g.id, name: g.name, line: g.line, cards: xs.filter((c) => c.group === g.id) })), { id: "", name: "The others", line: "", cards: loose }]
            .filter((g) => g.cards.length > 0)
            .map((g) => (
              <section key={g.id} className="wk-grp">
                <h2>
                  {g.name}
                  <small>{g.line}</small>
                  <em>{g.cards.length}</em>
                </h2>
                <div className="wk-cg">{[...g.cards].sort(ORDER.group(up)).map(one)}</div>
              </section>
            ))
        ) : (
          <div className="wk-cg wk-grp">{[...xs].sort(ORDER[by](up)).map(one)}</div>
        )}
      </div>
    </div>
  );
}

/** From so many faces on a card's page on a phone has its words under them: beside four they had a column of 40 px (seen 2026-12-24). */
const UNDER_FROM = 3;
/** The sign between two of its faces, and the least width a face is read at, on a phone lying and one held upright. */
const BETWEEN = 36, FACE_LEAST = 140, ARROW = 26;
/** How wide the card on its own page stands, so that its upgrade beside it and its words have room. */
function pageWide(leaf: number, form: WikiForm, many: number): number {
  const most = CARD_W[form].page;
  // Upright its words stand under it, and it has the whole width with what it becomes; from three on two stand in a row, the first row's sign alone wanting.
  if (form === "tall") return Math.floor(Math.min(most, (leaf - ARROW * (Math.min(many, UNDER_FROM) - 1)) / Math.min(many, 2)));
  if (form === "phone" && many >= UNDER_FROM) return Math.min(most, Math.max(FACE_LEAST, Math.floor((leaf - (many - 1) * BETWEEN) / many)));
  return Math.round(Math.max(form === "phone" ? 150 : 180, Math.min(most, (leaf * (many > 2 ? 0.62 : 0.52)) / Math.max(2, many) - 20)));
}

export function CardPage(props: { readonly id: string; readonly ask: string | null }) {
  const { w, draw, leaf, form } = useFrame();
  const c = w.e.cards.find((x) => x.id === props.id);
  if (c === undefined) return null;
  const tiers = Math.max(1, Math.min(draw.tiers(c.id) || c.tiers.length, c.tiers.length)), wide = pageWide(leaf, form, tiers);
  const g = c.group === undefined ? undefined : w.groups.get(c.group);
  const { say } = w.e;
  return (
    <div className="wk-one">
      <div className={cls("wk-onetop", form !== "desk" && tiers >= UNDER_FROM && "wk-below")}>
        <div className="wk-lc">
          <div className="wk-pair">
            {Array.from({ length: tiers }, (_, i) => (
              <div key={i} className="wk-tier">
                {i > 0 && (
                  <i className="wk-arrow">
                    <FrameSign name="plus" size={26} />
                  </i>
                )}
                <CardBox id={c.id} at="page" wide={wide} tier={i} still hold={i === 0} />
              </div>
            ))}
          </div>
          {draw.Placed !== undefined && (
            <div className="wk-placed">
              <draw.Placed card={c.id} />
            </div>
          )}
        </div>
        <div className="wk-side">
          <h1>{c.name}</h1>
          <p className="wk-sort">
            {g !== undefined && <To to={`/cards?group=${g.id}`}>{g.name}</To>}
            {c.rarity !== undefined && (
              <span>
                <Rar id={c.rarity} />
                {c.starts !== undefined ? `You start with ${count(c.starts)}` : rarityName(say, c.rarity)}
              </span>
            )}
            {c.price !== undefined && (
              <span>
                {c.price} {say.money ?? "gold"} in a shop
              </span>
            )}
            <Copy />
          </p>
          <WordList ids={c.words} />
          <Chance seen={c.seen} />
        </div>
      </div>
      <div className="wk-under">
        <Friends rows={c.goes} />
        <div className="wk-cols">
          <SmallAsks on={`c:${c.id}`} asked={props.ask} />
          <Exact lines={c.exact} />
        </div>
        {c.from !== undefined && <p className="wk-from">{c.from}</p>}
      </div>
    </div>
  );
}

/** The cards held, at the foot of the page, while one goes on looking. */
export function Tray() {
  const { w, form } = useFrame();
  const { held } = useReading();
  return (
    <div className="wk-tray">
      <div className="wk-held">
        {held.map((id) => (
          <span key={id} className="wk-hc">
            <CardBox id={id} at="tray" />
            <button type="button" className="wk-x" aria-label={`Let go of ${w.at.get(`c:${id}`)?.it.name ?? "it"}`} onClick={() => reading.hold(id)}>
              <FrameSign name="x" size={16} />
            </button>
          </span>
        ))}
      </div>
      <div className="wk-tb">
        {held.length > 1 ? (
          <To to={sideOf(held)} className="wk-btn">
            Side by side
          </To>
        ) : (
          form === "desk" && <p>Hold another beside it.</p>
        )}
        <button type="button" className="wk-word" onClick={() => reading.set({ held: [] })}>
          Let go
        </button>
      </div>
    </div>
  );
}

export function SidePage(props: { readonly cards: readonly string[] }) {
  const { w, reached } = useFrame();
  const { say } = w.e;
  const cards = props.cards.flatMap((id) => w.e.cards.find((c) => c.id === id) ?? []).filter((c) => !untold(w.at.get(`c:${c.id}`), reached));
  return (
    <div>
      <Head name="Side by side">
        <Copy />
      </Head>
      <div className="wk-sbs">
        {cards.map((c) => (
          <div key={c.id}>
            {c.tiers.map((_, i) => (
              <CardBox key={i} id={c.id} at="pair" tier={i} />
            ))}
            <p>
              {c.rarity !== undefined && (
                <>
                  <Rar id={c.rarity} />
                  {rarityName(say, c.rarity)}
                </>
              )}
              {c.price !== undefined && `, ${c.price} ${say.money ?? "gold"}`}
              {c.seen?.[0] !== undefined && (
                <>
                  <br />
                  Seen by the end of Act 1: <b>{Math.round(c.seen[0] * 100)}%</b>
                </>
              )}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
