/**
 * A match of Magic on two mats that meet in the middle of the table; the game that uses it lays them on a table of its own.
 * A side's lands stand at its back in one row. How all of it looks is its dress (`dress.tsx`).
 * In a fight the attackers come to the middle and blockers stand before them, each pair tied together, and every one that
 * will fall, what gets through and both lives after it are shown before anybody agrees to it.
 */
import { createContext, useContext, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { Move, Who } from '../types';
import type { BoardProps } from '../module';
import { Arrow, CardBack, Controls, Hand, MoveButton, Painting, Pile, Place, Skull, Stat, Thing, usePlay } from '../kit';
import { Blows } from './Blows';
import { Face } from './face';
import { plain, type Dress } from './dress';
import { Cost, Pip, frameOf, landColour, withSigns } from './mana';
import { ranks } from './ranks';
import { Signs } from './signs';
import { COLOURS, drawn, has, type Card, type Colour, type Combat, type MagicBoard, type Lane, type Side } from './shape';

const other = (who: Who): Who => (who === 'you' ? 'foe' : 'you');
const Worn = createContext<Dress>(plain);

// ------------------------------------------------------------------------------------------------ what stands on the table

/** A creature: its painting, its name, its words, and power and toughness as they are now. */
function Creature({ id, ghost = false, doom, mark, same }: { id: string; ghost?: boolean; doom?: boolean; mark?: ReactNode; same?: boolean }) {
  const { card: find, board, preview } = usePlay<MagicBoard>();
  const card = find(id);
  const hurt = ((preview?.board as MagicBoard | undefined)?.cards[id]?.damage ?? 0) - (card?.damage ?? 0);
  const worn = board.you.others.concat(board.foe.others).filter((o) => board.cards[o]?.on === id);
  const [p, t] = card?.base ?? [];
  const more = (now: number | undefined, printed: number | undefined) => (now === undefined || printed === undefined || now === printed ? undefined : now > printed ? 'up' : 'down');
  const counters = card?.counters?.['+1/+1'];
  return (
    <Thing
      id={id} ghost={ghost} className="mx-unit" data-frame={frameOf(card)} data-tapped={card?.tapped ? '' : undefined}
      data-sick={card?.sick ? '' : undefined} data-same={same ? '' : undefined} data-doom={doom ? '' : undefined} style={{ '--worn': worn.length } as CSSProperties}
    >
      {worn.length > 0 && <span className="mx-worn">{worn.map((o) => <Attached key={o} id={o} />)}</span>}
      <span className="mx-unit-in">
        <Painting art={card ? drawn(card.art) : null} width={250} focus="50% 28%" />
        <b className="mx-name">{card?.name}</b>
        <Signs card={card} />
        {card?.power !== undefined && (
          <span className="mx-pt">
            <span data-way={more(card.power, p)}><Stat of={`${id}.power`} label="Power" floats={false} /></span><i>/</i><span data-way={more(card.toughness, t)}><Stat of={`${id}.toughness`} label="Toughness" floats={false} /></span>
          </span>
        )}
        {!!counters && <span className="mx-counters" title={`${counters} +1/+1 counters`}><Stat of={`${id}.counters.+1/+1`}>+</Stat></span>}
        {!!card?.damage && <span className="mx-damage" title="Damage this turn"><Stat of={`${id}.damage`} good="down" floats={false} /></span>}
        {hurt > 0 && !doom && <span className="mx-damage mx-hurt">−{hurt}</span>}
      </span>
      {doom && <span className="mx-skull"><Skull /></span>}
      {mark}
    </Thing>
  );
}

/** An aura or a weapon on a creature: a tab over its top edge. */
function Attached({ id }: { id: string }) {
  const card = usePlay<MagicBoard>().card(id);
  return <Thing id={id} className="mx-tab" data-frame={frameOf(card)}><Painting art={card ? drawn(card.art) : null} width={70} /></Thing>;
}

/** An artifact or an enchantment that stands by itself. */
function Standing({ id, ghost }: { id: string; ghost: boolean }) {
  const card = usePlay<MagicBoard>().card(id);
  return (
    <Thing id={id} ghost={ghost} className="mx-other" data-frame={frameOf(card)} data-tapped={card?.tapped ? '' : undefined}>
      <span className="mx-unit-in"><Painting art={card ? drawn(card.art) : null} width={120} /><b className="mx-name">{card?.name}</b></span>
    </Thing>
  );
}

/** A side's lands, those of a kind together. */
function Horizon({ who }: { who: Who }) {
  const { Land, Empty } = useContext(Worn);
  const { zone, card, preview } = usePlay<MagicBoard>();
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
            key={l.id} id={l.id} ghost={l.ghost} className="mx-land" data-tapped={c?.tapped ? '' : undefined} data-pays={pays ? '' : undefined}
          >
            <Land card={c} colour={landColour(c?.name)} nth={nth} tapped={!!c?.tapped} pays={pays} />
          </Thing>
        );
      })}
      {Empty && <Empty lands={lands.length} />}
    </div>
  );
}

/** Mana that can still be had: every colour the untapped lands make, and how much in all. */
function Mana({ who }: { who: Who }) {
  const { board, preview } = usePlay<MagicBoard>();
  const mana = board[who].mana;
  const colours = COLOURS.filter((c) => mana[c]);
  if (!board[who].lands.length && !preview) return null;
  return (
    <div className="mx-mana" aria-label={`${mana.total} mana`} title="Mana still to be had">
      <Stat of={`${who}.mana.total`} floats={false} />
      {colours.map((c) => <Pip key={c} of={c} />)}
    </div>
  );
}

/** A player: life, large, and what the fight on the table will leave of it. */
function Player({ who, name, fight }: { who: Who; name: string; fight: Combat | null }) {
  const { board, preview, table } = usePlay<MagicBoard>();
  const { Life, Portrait } = useContext(Worn);
  const side = board[who];
  const after = fight?.result?.[who];
  const showAfter = after !== undefined && after !== side.life && !preview?.change(`${who}.life`);
  return (
    <Thing id={side.id} className="mx-player" data-who={who} data-low={side.life <= 5 ? '' : undefined} label={name}>
      {Portrait && <Portrait who={who} name={name} deck={table.page!.decks[who].id} waits={table.yours} />}
      <span className="mx-who">{name}</span>
      <span className="mx-life">
        <Life
          who={who} now={<Stat of={`${who}.life`} label="Life" />}
          after={showAfter && <em data-way={after! < side.life ? 'bad' : 'good'} data-dead={after! <= 0 ? '' : undefined}>{after! <= 0 ? <Skull /> : after}</em>}
        />
      </span>
    </Thing>
  );
}

// ------------------------------------------------------------------------------------------------ the fight

/** One lane: who comes, who stands in the way, who falls, what gets through. */
function LaneOf({ lane, by, now }: { lane: Lane; by: Who; now: Combat | null }) {
  const { board } = usePlay<MagicBoard>();
  const real = now?.lanes.find((l) => l.attacker === lane.attacker);
  const attacker = <div className="mx-end" key="a"><Creature id={lane.attacker} ghost={!real} doom={lane.dies} /></div>;
  const block = (
    <div className="mx-end" key="b" data-open={lane.blockers.length ? undefined : ''}>
      {lane.blockers.length
        ? lane.blockers.map((b) => <Creature key={b} id={b} ghost={!real?.blockers.includes(b)} doom={lane.kills.includes(b)} />)
        : lane.through > 0 && <span className="mx-through" data-to={other(by)} aria-label={`${lane.through} gets through`}><i /><b>{lane.through}</b></span>}
    </div>
  );
  const spills = lane.blockers.length > 0 && lane.through > 0;
  const tie = lane.blockers.length > 0 && <span className="mx-tie" key="t" aria-hidden>{lane.blockers.map((b) => <i key={b} />)}</span>;
  return (
    <div className="mx-lane" data-by={by} style={{ '--m': Math.max(1, lane.blockers.length) } as CSSProperties} aria-label={board.cards[lane.attacker]?.name}>
      {by === 'you' ? [block, tie, attacker] : [attacker, tie, block]}
      {spills && <span className="mx-spill" data-to={other(by)}>{lane.through}</span>}
    </div>
  );
}

function Front({ fight, now }: { fight: Combat; now: Combat | null }) {
  return (
    <div className="mx-lanes" style={ranks(fight.lanes.map((l) => Math.max(1, l.blockers.length)))}>
      {fight.lanes.map((l) => <LaneOf key={l.attacker} lane={l} by={fight.by} now={now} />)}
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

/** The spells and abilities on their way, the next one first, with a line to what each is aimed at. */
function Stack() {
  const { board, card } = usePlay<MagicBoard>();
  const top = board.stack[0];
  if (!top) return null;
  return (
    <div className="mx-stack" style={{ '--n': board.stack.length } as CSSProperties}>
      {[...board.stack].reverse().map((it, i, all) => (
        <Thing key={it.id} id={it.id} className="mx-item" data-by={it.by} data-next={i === all.length - 1 ? '' : undefined} label={it.name}>
          {it.kind === 'spell' ? <Face id={it.id} card={it.card ? card(it.card) : undefined} size="hand" />
            : <span className="mx-ability" data-frame={frameOf(it.card ? card(it.card) : undefined)}>
              <Painting art={it.card && card(it.card) ? drawn(card(it.card)!.art) : null} width={160} /><b>{it.name}</b><span>{withSigns(it.text)}</span>
            </span>}
        </Thing>
      ))}
      {top.targets.map((t) => <Arrow key={`${top.id}${t}`} from={top.id} to={t} good={top.by === 'you'} />)}
    </div>
  );
}

// ------------------------------------------------------------------------------------------------ the hand and its questions

/** Cards that can be used from a graveyard or aimed at there: they come up when they matter. */
export function Buried() {
  const { board, table, asked, hold, card, game: { Face } } = usePlay<MagicBoard>();
  const lying = new Set([...board.you.graveyard, ...board.foe.graveyard, ...board.you.exile]);
  const own = table.moves.filter((m) => m.source !== null && !m.why_not && m.kind !== 'pass'); // letting something happen uses no card
  const used = [...new Set(own.map((m) => m.source!).filter((id) => lying.has(id)))];
  const aimed = [...new Set(own.flatMap((m) => m.targets).filter((id) => lying.has(id) && !used.includes(id)))];
  const open = hold !== null && aimed.some((id) => asked.spots.has(`thing:${id}`));
  if (!used.length && !aimed.length) return null;
  return (
    <>
      {used.length > 0 && <div className="mx-again" title="From your graveyard">{used.map((id) => <Thing key={id} id={id} className="mx-again-card"><Face id={id} card={card(id)} size="hand" /></Thing>)}</div>}
      {aimed.length > 0 && (
        <div className="mx-buried" data-open={open ? '' : undefined}>
          {aimed.map((id) => <Thing key={id} id={id} className="mx-buried-card" data-off={open && !asked.spots.has(`thing:${id}`) ? '' : undefined}><Face id={id} card={card(id)} size="hand" /></Thing>)}
        </div>
      )}
    </>
  );
}

/** What the thing in the hand can do besides: one place for each of its abilities, beside it. */
export function Uses() {
  const { hold, asked, table, card, el } = usePlay<MagicBoard>();
  const box = useRef<HTMLDivElement>(null);
  const source = hold && !hold.picked.length ? hold.source : null;
  const names = [...asked.spots.keys()].filter((s) => s.startsWith('place:use:')).map((s) => s.slice(6));
  const all = [...new Set(table.moves.flatMap((m) => (m.placement?.startsWith('use:') ? [m.placement] : [])))];
  const shown = source !== null && names.length > 0;
  useLayoutEffect(() => {
    const own = box.current;
    const at = source === null ? null : el(`thing:${source}`)?.getBoundingClientRect();
    if (!own || !at || !shown) return;
    const wide = own.offsetWidth;
    const home = own.offsetParent?.getBoundingClientRect() ?? { left: 0, top: 0 };
    own.style.left = `${Math.min(Math.max(6, at.left + at.width / 2 - wide / 2), window.innerWidth - wide - 6) - home.left}px`;
    own.style.top = `${Math.max(6, at.top - home.top - own.offsetHeight - 12)}px`;
  });
  return (
    <div ref={box} className="mx-uses" data-open={shown ? '' : undefined}>
      {all.map((name) => {
        const use = source === null ? undefined : card(source)?.uses?.[Number(name.slice(4))];
        return <Place key={name} name={name} className="mx-use" data-off={names.includes(name) ? undefined : ''}>{use && <><Cost of={use.cost} />{use.tap && <Pip of="T" />}<b>{use.label}</b></>}</Place>;
      })}
    </div>
  );
}

/** What is asked for, in the words that stand on the card that asks: "Exile another target permanent." */
function asking(prompt: string, text = ''): string {
  const part = text.replace(/ ?\([^)]*\)/g, '').split(/\n|(?<=\.) /).find((s) => s.toLowerCase().includes(prompt.toLowerCase()));
  const said = part?.replace(/^(When|Whenever|At)\b[^,]*, /, '').replace(/ ?—$/, '') ?? '';
  return prompt.length < 5 || !said || said.length > 130 ? prompt : said[0].toUpperCase() + said.slice(1);
}

/** A question the game asks, with the answers that are on no card. */
export function Asked() {
  const { board, table, card } = usePlay<MagicBoard>();
  const { ask } = board;
  if (!table.yours || !ask || !['choice', 'target', 'divide', 'mulligan'].includes(ask.kind)) return null;
  const words = table.moves.filter((m) => ['choose', 'keep', 'mulligan'].includes(m.kind) && !m.targets.length);
  const source = ask.source ? card(ask.source) : undefined;
  return (
    <div className="mx-asked" data-kind={ask.kind}>
      {source && <span className="mx-asked-from" data-look={ask.source!}><Painting art={drawn(source.art)} width={90} /></span>}
      <div>
        {ask.kind !== 'mulligan' && <p>{withSigns(asking(ask.prompt, source?.text))}</p>}
        {words.length > 0 && <div className="mx-answers">{words.map((m) => <MoveButton key={m.id} move={m} className={m.kind === 'keep' ? 't-main' : ''}>{answerOf(m, source?.name)}</MoveButton>)}</div>}
      </div>
    </div>
  );
}

const SHORT: Record<string, string> = { '["pick",true]': 'Yes', '["pick",false]': 'No', '["pick",null]': 'None' };
const answerOf = (m: Move, asks = ''): ReactNode => (m.kind === 'mulligan' ? <span className="mx-new-hand">New hand<small>seven cards, and each time one goes to the bottom</small></span> : SHORT[m.kind]) ?? SHORT[m.id] ?? withSigns(m.label.replace(`${asks}: `, ''));

const BESIDE = ['send_all', 'combat', 'end'];
const WORDS: Record<string, string> = { send_all: 'All attack', combat: 'To combat', end: 'End turn' };

/** Undo, the main button, and what else can be said now. */
function Buttons() {
  const { table, game } = usePlay<MagicBoard>();
  const { moves } = table;
  const main = game.endMove?.(moves);
  const hold = moves.find((m) => m.kind === 'hold');
  const wary = !!table.board?.stops?.hold;
  return (
    <div className="mx-buttons">
      <div className="mx-beside">
        {moves.filter((m) => BESIDE.includes(m.kind) && m !== main).map((m) => <MoveButton key={m.id} move={m} className="mx-small">{WORDS[m.kind]}</MoveButton>)}
        {hold && <MoveButton move={hold} className={`mx-small mx-stop ${wary ? 'mx-on' : ''}`}><span title={hold.label} aria-hidden>Ask me</span><span className="mx-hidden">{hold.label}</span></MoveButton>}
      </div>
      <Controls />
    </div>
  );
}

// ------------------------------------------------------------------------------------------------ the table

/** What makes two tokens one and the same to look at. */
const alike = (c: Card | undefined): string | null => (c?.token ? [c.name, c.power, c.toughness, c.tapped, c.sick, c.damage, JSON.stringify(c.counters), c.keywords].join('|') : null);

function Half({ who, fight, held }: { who: Who; fight: Combat | null; held: string | null }) {
  const { zone, board } = usePlay<MagicBoard>();
  const out = new Set((board.combat?.lanes ?? []).flatMap((l) => [l.attacker, ...l.blockers]));
  const home = zone(`${who}.creatures`).filter((c) => !out.has(c.id));
  const others = zone(`${who}.others`).filter((c) => !board.cards[c.id]?.on && !out.has(c.id));
  const seen = new Map<string, number>(home.map((c, i) => [c.id, i]));
  const kinds = home.map((c) => alike(board.cards[c.id]));
  const place = (id: string) => { const i = seen.get(id)!; return kinds[i] === null ? i : kinds.indexOf(kinds[i]); };
  home.sort((a, b) => place(a.id) - place(b.id) || seen.get(a.id)! - seen.get(b.id)!);
  const bunches: (typeof home)[] = [];
  for (const c of home) {
    const last = bunches[bunches.length - 1], kind = alike(board.cards[c.id]);
    if (last && kind !== null && last.length < 6 && alike(board.cards[last[0].id]) === kind) last.push(c); else bunches.push([c]);
  }
  const row = (
    <>
      {bunches.map((bunch) => (
        <span key={bunch[0].id} className="mx-bunch">
          {bunch.map((c, i) => <Creature key={c.id} id={c.id} ghost={c.ghost} same={i > 0} mark={who === 'foe' ? couldOf(fight, held, c.id) : undefined} />)}
        </span>
      ))}
      {others.map((c) => <Standing key={c.id} {...c} />)}
    </>
  );
  const style = ranks([...bunches.map((b) => 0.7 + 0.3 * b.length), ...others.map(() => 0.7)]);
  return who === 'you' ? <Place name="home" className="mx-row" data-who={who} style={style}>{row}</Place>
    : <div className="mx-row" data-who={who} style={style}>{row}</div>;
}

/** The board of a match, in `dress`. */
export const magicTable = (dress: Dress) => (props: BoardProps<MagicBoard>) => <Worn.Provider value={dress}><Table {...props} /></Worn.Provider>;

function Table({ board, table }: BoardProps<MagicBoard>) {
  const { name: dress, Ground } = useContext(Worn);
  const { preview, hold, card } = usePlay<MagicBoard>();
  const page = table.page!;
  const then = (preview?.board as MagicBoard | undefined)?.combat ?? null;
  const fighting = board.combat !== null && board.combat.stage !== 'done' && board.combat.lanes.length > 0;
  const fight = then && then.stage !== 'done' ? then : board.combat;
  const attacking = hold?.source && !hold.picked.length && has(board.cards[hold.source], 'Creature') ? hold.source : null;
  const known = board.foe.hand.length;
  /** A deck named by its colours says them from the start; another shows them as its lands come. */
  const colours = (who: Who): Colour[] => (/^[WUBRG]{1,5}$/.test(page.decks[who].id) ? [...page.decks[who].id] as Colour[]
    : COLOURS.filter((c) => board[who].lands.some((l) => landColour(board.cards[l]?.name) === c)));
  return (
    <div className="mx" data-dress={dress} data-fight={fighting ? '' : undefined} data-active={board.active} data-asked={board.ask?.kind}>
      <Ground board={board} colours={{ you: colours('you'), foe: colours('foe') }} />

      <div className="mx-far" data-window="down">
        <Player who="foe" name={page.guest?.side === 'foe' ? page.guest.name ?? 'Your AI' : page.decks.foe.name} fight={fight} />
        <Horizon who="foe" />
        <div className="mx-backs" aria-label={`${board.foe.hand_size} cards in hand`}>
          {Array.from({ length: Math.max(0, board.foe.hand_size - known) }, (_, i) => <CardBack key={i} className="mx-back" />)}
          {board.foe.hand.map((id) => <Thing key={id} id={id} className="mx-back"><Face id={id} card={card(id)} size="tiny" /></Thing>)}
        </div>
        <Mana who="foe" />
        <Heaps who="foe" side={board.foe} />
      </div>

      <Half who="foe" fight={fight} held={attacking} />
      <Place name="front" className="mx-front">
        {fighting && <Front fight={fight?.lanes.length ? fight : board.combat!} now={board.combat} />}
      </Place>
      <Half who="you" fight={fight} held={null} />

      <div className="mx-near" data-window="up">
        <Player who="you" name={page.watch ? page.guest?.name ?? 'Your AI' : 'You'} fight={fight} />
        <Horizon who="you" />
        <Mana who="you" />
        <Heaps who="you" side={board.you} />
      </div>
      <Stack />
      <Blows />
      <Hand className="mx-hand" fan={9}>{(c) => <Face id={c.id} card={card(c.id)} size="hand" />}</Hand>
      <Buried />
      <Buttons />
      <Asked />
      <Uses />
    </div>
  );
}

/** Library, graveyard and exile. */
function Heaps({ who, side }: { who: Who; side: Side }) {
  const whose = who === 'you' ? 'Your' : 'Their';
  const [back] = useState(() => <CardBack className="mx-back" />);
  return (
    <div className="mx-heaps" data-who={who}>
      <Pile of={`${who}.library`} label={`${whose} library${side.library <= 5 ? '. Whoever has to draw and cannot loses the game' : ''}`} className={side.library <= 5 ? 'mx-low' : ''}>{back}</Pile>
      <Pile of={`${who}.graveyard`} label={`${whose} graveyard`} className="mx-grave" />
      {side.exile.length > 0 && <Pile of={`${who}.exile`} label={`${whose} exiled cards`} className="mx-exile" />}
    </div>
  );
}
