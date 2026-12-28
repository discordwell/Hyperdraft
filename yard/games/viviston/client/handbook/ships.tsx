// The Orders' ships: outlines to tell apart, and for each its health, what it does, what can be cut out of it, where it
// stands and how often.

import type { Difficulty, Rank } from "../../rules/types.ts";
import { onWreck, showsOf } from "../../wiki/odds.ts";
import { SIEGE } from "../../rules/siege.ts";
import { ACTS, entryAt, groupsWith, holdsBack, onHardOf, onlyWith, rankOf, sameSize } from "../../wiki/pages.ts";
import { actsOf, besideLast, book, calledBy, elsewhere, endOf, exactOf, hardSheetOf, nameOf, sheetOf } from "../../wiki/source.ts";
import { NEVER } from "../../wiki/shape.ts";
import type { Sheet } from "../../wiki/shape.ts";
import { standing } from "../../wiki/waters.ts";
import { CITY, SHIPS_SAY, STOPS_SAY, oneIn, percent, words } from "../../wiki/words.ts";
import { peopleOf } from "../peoples.ts";
import { Craft } from "../craft.tsx";
import { Mark } from "../marks.tsx";
import { ARM_IDS, Exactly } from "./people.tsx";
import { Shut } from "./stops.tsx";
import { Asked, CHARTS, Chance, Crew, Far, Leaf, PersonArt, Say, To, StopSign, useWaters } from "./bits.tsx";

const { foes, groups, numbers } = book;
const RANKS: readonly Rank[] = ["fight", "hard", "boss"];

/** Whether any grip can catch it. */
const holdable = (id: string): boolean => sheetOf(id).pull < NEVER;

/** What it fires, for the list; nothing of a ship that only begins to once something has happened. */
const firesOf = ({ fires, minds }: Sheet): string | null => (fires !== null ? SHIPS_SAY.fires(fires) : minds ? null : SHIPS_SAY.firesNot);

/** One rank of an act's ships. What holds the last way out shows neither name nor picture here. */
function InRank({ act, rank }: { readonly act: number; readonly rank: Rank }) {
  const ids = Object.keys(foes).filter((f) => rankOf(f) === rank && !besideLast(f) && (groupsWith(f).length > 0 || onlyWith(f).length > 0) && actsOf(f).includes(act));
  return (
    <div className="hb-rank" data-rank={rank}>
      <h3>{rank === "boss" ? endOf(act) : SHIPS_SAY.ranks[rank]}</h3>
      <div>{ids.map((f) => {
        const sheet = sheetOf(f, act), hard = onHardOf(f, act), fires = firesOf(hardSheetOf(f, act) ?? sheet), held = holdsBack(f), others = onlyWith(f);
        if (held === "all") return <To key={f} to={`e:${f}`} quiet className="hb-foe"><Mark name="gate" size={84} /><b>{entryAt(`e:${f}`)?.title}</b><span>{SHIPS_SAY.press}</span></To>;
        return <To key={f} to={`e:${f}`} quiet className="hb-foe"><Craft id={f} w={rank === "fight" ? 168 : 214} /><b>{nameOf(f)}</b><small>{SHIPS_SAY.size(sheet.hull, holdable(f) ? sheet.pull : null, sheet.wreck)}</small>{fires !== null && <small>{fires}</small>}<span>{sheet.rule}</span>{hard !== null && <span>{hard}</span>}{others.length > 0 && <i>{SHIPS_SAY.onlyWith(others.map(nameOf))}</i>}</To>;
      })}</div>
    </div>
  );
}

export function ShipsShelf() {
  return (
    <><p className="hb-lead"><Say text={SHIPS_SAY.onHard} /></p>{ACTS.map((name, i) => {
      const act = i + 1, ships = <div><InRank act={act} rank="fight" /><InRank act={act} rank="hard" />{act < ACTS.length && <InRank act={act} rank="boss" />}</div>;
      return (
        <section key={name} className="hb-fleet" data-act={act}>
          <h2>{name}</h2>
          {act < ACTS.length ? ships : <><Shut keep what={SHIPS_SAY.shipsOf(name)}>{ships}</Shut><div><InRank act={act} rank="boss" /></div></>}
        </section>
      );
    })}</>
  );
}

/** Everybody who is locked up in a named hard ship. */
const LOCKED = new Set(Object.keys(foes).filter((f) => rankOf(f) === "hard").flatMap((f) => foes[f]?.frees ?? [])).size;
const STEPS = words.list(SIEGE.map((x) => SHIPS_SAY.step(x.harder, x.lights)));

const BOTH: readonly Difficulty[] = ["hard", "regular"];
/** What it is and does: its numbers, its rule, and its turns from the first until they come round again. One that is otherwise on Hard has all of that twice. */
function Does({ id }: { readonly id: string }) {
  const sheet = sheetOf(id), hard = hardSheetOf(id), own = `e:${id}`, turns = holdsBack(id) === "turns";
  const say = (text: string) => <Say text={text} own={own} inFight />;
  const size = (it: Sheet) => <dl className="hb-stats">{([["hull", it.hull], ["pull", it.pull], ["wreck", it.wreck]] as const).map(([k, n]) => <div key={k}><dt><To to={k === "pull" ? "t:caught" : `t:${k}`}>{SHIPS_SAY[k]}</To></dt><dd>{k === "pull" && !holdable(id) ? SHIPS_SAY.never : n}</dd></div>)}</dl>;
  /** One size for both stands over all of it. */
  const one = hard === null || sameSize(sheet, hard);
  const told = (it: Sheet, on: readonly Difficulty[]) => <>
    {!one && size(it)}
    <p className="hb-does">{say(it.rule)}</p>
    {it.always.map((a) => <p key={a}>{say(a)}</p>)}
    {it.rounds.map((r, i) => (
      <div key={i} className="hb-round">
        {r.if !== null && <h3>{r.if}</h3>}
        <table className="hb-moves">
          <thead><tr><th>{SHIPS_SAY.when}</th>{on.map((d) => <th key={d}>{SHIPS_SAY[d]}</th>)}</tr></thead>
          <tbody>{r.moves.map((m) => <tr key={m.when}><th>{m.when}</th>{on.map((d) => <td key={d}>{say(m.words[d])}</td>)}</tr>)}</tbody>
        </table>
        <p className="hb-picks"><b>{SHIPS_SAY.picks}</b> {say(r.picks)}</p>
      </div>
    ))}
  </>;
  const all = <>
    {hard === null ? told(sheet, BOTH) : <><h2>{SHIPS_SAY.on.regular}</h2>{told(sheet, ["regular"])}<h2>{SHIPS_SAY.on.hard}</h2>{told(hard, ["hard"])}</>}
    {sheet.last && !besideLast(id) && <p><Say text={CITY.say(numbers.relights)} /></p>}
    {sheet.fires !== null && <p><Say text={SHIPS_SAY.siege[sheet.fires.how](STEPS)} />{hard === null && /\d+ (?:larger|harder)/.test(sheet.rule) && ` ${SHIPS_SAY.asOnHard}`}</p>}
    {elsewhere(id).length > 0 && <p>{SHIPS_SAY.elsewhere(elsewhere(id).map((a) => ({ ...a, act: ACTS[a.act - 1] ?? "" })))}</p>}
    <Exactly line={undefined} more={exactOf(id)} own={own} />
  </>;
  return (
    <section>
      {one && size(sheet)}
      {turns ? <Shut what={SHIPS_SAY.shut.turns}>{all}</Shut> : all}
    </section>
  );
}

/** All of the last ship stands behind one press, its name and its picture too. */
export function ShipPage({ id }: { readonly id: string }) {
  if (holdsBack(id) !== "all") return <WholeShip id={id} />;
  return <article className="hb-page" data-kind="foe"><header><h1>{entryAt(`e:${id}`)?.title}</h1></header><Shut what={SHIPS_SAY.shut.all}><WholeShip id={id} /></Shut></article>;
}

function WholeShip({ id }: { readonly id: string }) {
  const sheet = sheetOf(id), rank = rankOf(id), acts = actsOf(id), parts = foes[id]?.parts ?? [], mine = groupsWith(id);
  const last = sheet.last;
  const who = foes[id]?.frees, callers = calledBy(id);
  const waters = useWaters(acts);
  const chances = onWreck(book, id, rank);
  return (
    <article className="hb-page" data-kind="foe">
      <header className="hb-foe-head">
        <Craft id={id} w={560} />
        <div><span className="hb-on-chart"><StopSign kind={rank} size={46} /><small>{SHIPS_SAY.onChart}</small></span><h1>{nameOf(id)}</h1><p>{besideLast(id) ? SHIPS_SAY.besideLast : `${rank === "boss" ? SHIPS_SAY.across(endOf(acts[0] ?? 1)) : SHIPS_SAY.one[rank]}, ${acts.map((a) => ACTS[a - 1]).join(", ")}`}</p></div>
      </header>
      <Does id={id} />
      <Asked of={`e:${id}`} inFight />
      <section>
        <h2>{SHIPS_SAY.carries}</h2>
        <p>{last ? SHIPS_SAY.none : <Say text={SHIPS_SAY.shows(parts.length, showsOf(book, rank) - 1, SHIPS_SAY.makes[peopleOf(id) ?? "melk"], percent(numbers.stolen))} />}</p>
        {!last && <div className="hb-leaves hb-carried">{parts.map((p) => <span key={p}><To to={`c:${p}`} className="hb-lift"><Leaf id={p} w={158} /></To><Chance p={chances.get(p) ?? 0} /></span>)}</div>}
      </section>
      <div className="hb-two">
        {!last && <section>
          <h2>{SHIPS_SAY.stands}</h2>
          {callers.length > 0 && <p>{mine.length === 0 && `${SHIPS_SAY.called} `}{SHIPS_SAY.calls} {callers.map((f, i) => <span key={f}>{i > 0 && ", "}<To to={`e:${f}`} className="hb-word">{nameOf(f)}</To></span>)}.</p>}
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
          {mine.length > 0 && <small className="hb-made">{STOPS_SAY.made(CHARTS)}</small>}
        </section>}
        {(rank === "hard" || (rank === "boss" && !last)) && <section>
          <h2>{SHIPS_SAY.holds}</h2>
          <p><Say text={rank === "boss" ? SHIPS_SAY.bossHolds : who === undefined ? SHIPS_SAY.stranger : SHIPS_SAY.pool(LOCKED)} /></p>
          {who !== undefined && <Shut what={SHIPS_SAY.who}><To to={`r:${who}`} className="hb-from-stop"><PersonArt id={who} size={64} /><b>{nameOf(who)}</b></To></Shut>}
          {rank === "boss" && <><h2>{SHIPS_SAY.pays}</h2><p><Say text={SHIPS_SAY.arm(ARM_IDS.filter((a) => acts.includes(book.arms[a]?.boss ?? 0)).length)} /></p></>}
        </section>}
      </div>
    </article>
  );
}
