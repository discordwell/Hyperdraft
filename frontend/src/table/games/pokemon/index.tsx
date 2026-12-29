/** Pokémon: the printed cards on a court that a Stadium card changes. Your Pokémon stand on the left, theirs on the right. */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { slug } from '../../kit/Inspect';
import { defineGame, type BoardProps, type FaceProps } from '../../module';
import { Controls, Painting, Pile, Place, Thing, usePlay } from '../../kit';
import { PACES, introSeen, markIntro, readPace } from '../../memory';
import type { Move, Step, Who } from '../../types';
import { Asked, askedFor, modeName, onlySaid, pickWord, wordOf } from './Asked';
import { beat } from './beat';
import { Choice, useChosen } from './chosen';
import { onTheTable } from './answers';
import { BEAD_MS, COMMON_MS, DOWN_MS, ENDS_MS, begunFor, cameOutOf, energyCame, growsFor, seenFor } from './arrive';
import { Ending } from './Ending';
import { HeldUp } from './Evolve';
import { Cheer, Fx } from './Fx';
import { between, brings } from './gives';
import { PokemonHand } from './Hand';
import { Lands } from './Lands';
import { Leader } from './Leader';
import { fallen, inTray, lays, trayMoves, worth, leavesOut } from './lay';
import lesson from './lesson.json';
import { AGAIN_MS, Mon, Scan, takeUp } from './Mon';
import { lateOf, Stir } from './Meadow';
import { decksAhead } from './pictures';
import { platesOf, withSigns } from './manual';
import { endPlacesAhead, groundsAhead, onSide } from './places';
import { cardSays, onIt } from './says';
import { Meets } from './Meets';
import { still } from './strikes';
import { BREATH_MS, OPENS_MS, Place as Court, Scenery, isDark, isPale } from './scenes';
import { Back, Bead, COLOURS, FlagSign, PersonSign, SwapSign } from './signs';
import { Toss, rolls, useToss } from './Toss';
import type { Card, PkBeat, PokemonBoard, Side, Type } from './types';
import { TERMS } from './terms';
import { Turn } from './Turn';
import './pokemon.css';
import './meadow.css';
import './lesson.css';
import './read.css';
import './leader.css';

const PRIZES = 6;
const BENCH = 5;
const LOW = 5; // cards left in a deck: who cannot draw loses

function Face({ card, size }: FaceProps<Card>) {
  if (!card?.name) return <Back />;
  return <Scan card={card} width={size === 'large' ? 340 : size === 'tiny' ? 80 : 160} />;
}

/** Six cards face down: whoever takes their last one wins. A previewed Knock Out lifts the ones it would take. */
function Prizes({ who, side }: { who: Who; side: Side }) {
  const { bind, preview, board, laid, laying } = usePlay<PokemonBoard>();
  const left = board.turn ? side.prizes_left : 0, [begins] = useState(!left); // it was there before they were laid out
  const [isNew] = useState(() => !introSeen('pokemon')); // nobody has taught it: neither the lesson nor a match before. It is said until the first turn of one's own is over
  const early = board.turn < 2 || (board.turn === 2 && board.whose_turn === 'you');
  useEffect(() => { if (board.turn) markIntro('pokemon'); }, [board.turn]);
  const then = preview?.change(`${who}.prizes_left`), known = side.prize_cards_known;
  const knows = known?.length ? ` You have looked through your deck, so you know what they are: ${counted(known)}.` : '';
  const goes = laying && who === 'you' ? worth(board, fallen(board, laid)) : then && typeof then.to === 'number' ? left - then.to : 0;
  return (
    <div className="pk-prizes" data-who={who} ref={bind(`pk:prizes:${who}`)} aria-label={`${who === 'you' ? 'Your' : 'Their'} Prize cards: ${left}`}
      data-say={who === 'you' ? 'You take one for each Pokémon of theirs that is Knocked Out, two for a Pokémon ex. Take your last one and you win.' + knows : 'They take one for each Pokémon of yours that is Knocked Out, two for a Pokémon ex. They take the last one and they win.'}>
      {Array.from({ length: PRIZES }, (_, i) => (
        <span key={i} data-left={i < left ? '' : undefined} data-goes={i < left && i >= left - goes ? '' : undefined} data-laid={begins ? '' : undefined} style={{ '--i': i } as CSSProperties}>{i < left && <Back />}</span>
      ))}
      {board.turn > 0 && <b>{left}</b>}
      {who === 'you' && isNew && early && <em>One for each Knock Out, two for an ex. Six win</em>}
    </div>
  );
}

function Bench({ who, side }: { who: Who; side: Side }) {
  const { zone, board } = usePlay<PokemonBoard>();
  const on = [...zone(`${who}.bench`)].sort((a, b) => Number(a.ghost) - Number(b.ghost)); // one that would come takes a free place
  const down = Math.max(0, side.face_down - 1);
  const spots = Array.from({ length: Math.max(BENCH, side.bench.length) }, (_, i) => {
    const m = on[i];
    return (
      <span key={m?.id ?? `gap${i}`} className="pk-spot" data-n={i}>
        {m && board.ask?.where === 'play' && <i className="pk-hp-place" data-asks="" aria-hidden />}{/* its Hit Points stand over its card, and what is read of it keeps off them */}
        {m ? <Mon id={m.id} ghost={m.ghost} /> : i < down ? <span className="pk-down"><Back /></span> : <i className="pk-chalk" />}
      </span>
    );
  });
  return who === 'you' ? <Place name="bench" className="pk-bench" data-who={who} label="Your Bench">{spots}</Place>
    : <div className="pk-bench" data-who={who} aria-label={`Their Bench, ${board.foe.bench.length}`}>{spots}</div>;
}

function Front({ who, side }: { who: Who; side: Side }) {
  const { card, zone } = usePlay<PokemonBoard>();
  const on = zone(`${who}.active`);
  const stands = on.find((m) => !m.ghost) ?? on[0];
  const type: Type = (stands && card(stands.id)?.type) || 'Colorless';
  const inside = (
    <>
      <i className="pk-disc" style={{ '--type': COLOURS[type] } as CSSProperties} />
      {stands ? <Mon key={stands.id} id={stands.id} active ghost={stands.ghost} comes={on.find((m) => m.ghost && m !== stands)?.id} />
        : side.face_down > 0 ? <span className="pk-down"><Back /></span> : <i className="pk-chalk" />}
    </>
  );
  return who === 'you' ? <Place name="active" exact className="pk-front" data-who={who} label="Your Active Spot">{inside}</Place>
    : <div className="pk-front" data-who={who}>{inside}</div>;
}

/** The number at a discard pile is a sign of its own: the pile itself is told as the card on top. */
function Piles({ who, side }: { who: Who; side: Side }) {
  const whose = who === 'you' ? 'Your' : 'Their', n = side.discard.length, own = useRef<HTMLElement>(null);
  return (
    <div className="pk-piles" data-who={who}>
      <Pile of={`${who}.deck`} label={`${whose} deck`} className={side.deck <= LOW ? 'pk-low' : ''}><Back /></Pile>
      <span ref={own} className="pk-discard" data-full={n ? '' : undefined}>
        <Pile of={`${who}.discard`} label={`${whose} discard pile`} says="What is used, discarded or Knocked Out goes here." />
        {n > 0 && <b className="t-pile-count" data-own-touch="" aria-label={`${whose} discard pile: ${n}`} data-say="What is used, discarded or Knocked Out goes here. Open the pile and you see every card." onClick={() => own.current?.querySelector('button')?.click()}>{n}</b>}
      </span>
    </div>
  );
}

function TheirHand({ side }: { side: Side }) {
  const { bind, card } = usePlay<PokemonBoard>();
  const n = side.hand_size;
  const hidden = Math.max(0, Math.min(12, n) - side.hand.length);
  return (
    <div className="pk-their-hand" data-their-hand="" ref={bind('pk:hand:foe')} aria-label={`Cards in their hand: ${n}`} data-say={side.hand.length ? 'Those that lie face up had to be shown.' : 'You do not see them.'}>
      {Array.from({ length: hidden }, (_, i) => <span key={i}><Back /></span>)}
      {side.hand.map((id) => <Thing key={id} id={id} data-id={id}>{card(id) ? <Scan card={card(id)!} width={80} /> : <Back />}</Thing>)}
      <b>{n}</b>
    </div>
  );
}

/** The Energy that a retreat takes: the one kind it can be paid with, or any. */
function pays(moves: readonly Move[], front: Card): Type {
  const kinds = new Set(moves.flatMap((m) => (m.kind === 'retreat' && !m.why_not ? m.id.split('|').slice(2) : [])).map((id) => front.energy?.find((e) => e.id === id)?.type));
  return kinds.size === 1 ? [...kinds][0] ?? 'Colorless' : 'Colorless';
}

/** What this turn still allows once: it lies there until it is used, and has the rim of what can be done as long as you hold what it takes. */
function Once({ side }: { side: Side }) {
  const { preview, board, hold, pointer, el, bind, drop, note, table: { moves } } = usePlay<PokemonBoard>();
  const kept = useRef(moves), kind = useRef<Type>('Colorless'); // there are none while a move is being shown, and in a question they are its answers
  const goesBack = !!hold && hold.source === side.active, [signed, setSigned] = useState(false); // taken up by its sign it is to go back, and not to attack: theirs had a red frame all the same (2026-12-29)
  useEffect(() => { if (!goesBack) setSigned(false); }, [goesBack]);
  if (board.whose_turn !== 'you') return <div className="pk-once" data-out="" />;
  const inHand = side.hand.map((id) => board.cards[id]).find((c) => c?.kind === 'Energy')?.type;
  const inPlay = [side.active, ...side.bench].flatMap((id) => (id && board.cards[id]?.energy) || [])[0]?.type;
  const thrown = side.discard.map((id) => board.cards[id]).find((c) => c?.kind === 'Energy')?.type;
  if (moves.length && !board.ask) { kept.current = moves; kind.current = inHand ?? inPlay ?? thrown ?? 'Colorless'; } // with it: thrown away for a card, the eye became a lit moon while that card still asked (2026-12-29)
  const energy = kind.current === 'Colorless' ? inHand ?? inPlay ?? 'Colorless' : kind.current;
  const front = side.active ? board.cards[side.active] : undefined;
  const all: [string, string, string, ReactNode, (m: Move) => boolean][] = [
    ['energy_attached_this_turn', 'Energy', 'One Energy a turn, from your hand onto one of your Pokémon', <Bead key="e" type={energy} />, (m) => m.kind === 'energy'],
    ['supporter_played_this_turn', 'Supporter', 'One Supporter a turn', <PersonSign key="p" />, (m) => m.kind === 'play' && board.cards[m.source!]?.kind === 'Supporter'],
    ['stadium_played_this_turn', 'Stadium', 'One Stadium a turn', <FlagSign key="f" />, (m) => m.kind === 'play' && board.cards[m.source!]?.kind === 'Stadium'],
    ['retreated_this_turn', 'Retreat', `Once a turn, drag your Active Pokémon onto one on the Bench${front ? `. It costs ${front.retreat ? `${front.retreat} Energy` : 'nothing'}` : ''}`, <SwapSign key="s" />, (m) => m.kind === 'retreat'],
  ];
  const stays = !!front && (!!front.notes?.includes("Can't retreat") || !!front.conditions?.some((c) => /^(Asleep|Paralyzed)$/.test(c)));
  /** Why it cannot be done at all in this turn. */
  const no = (key: string): string | null => (board.second_attack ? 'After the first attack only the second one is left' // the signs stood in full colour (2026-12-29)
    : key === 'supporter_played_this_turn' && board.turn === 1 ? 'No Supporter on the very first turn'
    : key === 'stadium_played_this_turn' && side.no_stadium_on_its_turn ? 'Scorching Earth: no Stadium this turn'
      : key === 'retreated_this_turn' && stays ? `${front!.name} can't retreat this turn` : null);
  return (
    <div className="pk-once" aria-label="Once this turn">
      {all.map(([key, name, words, sign, is]) => {
        const used = !!side[key] || !!no(key), can = !used && kept.current.some((m) => m.why_not === null && is(m));
        const bars = kept.current.find(is)?.why_not, lacks = bars?.startsWith('Retreating costs') && front?.energy, not = lacks ? `${front!.name} has ${lacks.length || 'none'}.` : bars ? `${bars}.` : name === 'Retreat' ? 'Not now.' : `You hold no ${name} card.`;
        const says = `${words}. ${side[key] ? 'Done for this turn.' : no(key) ? `${no(key)}.` : can ? 'You still can.' : not}`;
        const up = name === 'Retreat' && goesBack;
        const own = { 'aria-label': name, 'data-used': used ? '' : undefined, 'data-can': can ? '' : undefined, 'data-uses': (up && can) || preview?.change(`you.${key}`) ? '' : undefined, 'data-say': says };
        if (name !== 'Retreat' || !front) return <span key={key} {...own}>{sign}</span>;
        const back = board.ask ? 'Not now' : side[key] ? 'You retreated this turn' : no(key) ?? bars ?? 'Not now';
        const press = (touch: boolean) => {
          if (hold) flushSync(drop); // what was held is not given to the Active
          if (up) return;
          if (can && !board.ask) { takeUp(el(`thing:${side.active}`), touch); setSigned(true); }
          else note(back, 'pk:retreat');
        };
        return (
          <span key={key} {...own} data-signed={up && signed ? '' : undefined} ref={bind('pk:retreat')} role="button" tabIndex={0} data-own-touch="" aria-disabled={can ? undefined : true}
            onClick={() => press(pointer.current.touch)}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); if (!e.repeat) press(true); } }}>
            {sign}
            {up && can && <b className="pk-price"><b>{front.retreat ?? 0}</b><Bead type={pays(kept.current, front)} /></b>}
          </span>
        );
      })}
    </div>
  );
}

/** The signs of the turn, and the buttons by the hand. While an attack or an Ability is chosen, the big one uses it. */
function Foot({ side }: { side: Side }) {
  const { board, laid, note, table, make, again, fires, marked } = usePlay<PokemonBoard>(), asked = useRef({ n: -1, at: 0 }), { chosen } = useChosen(), used = useRef(-Infinity), use = fires ? null : chosen ?? again; // aimed at somebody the frame has the button, and there were two (2026-12-29)
  const own = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => { // its words fit the button: "To Fezandipiti ex" lost its first and its last line on a phone held sideways (2026-12-29)
    const big = own.current?.querySelector<HTMLElement>('.t-end');
    if (!big) return;
    big.style.fontSize = '';
    const { fontSize, minHeight } = getComputedStyle(big), high = parseFloat(minHeight) || Infinity; // nor does it grow: it lay on the number of the discard pile
    for (let px = parseFloat(fontSize); px > 13 && (big.offsetHeight > high + 1 || big.scrollHeight > big.clientHeight + 1 || big.scrollWidth > big.clientWidth + 1); px--) big.style.fontSize = `${px - 1}px`;
  });
  return (
    <div ref={own} className="pk-end" onClickCapture={(e) => {
      const now = performance.now(), n = table.step?.n ?? 0, out = !marked && leavesOut(board, laid, table.moves) && !!(e.target as Element).closest('.t-end');
      if (now - used.current < AGAIN_MS) e.stopPropagation(); // the second press of a double click, on what has come up in its place
      else if (out && (asked.current.n !== n || now - asked.current.at < AGAIN_MS)) {
        e.stopPropagation();
        if (asked.current.n !== n) { asked.current = { n, at: now }; note('Nothing is chosen. Press again if you mean it.', 'controls'); }
      }
    }}>
      <Once side={side} />
      <Controls>
        {use && <button type="button" className="t-button t-end pk-use" data-move={use.id} onClick={() => { used.current = performance.now(); make(use); }}>{wordOf(use)}</button>}
      </Controls>
    </div>
  );
}

/** A card that is taken up and needs nobody to be played for: its place is lit in the middle, as the Bench is for a Pokémon ("no place lit up", 2026-12-29). */
function Plays() {
  const { hold, aimed, board, table: { moves } } = usePlay<PokemonBoard>(), held = hold && board.cards[hold.source ?? ''];
  const goes = held && /^(Item|Supporter|Stadium)$/.test(held.kind) && moves.some((m) => m.source === hold.source && m.why_not === null && !m.targets.length);
  return goes ? <i className="pk-plays" data-aimed={aimed ? '' : undefined} aria-hidden /> : null;
}

/** The Stadium card, as the sign of the place. */
function Sign({ id }: { id: string }) {
  const { card } = usePlay<PokemonBoard>();
  const c = card(id);
  if (!c?.name) return null;
  return <Thing id={id} className="pk-sign"><Painting art={c.art} width={180} /><span>{c.name}</span></Thing>;
}

/** The Stadium in play, by its name. */
const placeOf = (board: PokemonBoard): string | null => (board.stadium ? board.cards[board.stadium]?.name ?? null : null);
/** Whether a place has just come that was not there before in this match: then the cards step back for a breath and it is looked at. It goes by the place and not by the
 * step that brought it: they use a Stadium in the moment in which it lies there. */
function useLooks({ step, steps, lookingBack }: BoardProps<PokemonBoard>['table']): boolean {
  const name = step ? placeOf(step.board) : null, was = useRef(name), [looks, setLooks] = useState(false);
  useEffect(() => {
    const came = was.current !== name;
    was.current = name;
    if (!came || !name || !step || lookingBack || still()) return undefined;
    let n = step.n;
    while (n > 0 && placeOf(steps[n - 1].board) === name) n--;
    if (steps.slice(0, n).some((s) => placeOf(s.board) === name)) return undefined;
    setLooks(true);
    const timer = setTimeout(() => setLooks(false), BREATH_MS);
    return () => { clearTimeout(timer); setLooks(false); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- one place, one look
  }, [name]);
  return looks;
}

function Table({ board, table }: BoardProps<PokemonBoard>) {
  const { preview, hold, aimed, marked, laid } = usePlay<PokemonBoard>();
  const { ask } = board, refuses = !!ask?.may_stop && board.phase !== 'setup' && !marked && !laid.size && !ask.picked.length;
  const mine = table.page?.decks.you.name, theirs = table.page?.decks.foe.name;
  useEffect(() => { // once the hand is dealt; theirs first, nobody has seen those yet
    const soon = mine && theirs ? setTimeout(() => { void decksAhead([theirs, mine]); groundsAhead(); }, 1500) : undefined;
    return () => clearTimeout(soon);
  }, [mine, theirs]);
  const near = board.turn > 0 && Math.min(board.you.prizes_left, board.foe.prizes_left) <= 2;
  useEffect(() => { if (near) endPlacesAhead(); }, [near]);
  const won = table.ended?.won ?? null; // put away, the last page leaves the table as it stood: who had lost lay flat there and could not be read (2026-12-28)
  const toss = useToss();
  const then = hold && preview ? (preview.board as PokemonBoard).stadium : undefined;
  const name = board.stadium ? board.cards[board.stadium]?.name ?? null : null, peek = then === undefined || then === board.stadium ? undefined : typeof then === 'string' ? (preview!.board as PokemonBoard).cards[then]?.name ?? null : null;
  const looks = useLooks(table);
  return (
    <Choice>
    <div className="pk" data-own-light="" data-own-blow="" data-own-spent={table.step?.kind === 'evolve' ? '' : undefined /* the card goes into the Pokémon: Evolve.tsx */} data-dark={isDark(name) ? '' : undefined} data-pale={isPale(name) ? '' : undefined} data-looks={looks ? '' : undefined} data-turn={board.whose_turn ?? 'none'} data-phase={board.phase} data-tray={inTray(board) ? '' : undefined} data-refuses={refuses ? '' : undefined} data-holding={hold ? '' : undefined} data-under={preview && !aimed ? '' : undefined} data-toss={toss ? '' : undefined} data-won={won === null ? undefined : String(won)} data-over={table.over && !table.lookingBack ? '' : undefined}>
      <HeldUp board={board} source={table.step?.source ?? null} />
      <Court stadium={name} peek={peek} glad={!!won && !still()} late={lateOf(board)} />
      <Stir />
      <i className="pk-light" data-who="you" aria-hidden /><i className="pk-light" data-who="foe" aria-hidden />
      <div className="pk-field">
        <Prizes who="you" side={board.you} />
        <Prizes who="foe" side={board.foe} />
        <TheirHand side={board.foe} />
        {board.stadium && <Sign id={board.stadium} />}
        <Plays />
        <Bench who="foe" side={board.foe} />
        <Bench who="you" side={board.you} />
        <Front who="foe" side={board.foe} />
        <Front who="you" side={board.you} />
        <Piles who="foe" side={board.foe} />
        <Piles who="you" side={board.you} />
        <Meets />
      </div>
      <PokemonHand />
      <Foot side={board.you} />
      <Asked board={board} />
      <i className="pk-dim" aria-hidden />
      <Lands />
      <Fx />
      {toss?.up && <Toss who={toss.who} />}
      {won && table.over?.cause !== 'prizes' && !still() && <Cheer /> /* the last Prize card brings its own */}
    </div>
    </Choice>
  );
}

/** "3 Water Energy", and not each by itself. */
const counted = (names: readonly string[]): string => [...new Set(names)].map((name) => { const n = names.filter((one) => one === name).length; return n > 1 ? `${n} ${name}` : name; }).join(', ');

/** An answer to a card's question, as the card says it. */
const OWN: [RegExp, string][] = [
  [/^Take back (.*)$/, 'takes back $1'], [/^Take (.*)$/, 'takes $1'], [/^Discard (.*)$/, 'discards $1'], [/^Attach (.*)$/, 'attaches $1'], [/^Move (.*)$/, 'moves $1'],
  [/^Start with (.*)$/, 'starts with $1'], [/^Go (first|second)$/, 'goes $1'], [/^Hit (.*)$/, 'hits $1'],
];

/**
 * What a step did, in one line: "attacks with Arm Press: 160 damage, and Scream Tail is Knocked Out". Only its first word is turned for
 * the one who did it ("You attack ..."), so whatever follows speaks of the cards.
 */
function tell(step: Step<PokemonBoard>, before: PokemonBoard): string {
  const card = (id: string | null | undefined) => (id ? step.board.cards[id] ?? before.cards[id] : undefined);
  const was = (id: string | null | undefined) => (id ? before.cards[id] ?? step.board.cards[id] : undefined);
  const name = card(step.source)?.name ?? 'a card';
  const at = was(step.targets[0])?.name;
  const beats = step.beats as unknown as PkBeat[];
  const harm = beats.filter((b) => ['damage', 'counters', 'recoil'].includes(b.kind) && b.n), hits = harm.map((b) => (harm.length === 1 && b.on === step.targets[0] ? `${b.n} damage` : `${b.n} to ${was(b.on)?.name}`));
  const healed = beats.find((b) => b.kind === 'heal' && b.n), moved = healed && harm.length === 1 ? `${harm[0].n} damage from ${was(healed.on)?.name} to ${was(harm[0].on)?.name}` : null; // damage counters go from one to another
  const out = beats.filter((b) => b.kind === 'ko').map((b) => was(b.on)?.name).filter(Boolean);
  const falls = out.length ? `${counted(out as string[]).replace(/, ([^,]*)$/, ' and $1')} ${out.length > 1 ? 'are' : 'is'} Knocked Out` : '', andFalls = falls && `, and ${falls}`;
  const lay = before.ask?.lay;
  if (lay && !lay.of && step.targets.length && /^(part|pick)$/.test(step.kind)) {
    if (lay.energy) return `attaches ${lay.energy} Energy to ${at}`;
    if (step.kind === 'part') return ''; // told with the last of them
    const put = { ...lay.put };
    put[step.targets[0]] = (put[step.targets[0]] ?? 0) + 1;
    const all = Object.values(put).reduce((sum, n) => sum + n, 0);
    /** From what it had before the first of them: the list said "50 → 40 HP" of one that had 70 (2026-12-29). */
    const left = (id: string, n: number) => { const had = (was(id)?.hp_left ?? 0) + 10 * (n - (id === step.targets[0] ? 1 : 0)); return `${had}\u00a0→\u00a0${Math.max(0, had - 10 * n)}\u00a0HP`; };
    return `puts ${all} damage counter${all > 1 ? 's' : ''}: ${Object.entries(put).map(([id, n]) => `${n} on ${was(id)?.name} (${left(id, n)})`).join(', ')}${andFalls}`;
  }
  const lacks = beats.find((b) => b.lacks)?.lacks; // "Duskull and Pidgey": Evolution found one for the other
  const nothing = lacks ? `, with none in the deck for ${lacks}` : beats.some((b) => b.kind === 'nothing' || (b.kind === 'look' && b.missed)) ? ', which finds nothing' : '';
  const held = beats.find((b) => b.held), off = held ? `: ${was(held.held)?.name} lets no damage through` : '';
  const tail = `${moved ? `: ${moved}` : hits.length ? `: ${hits.join(', ')}` : off}${moved || hits.length ? andFalls : falls && `: ${falls}`}`;
  // What goes from the discard pile into the deck, all of it with the last answer: "They choose: Done" was their Super Rod (2026-12-29).
  const by = step.by ?? 'you', was0 = before[by], is = step.board[by];
  const back = /^(pick|stop)$/.test(step.kind) && is.deck > was0.deck ? was0.discard.filter((id) => !is.discard.includes(id)).map((id) => was(id)?.name).filter((n): n is string => !!n) : [];
  const came = before.phase === 'setup' ? [] : step.board.foe.bench.concat(step.board.you.bench).filter((id) => !before.cards[id]?.place).map((id) => step.board.cards[id].name);
  switch (step.kind) {
    case 'energy': return `attaches ${name} to ${at}`;
    case 'bench': return `puts ${name} on the Bench`;
    case 'evolve': return `evolves ${at} into ${card(step.targets[0])?.name}${nothing}`;
    case 'retreat': return `retreats ${was(step.source)?.name} for ${at}`;
    case 'play': {
      const got = beats.find((b) => /^(find|recover)$/.test(b.kind)), names = got?.names ?? [];
      // Iono: your hand was another one, and nothing said how it came (2026-12-29).
      const mine = before.you.hand.filter((id) => id !== step.source), now = step.board.you.hand;
      if (mine.length && now.length && !mine.some((id) => now.includes(id))) {
        const both = step.by === 'foe' || beats.some((b) => b.kind === 'draw' && b.seat === 'foe');
        return `plays ${name}: ${now.length} new cards for your ${mine.length}${both ? `, ${step.board.foe.hand_size} for their ${before.foe.hand_size - (step.by === 'foe' ? 1 : 0)}` : ''}`;
      }
      return `plays ${name}${at ? ` on ${at}` : ''}${tail}${names.length && new Set(names).size < 3 ? `, which ${got!.kind === 'find' ? 'finds' : 'brings back'} ${counted(names)}` : nothing}`;
    }
    case 'stadium': return `uses ${name}${nothing}`;
    case 'ability': return `uses ${card(step.source?.split(':')[0])?.ability?.name ?? was(step.source?.split(':')[0])?.ability?.name ?? 'an Ability'}${at && !moved ? ` on ${at}` : ''}${tail}${nothing}`;
    case 'attack': return `attacks with ${step.label.split(':')[0]}${tail}${nothing}`;
    case 'pick': case 'part': case 'promote': case 'alone': {
      if (step.label === 'Ready') return 'is ready';
      if (back.length) return `shuffles back ${counted(back)}`;
      const cards = beats.find((b) => b.kind === 'find' || b.kind === 'recover' || b.kind === 'discard');
      if (cards?.names?.length) return `${cards.kind === 'discard' ? 'discards' : 'takes'} ${counted(cards.names)}${cards.asked_by ? ` ${cards.kind === 'discard' ? 'for' : 'with'} ${cards.asked_by}` : ''}${nothing && `${nothing} more`}`;
      if (moved) return `moves ${moved}${andFalls}`;
      const paid = /^Discard (.*?) from .*: (\d+ more)$/.exec(step.label);
      const struck = beats.find((b) => b.kind === 'strike' && b.name);
      if (paid) return `discards ${paid[1]} for ${paid[2]}${struck && hits.length ? `, and ${struck.name} strikes${tail}` : ''}`; // Hail Blade, one by one; the last brings the blow: the last page told only of the Energy, then the list left the last Energy out, and 180 did not add up (2026-12-29)
      const did = step.label.replace(/ \((?:Active|Bench \d+)\)/g, '').replace(/\btheir\b/g, step.by === 'foe' ? 'your' : 'their'), fresh = came; // "They hit their Kirlia" was yours (2026-12-29)
      if (/^Put .* on the Bench$/.test(did)) return step.kind === 'part' ? '' : `puts ${fresh.length ? counted(fresh) : did.slice(4, -13)} on the Bench`; // all that come with the last answer: one of two was left out (2026-12-28)
      if (step.kind === 'pick' && !at && fresh.length) return `puts ${counted(fresh)} on the Bench`; // several alike, taken at once
      if (/^Evolve /.test(did) && at) return `evolves ${at} into ${card(step.targets[0])?.name}${nothing}`;
      const given = /^(?:Attach )?(.* Energy) to (.*)$/.exec(did);
      if (given) return `attaches ${given[1]} to ${given[2]}`;
      if (did.startsWith('Shuffle back ')) return `shuffles${did.slice(7)}`;
      if (/^Take from /.test(step.label)) return ''; // told with the next answer: how much, from whom to whom
      if (hits.length && step.label.startsWith('Puts ')) return `p${step.label.slice(1).split(':')[0]}${tail}`; // damage counters
      if (step.label.startsWith('Puts ')) return `p${step.label.slice(1)}`; // what the other side lays down before the first turn
      const own = OWN.find(([is]) => is.test(did));
      const away = Object.keys(before.cards).filter((c) => before.cards[c].fallen && !step.board.cards[c]?.place).map((c) => before.cards[c].name); // Knocked Out by the answer before this one
      if (own) return `${did.replace(...own)}${tail}${away.length ? `, and ${counted(away)} ${away.length > 1 ? 'go' : 'goes'} to the discard pile` : ''}`;
      const send = /^Send in (.*?)( \(|$)/.exec(step.label);
      if (send) return `sends in ${send[1]}`;
      return `${(at ? `chooses ${at}` : `chooses: ${step.label}`)}${tail}`;
    }
    case 'stop': return back.length ? `shuffles back ${counted(back)}` : step.label === 'Ready' ? 'is ready' : came.length ? `puts ${counted(came)} on the Bench` : /^Strike for \d+$/.test(step.label) ? `strikes${step.label.slice(6)}${andFalls}` : `chooses: ${step.label}`;
    case 'end': return 'ends the turn';
    default: return step.label;
  }
}

/** What the tray gives (lay.tsx). Who waits on the Bench goes in when it is pulled onto the Active, as the Active goes back when it is pulled onto them: one retreat, from either end (2026-12-28: nothing happened, and nothing said why). And an Energy card of the hand goes where an Ability can attach it too, once the turn's own is used (Super Cold): dropped on a Pokémon, it is the Ability that does it. */
function moves(every: Move[], board: PokemonBoard): Move[] {
  const all = onTheTable(trayMoves(every, board), board);
  const own = new Set(all.flatMap((m) => (m.kind === 'energy' && !m.why_not ? [m.source] : []))), said = new Set<string>();
  return all.map(onItself).concat(all.flatMap((m) => {
    const card = m.kind === 'ability' && !m.why_not ? board.cards[m.source!.split(':')[0]]?.attaches : null, way = `${card} ${m.targets[0]}`;
    if (!card || own.has(card) || said.has(way)) return []; // two that have it do the same
    said.add(way);
    return [{ ...m, source: card }];
  }), fromTheBench(all), switched(all, board));
}

/** What a Benched one does to itself has a place on its own card (`Itself` in Mon.tsx): as a box with words it lay over two others who could have had the Energy (2026-12-29). */
const onItself = (m: Move): Move => (m.kind === 'ability' && m.source !== null && m.targets.length === 1 && m.targets[0] === m.source ? { ...m, targets: [`${m.source}:self`] } : m);

/** Which Energy is asked for, and then to whom it goes: pulled from the one onto the other it is both answers (`brings`). Nothing happened, and nobody said why (2026-12-29). */
const switched = (all: Move[], { ask, you, cards }: PokemonBoard): Move[] => (ask?.source !== 'Energy Switch' || ask.where !== 'energy' ? [] : all.flatMap((m) => {
  const [energy] = m.targets, on = [you.active, ...you.bench].filter((id): id is string => !!id);
  return m.kind !== 'pick' || m.why_not || m.source ? [] : on.filter((id) => !cards[id]?.energy?.some((e) => e.id === energy)).map((id) => ({ ...m, source: energy, targets: [id], pulled: true }));
}));

/** Not where an Ability of its own goes to the Active: that is what pulling it there does. */
const fromTheBench = (all: Move[]): Move[] => all.flatMap((m) => {
  const [goes] = m.targets;
  return m.kind === 'retreat' && !m.why_not && !all.some((o) => o.kind === 'ability' && !o.why_not && o.source === goes && o.targets.includes(m.source!))
    ? [{ ...m, source: goes, targets: [m.source!, ...m.targets.slice(1)], pulled: true }] : [];
});

const Show = ({ cards, children, place = '' }: { cards: [string, string][]; children?: ReactNode; place?: string }) => (
  <div className="pk-intro">
    <Scenery name={place} />
    {cards.map(([art, where]) => <span key={where} data-where={where}>{art ? <Painting art={art} width={200} /> : <Back />}</span>)}
    {children}
  </div>
);

export default defineGame<PokemonBoard>({
  id: 'pokemon',
  name: 'Pokémon',
  line: 'Build up one Pokémon until it knocks theirs out. Take six Prize cards.',
  theme: {
    '--t-ground': '#eef4f3', '--t-ink': '#1b2b45', '--t-panel': '#ffffff', '--t-panel-ink': '#1b2b45', '--t-accent': '#2458b8',
    '--t-accent-ink': '#ffffff', '--t-can': '#ffcb1f', '--t-aim': '#e2352b', '--t-good': '#1f9550', '--t-bad': '#d22c35',
    '--t-font': "'Jost', 'Century Gothic', Futura, sans-serif", '--t-display': "'Jost', 'Century Gothic', Futura, sans-serif", '--t-radius': '12px', '--t-card-w': '150px',
  },
  fonts: 'https://fonts.googleapis.com/css2?family=Jost:wght@500;600;700;800;900&display=swap',
  Picture: () => <div className="pk-door"><Scenery name="" /></div>,
  DeckStands: Leader,
  Board: Table,
  dealsItself: true,
  Face,
  terms: TERMS,
  plain: ['Energy', 'Bench', 'Active Pokémon', 'Prize card', 'Supporter', 'Stadium', 'Knocked Out', 'Knocks Out', 'Weakness', 'Ability', 'ex'],
  says: (_, where) => (where === 'hand' ? ['name'] : []),
  wiki: true,
  toldOf: ({ you: { prize_cards_known: known } }) => (Array.isArray(known) ? [{ name: 'Your Prize cards', cards: known.map((name) => `card-${slug(String(name))}`) }] : []),
  signs: withSigns,
  uses: platesOf,
  emptyDeck: 'Who cannot draw a card at the start of a turn loses the match.',
  about: (card, _, board) => ({
    ...cardSays(card), now: onIt(card, board) || undefined,
    announced: card.kind === 'Pokémon' || card.kind === 'Energy' ? null : undefined, // it goes onto the table, with its words
    wiki: `card-src-cards-pokemon-printed-cards-${slug(card.name)}`,
    terms: [card.tera ? 'Tera' : '', card.ace_spec ? 'ACE SPEC' : ''].filter(Boolean),
  }),
  heavy: (card) => (card?.hp ? Math.min(1, card.hp / 330) : 0.15), // a grown Pokémon goes down harder than a small one, and a card of paper hardly
  lesson,
  intro: [
    {
      title: 'Give your Pokémon Energy',
      text: 'Once a turn, drag an Energy card onto one of your Pokémon. It stays there. When an attack has all the Energy it needs, drag it onto their Pokémon. That ends your turn.',
      picture: (
        <Show cards={[['pokemon/sv1-244', 'left'], ['pokemon/sv8pt5-165', 'right']]}>
          <span className="pk-intro-beads"><Bead type="Lightning" /><Bead type="Lightning" /><Bead type="Colorless" /></span>
        </Show>
      ),
    },
    {
      title: 'Take your six Prize cards',
      text: 'For each of their Pokémon that you Knock Out you take a Prize card. A Pokémon ex gives you two. Take your sixth and you win.',
      picture: <Show place="Beach Court" cards={[['', 'p1'], ['', 'p2'], ['', 'p3'], ['', 'p4'], ['', 'p5'], ['', 'p6']]} />,
    },
  ],
  tell,
  beat,
  saysGone: (step) => step.beats.some((b) => b.kind === 'ko'), // its line says who is Knocked Out
  // Their Energy is a bead that flies to its Pokémon: it says itself what it is, no card is held up for it.
  reads: (step) => (step.kind === 'energy' || step.kind === 'alone' ? null : true),
  // What their card or Ability asks them is one deed with it, and so is one Ability used again and again (Psychic Embrace). Your blow has its time all the same.
  goesOn: (step, last) => (step.by === 'foe' && last.by === 'foe' && ((/^(pick|part|stop)$/.test(step.kind) && /^(play|ability|stadium|pick|part)$/.test(last.kind)) || (step.kind === 'ability' && last.kind === 'ability' && step.source === last.source)) ? true : undefined),
  // An evolution is seen to its end; who comes to the front has come there; and Energy lies on its Pokémon before that one attacks with it.
  leaves: (step, before, next) => Math.max(still() || placeOf(step.board) === placeOf(before) || !placeOf(step.board) ? 0 : (step.by === 'foe' ? BREATH_MS : OPENS_MS) * (COMMON_MS / PACES[readPace()]), rolls(step.n, step.board) * (COMMON_MS / PACES[readPace()]), growsFor(before, step.board, step, !next || next.kind === 'turn'), seenFor(before, step.board, step, next), still() ? 0 : begunFor(before, step.board), /^(retreat|promote)$/.test(step.kind) ? DOWN_MS : 0, next?.kind === 'attack' && energyCame(before, step.board).length ? BEAD_MS + 90 : 0) / COMMON_MS,
  outOf: (id, _step, before, now) => cameOutOf(id, before, now),
  they: true,
  TurnSign: Turn,
  turnName: (board) => (board.turn ? `Turn ${Math.ceil(board.turn / 2)}` : 'Setting up'), // the rules count both sides' turns: "Turn 4" stood over my second (critic-11b, 2026-12-24)
  whose: (board) => (board.turn ? board.whose_turn : null),
  // Who only sends in a new Active at the end of the other side's turn is not up yet: "Your turn" stood over that question, and came once more (2026-12-29).
  fires: (move) => (move.kind === 'ability' && !move.targets.length ? false // the button that names it makes it: `Foot`
    : move.kind === 'retreat' || move.targets.length > 1 ? true : undefined),
  firstAtOnce: true, // whom it hits or who comes in is shown by what is asked next: the attack, the Energy
  wants: (_, board, picked) => (picked.some((p) => p === `thing:${board.foe.active}`) ? 'Which attack?' : 'Which Energy?'),
  yourMove: (board) => (board.second_attack ? 'Attack once more' : onSide() && onlySaid(board) ? askedFor(board.ask!) : undefined),
  banner: (board) => (board.turn && board.whose_turn === 'you' ? 'Your turn' : null),
  theirBanner: (board) => (board.turn && board.whose_turn === 'foe' ? 'Their turn' : null),
  endMove: (moves: Move[]) => moves.find((m) => m.kind === 'end') ?? moves.find((m) => m.kind === 'stop'),
  endWord: (move) => (move.kind === 'stop' ? move.label : 'End turn'),
  modeName: (move, board) => modeName(move, board),
  // What a Benched Pokémon or the Stadium does stands on it, and is read under the pointer.
  again: (id, board) => board.you.bench.includes(id) || id === board.stadium,
  // Where Undo takes it back a click is the whole answer. A finger has not seen yet what lies under it. And who is laid down as the match
  // begins comes out of the hand: a click lifts it and does not play it (the owner's rule for every card in a hand; critic-12, 2026-12-24).
  // Nor does a finger's first touch ever answer: the one Pokémon that Artazon found went onto the Bench with it, where "None" was asked too (2026-12-29).
  atOnce: (move, { ask, phase }, touch) => !touch && phase !== 'setup' && ask?.final?.includes(move.id.split('|')[1]) === false,
  moves,
  lays,
  brings,
  between,
  pickWord,
  // Who is benched as the match begins is no question.
  yesWord: (move, board) => (board.phase === 'setup' ? undefined : pickWord(move)),
  cause: (over) => {
    if (over.cause === 'prizes') return over.won ? 'You took your last Prize card' : 'They took their last Prize card';
    if (over.cause === 'no_pokemon') return over.won ? 'They have no Pokémon left' : 'You have no Pokémon left';
    if (over.won === null) return 'It was over for both at once';
    if (over.cause === 'deck_out') return over.won ? 'They had no card left to draw' : 'You had no card left to draw';
    return over.cause;
  },
  ends: () => ENDS_MS,
  Ending: (page) => <Ending {...page} tell={tell} />,
  dies: (from, to) => /\.(active|bench)$/.test(from) && (to === null || /discard/.test(to)),
});
