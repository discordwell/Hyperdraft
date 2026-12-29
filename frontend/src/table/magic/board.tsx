/**
 * A match of Magic on two mats that meet in the middle of the table; the game that uses it lays them on a table of its own.
 * A side's lands stand at its back in one row. How all of it looks is its dress (`dress.tsx`).
 * In a fight the attackers come to the middle and blockers stand before them, each pair tied together, and every one that
 * will fall, what gets through and both lives after it are shown before anybody agrees to it.
 */
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ComponentType, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { say as hear } from '../audio';
import { Here, type Play } from '../here';
import type { Beat, Move, Step, Who } from '../types';
import { aboutOf, type BoardProps, type FaceProps } from '../module';
import { useSeasoned } from '../seasoned';
import { Arrow, CardBack, Controls, Hand, MoveButton, Painting, Pile, Place, Skull, Stat, Thing, unpack, useArrival, usePlay, Words, type Preview } from '../kit';
import { changeAt, diesByDefault, fatesOf, goesHome } from '../kit/compare';
import { Tick } from '../kit/icons';
import { still } from '../kit/motion';
import { standsBeside } from './beside';
import { Blows, standsIn } from './Blows';
import { InAir, clockOf, isLast, metIn, useAir, useEnded, useFallen, useFlying, useForetold } from './clock';
import { Face as Printed, useFlat, useLarge } from './face';
import { fit } from './fit';
import { useGift } from './gift';
import type { Point } from '../kit/drift';
import { Rises, useRises } from './rises';
import { boundFor, goesOn, goingsOf, takesOver, useHeldUp, useStepsAside, type Going } from './held';
import { covers, keeps } from './kept';
import { Known, knownBy } from './known';
import { Undone, comesToNothing } from './countered';
import { plain, type Dress } from './dress';
import { Less, useRefuses, withLaid } from './lay';
import { Loose } from './loose';
import { Cost, Pip, frameOf, landColour, withSigns } from './mana';
import { begun, giftOf, unsaid } from './rules';
import { ranks, standAside, type Row, type Spot } from './ranks';
import { Crosses, Gone, Rip, crossesTo } from './rip';
import { answerSays, asking, awayIn, countersSay, layingSays, lifeSays, partOf, pastBy, throughSays } from './says';
import { OneCard, SignOf, Signs } from './signs';
import { idle } from './tells';
import { Under } from './under';
import type { Hit } from './strikes';
import { athome, buriedIn, cardAt, COLOURS, drawn, fightOf, has, lastTold, outOfIt, spent, SPENT, waits, weighed, type Card, type Colour, type Combat, type Item, type MagicBoard, type Lane, type Side } from './shape';

const other = (who: Who): Who => (who === 'you' ? 'foe' : 'you');
const Worn = createContext<Dress>(plain);
const useFace = () => useContext(Worn).Face ?? Printed;

// ------------------------------------------------------------------------------------------------ what will come of it

const TOLD = /\.(life|power|toughness|damage)$|\.counters\./;
/** While you are asked, what will stand once what waits has happened: their spell, if you let it; what the creatures you
 * have pointed out so far are chosen for. The same skulls and numbers as for a move of your own, which goes before it. */
function useSoon(): Play<MagicBoard> {
  const play = usePlay<MagicBoard>();
  const { table, board, marked, game } = play, { look, moves } = table;
  const [soon, setSoon] = useState<{ from: MagicBoard; preview: Preview } | null>(null);
  const move = !table.yours ? null : marked ?? moves.find((m) => !m.why_not && (board.stack.length ? m.kind === 'pass' : !!board.ask?.picked.length && m.kind === 'choose' && !m.targets.length)) ?? null;
  useEffect(() => {
    if (!move) return;
    let live = true;
    void look(move).then((then) => {
      if (!live || !then.ok) return;
      const fates = fatesOf(board, then.board, game.dies ?? diesByDefault), same = then.board.turn === board.turn;
      setSoon({ from: board, preview: {
        move, board: then.board, sure: then.sure, fate: (id) => fates.get(id) ?? null,
        change: (path) => {
          const fate = fates.get(path.split('.')[0]);
          return same && TOLD.test(path) && fate?.kind !== 'dies' && !goesHome(fate) ? changeAt(board, then.board, path) : null;
        },
      } });
    });
    return () => {
      live = false;
    };
    // `look` answers the same until the next step.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [board, move?.id]);
  return !play.preview && move && soon?.from === board && soon.preview.move.id === move.id ? { ...play, preview: soon.preview } : play;
}

/** Pointed out, or already chosen while the next is asked for. */
function useChosen(id: string): boolean {
  const { marked, board, laid } = usePlay<MagicBoard>();
  return !!marked?.targets.includes(id) || !!board.ask?.picked.includes(id) || (laid.has(id) && !board.ask?.lay?.again);
}
const Chosen = () => <span className="t-chosen" data-say="Chosen. Press it again to take it back."><Tick /></span>;

/** Of the cards of the hand, one that is to be thrown away. */
const Picked = ({ id }: { id: string }) => (useChosen(id) ? <Chosen /> : null);

// ------------------------------------------------------------------------------------------------ what stands on the table

/** On what holds a painting: it is no blank sheet when it is made anew. */
function useCovered(art: string | null) {
  const body = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const img = body.current?.querySelector<HTMLImageElement>(':scope > img.t-painting');
    return img && art ? covers(img, art) : undefined;
  }, [art]);
  return body;
}

/** A creature: its painting, its name, its words, and power and toughness as they are now. */
function Creature({ id, ghost = false, doom, maybe, mark, same }: { id: string; ghost?: boolean; doom?: boolean; maybe?: boolean; mark?: ReactNode; same?: boolean }) {
  const play = usePlay<MagicBoard>(), { board, preview, table } = play;
  const down = useFallen().has(id), card = cardAt(play, id, ghost), chosen = useChosen(id), fate = ghost ? null : preview?.fate(id), away = awayIn(preview?.board as MagicBoard | undefined, id, fate), falls = !down && (doom || (fate?.kind === 'dies' && !away)), met = down || falls ? null : metIn(table, id);
  const crosses = crossesTo(fate);
  const hurt = ((preview?.board as MagicBoard | undefined)?.cards[id]?.damage ?? 0) - (card?.damage ?? 0);
  const worn = board.you.others.concat(board.foe.others).filter((o) => board.cards[o]?.on === id);
  const [p, t] = card?.base ?? [], art = card ? drawn(card.art) : null, body = useCovered(art), rises = useRises(id), is = rises?.was ?? card, late = rises?.late; // one of a row that rises has its new numbers as it is reached
  const fresh = waits(ghost && preview ? (preview.board as MagicBoard) : board, id);
  const more = (now: number | undefined, printed: number | undefined) => (now === undefined || printed === undefined || now === printed ? undefined : now > printed ? 'up' : 'down');
  const counters = card?.counters?.['+1/+1'], pays = !ghost && spent(board, preview?.board as MagicBoard | undefined, id);
  return (
    <Thing
      {...useLarge()} id={id} ghost={ghost} className="mx-unit" data-frame={frameOf(card)} data-tapped={card?.tapped || pays ? '' : undefined}
      data-sick={fresh ? '' : undefined} data-same={same ? '' : undefined} data-doom={falls ? '' : undefined} data-away={away ? '' : undefined} data-crosses={crosses ?? undefined} data-down={down ? '' : undefined} data-chosen={chosen ? '' : undefined} data-gift={useGift(id) ? '' : undefined} style={{ '--worn': worn.length } as CSSProperties}
    >
      {worn.length > 0 && <span className="mx-worn">{worn.map((o) => <Attached key={o} id={o} />)}</span>}
      <Under of={id} />
      <span ref={body} className="mx-unit-in">
        <Painting art={art} width={250} focus="50% 28%" />
        <b className="mx-name" style={lengthOf(card?.name)}>{card?.name}</b>
        <Signs card={is} waits={fresh} />
        {(card?.power !== undefined || (ghost && has(card, 'Creature'))) && (
          <span className="mx-pt">
            <span data-way={more(is?.power, p)}>{ghost ? card?.power ?? '?' : <Stat of={`${id}.power`} label="Power" floats={false} late={late} />}</span><i>/</i><span data-way={more(is?.toughness, t)}>{ghost ? card?.toughness ?? '?' : <Stat of={`${id}.toughness`} label="Toughness" floats={false} late={late} />}</span>
          </span>
        )}
        {!!counters && <span className="mx-counters" data-say={countersSay(card!)}><Stat of={`${id}.counters.+1/+1`} /></span>}
        {!!card?.damage && <span className="mx-damage" data-say="Damage it has taken. When the turn ends it is whole again."><Stat of={`${id}.damage`} good="down" floats={false} /></span>}
        {hurt > 0 && !falls && <span className="mx-damage mx-hurt" data-say={`It takes ${hurt} damage and lives.`}>−{hurt}</span>}
      </span>
      {falls ? <Rip /> : away ? <Gone says={away} /> : met !== null && <Rip after={met} />}
      {crosses && <Crosses to={crosses} />}
      {maybe && !play.asked.spots.has(`thing:${id}`) /* nothing lies on one that is asked about */ && <span className="mx-skull" role="img" aria-label="It may die" data-say="It may die: that depends on what is still to be chosen."><Skull />?</span>}
      {pays && !falls && <span className="mx-spent" data-say={SPENT}><Pip of="T" /></span>}
      {chosen && <Chosen />}
      <Less id={id} />
      {mark}
    </Thing>
  );
}

/** By these a name is as large as there is room for all of it, and for its longest word on one line. */
const lengthOf = (name = '') => ({ '--chars': name.length || 1, '--word': Math.max(1, ...name.split(' ').map((w) => w.length)) }) as CSSProperties;

/** An aura or a weapon on a creature: a tab over its top edge. */
function Attached({ id }: { id: string }) {
  const card = usePlay<MagicBoard>().card(id);
  return <Thing id={id} className="mx-tab" data-frame={frameOf(card)}><Painting art={card ? drawn(card.art) : null} width={70} /></Thing>;
}

/** An artifact or an enchantment that stands by itself. */
function Standing({ id, ghost }: { id: string; ghost: boolean }) {
  const { board, card: find, preview } = usePlay<MagicBoard>(), card = find(id), chosen = useChosen(id), fate = ghost ? null : preview?.fate(id), away = awayIn(preview?.board as MagicBoard | undefined, id, fate), falls = fate?.kind === 'dies' && !away, crosses = crossesTo(fate), art = card ? drawn(card.art) : null, body = useCovered(art);
  return (
    <Thing id={id} ghost={ghost} {...useLarge()} className="mx-other" data-crosses={crosses ?? undefined} data-gift={useGift(id) ? '' : undefined} data-doom={falls ? '' : undefined} data-away={away ? '' : undefined} data-frame={frameOf(card)} data-tapped={card?.tapped ? '' : undefined} data-chosen={chosen ? '' : undefined}>
      <Under of={id} />
      <span ref={body} className="mx-unit-in"><Painting art={art} width={250} /><b className="mx-name" style={lengthOf(card?.name)}>{card?.name}</b><Signs waits={waits(ghost && preview ? (preview.board as MagicBoard) : board, id)} />
        {card?.power !== undefined && <span className="mx-pt mx-once" data-say="Its power and toughness while it is a creature.">{card.power}<i>/</i>{card.toughness}</span>}</span>
      {falls && <Rip />}
      {away && <Gone says={away} />}
      {crosses && <Crosses to={crosses} />}
      {chosen && <Chosen />}
    </Thing>
  );
}

/** A side's lands, those of a kind together. */
function Horizon({ who }: { who: Who }) {
  const { Land, Empty } = useContext(Worn);
  const { zone, card, preview } = usePlay<MagicBoard>(), large = useLarge();
  const lands = zone(`${who}.lands`);
  const kind = (id: string) => COLOURS.indexOf(landColour(card(id)?.name) ?? 'G');
  const sorted = lands.map((l, i) => ({ ...l, i })).sort((a, b) => kind(a.id) - kind(b.id) || a.i - b.i);
  const seen: Record<string, number> = {};
  return (
    <div className="mx-horizon" data-who={who} data-panes="" style={{ '--n': Math.max(1, lands.length) } as CSSProperties}>
      {sorted.map((l) => {
        const c = card(l.id);
        const nth = (seen[c?.name ?? ''] = (seen[c?.name ?? ''] ?? -1) + 1);
        const then = preview && (preview.board as MagicBoard).cards[l.id];
        const pays = !!then && !l.ghost && !!then.tapped && !c?.tapped;
        return (
          <Thing
            key={l.id} {...large} id={l.id} ghost={l.ghost} className="mx-land" data-tapped={c?.tapped ? '' : undefined} data-pays={pays ? '' : undefined}
          >
            <Land card={c} colour={landColour(c?.name)} nth={nth} tapped={!!c?.tapped} pays={pays} />
          </Thing>
        );
      })}
      <Loose who={who} />
      {Empty && <Empty lands={lands.length} />}
    </div>
  );
}

/** Mana that can still be had: every colour the untapped lands make, and how much in all. */
function Mana({ who }: { who: Who }) {
  const { board, preview } = usePlay<MagicBoard>();
  const mana = board[who].mana;
  const next = preview?.board as MagicBoard | undefined, later = !!next && next.active !== board.active; // it goes on into the next turn, in which all lands stand up: no price of this card
  const then = later ? undefined : next?.[who].mana, colours = COLOURS.filter((c) => (then ?? mana)[c]); // the colours of as much as stands there: what a land that is held will give, and none that is spent by then
  if (!board[who].lands.length && !then?.total) return null; // before the first land there is none to count
  return (
    <div className="mx-mana" aria-label={`${mana.total} mana`} title="Mana still to be had">
      {later ? <span className="t-stat">{mana.total}</span> : <Stat of={`${who}.mana.total`} floats={false} />}
      {colours.map((c) => <Pip key={c} of={c} />)}
    </div>
  );
}

/** A player: life, large, and what the fight on the table will leave of it. */
function Player({ who, name, fight }: { who: Who; name: string; fight: Combat | null }) {
  const play = usePlay<MagicBoard>(), { board, preview, table, hold } = play;
  const { Life, Portrait } = useContext(Worn);
  const side = board[who], coming = useAir(side.id), felt = table.beat?.kind === 'blow' ? Math.round(clockOf(table.beatMs, table.beat).felt) : undefined;
  const [least, most] = fight?.result?.between?.[who] ?? [fight?.result?.[who], fight?.result?.[who]];
  // A move weighed in a fight is told with its blows: the life a ninja's coming gives them is a part of how that fight ends.
  const whole = fightOf(preview?.board as MagicBoard | undefined)?.result, change = whole ? null : preview?.change(`${who}.life`);
  const { then: will, went } = useArrival(side.life, least !== undefined && most !== undefined && (least !== side.life || most !== side.life) && !change ? { least, most, asked: !!board.ask /* told anew then: a part of it may have come true already */ } : null, 0);
  const to = typeof change?.to === 'number' ? change.to : null, dies = to !== null && to <= 0 && side.life > 0; // a spell that wins is told like a blow that does (the critic, 2026-12-24: "-1" beside the die read "d1")
  const after = will ?? went ?? (dies ? { least: to!, most: to! } : null), says = side.life <= 0 || isLast(table.beat) ? undefined /* nothing explains itself any more once the end has begun: "-3 life. At 0 they lose." */ : lifeSays(board, who, after ?? (to === null ? null : { least: to, most: to }), after && !dies ? fight : null);
  const waits = board.ask?.kind === 'mulligan' ? board.active === who : who === 'you' && table.yours; // before the first turn, who begins
  return (
    <Thing id={side.id} className="mx-player" data-who={who} data-low={side.life <= 5 ? '' : undefined} label={name} data-say={says}>
      {Portrait && <Portrait who={who} name={name} deck={table.page!.decks[who].id} waits={waits} />}
      <span className="mx-who">{name}</span>
      <span className="mx-life" data-say={says} data-line-end="">
        <Here.Provider value={(whole || dies ? { ...play, preview: { ...preview!, change: () => null } } : play) as unknown as Play}><Life
          who={who} broken={side.life <= 0 && !coming} now={<span ref={play.bind(`stat:${who}.life`)} data-above="" data-late={felt}><Stat of={`${who}.life`} label="Life" held late={felt} floats={false} /></span>}
          after={after && (
            <em data-way={after.least < side.life ? 'bad' : 'good'} data-dead={after.most <= 0 ? '' : undefined} data-went={will || dies ? undefined : ''} title={after.least < after.most ? 'It depends on what is still to be chosen' : undefined}>
              {after.least <= 0 ? <Skull /> : after.least}{after.most > Math.max(0, after.least) && <><i>–</i>{after.most}</>}{will && fight?.result?.answers && <small>?</small>}
            </em>
          )}
        /></Here.Provider>
        {hold?.picked.includes(`thing:${side.id}`) && <span className="t-chosen"><Tick /></span>}
      </span>
    </Thing>
  );
}

// ------------------------------------------------------------------------------------------------ the fight

/** One lane: who comes, who stands in the way, who falls, what gets through. */
function LaneOf({ lane, by, now }: { lane: Lane; by: Who; now: Combat | null }) {
  const { board } = usePlay<MagicBoard>(), down = useFallen();
  const real = now?.lanes.find((l) => l.attacker === lane.attacker);
  const strong = board.cards[lane.attacker]?.power, ends = !!now?.result && now.result[other(by)] <= 0;
  const spared = !lane.through && !lane.most && !lane.blockers.length && ends && !!strong; // they are dead before it strikes: "0" under a creature with power 4 read as if it had lost its strength, and a dash as if it did nothing
  const through = spared ? strong : lane.most ? `${lane.through}–${lane.most}` : lane.through, flies = lane.past && pastBy(board.cards[lane.attacker]);
  const attacker = <div className="mx-end" key="a"><Creature id={lane.attacker} ghost={!real} doom={lane.dies} maybe={lane.maybe?.includes(lane.attacker)} />{lane.instead && <span className="mx-instead"><Creature id={lane.instead} ghost /></span>}</div>;
  const block = (
    <div className="mx-end" key="b" data-open={lane.blockers.length ? undefined : ''}>
      {lane.blockers.length
        ? lane.blockers.map((b) => <Creature key={b} id={b} ghost={!real?.blockers.includes(b)} doom={lane.kills.includes(b)} maybe={lane.maybe?.includes(b)} />)
        : !lane.struck && through !== null && <span className="mx-through" data-to={other(by)} data-open={lane.open ? '' : undefined} data-spared={spared ? '' : undefined} aria-label={`${through} ${lane.open ? 'if nobody blocks' : 'gets through'}`} data-say={spared ? 'The match is over before this one strikes.' : throughSays(board, lane, by)}><i /><b>{flies && <SignOf word={flies} />}{through}</b></span>}
    </div>
  );
  const spills = lane.blockers.length > 0 && (lane.most ?? lane.through ?? 0) > 0;
  const tie = lane.blockers.length > 0 && <span className="mx-tie" key="t" aria-hidden>{lane.blockers.map((b) => <i key={b} data-off={down.has(b) || down.has(lane.attacker) ? '' : undefined} />)}</span>;
  return (
    <div className="mx-lane" data-by={by} style={{ '--m': Math.max(1, lane.blockers.length) } as CSSProperties} aria-label={board.cards[lane.attacker]?.name}>
      {by === 'you' ? [block, tie, attacker] : [attacker, tie, block]}
      {spills && <span className="mx-spill" data-to={other(by)} data-say={throughSays(board, lane, by)}>{through}</span>}
    </div>
  );
}

function Front({ fight, now }: { fight: Combat; now: Combat | null }) {
  const { board } = usePlay<MagicBoard>();
  const names = fight.lanes.map((l) => board.cards[l.attacker]?.name);
  const alike = fight.lanes.map((l, i) => ({ l, at: names.indexOf(names[i]) })).sort((a, b) => a.at - b.at).map(({ l }) => l); // six Thopters stand together
  return (
    <div className="mx-lanes">
      {alike.map((l) => <LaneOf key={l.attacker} lane={l} by={fight.by} now={now} />)}
    </div>
  );
}

/** What each of theirs could do about the attacker in the hand: fall to it, stop it, or both. */
function couldOf(fight: Combat | null, attacker: string | null, blocker: string): ReactNode {
  const could = attacker && fight?.could.find((c) => c.attacker === attacker && c.blocker === blocker);
  if (!could) return null;
  return (
    <span className="mx-could" data-way={could.blocker_dies === could.attacker_dies ? 'even' : could.blocker_dies ? 'good' : 'bad'}>
      {could.attacker_dies && <i data-whose="you"><Skull /></i>}
      {could.blocker_dies && <i data-whose="foe"><Skull /></i>}
      {!could.attacker_dies && !could.blocker_dies && <i data-whose="none">＝</i>}
    </span>
  );
}

// ------------------------------------------------------------------------------------------------ what waits to happen

/** A line from what waits to happen to each thing it is aimed at. It counts from the corner of the window, so it lies on the
 * frame: a box of the board that is moved or filtered (the stack; all of the board while one looks back) would put it elsewhere. */
export function Aims({ of, from = of.id }: { of: Item; from?: string }) {
  const [frame, setFrame] = useState<HTMLElement | null>(null);
  const own = useCallback((el: HTMLElement | null) => el && setFrame(el.closest<HTMLElement>('.t-table')), []);
  return (
    <span ref={own} hidden>
      {frame && createPortal(of.targets.filter((t) => t !== from).map((t) => <Arrow key={`${of.id}${t}`} from={from} to={t} good={of.by === 'you'} />), frame)}
    </span>
  );
}

/** Where a card is in this moment: held up to be read, let go of over the table, or lying in the hand. It is asked before the page is drawn anew. */
interface Hangs { frame: Element; at: CSSProperties; read: boolean; /** Where it was bound while it was read, and what its face was doing: it goes on so. */ goal: Point | null; stirs: Going[] }
function hangs(id: string, lies: HTMLElement | null): Hangs | null {
  const read = document.querySelector<HTMLElement>(`.t-announce-card[data-card="${id}"] .t-announce-face`), held = read ?? document.querySelector<HTMLElement>(`.t-held[data-card="${id}"]:not([hidden]) .t-held-card`) ?? lies?.querySelector<HTMLElement>('[data-hangs]') ?? lies;
  const frame = held?.closest('.t-table'), r = held?.getBoundingClientRect(), w = held?.offsetWidth ?? 0;
  return frame && r?.width ? { frame, read: !!read, goal: read && boundFor(read.parentElement!), stirs: read ? goingsOf(read) : [], at: { left: r.left + (r.width - w) / 2, top: r.top + (r.height - held!.offsetHeight) / 2, width: w, translate: 'none', animation: 'none' } } : null;
}

/** The spells and abilities on their way. A spell stays where it was read or let go, until it goes from there to its place or to whom
 *  it is aimed at; an ability goes out from the card that has it. Only what waits for your answer, and what comes from nowhere on the
 *  table, lies in a pile at the right, the next one on top, or at the left where it would lie on what it is aimed at or on what is asked
 *  for; on a phone, where that can be the whole row, over the hand. */
function Stack() {
  const play = usePlay<MagicBoard>(), { board, card, el, table, game } = play, Held = game.Face, Face = useFace(), asks = table.yours || table.lookingBack;
  const box = useRef<HTMLDivElement>(null), stands = useRef(new Map<string, Hangs | null>()), was = useRef(new Map<string, DOMRect>()), told = useRef<string | null>(null);
  const top = board.stack[0], here = new Set(board.stack.map((it) => it.id)); // a counterspell is aimed at what lies under it
  for (const it of board.stack) {
    if (asks) stands.current.set(it.id, null);
    else if (!stands.current.has(it.id)) stands.current.set(it.id, it.kind === 'spell' ? hangs(it.id, el(`thing:${it.id}`)) : null);
  }
  const from = (it: Item) => (!asks && it.kind !== 'spell' && it.card && el(`thing:${it.card}`)?.closest('.mx-row, .mx-lanes') ? it.card : null);
  const hung = board.stack.filter((it) => stands.current.get(it.id)), side = board.stack.filter((it) => !hung.includes(it) && !from(it)), out = top && from(top);
  if (hung[0]?.by === 'foe') told.current = hung[0].card;
  useLayoutEffect(() => {
    const own = box.current;
    if (own && top) {
      const wide = own.offsetWidth + 16, asked = asks ? board.ask?.options.flatMap((o) => (o.card && el(`thing:${o.card}`)?.closest('.mx-row') ? [o.card] : [])) ?? [] : [];
      const ends = [...top.targets.filter((t) => !here.has(t)), ...asked].flatMap((t) => el(`thing:${t}`)?.getBoundingClientRect() ?? []);
      const right = ends.some((r) => r.right > window.innerWidth - wide), left = ends.some((r) => r.left < wide);
      own.toggleAttribute('data-left', right && !left);
      own.toggleAttribute('data-low', right && left && asked.length > 0);
    }
    // What hung over the table and has to be answered after all goes to the side.
    for (const it of side) {
      const lies = el(`thing:${it.id}`), before = was.current.get(it.id), r = lies?.getBoundingClientRect();
      if (before && r?.width && !still()) lies!.animate([{ transform: `translate(${before.left + before.width / 2 - r.left - r.width / 2}px, ${before.top + before.height / 2 - r.top - r.height / 2}px) scale(${before.width / r.width})` }, { transform: 'none' }], { duration: 280, easing: 'cubic-bezier(.2,.8,.25,1)' });
    }
    was.current = new Map(hung.flatMap((it) => { const r = el(`thing:${it.id}`)?.getBoundingClientRect(); return r ? [[it.id, r]] : []; }));
  });
  // What was read and hangs there goes on as it went.
  const read = hung.map((it) => it.id).join();
  useLayoutEffect(() => {
    for (const it of hung) {
      const card = document.querySelector<HTMLElement>(`.mx-hangs[data-card="${CSS.escape(it.id)}"]`), is = stands.current.get(it.id)!;
      if (!card || !is.goal || still() || typeof card.animate !== 'function') continue;
      goesOn(card, is.goal, { board, el });
      takesOver(card.querySelector('.t-announce-face'), is.stirs);
      is.goal = null;
    }
    // Once for each.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [read]);
  // The card whose ability it is stirs as it begins.
  useLayoutEffect(() => {
    if (!out || still()) return;
    el(`thing:${out}`)?.querySelector<HTMLElement>('.mx-unit-in, .t-painting')?.animate([{ transform: 'none', filter: 'none' }, { transform: 'translateY(-9px) scale(1.09)', filter: 'brightness(1.35)', offset: 0.32, easing: 'ease-in-out' }, { transform: 'none', filter: 'none' }], { duration: 460, easing: 'cubic-bezier(.2,.8,.3,1)', composite: 'add' });
    // Once for each.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [out && top.id]);
  if (!top) return null;
  return (
    <>
      {side.length > 0 && (
        <div ref={box} className="mx-stack" data-apart={top.targets.some((t) => t !== top.id && here.has(t)) ? '' : undefined} style={{ '--n': side.length } as CSSProperties}>
          {[...side].reverse().map((it, i, all) => (
            <Thing key={it.id} id={it.id} className="mx-item" data-by={it.by} data-next={i === all.length - 1 ? '' : undefined} data-comes-to={comesToNothing(play, it.id)} label={it.name}>
              {it.kind === 'spell' ? <Face id={it.id} card={it.card ? card(it.card) : undefined} size="hand" />
                : <span className="mx-ability" data-look={it.card ?? undefined} data-frame={frameOf(it.card ? card(it.card) : undefined)}>
                  <Painting art={it.card && card(it.card) ? drawn(card(it.card)!.art) : it.art ? drawn(it.art) : null} width={160} /><b>{it.name}</b><span>{withSigns(it.text.replace(/ ?\([^)]*\)/g, ''))}</span>
                </span>}
              {comesToNothing(play, it.id) === 'countered' && <Undone />}
            </Thing>
          ))}
        </div>
      )}
      {hung.map((it) => {
        const { frame, at, read } = stands.current.get(it.id)!, face = card(it.id), about = read && face ? aboutOf(game, face, it.id, board) : undefined, text = about?.announced === undefined ? about?.text : about.announced;
        return createPortal(
          <Thing key={it.id} id={it.id} className="t-announce-card mx-hangs" data-card={it.id} data-own-way="" data-comes-to={comesToNothing(play, it.id)} label={it.name} style={at}>
            <span className="t-announce-face"><Held id={it.id} card={face} size={read ? 'large' : 'hand'} /></span>
            {comesToNothing(play, it.id) === 'countered' && <Undone />}
            {text && <p className="t-announce-words"><Words text={text} terms={game.spoken ?? game.terms ?? {}} name={it.name} draw={game.signs} /></p>}
          </Thing>, frame, it.id);
      })}
      {out && top.by === 'foe' && top.text && told.current !== out && <Says of={out} text={top.text} targets={top.targets} />}
      <Aims of={top} from={out ?? undefined} />
    </>
  );
}

/** What a card of theirs does, on a slip beside it: nothing else would say why something happens. It lies over all that moves on the table (the critic, 2026-12-24: the row that closed up went over it), and never on
 *  whom it goes for, nor on the line there: the box with the words had covered the very creature that was sent away (2026-12-29). */
function Says({ of, text, targets }: { of: string; text: string; targets: readonly string[] }) {
  const { el, board } = usePlay<MagicBoard>(), own = useRef<HTMLParagraphElement>(null), [table, setTable] = useState<Element | null>(null);
  useLayoutEffect(() => {
    const thing = el(`thing:${of}`), frame = thing?.closest('.t-table') ?? null, slip = own.current;
    if (frame !== table) setTable(frame);
    if (!slip || !thing) return;
    const rect = (id: string) => el(`thing:${id}`)?.getBoundingClientRect(), r = (thing.closest('.mx-bunch') ?? thing).getBoundingClientRect(), { offsetWidth: w, offsetHeight: h } = slip;
    const middle = r.left + r.width / 2, aimed = targets.filter((id) => id !== of).flatMap((id) => rect(id) ?? []), top = (document.querySelector('.t-strip')?.getBoundingClientRect().bottom ?? 0) + 4;
    // Points along each line count as what must stay free, too.
    const lines = aimed.flatMap((to) => [0.25, 0.5, 0.75].map((k) => ({ x: middle + (to.left + to.width / 2 - middle) * k, y: r.top + r.height / 2 + (to.top + to.height / 2 - r.top - r.height / 2) * k })));
    const others = [...board.you.creatures, ...board.foe.creatures].filter((id) => id !== of && !targets.includes(id)).flatMap((id) => rect(id) ?? []);
    const shares = (x: number, y: number, o: DOMRect) => Math.max(0, Math.min(x + w, o.right) - Math.max(x, o.left)) * Math.max(0, Math.min(y + h, o.bottom) - Math.max(y, o.top)) / (w * h);
    const spots = [[middle - w / 2, r.bottom - 5], [middle - w / 2, r.top - h + 5], [r.right + 8, r.top], [r.left - w - 8, r.top], [middle - w / 2, top], [r.right - w * 0.2, top], [r.left - w * 0.8, top], [8, top], [window.innerWidth - w - 8, r.bottom + 8], [8, r.bottom + 8]].map(([x, y]) => [Math.max(8, Math.min(window.innerWidth - w - 8, x)), Math.max(top, Math.min(window.innerHeight - h - 8, y))] as const);
    const costs = ([x, y]: readonly [number, number], i: number) => i * 0.02 + aimed.reduce((sum, o) => sum + shares(x, y, o) * 30, 0) + shares(x, y, r) * 9 + others.reduce((sum, o) => sum + shares(x, y, o) * 2, 0)
      + lines.filter((p) => p.x > x - 6 && p.x < x + w + 6 && p.y > y - 6 && p.y < y + h + 6).length * 4;
    const [left, down] = spots.map((spot, i) => [spot, costs(spot, i)] as const).reduce((best, one) => (one[1] < best[1] ? one : best))[0];
    Object.assign(slip.style, { left: `${left}px`, top: `${down}px` });
  }, [of, text, targets, board, el, table]);
  return table && createPortal(<p ref={own} className="mx-says">{withSigns(partOf(text))}</p>, table);
}

// ------------------------------------------------------------------------------------------------ the hand and its questions

/** The card that has just left their hand and is held up to be read. Until it lies on the table their hand is as large as it was: one card
 *  of it is not to be seen (`data-leaves`), and what is held up comes from there. */
export function useLeaving(): string | null {
  const { board, table: { coming, shows } } = usePlay<MagicBoard>();
  return coming?.by === 'foe' && shows && coming.board.foe.hand_size < board.foe.hand_size && (!(shows.id in board.cards) || board.foe.hand.includes(shows.id)) ? shows.id : null;
}

/** Cards that can be used from a graveyard or from exile, or aimed at there: they come up when they matter. Those to be aimed at
 *  lie at the side, theirs over yours as the piles do, all of them in view, and leave the middle to the fight they decide. */
export function Buried() {
  const { board, table, asked, hold, card, preview, game: { Face } } = usePlay<MagicBoard>();
  const lying = new Set([...board.you.graveyard, ...board.foe.graveyard, ...board.you.exile, ...board.foe.exile]);
  const free = new Set([...board.you.exile, ...board.foe.exile]);
  const own = table.moves.filter((m) => m.source !== null && !m.why_not && m.kind !== 'pass'); // letting something happen uses no card
  const used = [...new Set(own.map((m) => m.source!).filter((id) => lying.has(id)))];
  const alike: string[][] = []; // cards of one name lie on one another
  for (const id of used) {
    const like = alike.find(([first]) => card(first)?.name === card(id)?.name && free.has(first) === free.has(id));
    if (like) like.push(id); else alike.push([id]);
  }
  const aimed = [...new Set(own.flatMap((m) => m.targets).filter((id) => lying.has(id) && !used.includes(id)))];
  const spots = aimed.filter((id) => asked.spots.has(`thing:${id}`)), open = hold !== null && spots.length > 0;
  const theirs = new Set([...board.foe.graveyard, ...board.foe.exile]), off = (id: string) => open && !spots.includes(id);
  const groups = [aimed.filter((id) => theirs.has(id)), aimed.filter((id) => !theirs.has(id))];
  const room = useRef<HTMLDivElement>(null), [size, setSize] = useState({ card: 0, across: 1 }), many = groups.map((ids) => ids.filter((id) => !off(id)).length).join();
  useLayoutEffect(() => {
    const box = room.current;
    if (!box || !open) return;
    const small = window.innerWidth < 700, laid = fit(many.split(',').map(Number).filter(Boolean), box.clientWidth - 16, box.clientHeight - 16, small ? { most: 92, least: 44, gap: 5, head: 24 } : { most: 132, least: 56, gap: 8, head: 27 });
    setSize((was) => (was.card === laid.card && was.across === laid.across ? was : laid));
  }, [open, many]);
  if (!used.length && !aimed.length) return null;
  return (
    <>
      {used.length > 0 && (
        <div className="mx-again" style={{ '--n': alike.length } as CSSProperties} title={used.every((id) => free.has(id)) ? 'These lie apart, and you may play them' : 'From the graveyard'}>
          {alike.map((ids, i) => (
            <div key={ids[0]} className="mx-again-kind" style={{ '--i': i } as CSSProperties}>
              {ids.map((id) => <Thing key={id} id={id} className="mx-again-card" data-free={free.has(id) ? '' : undefined}><Face id={id} card={card(id)} size="hand" /></Thing>)}
              {ids.length > 1 && <b className="mx-again-count">×{ids.length}</b>}
            </div>
          ))}
        </div>
      )}
      {aimed.length > 0 && (
        <div ref={room} className="mx-buried" data-open={open ? '' : undefined}>
          <div className="mx-laid" style={{ '--card': `${size.card}px`, '--across': size.across } as CSSProperties}>
            {groups.map((ids, i) => ids.length > 0 && (
              <section key={i} data-off={ids.every(off) ? '' : undefined}>
                <b>{i ? 'Yours' : 'Theirs'}</b>
                {ids.map((id) => <Thing key={id} id={id} className="mx-buried-card" data-off={off(id) ? '' : undefined} data-gone={preview?.fate(id)?.to?.endsWith('exile') ? '' : undefined}><Face id={id} card={card(id)} size="hand" /></Thing>)}
              </section>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

/** What the thing in the hand can do besides: one place for each of its abilities, beside it. */
export function Uses() {
  const { hold, asked, table, card, el, game, board } = usePlay<MagicBoard>();
  const box = useRef<HTMLDivElement>(null);
  const chosen = hold?.picked[0]?.startsWith('place:use:') ? hold.picked[0].slice(6) : null; // what is being aimed is said beside it
  const source = hold && (!hold.picked.length || chosen) ? hold.source : null;
  const names = chosen ? [chosen] : [...asked.spots.keys()].filter((s) => s.startsWith('place:use:')).map((s) => s.slice(6));
  const all = [...new Set(table.moves.flatMap((m) => (m.placement?.startsWith('use:') ? [m.placement] : [])))];
  const shown = source !== null && names.length > 0, fights = asked.spots.has('place:front');
  /** Where it first stood for this card: it stays there while the card goes. */
  const stood = useRef<{ of: string; left: number; top: number } | null>(null);
  useLayoutEffect(() => {
    const own = box.current, at = source === null ? null : el(`thing:${source}`)?.getBoundingClientRect();
    if (!shown || !source) stood.current = null;
    if (!own || !at || !shown || stood.current?.of === source) return;
    const hand = el(`thing:${source}`)!.closest<HTMLElement>('[data-hand]'), of = hand?.getBoundingClientRect(), lies = hand ? [...hand.querySelectorAll('[data-thing]')].map((e) => e.getBoundingClientRect().bottom) : [], wide = hand?.querySelector<HTMLElement>('.t-hand-gauge')?.offsetWidth ?? at.width;
    const spot = standsBeside({
      card: at, label: { width: own.offsetWidth, height: own.offsetHeight }, fights, row: el('place:home')?.getBoundingClientRect() ?? null, window: { width: window.innerWidth, height: window.innerHeight },
      hand: of ? new DOMRect(of.left, of.top, of.width, Math.max(of.bottom, ...lies) - of.top) : null,
      rests: of ? new DOMRect(of.left + of.width / 2 + Number(el(`thing:${source}`)!.dataset.lies ?? 0) - wide / 2, of.top, wide, of.height) : null,
      others: [...own.parentElement!.querySelectorAll<HTMLElement>('.mx-unit, .mx-other')].filter((e) => e.dataset.thing !== source).map((e) => e.getBoundingClientRect()),
      buttons: [...own.parentElement!.querySelectorAll('.t-controls .t-button, .mx-beside .t-button, .ty-beside .t-button')].map((e) => e.getBoundingClientRect()).filter((r) => r.width),
    });
    const home = own.offsetParent?.getBoundingClientRect() ?? { left: 0, top: 0 };
    stood.current = { of: source, ...spot };
    own.style.left = `${spot.left - home.left}px`;
    own.style.top = `${spot.top - home.top}px`;
  });
  return (
    <div ref={box} className="mx-uses" data-open={shown ? '' : undefined}>
      {all.map((name) => {
        const which = name.slice(4), uses = source === null ? undefined : card(source)?.uses;
        const use = uses?.find((u) => u.id === which) ?? uses?.[Number(which)];
        if (use) return <Place key={name} name={name} exact={!!use.id} asks className="mx-use" data-off={names.includes(name) ? undefined : ''}><Cost of={use.cost} />{use.tap && <Pip of="T" />}<b>{withSigns(use.label)}</b></Place>;
        // Another way to cast it: the game has the words, and of a whole sentence the strip has the beginning and whoever points at it the rest.
        const other = table.moves.find((m) => m.source === source && m.placement === name), way = other && (game.modeName?.(other, board) ?? other.label), whole = typeof way === 'string' ? way : undefined;
        return <Place key={name} name={name} exact={!!other} asks className="mx-use" data-off={names.includes(name) ? undefined : ''} data-say={whole?.includes(': ') ? whole : undefined}>{way && <b>{whole ? withSigns(whole.split(': ')[0]) : way}</b>}</Place>;
      })}
    </div>
  );
}

const TO: Readonly<Record<string, string>> = { top: 'Keep it on top', bottom: 'Put it on the bottom', grave: 'Into the graveyard' };

/** The top cards of the library, looked at. One or two, it is one question and has one shape (2026-12-24): over each where it comes to lie, under it the
 *  answers that keep it, and under all of them what sends them away. */
function LookedAt({ moves }: { moves: Move[] }) {
  const Face = useFace();
  const { board, preview, card } = usePlay<MagicBoard>();
  const seen = [...new Set(moves.flatMap((m) => m.targets))], one = seen.length < 2;
  const { you } = (preview?.board as MagicBoard | undefined) ?? board, top = preview || you.top.length ? you.top : seen;
  const alike = !one && !moves.some((m) => m.targets[0] === seen[1]); // two Islands: which of them does not matter
  const lays = (m: Move): [keyof typeof layingSays, string] => (one ? [m.placement as 'top', TO[m.placement!]]
    : !m.targets.length ? ['neither', 'Both to the bottom'] : m.targets.length > 1 ? (alike ? ['both', 'Keep both'] : ['first', 'Draw it first']) : ['one', alike ? 'Keep one' : 'Keep only this']);
  const button = (m: Move) => <MoveButton key={m.id} move={m} says={layingSays[lays(m)[0]]}>{lays(m)[1]}</MoveButton>;
  const under = (m: Move) => !alike && m.placement === 'top';
  return (
    <div className="mx-asked mx-ends">
      <div className="mx-seen">
        {seen.map((id) => {
          const at = top.indexOf(id);
          return (
            <div key={id}>
              <b className="mx-comes-to" data-at={at}>{['Next draw', 'The one after'][at] ?? (you.graveyard.includes(id) ? 'Graveyard' : 'Bottom')}</b>
              <span data-look={id}><Face id={id} card={card(id)} size="unit" /></span>
              {moves.filter((m) => under(m) && m.targets[0] === id).map(button)}
            </div>
          );
        })}
      </div>
      <div className="mx-answers">{moves.filter((m) => !under(m)).map(button)}</div>
    </div>
  );
}

/** What asks stands as it is while your answer is on its way: it does not go out and come back. */
export function useStays(asks: ReactNode): ReactNode {
  const { busy } = usePlay().table, was = useRef(asks);
  if (!busy) was.current = asks;
  return was.current;
}

/** A question the game asks, with the answers that are on no card. */
export const Asked = () => useStays(asked(usePlay<MagicBoard>(), useFace()));
function asked({ board, table, card, laid, el }: Play<MagicBoard>, Face: ComponentType<FaceProps<Card>>): ReactNode {
  const { ask } = board;
  if (!table.yours || !ask || !['choice', 'target', 'divide', 'mulligan'].includes(ask.kind) || giftOf(table.moves)) return null; // what is only given stands on the big button
  const words = ask.lay ? [] : table.moves.filter((m) => ['choose', 'mark', 'keep', 'mulligan'].includes(m.kind) && !m.targets.length);
  const source = ask.source ? card(ask.source) : undefined;
  const ends = table.moves.filter((m) => m.placement !== null && m.placement in TO), { about } = ask;
  // "A creature of yours goes and comes back, or": one of the answers is a creature. It stands there as the others do, and a press shows whom one may press for it: half a sentence and a red ring had to be guessed (2026-12-29).
  const aims = OR.test(ask.prompt) && words.length > 0 ? table.moves.filter((m) => m.targets.length) : [];
  const shows = () => {
    hear('aim');
    for (const id of new Set(aims.map((m) => m.targets[0]))) el(`thing:${id}`)?.animate?.([{ scale: '1' }, { scale: '1.12', offset: 0.3 }, { scale: '1', offset: 0.55 }, { scale: '1.08', offset: 0.75 }, { scale: '1' }], { duration: 620, easing: 'ease-in-out' });
  };
  if (ends.length) return <LookedAt moves={ends} />;
  /** At a desk its answers stand beside the creature that asks: in the corner, over one's own deck, two of the three were found. */
  const beside = (own: HTMLElement | null) => {
    const at = aims.length && ask.source && innerWidth > 700 && innerHeight > 500 ? el(`thing:${ask.source}`) : null, table_ = own?.offsetParent;
    if (!own || !at || !table_) return;
    let [x, y] = [0, 0]; // where it will stand: it may still be on its way there
    for (let e: Element | null = at; e instanceof HTMLElement && e !== table_; e = e.offsetParent) [x, y] = [x + e.offsetLeft, y + e.offsetTop];
    const right = x + at.offsetWidth + 18, left = right + own.offsetWidth < table_.clientWidth - 14 ? right : x - 18 - own.offsetWidth;
    if (left < 14) return;
    Object.assign(own.style, { left: `${left}px`, right: 'auto', bottom: 'auto', top: `${Math.max(14, y + at.offsetHeight / 2 - own.offsetHeight / 2)}px` });
  };
  return (
    <div ref={beside} className="mx-asked" data-asks="" data-kind={ask.kind} data-about={about}>
      {about ? <span data-look={about}><Face id={about} card={card(about)} size="unit" /></span> : source && <span className="mx-asked-from" data-look={ask.source!}><Painting art={drawn(source.art)} width={90} /></span>}
      <div>
        {!!ask.prompt && <p>{aims.length ? `${source?.name ?? 'Choose'}: one of these` : withSigns(asking(ask.prompt, source?.text))}{ask.lay ? <Count of={ask.lay.of} got={ask.lay.got.length + [...laid.values()].reduce((sum, n) => sum + n, 0)} /> : (ask.most ?? 1) > 1 && ask.kind === 'target' && <Count of={ask.most!} got={ask.picked.length} />}</p>}
        {words.length > 0 && <div className="mx-answers" data-either={aims.length ? '' : undefined}>{aims.length > 0 && <button type="button" className="t-button" onClick={shows}>{withSigns(ask.prompt.replace(OR, ''))}</button>}{words.map((m) => <MoveButton key={m.id} move={m} className={m.kind === 'keep' ? 't-main' : ''} says={m.kind === 'choose' ? answerSays(m, board, ask.picked.length > 0) : undefined}>{answerOf(m, source?.name, ask.picked.length > 0)}</MoveButton>)}</div>}
      </div>
    </div>
  );
}

/** How many of those that can be chosen have been. */
const Count = ({ of, got }: { of: number; got: number }) => <span className="mx-count" role="img" aria-label={`${got} of ${of}`}>{Array.from({ length: of }, (_, i) => <i key={i} data-got={i < got ? '' : undefined} />)}</span>;

const SHORT: Record<string, string> = { '["pick",true]': 'Yes', '["pick",false]': 'No' };
/** An answer without the name of the card that asks; what choosing nothing does is said where it does something. */
function answerOf(m: Move, asks = '', some = false): ReactNode {
  if (m.kind === 'mulligan') return <span className="mx-new-hand">New hand<small><OneCard />−1</small></span>;
  const said = m.label.replace(`${asks}: `, '');
  const many = /^(\d+) Myr tapped$/.exec(said)?.[1];
  if (many) return <span aria-label={said}>{many}</span>; // "Tap how many Myr?": one row of numbers, clear of the Myr
  if (/^scry \d$/i.test(said)) return `Look at your next ${said.slice(5) === '1' ? 'card' : `${said.slice(5)} cards`}`;
  return SHORT[m.id] ?? (/^no more$/i.test(said) ? (some ? 'No more' : 'None') : withSigns(said[0].toUpperCase() + said.slice(1)));
}

const OR = /,? or$/;
const BESIDE = ['mulligan', 'send_all', 'combat', 'end'];
const WORDS: Record<string, string> = { send_all: 'All attack', combat: 'To combat', end: 'End turn' };

/** Undo, the main button, and what else can be said now. */
function Buttons() {
  const { table, game } = usePlay<MagicBoard>();
  const { moves } = table;
  const main = game.endMove?.(moves), gift = giftOf(moves);
  const wary = !!table.board?.stops?.hold, more = useSeasoned(game.id) || wary;
  const hold = more ? moves.find((m) => m.kind === 'hold') : undefined;
  return (
    <div className="mx-buttons">
      <div className="mx-beside">
        {moves.filter((m) => BESIDE.includes(m.kind) && m !== main && (more || m.kind !== 'combat')).map((m) => <MoveButton key={m.id} move={m} className={`mx-small ${unsaid(m, main) ? 'mx-unsaid' : ''}`} says={m.kind === 'mulligan' ? 'Shuffles this hand in and deals you seven new cards. Each time you do it one of them goes to the bottom of your library.' : undefined}>{WORDS[m.kind] ?? answerOf(m)}</MoveButton>)}
        {gift && <MoveButton move={gift.no} className="mx-small mx-no" says="You do without it, and the match goes on.">No</MoveButton>}
        {hold && <MoveButton move={hold} className={`mx-small mx-stop ${wary ? 'mx-on' : ''}`}><span data-say={wary ? 'On: you are asked each time you could answer. Off: only where it matters.' : 'Off: you are asked only where it matters. On: each time you could answer.'}>Ask me</span></MoveButton>}
      </div>
      <Controls />
    </div>
  );
}

// ------------------------------------------------------------------------------------------------ the table

/** What makes two tokens one and the same to look at. */
const alike = (c: Card | undefined): string | null => (c?.token ? [c.name, c.power, c.toughness, c.tapped, c.sick, c.damage, JSON.stringify(c.counters), c.keywords].join('|') : null);

/** Who stands in a side's row, in order: creatures (tokens that are alike in a bunch), then what else stands there, then who comes with the fight. */
interface Bunch { cards: { id: string; ghost: boolean }[]; what: 'creature' | 'other' }
interface InRow { bunches: Bunch[]; comes: NonNullable<NonNullable<Combat['result']>['comes']>; wide: number[] }
const WIDE_MORE = 0.3; // of each further one in a bunch so much is seen at least
const WIDE = { creature: (n: number) => 1 + WIDE_MORE * (n - 1), other: () => 0.7 };

function rowOf({ zone, board }: Play<MagicBoard>, who: Who, now: Combat | null, fight: Combat | null): InRow {
  const comes = fight?.result?.comes?.filter((c) => c.by === who) ?? [];
  const home = athome(zone(`${who}.creatures`), now, fight);
  const others = athome(zone(`${who}.others`), now, fight).filter((c) => !board.cards[c.id]?.on);
  const seen = new Map<string, number>(home.map((c, i) => [c.id, i]));
  const kinds = home.map((c) => alike(board.cards[c.id]));
  const place = (id: string) => { const i = seen.get(id)!; return kinds[i] === null ? i : kinds.indexOf(kinds[i]); };
  home.sort((a, b) => place(a.id) - place(b.id) || seen.get(a.id)! - seen.get(b.id)!);
  const bunches: Bunch[] = [];
  for (const c of home) {
    const last = bunches[bunches.length - 1], kind = alike(board.cards[c.id]);
    if (last && kind !== null && last.cards.length < 6 && alike(board.cards[last.cards[0].id]) === kind) last.cards.push(c); else bunches.push({ cards: [c], what: 'creature' });
  }
  bunches.push(...others.map((c): Bunch => ({ cards: [c], what: 'other' })));
  return { bunches, comes, wide: [...bunches.map((b) => WIDE[b.what](b.cards.length)), ...comes.map(() => 0.7)] };
}

const APART = 0.08; // between two of them, in widths of one
/** Where everybody at home stands while there is a fight, and how much room that leaves the lanes. */
/** So many of theirs come that whoever may block them would be pushed into the corners of the table, a hand wide and over one another (2026-12-29): they stand in a line of their own before you then. It hangs on who is there
 * and not on who blocks already, so that nobody walks about while one chooses. */
const FROM = { attack: 5, all: 10 }, ABREAST = 12; // and so many widths have room in one line, at a desk and on a phone held sideways
const stormed = ({ you }: MagicBoard, { by, lanes }: Combat): boolean => by === 'foe' && lanes.length >= FROM.attack && lanes.length + you.creatures.length >= FROM.all && window.innerWidth > 700;
function asideOf(play: Play<MagicBoard>, rows: Record<Who, InRow>, now: Combat, fight: Combat): { spots: Record<Who, Spot[] | null>; style: CSSProperties; before?: ''; line?: '' } {
  const { board } = play, by = fight.by, wide = fight.lanes.map((l) => Math.max(1, l.blockers.length));
  const out = new Set(now.lanes.flatMap((l) => [l.attacker, ...l.blockers]));
  const row = (who: Who): Row => {
    const all = [...board[who].creatures, ...board[who].others], n = Math.max(1, all.length);
    return { all: all.length, out: all.flatMap((id, i) => (out.has(id) ? [i] : [])), stays: rows[who].wide.map((w, i) => ({ wide: w + APART, at: rows[who].bunches[i] ? Math.max(0, all.indexOf(rows[who].bunches[i].cards[0].id)) : n })) };
  };
  const apart = stormed(board, now), attack = row(by), guard = apart ? { stays: [], out: [], all: 0 } : row(other(by)), small = window.innerWidth < 700, flat = window.innerHeight <= 500, lanes = wide.reduce((a, b) => a + b, 0);
  const one = standAside(attack, guard, 1), aside = lanes + 0.74 * (one.left + one.right) > (small ? 2.3 : flat ? 11 : 7.4) ? standAside(attack, guard, 2) : one;
  return { spots: { [by]: aside.attack, [other(by)]: apart ? null : aside.guard } as Record<Who, Spot[] | null>, ...(apart && { before: '' as const }), ...(lanes > 4 && lanes <= ABREAST && !small && { line: '' as const }), style: { ...ranks(wide), '--west': aside.left, '--east': aside.right, '--lines': aside === one ? 1 : 2 } as CSSProperties };
}

function Half({ who, fight, held, row, spots }: { who: Who; fight: Combat | null; held: string | null; row: InRow; spots: Spot[] | null }) {
  const stands = (i: number) => (spots ? { 'data-side': spots[i].side, style: { '--off': spots[i].off, '--line': spots[i].line } as CSSProperties } : {});
  const falls = fight?.result; // of what the fight sets off, someone beside it may fall
  // A Vehicle that will be crewed stands here twice, as it is and as the creature it comes to be: two keys, or the second stays for good.
  const real = new Set(row.bunches.flatMap((b) => b.cards).filter((c) => !c.ghost).map((c) => c.id)), keyOf = (c: { id: string; ghost: boolean }) => (c.ghost && real.has(c.id) ? `${c.id}.then` : c.id);
  const cards = (
    <>
      {row.bunches.map(({ cards: [first, ...more], what }, i) => (what === 'creature' ? (
        <span key={keyOf(first)} className="mx-bunch" {...stands(i)}>
          {[first, ...more].map((c, nth) => <Creature key={keyOf(c)} id={c.id} ghost={c.ghost} same={nth > 0} doom={falls?.dies.includes(c.id)} maybe={falls?.maybe?.includes(c.id)} mark={who === 'foe' ? couldOf(fight, held, c.id) : undefined} />)}
        </span>
      ) : <span key={keyOf(first)} className="mx-bunch" {...stands(i)}><Standing {...first} /></span>))}
      {row.comes.map((c, i) => <span key={c.name} className="mx-comes" title={`${c.name} comes with this fight`} {...stands(row.bunches.length + i)}><Painting art={drawn(c.art)} width={120} /><b>+{c.n > 1 && `${c.n} `}{c.name}</b></span>)}
    </>
  );
  const more = row.bunches.reduce((n, b) => n + b.cards.length - 1, 0);
  const style = { ...ranks(row.wide), '--more': Math.max(1, more), '--full': row.wide.reduce((a, b) => a + b, 0) + more * (1 - WIDE_MORE) } as CSSProperties;
  return who === 'you' ? <Place name="home" label="Your creatures stand here" className="mx-row" data-who={who} style={style}>{cards}</Place>
    : <div aria-label="Their creatures stand here" className="mx-row" data-who={who} style={style}>{cards}</div>;
}

/** The board of a match, in `dress`. */
export const magicTable = (dress: Dress) => (props: BoardProps<MagicBoard>) => <Worn.Provider value={dress}><InAir><Rises lands={standsIn}><Felt {...props} /></Rises></InAir></Worn.Provider>;

/** Until a blow is felt the table stands as it did before it. */
function Felt({ board, table }: BoardProps<MagicBoard>) {
  const play = usePlay<MagicBoard>(), flying = useFlying(), before = useRef(board), stands = flying.length ? before.current : board, now = useMemo(() => withLaid(stands, play.laid), [stands, play.laid]);
  useEffect(() => {
    if (!flying.length) before.current = board;
  }, [flying, board]);
  const held = useMemo(() => (table.beat?.kind !== 'blow' && now === board ? play : { ...play, board: now, lands: play.lands && 0, card: (id: string) => now.cards[id] ?? play.card(id) }), [play, now, board, table.beat]);
  return <Here.Provider value={held as unknown as Play}><Table board={now} table={table} /></Here.Provider>;
}

/** Once the blows fall, whoever has struck has nothing more that gets through. What was foreseen stays until each blow is felt. */
function fallen(fight: Combat | null, beats: readonly Beat[], flying: readonly Hit[]): Combat | null {
  const blows = beats.flatMap((b) => (b.kind === 'blow' ? (b.blows as Hit[]) : []));
  if (!fight || !blows.length) return fight;
  const landed = blows.filter((h) => !flying.some(([by, to]) => by === h[0] && to === h[1]));
  const spent = new Set(landed.map(([by]) => by));
  return { ...fight, result: fight.result && { ...fight.result, comes: undefined, maybe: undefined }, lanes: fight.lanes.map((l) => ({ ...l, maybe: undefined, ...(spent.has(l.attacker) || (landed.length && !(l.most ?? l.through)) ? { through: 0, most: 0, struck: true } : {}) })) };
}

/** Who falls is not foreseen where nobody is asked (`useForetold`). */
const untold = (told: boolean, fight: Combat | null): Combat | null => (told || !fight ? fight : { ...fight, result: fight.result && { ...fight.result, dies: [], maybe: undefined }, lanes: fight.lanes.map((l) => ({ ...l, dies: false, kills: [], maybe: undefined })) });

/** A spell that will find nobody is held over the table: it glowed like any other, went, and nothing came of it (Overrun without a creature, 2026-12-29). */
function Idle() {
  const { hold, board, sent, table } = usePlay<MagicBoard>(), id = sent ? null : hold?.source, [none, setNone] = useState<string | null>(null), { look, moves } = table;
  const casts = id ? moves.filter((m) => m.source === id && m.kind === 'cast' && !m.why_not) : [], one = casts.length === 1 && !casts[0].targets.length ? casts[0] : null;
  useEffect(() => {
    if (!one || !id) return;
    let live = true;
    void look(one).then((then) => { if (live && then.ok && then.sure && idle(id, board, then.board)) setNone(id); });
    return () => {
      live = false;
      setNone(null);
    };
    // `look` answers the same until the next step.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [one?.id, board]);
  return none && none === id ? <p className="t-note t-stuff mx-idle" role="status">Nothing on the table would change</p> : null;
}

/** On a phone held sideways the card a tap has taken up lies whole along the foot of the page (`anew.css`): it stood there half under the edge, and what it does was to be read only by holding a finger on it. Not while a card of
 *  the hand is asked for: those are under it. It leaves from where its painting is. */
function useTaken(): '' | undefined {
  const { hold, raised, by, carried, asked, board, el, pointer } = usePlay<MagicBoard>(), id = hold?.source ?? raised;
  const is = useFlat() && !!id && !carried && by !== 'drag' && pointer.current.touch && board.you.hand.includes(id) && ![...asked.spots.keys()].some((s) => s.startsWith('thing:') && s !== `thing:${id}` && board.you.hand.includes(s.slice(6)));
  useLayoutEffect(() => {
    const art = is ? el(`thing:${id}`)?.querySelector<HTMLElement>('.mx-anew-art') : null;
    if (!art) return;
    art.dataset.hangs = id!;
    return () => { delete art.dataset.hangs; };
  }, [is, id, el]);
  return is ? '' : undefined;
}

function Table({ board, table }: BoardProps<MagicBoard>) {
  const { name: dress, Ground, Tells } = useContext(Worn), Face = useFace();
  const { preview, hold, card } = usePlay<MagicBoard>(), soon = useSoon() as unknown as Play;
  const page = table.page!;
  const now = useMemo(() => lastTold(fightOf(board), table.steps as Step<MagicBoard>[], table.step?.n ?? 0), [board, table.steps, table.step]), told = useForetold(now);
  const fight = untold(told, fallen(weighed(now, (preview?.board as MagicBoard | undefined)?.combat ?? null), table.beats, useFlying()));
  const seen = usePlay<MagicBoard>(), rows = { you: rowOf(seen, 'you', now, fight), foe: rowOf(seen, 'foe', now, fight) }, aside = now && asideOf(seen, rows, now, fight!);
  const attacking = hold?.source && !hold.picked.length && has(board.cards[hold.source], 'Creature') ? hold.source : null;
  const leaving = useLeaving(), hidden = Math.max(0, board.foe.hand_size - board.foe.hand.length), unseen = leaving !== null && !board.foe.hand.includes(leaving);
  /** A deck named by its colours says them from the start; another shows them as its lands come. */
  const colours = (who: Who): Colour[] => (/^[WUBRG]{1,5}$/.test(page.decks[who].id) ? [...page.decks[who].id] as Colour[]
    : COLOURS.filter((c) => board[who].lands.some((l) => landColour(board.cards[l]?.name) === c)));
  // What is in your hand, what is a spell until it stands, and what may come back from a pile has its painting ready for the table.
  const comes = [...board.you.hand, ...[board.you, board.foe].flatMap((side) => [...side.graveyard, ...side.exile]), ...board.stack.flatMap((it) => (it.kind === 'spell' && it.card ? [it.card] : []))].join();
  useEffect(() => {
    for (const id of comes.split(',')) {
      const card = board.cards[id]; // nothing in the hand and no spell: no card
      if (card?.art) void unpack(drawn(card.art), has(card, 'Land') ? 620 : 250);
      if (card?.art && !has(card, 'Land')) keeps(drawn(card.art));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [comes]);
  // What they play is read for two seconds before it lies there.
  const { coming } = table, theirs = coming?.source ? coming.board.cards[coming.source] : undefined;
  useEffect(() => {
    if (theirs?.art && !has(theirs, 'Land')) keeps(drawn(theirs.art));
  }, [theirs]);
  const own = useRef<HTMLDivElement>(null);
  useStepsAside(own, board, useHeldUp());
  // Whoever stands on the table answers the mouse as the cards of the hand do: it gets up a little (`magic.css`), and is heard.
  const on = useRef<Element | null>(null);
  const comesOver = (e: { pointerType: string; buttons: number; target: EventTarget; clientX: number }) => {
    const at = e.pointerType === 'mouse' && !e.buttons ? (e.target as Element).closest('.mx-unit, .mx-other') : null;
    if (at && at !== on.current) hear('over', { pan: (e.clientX / window.innerWidth) * 1.1 - 0.55 });
    on.current = at;
  };
  // Whoever has lost: from the moment the last blow is felt, and until somebody looks at the table again.
  const felt = useEnded(), dead = board.you.life > 0 ? 'foe' : board.foe.life > 0 ? 'you' : undefined, { over, ended } = table;
  const none = board.you.life <= 0 || board.foe.life <= 0; // in a blow it is known before it lands
  const lost = over ? (ended && ended.won !== null ? (ended.won ? 'foe' : 'you') : undefined) : !table.lookingBack && (felt || (none && !isLast(table.beat))) ? dead : undefined;
  return (
    <div ref={own} className="mx" onPointerOver={comesOver} data-last={lost || isLast(table.beat) ? '' : undefined} data-dress={dress} data-refuses={useRefuses()} data-busy={table.busy ? '' : undefined} data-fight={now ? '' : undefined} data-active={board.active} data-asked={board.ask?.kind} data-first={begun(board) ? undefined : ''} data-before={aside?.before} data-line={aside?.line} data-takes={useTaken()} style={aside?.style} data-lost={lost}>
      <Ground board={board} colours={{ you: colours('you'), foe: colours('foe') }} />

      <div className="mx-far" data-window="down">
        <Here.Provider value={soon}><Player who="foe" name={page.guest?.side === 'foe' ? page.guest.name ?? 'Your AI' : page.decks.foe.name} fight={fight} /></Here.Provider>
        <Horizon who="foe" />
        <div className="mx-backs" aria-label={`${board.foe.hand_size} cards in hand`}>
          {Array.from({ length: hidden }, (_, i) => <CardBack key={hidden - i} className="mx-back" leaves={unseen && !i} />)}
          {board.foe.hand.map((id) => <Thing key={id} id={id} className="mx-back" data-leaves={id === leaving ? '' : undefined}><Face id={id} card={card(id)} size="tiny" /></Thing>)}
        </div>
        <Mana who="foe" />
        <Heaps who="foe" side={board.foe} />
      </div>

      <Here.Provider value={soon}>
        <Half who="foe" fight={fight} held={attacking} row={rows.foe} spots={aside && aside.spots.foe} />
        <Place name="front" label="Who attacks comes here" className="mx-front">
          {now && <Front fight={fight!} now={now} />}
        </Place>
        <Half who="you" fight={fight} held={null} row={rows.you} spots={aside && aside.spots.you} />
      </Here.Provider>

      <div className="mx-near" data-window="up">
        <Here.Provider value={soon}><Player who="you" name={page.watch ? page.guest?.name ?? 'Your AI' : 'You'} fight={fight} /></Here.Provider>
        <Horizon who="you" />
        <Mana who="you" />
        <Heaps who="you" side={board.you} />
      </div>
      <i className="mx-passes" />
      <Stack />
      <Blows lost={lost} />
      <Hand className="mx-hand" fan={begun(board) ? 9 : 0}>{(c) => <><Face id={c.id} card={card(c.id)} size="hand" /><Picked id={c.id} /></>}</Hand>
      <Buried />
      <Buttons />
      {Tells && !page.watch && <Tells asked={board.ask?.kind === 'mulligan'} />}
      {board.ask?.kind === 'mulligan' ? !page.watch && <p className="mx-opens"><span aria-label={board.ask.prompt} data-say={board.ask.prompt}>{board.active === 'you' ? 'You begin' : <>They begin<small><OneCard />+1</small></>}</span></p> : <Asked />}
      <Uses />
      <Idle />
    </div>
  );
}

/** Library, graveyard and exile. */
function Heaps({ who, side }: { who: Who; side: Side }) {
  const whose = who === 'you' ? 'Your' : 'Their', { board } = usePlay<MagicBoard>();
  const [back] = useState(() => <CardBack className="mx-back" />);
  return (
    <div className="mx-heaps" data-who={who}>
      <Pile of={`${who}.library`} label={`${knownBy(board, who, `${whose} library`)}${side.library <= 5 ? '. Whoever has to draw and cannot loses the game' : ''}`} className={side.library <= 5 ? 'mx-low' : ''}>{back}<Known who={who} /></Pile>
      <Pile of={`${who}.graveyard`} label={`${whose} graveyard`} says={buriedIn(who)} className="mx-grave" />
      {side.exile.length + (side.exile_face_down ?? 0) > 0 && <Pile of={`${who}.exile`} label={`${whose} exiled cards`} says={outOfIt(side.exile_face_down)} down={side.exile_face_down} className="mx-exile">{side.exile.length ? undefined : back}</Pile>}
    </div>
  );
}
