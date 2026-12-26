// People and arms: who can come aboard, what they do there, where they are met and how likely.

import { useContext, useState } from "react";
import { EXACT_ARMS, EXACT_PEOPLE } from "../../wiki/exact.ts";
import { cellOf, entryAt, rankOf, signalsWith } from "../../wiki/pages.ts";
import { costless } from "../../rules/stock.ts";
import { type Made, peopleOf, strangersOn } from "../../wiki/odds.ts";
import { actsOf, ACT_NAMES, book, nameOf, tongue, wasOf } from "../../wiki/source.ts";
import { ARMS_SHOWN, HERS_SAY, PEOPLE_SAY, STOPS_SAY, TIP_SAY, WHICH_HAND, oneIn } from "../../wiki/words.ts";
import { Craft } from "../craft.tsx";
import { Figure, Mark } from "../marks.tsx";
import { Steps } from "../steps/draw.tsx";
import { steps } from "../steps/play.ts";
import { RULED_ARMS, RULED_PEOPLE } from "../../wiki/rulings.ts";
import { AboardNow, Answers, Asked, ArmPic, Chance, HersNow, PersonArt, Say, To, StopSign } from "./bits.tsx";
import { OnlyHers } from "./parts.tsx";
import { Shut } from "./stops.tsx";

const { numbers, people, arms } = book;
export const ARM_IDS = Object.keys(arms).filter((id) => id !== "plain");
/** Named hard ships an act has to deal from. */
const hardIn = (act: number): number => Object.values(book.groups).filter((g) => g.act === act && g.rank === "hard").length;
/** The act whose boss leaves this kind of arm, and every kind that boss has. */
const bossOf = (id: string): number => arms[id]?.boss ?? 1;
const kindsOf = (act: number): readonly string[] => ARM_IDS.filter((a) => bossOf(a) === act);
const BOSSES: readonly number[] = [...new Set(ARM_IDS.map(bossOf))].sort();
const armsOf = (act: number): string => PEOPLE_SAY.armsOf(ACT_NAMES[act - 1] ?? "", kindsOf(act).map(nameOf), ARMS_SHOWN);
/** Whether its words speak of the hand in it: then it matters which one that is. */
const forOne = (id: string): boolean => /\bhand in it\b/.test(tongue.personWords(id));
const open = (id: string): boolean => entryAt(`r:${id}`)?.later === false;

export const ArmArt = ({ id }: { readonly id: string }) => <span className="hb-art"><ArmPic id={id} size={82} /></span>;

/** What they give, and what they ask for it. */
function Lines({ id, linked = false }: { readonly id: string; readonly linked?: boolean }) {
  const gives = tongue.personGives(id), asks = tongue.personAsks(id), say = (text: string) => (linked ? <Say text={text} own={`r:${id}`} inFight /> : text);
  return <span className="hb-gives"><span>{say(gives)}</span>{asks !== null && <span className="hb-asks"><i>{PEOPLE_SAY.asks}</i> {say(asks.charAt(0).toLowerCase() + asks.slice(1))}</span>}</span>;
}
/** The rule behind the words, where they leave a question. */
export const Exactly = ({ line, more, own }: { readonly line: string | undefined; readonly more: readonly string[] | undefined; readonly own: string }) => (line === undefined && (more ?? []).length === 0 ? null : <section className="hb-exact"><h2>{PEOPLE_SAY.exact}</h2><Answers line={line} more={more} own={own} /></section>);

/** Whether only hers are shown: kept while another page is open. */
let kept = false;

export function PeopleShelf() {
  const [only, setOnly] = useState(kept), hers = useContext(HersNow), sifted = only && hers !== null;
  const ids = Object.keys(people).filter((id) => hers?.people.has(id) || (!sifted && open(id))).sort((a, b) => nameOf(a).localeCompare(nameOf(b))), kinds = BOSSES.flatMap(kindsOf).filter((id) => !sifted || hers.arms.has(id));
  return (
    <>
      {hers !== null && <div className="hb-sift"><OnlyHers on={only} set={(on) => { kept = on; setOnly(on); }} /></div>}
      <p className="hb-lead"><Say text={PEOPLE_SAY.aboard} /></p>
      <div className="hb-people">{ids.map((id) => <To key={id} to={`r:${id}`} quiet className="hb-person"><PersonArt id={id} size={124} /><span><b>{nameOf(id)}<AboardNow id={id} /></b><Lines id={id} /></span></To>)}</div>
      {ids.length === 0 && <p>{HERS_SAY.nobody}</p>}
      <h2>{PEOPLE_SAY.arms}</h2>
      <p className="hb-lead"><Say text={[...BOSSES.map(armsOf), PEOPLE_SAY.armChoice].join(" ")} /></p>
      <div className="hb-people">{kinds.map((id) => <To key={id} to={`a:${id}`} quiet className="hb-person"><ArmArt id={id} /><span><b>{nameOf(id)}<AboardNow id={id} /></b><span>{tongue.personWords(id)}</span></span></To>)}</div>
      {kinds.length === 0 && <p>{HERS_SAY.noArm}</p>}
    </>
  );
}

export function PersonPage({ id }: { readonly id: string }) {
  const n = peopleOf(book).length, plain = people[id]?.tier === "plain", free = costless(book, id), was = wasOf(id);
  /** The chance to meet this one at the first such stop of the first act they can be met in. */
  const acts = people[id]?.acts, at = (kind: Made): number => strangersOn(book, [{ act: acts?.[0] ?? 1, kind, group: null, grow: 0 }], { held: 1, containers: 0 }, () => 1).get(id)?.seen[0] ?? 0;
  const cell = cellOf(id);
  const [from, after] = [false, true].map((later) => signalsWith(id).filter((s) => (book.signals[s]?.after !== undefined) === later)) as [string[], string[]];
  const signalRows = (of: readonly string[]) => <ul>{of.map((s) => <li key={s}><To to={`u:${s}`} className="hb-from-stop"><Mark name="signal" size={30} /><b>{entryAt(`u:${s}`)?.title}</b></To><i /><span>{STOPS_SAY.acts((book.signals[s]?.acts ?? [1, 2, 3]).map((a) => ACT_NAMES[a - 1] ?? ""))}</span></li>)}</ul>;
  const rows = [
    { to: "t:lifeboat", p: at("lifeboat"), line: PEOPLE_SAY.at.lifeboat(numbers.lifeboat) },
    { to: "t:port", p: at("port"), line: PEOPLE_SAY.at.port(...numbers.port.person) },
  ];
  return (
    <article className="hb-page" data-kind="person">
      <header className="hb-face-head"><Figure id={id} w="100%" h="100%" /><div><h1>{nameOf(id)}</h1><AboardNow id={id} />{was !== null && <p>{was.charAt(0).toUpperCase() + was.slice(1)}.</p>}<p className="hb-does"><Lines id={id} linked /></p><Steps frames={steps(`q${id}`, null)} /><p><Say text={PEOPLE_SAY.aboard} /></p></div></header>
      <div className="hb-two"><section className="hb-sources">
        <h2>{PEOPLE_SAY.meet}</h2>
        {plain ? <>
          <p>{PEOPLE_SAY.plain(n, free)} {acts !== undefined && `${PEOPLE_SAY.acts(acts.map((a) => ACT_NAMES[a - 1] ?? ""))} `}{PEOPLE_SAY.chances}</p>
          <ul>{rows.map((r) => <li key={r.to}><To to={r.to} className="hb-from-stop"><StopSign kind={r.to.slice(2)} size={34} /><b>{entryAt(r.to)?.title}</b></To><b className="hb-odd">{oneIn(r.p)}</b><span>{r.line}</span></li>)}</ul>
          {from.length + after.length > 0 && <><p>{PEOPLE_SAY.signalToo}</p>{from.length > 0 && signalRows(from)}{after.length > 0 && <Shut what={STOPS_SAY.shut.after}>{signalRows(after)}</Shut>}</>}
        </> : cell !== undefined ? <>
          <p><Say text={rankOf(cell) === "boss" ? PEOPLE_SAY.lockedBoss(ACT_NAMES[(actsOf(cell)[0] ?? 1) - 1] ?? "") : PEOPLE_SAY.locked(hardIn(actsOf(cell)[0] ?? 1), ACT_NAMES[(actsOf(cell)[0] ?? 1) - 1] ?? "")} /></p>
          <Shut what={PEOPLE_SAY.which}><To to={`e:${cell}`} className="hb-from-foe"><Craft id={cell} w={150} /><b>{nameOf(cell)}</b></To></Shut>
        </> : <>
          <p>{PEOPLE_SAY.signal}</p>
          {signalRows(from)}
          {after.length > 0 && <Shut what={STOPS_SAY.shut.after}>{signalRows(after)}</Shut>}
        </>}
        <Exactly line={EXACT_PEOPLE[id]} more={RULED_PEOPLE[id]} own={`r:${id}`} />
        <Asked of={`r:${id}`} inFight />
      </section></div>
    </article>
  );
}

export function ArmPage({ id }: { readonly id: string }) {
  const bosses = Object.keys(book.foes).filter((f) => Object.values(book.groups).some((g) => g.rank === "boss" && g.foes.includes(f) && g.act < numbers.acts)).sort((a, b) => (actsOf(a)[0] ?? 0) - (actsOf(b)[0] ?? 0));
  return (
    <article className="hb-page" data-kind="arm">
      <header className="hb-face-head"><ArmArt id={id} /><div><h1>{nameOf(id)}</h1><AboardNow id={id} /><p><Say text={TIP_SAY.arm} own={`a:${id}`} inFight /></p><p className="hb-does"><Say text={tongue.personWords(id)} own={`a:${id}`} inFight /></p>{forOne(id) && <p><Say text={WHICH_HAND} own={`a:${id}`} inFight /></p>}</div></header>
      <div className="hb-two"><section className="hb-sources">
        <h2>{PEOPLE_SAY.meetArm}</h2>
        <p><Say text={`${armsOf(bossOf(id))} ${PEOPLE_SAY.armOne} ${PEOPLE_SAY.armOnce}`} own={`a:${id}`} /></p>
        <ul><li><To to="t:boss" className="hb-from-stop"><Mark name="her" size={30} /><b>{ACT_NAMES[bossOf(id) - 1]}</b></To><Chance p={Math.min(1, ARMS_SHOWN / kindsOf(bossOf(id)).length)} /><span>{PEOPLE_SAY.armShown}: {bosses.filter((f) => actsOf(f).includes(bossOf(id))).map(nameOf).join(", ")}</span></li></ul>
        <Exactly line={EXACT_ARMS[id]} more={RULED_ARMS[id]} own={`a:${id}`} />
        <Asked of={`a:${id}`} inFight />
      </section></div>
    </article>
  );
}
