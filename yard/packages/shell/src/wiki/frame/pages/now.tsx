// What stands on the page the player was on, gathered to be read: each foe with what it is about to do, the hand, what is
// laid, what lies in the piles, and each sign that is there with its line. One press from the lit page, for whoever would rather read than point.
//
// It is made of what is lit there and of the entries, and a game writes nothing for it. A thing says of itself what the page
// says of it now; where it says nothing, its entry does.

import type { ReactNode } from "react";
import { useMemo } from "react";
import type { AnyEntry, Turn } from "../../../../../wiki/src/entries.ts";
import type { LitThing } from "../../lit-thing.ts";
import { CardBox, Gl, Head, Pic, Plain, To, TurnSigns, useListWide, useShut } from "../bits.tsx";
import type { Wiki } from "../made.ts";
import { cap, headOf, lineOf, once, picOf } from "../made.ts";
import { fewTurns, nowSaid } from "../Peek.tsx";
import type { LitPage } from "../state.ts";
import { pageOfLit, useFrame } from "../state.ts";
import { readingOrder } from "../Table.tsx";

/** One entry on the page, and all that leads to it there. */
export type Row = { readonly to: string; readonly way?: string; readonly things: readonly LitThing[]; /** So many cards of one kind and one level lie there. */ readonly n?: number; readonly tier?: number };
export type FoeRow = Row & {
  /** What one reads beside it: its health, as the page has it. */
  readonly worn: string | null;
  /** What it does now and next, as far as anybody knows. */
  readonly turns: readonly Turn[];
  /** What hangs on it. */
  readonly on: readonly Row[];
  /** So many of a kind stand there alike. */
  readonly n: number;
};
export type CardRow = { readonly id: string; readonly tier: number; readonly n: number };
export type Gathered = { readonly foes: readonly FoeRow[]; /** Those one can play, or in no fight all there are. */ readonly cards: readonly CardRow[]; readonly laid: readonly Row[]; /** What stands under a head of the page's own, and what lies in its piles. */ readonly heads: readonly { readonly name: string; readonly rows: readonly Row[] }[]; readonly rest: readonly Row[] };

/** The pair of numbers it wears, of how much or down to what: a foe's health as its plate has it. Others may stand before it, of what the foe means to do or of a Block. */
const healthBy = (t: Pick<LitThing, "wears">): string | null => /[+−-]?\d+\s*[/→]\s*[+−-]?\d+/.exec(t.wears)?.[0].replace(/\s*([/→])\s*/, " $1 ") ?? null;
/**
 * The number it wears, or a pair of them: "+3", "35 / 35". What says more in words is no number. Regression (2026-12-24): of
 * one's own plate, "6 47 / 64", it was the first, and the list said "You 6" over "Health 47 of 64".
 */
export function wornBy(t: Pick<LitThing, "wears">, name: string): string | null {
  const bare = t.wears.split(name).join(" ");
  return /\p{L}/u.test(bare) ? null : (healthBy({ wears: bare }) ?? /[+−-]?\d+/.exec(bare)?.[0] ?? null);
}

/** As many rows as there are entries among them, and ways of one, in the order they are lit. */
const rowsOf = (things: readonly LitThing[]): readonly Row[] =>
  once(things.map(pageOfLit)).map((page) => {
    const its = things.filter((t) => pageOfLit(t) === page), { to, way } = its[0]!;
    return { to, ...(way === undefined ? {} : { way }), things: its };
  });

/** The heads the page has of its own, in the order they come, each with what is lit under it and then what lies there undrawn. */
function headsOf(w: Wiki, headed: readonly LitThing[], piles: LitPage["piles"] = []): Gathered["heads"] {
  const heads = new Map<string, Map<string, Row>>();
  const put = (name: string, to: string, tier: number, thing?: LitThing): void => {
    const rows = heads.get(name) ?? new Map<string, Row>(), key = `${to} ${tier}`, was = rows.get(key);
    heads.set(name, rows.set(key, { to, tier, things: [...(was?.things ?? []), ...(thing === undefined ? [] : [thing])], n: (was?.n ?? 0) + 1 }));
  };
  for (const t of headed) put(t.under!, t.to, tierOf(t), t);
  for (const p of piles) for (const x of p.things) if (w.at.has(x.to)) put(p.name, x.to, x.tier ?? 0);
  return [...heads].map(([name, rows]) => ({ name, rows: [...rows.values()] }));
}

const tierOf = (t: LitThing): number => t.face?.tier ?? (t.face?.upgraded === true ? 1 : 0);

export function gathered(w: Wiki, lit: LitPage, hard: boolean): Gathered {
  const foes = lit.things.filter((t) => t.to.startsWith("e:")), whose = new Set(foes.flatMap((t) => t.who ?? []));
  const headed = lit.things.filter((t) => t.under !== undefined && !foes.includes(t) && !(t.who !== undefined && whose.has(t.who)));
  const cards = lit.things.filter((t) => t.to.startsWith("c:") && !headed.includes(t));
  // A figure and a plate that stands apart from it are one foe.
  const each = once(foes.map((t, i) => t.who ?? `#${i}`)).map((who): FoeRow => {
    const its = foes.filter((t, i) => (t.who ?? `#${i}`) === who), { to } = its[0]!, x = w.at.get(to);
    const few = x?.kind === "e" ? fewTurns(w, x.it, hard, lit.fight, its[0]!.who === undefined ? null : lit.over(who)) : null;
    return {
      to, things: its, n: 1,
      worn: its.map(healthBy).find((worn) => worn !== null) ?? null,
      turns: few?.now === true ? few.turns.slice(0, 2) : [],
      on: rowsOf(lit.things.filter((t) => t.who === who && t.meant !== true && !t.to.startsWith("e:"))),
    };
  });
  const alike = new Map<string, FoeRow>();
  for (const f of each) {
    const key = JSON.stringify([f.to, f.worn, f.turns, f.on.map((r) => [r.to, wornBy(r.things[0]!, "")])]), was = alike.get(key);
    alike.set(key, was === undefined ? f : { ...was, n: was.n + 1 });
  }
  const held = lit.fight === null ? cards : cards.filter((t) => t.zone === "hand");
  const hand = new Map<string, CardRow>();
  for (const t of held) {
    const key = `${t.to} ${tierOf(t)}`;
    hand.set(key, { id: t.to.slice(2), tier: tierOf(t), n: (hand.get(key)?.n ?? 0) + 1 });
  }
  return {
    foes: [...alike.values()],
    cards: [...hand.values()],
    laid: rowsOf(cards.filter((t) => !held.includes(t))),
    heads: headsOf(w, headed, lit.piles),
    rest: rowsOf(lit.things.filter((t) => !/^[ec]:/.test(t.to) && !headed.includes(t) && t.meant !== true && (t.who === undefined || !whose.has(t.who)))),
  };
}

const WHEN = ["Now", "Next"] as const;

/** A card as it is called on that level. */
const nameAt = (x: AnyEntry, tier: number): string => (x.kind !== "c" || tier === 0 ? x.it.name : (x.it.tiers[tier]?.name ?? `${x.it.name}+`));

/** What a row says: what the page says of the thing now, where all that leads to its entry there says the same. */
function saidOf(x: AnyEntry, { things, tier = 0 }: Row): { readonly name: string; readonly worn: string | null; readonly line: string } {
  const [one] = things, name = cap(nameAt(x, tier));
  if (one === undefined || things.some((t) => t.title !== one.title || t.says !== one.says)) return { name, worn: null, line: lineOf(x, tier) };
  const title = one.title || name;
  return { name: title, worn: /\d/.test(title) ? null : wornBy(one, title), line: nowSaid(one, title)?.split("\n")[0] ?? lineOf(x) };
}

function RowOf(props: { readonly row: Row; readonly small?: boolean }) {
  const { w, form } = useFrame(), shut = useShut();
  const { to, n = 1 } = props.row, x = w.at.get(to);
  if (x === undefined) return null;
  const hidden = shut(x) !== null, { name, worn, line } = saidOf(x, props.row), size = props.small === true ? 26 : form === "desk" ? 48 : 40, pic = picOf(w, to);
  return (
    <div className={props.small === true ? "wk-relic wk-hangs" : "wk-relic"} data-wk-to={pageOfLit(props.row)} role="link" tabIndex={0} {...(hidden ? { "data-wk-opens": "" } : {})}>
      {pic === null ? <Gl name={undefined} size={size} /> : <Pic pic={pic} w={size} h={size} />}
      <div>
        <b>
          {name}
          {worn !== null && <i>{worn}</i>}
          {n > 1 && <i>×{n}</i>}
        </b>
        {!hidden && (
          <p>
            <Plain text={line} />
          </p>
        )}
      </div>
    </div>
  );
}

const Part = (props: { readonly name: string | null; readonly n?: number; readonly children: ReactNode }) => (
  <section>
    {props.name !== null && (
      <h2>
        <span>{props.name}</span>
        {props.n !== undefined && <em>{props.n}</em>}
      </h2>
    )}
    {props.children}
  </section>
);

type HeadOf = Gathered["heads"][number];

/** Something under that head is drawn on the page: what one sees there is read before what only lies in a pile. */
const drawnThere = (h: HeadOf): boolean => h.rows.some((r) => r.things.length > 0);

const partOf = (h: HeadOf) => (
  <Part key={h.name} name={h.name} n={h.rows.reduce((n, r) => n + r.n!, 0)}>
    <div className="wk-rg">
      {h.rows.map((r) => (
        <RowOf key={`${r.to} ${r.tier}`} row={r} />
      ))}
    </div>
  </Part>
);

export function NowPage(props: { readonly lit: LitPage }) {
  const { w, hard, form } = useFrame(), shut = useShut();
  const { lit } = props, wide = useListWide();
  const { foes, cards, laid, heads, rest } = useMemo(() => {
    // In the order one reads them there.
    const order = readingOrder(lit.stands()), gone = lit.things.flatMap((_, i) => (order.includes(i) ? [] : [i]));
    return gathered(w, { ...lit, things: [...order, ...gone].map((i) => lit.things[i]!) }, hard);
  }, [w, lit, hard]);
  const fight = lit.fight === null ? null : (w.fights.get(lit.fight.id) ?? null);
  const pic = form === "desk" ? 132 : form === "tall" ? 92 : 76;
  const alone = foes.length + cards.length + laid.length + heads.length === 0;
  return (
    <div className="wk-nowpage">
      <Head name={fight?.name ?? "On the page"}>{lit.fight !== null && <p>Turn {lit.fight.turn}</p>}</Head>
      {alone && rest.length === 0 && <p className="wk-big">Nothing here has a page of its own.</p>}
      {foes.length > 0 && (
        <div className="wk-nfs">
          {foes.map((f, i) => {
            const x = w.at.get(f.to);
            if (x === undefined) return null;
            const hidden = shut(x) !== null;
            return (
              <div key={i} className="wk-nf">
                <To to={f.to} opens={hidden}>
                  <Pic pic={f.to} w={pic} h={pic} />
                </To>
                <div>
                  <To to={f.to} className="wk-nf-name" opens={hidden}>
                    <b>
                      <Plain text={hidden ? f.things[0]!.title : x.it.name} />
                      {f.n > 1 && <i> ×{f.n}</i>}
                    </b>
                    {f.worn !== null && <span>{f.worn}</span>}
                  </To>
                  {f.turns.length === 0 && !hidden && (
                    <p>
                      <Plain text={lineOf(x)} />
                    </p>
                  )}
                  {f.turns.length > 0 && (
                    <ol className="wk-few">
                      {f.turns.map((t, n) => (
                        <li key={n} {...(n === 0 ? { className: "wk-now" } : {})}>
                          <em>{WHEN[n]}</em>
                          <span className="wk-signs">
                            <TurnSigns turn={t} at />
                          </span>
                        </li>
                      ))}
                    </ol>
                  )}
                  {f.on.map((r) => (
                    <RowOf key={pageOfLit(r)} row={r} small />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
      {cards.length > 0 && (
        <Part name={lit.fight === null ? headOf(w, "cards") : "Your hand"} n={cards.reduce((n, c) => n + c.n, 0)}>
          <div className="wk-cg">
            {cards.map((c) => (
              <div key={`${c.id} ${c.tier}`} className="wk-many">
                <CardBox id={c.id} tier={c.tier} at="list" wide={wide} />
                {c.n > 1 && <b>×{c.n}</b>}
              </div>
            ))}
          </div>
        </Part>
      )}
      {laid.length > 0 && (
        <Part name="In play">
          <div className="wk-rg">
            {laid.map((r) => (
              <RowOf key={pageOfLit(r)} row={r} />
            ))}
          </div>
        </Part>
      )}
      {heads.filter(drawnThere).map(partOf)}
      {rest.length > 0 && (
        <Part name={alone ? null : "Also here"}>
          <div className="wk-rg">
            {rest.map((r) => (
              <RowOf key={pageOfLit(r)} row={r} />
            ))}
          </div>
        </Part>
      )}
      {heads.filter((h) => !drawnThere(h)).map(partOf)}
    </div>
  );
}
