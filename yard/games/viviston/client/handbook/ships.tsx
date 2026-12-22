// The Orders' ships: outlines to tell apart, and for each its health, what it does, what can be cut out of it, where it
// stands and how often.

import type { Rank } from "../../rules/types.ts";
import { among, peopleOf, showsOf } from "../../wiki/odds.ts";
import { ACTS, actsOf, groupsWith, rankOf } from "../../wiki/pages.ts";
import { book, nameOf, sheetOf } from "../../wiki/source.ts";
import { standing } from "../../wiki/waters.ts";
import { SHIPS_SAY, STOPS_SAY, oneIn } from "../../wiki/words.ts";
import { Mark } from "../marks.tsx";
import { ARM_IDS } from "./people.tsx";
import { Shut } from "./stops.tsx";
import { CHARTS, Chance, Crew, Far, FoeArt, Leaf, Say, To, useWaters } from "./bits.tsx";

const { foes, groups, numbers } = book;
const RANKS: readonly Rank[] = ["fight", "hard", "boss"];

export function ShipsShelf() {
  return (
    <>{ACTS.map((name, i) => (
      <section key={name} className="hb-fleet" data-act={i + 1}>
        <h2>{name}</h2>
        <div>{RANKS.map((rank) => (
          <div key={rank} className="hb-rank" data-rank={rank}>
            <h3>{SHIPS_SAY.ranks[rank]}</h3>
            <div>{Object.keys(foes).filter((f) => rankOf(f) === rank && actsOf(f).includes(i + 1)).map((f) => {
              const sheet = sheetOf(f);
              return <To key={f} to={`e:${f}`} quiet className="hb-foe"><FoeArt id={f} w={rank === "fight" ? 168 : 214} /><b>{nameOf(f)}</b><small>{sheet.health.hard}<Mark name="blood" size={13} /></small><span>{sheet.looks ?? sheet.moves.map((m) => m.words.hard).join(". ")}</span></To>;
            })}</div>
          </div>
        ))}</div>
      </section>
    ))}</>
  );
}

export function ShipPage({ id }: { readonly id: string }) {
  const sheet = sheetOf(id), rank = rankOf(id), acts = actsOf(id), parts = foes[id]?.parts ?? [], mine = groupsWith(id);
  const last = rank === "boss" && acts.includes(numbers.acts);
  const waters = useWaters(acts);
  const chances = among(book, parts, showsOf(book, rank));
  return (
    <article className="hb-page" data-kind="foe">
      <header className="hb-foe-head">
        <FoeArt id={id} w={560} />
        <div><h1>{nameOf(id)}</h1><p>{SHIPS_SAY.one[rank]}, {acts.map((a) => ACTS[a - 1]).join(", ")}</p>{sheet.looks !== null && <p><Say text={sheet.looks} own={`e:${id}`} /></p>}</div>
      </header>
      <section>
        <table className="hb-moves">
          <thead><tr><th>{SHIPS_SAY.move}</th><th>{SHIPS_SAY.when}</th><th>{SHIPS_SAY.hard}</th><th>{SHIPS_SAY.regular}</th></tr></thead>
          <tbody>
            <tr><th>{SHIPS_SAY.health}</th><td /><td><b>{sheet.health.hard}</b></td><td><b>{sheet.health.regular}</b></td></tr>
            {sheet.moves.map((m) => <tr key={m.name}><th>{m.name}</th><td>{m.when}</td><td><Say text={m.words.hard} /></td><td><Say text={m.words.regular} /></td></tr>)}
          </tbody>
        </table>
        <p className="hb-picks"><b>{SHIPS_SAY.picks}</b> <Say text={sheet.picks} /></p>
        {sheet.always.map((a) => <p key={a}><Say text={a} own={`e:${id}`} /></p>)}
        {sheet.shut.length > 0 && <Shut says={SHIPS_SAY.shut}>{sheet.shut.map((a) => <p key={a}>{a}</p>)}</Shut>}
      </section>
      <section>
        <h2>{SHIPS_SAY.carries}</h2>
        <p>{last ? SHIPS_SAY.none : <Say text={SHIPS_SAY.shows(showsOf(book, rank))} />}</p>
        {!last && <div className="hb-leaves hb-carried">{parts.map((p) => <span key={p}><To to={`c:${p}`} className="hb-lift"><Leaf id={p} w={158} /></To><Chance p={chances.get(p) ?? 0} /></span>)}</div>}
      </section>
      <div className="hb-two">
        <section>
          <h2>{SHIPS_SAY.stands}</h2>
          <ul className="hb-stands">{mine.map((g) => {
            const act = groups[g]?.act ?? 1, on = waters[acts.indexOf(act)] ?? [], s = standing(on, rank, g);
            return (
              <li key={g}>
                <Crew group={g} />
                <span>{on.length < 12 ? STOPS_SAY.drawing : SHIPS_SAY.often(oneIn(s.share), ACTS[act - 1] ?? "")}{groups[g]?.soft === true && <small>{SHIPS_SAY.soft}</small>}</span>
                {rank !== "boss" && on.length >= 12 && <Far days={s.days} label={SHIPS_SAY.far} />}
              </li>
            );
          })}</ul>
          <small className="hb-made">{STOPS_SAY.made(CHARTS)}</small>
        </section>
        {rank === "hard" && <section><h2>{SHIPS_SAY.holds}</h2><p><Say text={SHIPS_SAY.pool(peopleOf(book).length)} /></p></section>}
        {rank === "boss" && !last && <section><h2>{SHIPS_SAY.pays}</h2><p><Say text={SHIPS_SAY.arm(ARM_IDS.length)} /></p></section>}
      </div>
    </article>
  );
}
