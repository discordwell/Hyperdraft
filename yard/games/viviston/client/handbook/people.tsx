// People and arms: who can come aboard, what they do there, where they are met and how likely.

import { actsOf, entryAt, signalsWith } from "../../wiki/pages.ts";
import { peopleOf } from "../../wiki/odds.ts";
import { ACT_NAMES, book, nameOf, habitsOf, tongue, wasOf } from "../../wiki/source.ts";
import { PEOPLE_SAY, STOPS_SAY, oneIn } from "../../wiki/words.ts";
import { Mark } from "../marks.tsx";
import { Chance, OnHer, PersonArt, Say, To, stopMark } from "./bits.tsx";
import { Plate } from "./plates.tsx";

const { numbers, people, arms } = book;
export const ARM_IDS = Object.keys(arms).filter((id) => id !== "plain");
const open = (id: string): boolean => entryAt.get(`r:${id}`)?.later === false;

export const ArmArt = ({ id }: { readonly id: string }) => <span className="hb-art"><Plate id={id} looks={arms[id]?.looks ?? "arm"} metal={false} /></span>;

export function PeopleShelf() {
  const ids = Object.keys(people).filter(open).sort((a, b) => nameOf(a).localeCompare(nameOf(b)));
  return (
    <>
      <p className="hb-lead"><Say text={PEOPLE_SAY.aboard} /></p>
      <div className="hb-people">{ids.map((id) => <To key={id} to={`r:${id}`} quiet className="hb-person"><PersonArt id={id} size={92} /><span><b>{nameOf(id)}</b><span>{tongue.personWords(id)}</span></span></To>)}</div>
      <h2>{PEOPLE_SAY.arms}</h2>
      <p className="hb-lead"><Say text={PEOPLE_SAY.armsLine(Math.min(3, ARM_IDS.length))} /></p>
      <div className="hb-people">{ARM_IDS.map((id) => <To key={id} to={`a:${id}`} quiet className="hb-person"><ArmArt id={id} /><span><b>{nameOf(id)}</b><span>{tongue.personWords(id)}</span></span></To>)}</div>
    </>
  );
}

export function PersonPage({ id }: { readonly id: string }) {
  const n = peopleOf(book).length, plain = people[id]?.tier === "plain", was = wasOf(id);
  const from = signalsWith(id).filter((s) => book.signals[s]?.after === undefined);
  const rows = [
    { to: "t:hard", p: 1 / n, line: PEOPLE_SAY.at.hard },
    { to: "t:lifeboat", p: Math.min(1, numbers.lifeboat / n), line: PEOPLE_SAY.at.lifeboat(numbers.lifeboat) },
    { to: "t:port", p: Math.min(1, numbers.port.deals.person / n), line: PEOPLE_SAY.at.port(...numbers.port.person) },
  ];
  return (
    <article className="hb-page" data-kind="person">
      <header className="hb-face-head"><PersonArt id={id} size={230} /><div><h1>{nameOf(id)}</h1>{was !== null && <p>{was.charAt(0).toUpperCase() + was.slice(1)}.</p>}<p className="hb-does"><Say text={tongue.personWords(id)} own={`r:${id}`} /></p>{habitsOf(id).map((h) => <p key={h}>{h}</p>)}<p><Say text={PEOPLE_SAY.aboard} /></p></div></header>
      <div className="hb-two"><section className="hb-sources">
        <h2>{PEOPLE_SAY.meet}</h2>
        {plain ? <>
          <p>{PEOPLE_SAY.plain(n)} {PEOPLE_SAY.chances}</p>
          <ul>{rows.map((r) => <li key={r.to}><To to={r.to} className="hb-from-stop"><Mark name={stopMark(r.to.slice(2))} size={30} /><b>{entryAt.get(r.to)?.title}</b></To><b className="hb-odd">{oneIn(r.p)}</b><span>{r.line}</span></li>)}</ul>
        </> : <>
          <p>{PEOPLE_SAY.signal}</p>
          <ul>{from.map((s) => <li key={s}><To to={`u:${s}`} className="hb-from-stop"><Mark name="signal" size={30} /><b>{nameOf(s)}</b></To><i /><span>{STOPS_SAY.acts((book.signals[s]?.acts ?? [1, 2, 3]).map((a) => ACT_NAMES[a - 1] ?? ""))}</span></li>)}</ul>
        </>}
      </section><OnHer of={id} maybe={{ is: "person", id }} /></div>
    </article>
  );
}

export function ArmPage({ id }: { readonly id: string }) {
  const bosses = Object.keys(book.foes).filter((f) => Object.values(book.groups).some((g) => g.rank === "boss" && g.foes.includes(f) && g.act < numbers.acts)).sort((a, b) => (actsOf(a)[0] ?? 0) - (actsOf(b)[0] ?? 0));
  return (
    <article className="hb-page" data-kind="arm">
      <header className="hb-face-head"><ArmArt id={id} /><div><h1>{nameOf(id)}</h1><p className="hb-does"><Say text={tongue.personWords(id)} own={`a:${id}`} /></p><p><Say text={PEOPLE_SAY.armHand} /></p></div></header>
      <div className="hb-two"><section className="hb-sources">
        <h2>{PEOPLE_SAY.meetArm}</h2>
        <p><Say text={PEOPLE_SAY.armsLine(Math.min(3, ARM_IDS.length))} /> {PEOPLE_SAY.armOnce}</p>
        <ul>{Array.from({ length: numbers.acts - 1 }, (_, i) => <li key={i}><To to="t:boss" className="hb-from-stop"><Mark name="her" size={30} /><b>{ACT_NAMES[i]}</b></To><Chance p={Math.min(3, Math.max(0, ARM_IDS.length - 3 * i)) / ARM_IDS.length} /><span>{PEOPLE_SAY.armShown}: {bosses.filter((f) => actsOf(f).includes(i + 1)).map(nameOf).join(", ")}</span></li>)}</ul>
      </section><OnHer of={id} maybe={{ is: "arm", kind: id }} /></div>
    </article>
  );
}
