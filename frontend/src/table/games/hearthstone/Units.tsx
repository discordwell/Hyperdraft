/** What stands in the windows: minions, and the two heroes with their arms. */
import { useEffect, useRef } from 'react';
import { Pile, Thing, usePlay } from '../../kit';
import { useBaked } from './bake';
import { useComes, useLate, useSettled } from './doing';
import { Back, Held } from './Face';
import { Fall } from './Fall';
import { painted, sceneOf } from './scenes';
import { Gem, Numeral } from './Gem';
import { at } from './Hearth';
import type { Layout } from './layout';
import { Pane, Picture, useScale } from './Pane';
import { chosenPower, useForeseen, useSecondClick } from './Power';
import { JEWELS, Mark, lasting } from './signs';
import { arrived, known, type Hearthstone, type Side } from './types';

type Who = 'you' | 'foe';
const edgeOf = (who: Who) => (who === 'you' ? 'warm' : 'cool');

function Over({ what, seed, much, size: [w, h] }: { what: 'frost' | 'cracks'; seed: number; much?: number; size: [number, number] }) {
  const k = useScale(), got = useBaked({ what, w: Math.round(w * k), h: Math.round(h * k), seed: seed % 5, much });
  return <Picture of={got?.on} className={`hs-over hs-${what}`} />;
}

/** Taunt: it stands behind wrought iron. */
export const Iron = () => (
  <svg className="hs-iron" viewBox="0 0 176 226" preserveAspectRatio="none" aria-hidden>
    <path d="M0 226V0H22V9Q88 -7 154 9V0H176V226ZM10 220H166V30Q88 -2 10 30Z" />
    {[[8, 7], [168, 7], [5, 76], [171, 76], [5, 152], [171, 152]].map(([x, y]) => <circle key={`${x} ${y}`} cx={x} cy={y} r="3.4" />)}
  </svg>
);

export function Minion({ id, ghost, who, size }: { id: string; ghost: boolean; who: Who; size: [number, number] }) {
  const { card: find, preview, board } = usePlay<Hearthstone>();
  const found = useSettled(find(id), useLate(`as:${id}`)), late = useLate(id), acts = useLate(`lit:${id}`), comes = useComes(id);
  const hurt = useSettled(known(found) ? (found.max_health ?? 0) - (found.health ?? 0) : 0, late);
  const light = ghost || (known(found) && board.active === who && (who === 'you' ? !!found.can_attack : found.can_attack || !found.new)), lit = useSettled(light, acts);
  const cold = useSettled(known(found) && !!found.frozen, late); // white when what freezes it is there
  if (!known(found)) return <Thing id={id} ghost={ghost} className="hs-minion"><Back edge={edgeOf(who)} /></Thing>;
  const card = found, words = card.keywords ?? [], seed = [...id].reduce((n, c) => n + c.charCodeAt(0), 0);
  const fate = ghost ? null : preview?.fate(id)?.kind, then = ghost ? undefined : (preview?.board.cards[id] as typeof card | undefined);
  const lost = (c: typeof card) => (c.max_health ?? 0) - (c.health ?? 0), deep = (c: typeof card, gone = lost(c)) => (gone * 2 >= (c.max_health ?? 1) ? 2 : gone > 0 ? 1 : 0);
  const cracked = deep(card, hurt), will = fate === 'dies' ? 3 : then && typeof then.health === 'number' && lost(then) > lost(card) ? Math.max(1, deep(then)) : 0;
  const life = lasting(card), jewels = words.filter((w) => JEWELS[w] && !((w === 'Rush' || w === 'Charge') && !card.new));
  const has = (w: string) => (words.includes(w) ? (then && Array.isArray(then.keywords) && !then.keywords.includes(w) ? 'goes' : '') : undefined);
  return (
    <Thing
      id={id} ghost={ghost} className="hs-minion" data-own={id} data-own-way={comes ? '' : undefined} data-who={who} data-lit={lit ? '' : undefined} data-new={!ghost && arrived(board, who, card) ? '' : undefined} data-taunt={has('Taunt')} data-shield={has('Shield')}
      data-stealth={has('Stealth')} data-frozen={cold ? '' : undefined}
    >
      {words.includes('Taunt') && <Iron />}
      <Pane art={card.art} shape="pane" edge={edgeOf(who)} size={size} />
      {cracked > 0 && fate !== 'dies' && <Over what="cracks" seed={seed} much={cracked} size={size} />}
      {will > 0 && <Over what="cracks" seed={seed + (will === cracked ? 1 : 0)} much={will} size={size} />}
      {(cold || then?.frozen === true) && <Over what="frost" seed={seed} size={size} />}
      {words.includes('Stealth') && <span className="hs-veil" />}
      {words.includes('Shield') && <span className="hs-second" />}
      {(jewels.length > 0 || life) && (
        <span className="hs-jewels">
          {jewels.map((w) => <i key={w} data-jewel={w} title={w}><Mark sign={JEWELS[w]} /></i>)}
          {life && <i data-jewel={life}><Mark sign={life === 'dies' ? 'broken' : 'bell'} /></i>}
        </span>
      )}
      <Gem kind="attack" of={`${id}.attack`} className="hs-attack" label="Attack" printed={card.printed_attack} floats={false} falls={fate === 'dies'} />
      <Gem kind="health" of={`${id}.health`} className="hs-health" label="Health" most={card.max_health} floats={false} falls={fate === 'dies'} printed={card.printed_health} whole={card.max_health} />
    </Thing>
  );
}

/** What stands against a hero, at the life it will be taken from: how much, in the turn to come (or still, in its own), beside it
 * what a card lying open in the enemy's fire takes besides, and a skull when that is enough. */
function Threat({ who, side }: { who: Who; side: Side }) {
  const { preview, board, card, hold, standing, bind, table } = usePlay<Hearthstone>();
  const fire = (s: Side) => s.threat_from_their_hearth ?? 0, all = (s: Side) => s.threat + fire(s);
  const will = preview?.board[who] as Side | undefined, then = will && typeof all(will) === 'number' ? will : side;
  if (board.phase !== 'main' || (table.over && !table.lookingBack) || (!all(side) && !all(then))) return null; // a match given up stays in its turn, and no turn comes
  if (will && (['you', 'foe'] as const).some((w) => (preview!.board[w] as Side).life === 0)) return null; // the move that is weighed ends it: a skull with a 0 stood at who falls
  const kills = all(then) >= Number(then.life) + Number(then.armor);
  const own = !hold && standing(side.hero) !== 'spot'; // else what is touched here is the hero
  const { name, text } = dealing(then, who, board.active === who, kills, (id) => card(id)?.name ?? 'a card', board[who === 'you' ? 'foe' : 'you'].power);
  return (
    <span ref={bind(`threat:${who}`)} className="hs-threat" aria-label={name} data-say={own ? `${name}. ${text}` : undefined} data-own-touch={own ? '' : undefined} data-kills={kills ? '' : undefined}
      data-change={all(then) === all(side) ? undefined : (all(then) < all(side)) === (who === 'you') ? 'good' : 'bad'}>
      {/* A blow that may come and not one that has: "-3" beside the life was read as what had just been lost, in two rounds of players (2026-12-29). */}
      <Mark sign={kills ? 'skull' : 'sword'} />
      {(then.threat > 0 || !fire(then)) && <Numeral text={String(then.threat)} />}
      {fire(then) > 0 && <i><Mark sign="flame" /><Numeral text={`${then.threat > 0 ? '+' : ''}${fire(then)}`} /></i>}
      {/* What they hold may come on top of it: read as all there is, 16 stood there and 30 came, 14 of them from three cards of the hand (a player, 2026-12-29). */}
      {who === 'you' && !kills && board.foe.hand_size > 0 && <i className="hs-more"><Mark sign="card" /><b>?</b></i>}
    </span>
  );
}

/** What the red number at a hero's life says, taken apart: `next`: in the turn that comes and not in the one that is on. */
export function dealing(side: Side, who: Who, next: boolean, kills: boolean, name: (id: string) => string, power: string): { name: string; text: string } {
  const fire = side.threat_from_their_hearth ?? 0, by = Number(side.threat_by_power) || 0, there = side.threat - by, theirs = who === 'you', hero = `the hero power (${name(power)})`;
  const all = (what: (string | false)[]) => `With ${what.filter(Boolean).join(', ').replace(/, ([^,]*)$/, ' and $1')}`;
  // With the one card out of their fire it is another turn, whose mana may not pay for the power too: so it is told as a whole, and not as so much more.
  const from = [side.threat_from_their_hearth_by, side.threat_from_their_hearth_burned].filter(Boolean).join(' and ');
  const sum = fire > 0 ? `${all([there > 0 && 'what is in play', !!side.threat_from_their_hearth_with_power && hero, `${from} from their fire`])}${side.threat ? `. Without ${from} it is ${side.threat}` : ''}`
    : there > 0 && by > 0 ? `${there} with what is in play, ${by} with ${hero}` : there > 0 || by > 0 ? all([there > 0 && 'what is in play', by > 0 && hero]) : '';
  return {
    name: `${theirs ? 'They' : 'You'} can deal ${side.threat + fire} ${next ? 'next turn' : 'this turn'}`,
    text: `${sum || 'Nothing in play can reach the hero'}. ${kills ? `That is enough to kill ${theirs ? 'you' : 'them'}.` : `${theirs ? 'What they hold in their hand can come on top of it' : 'Cards in your hand are not counted'}.`}`,
  };
}

/** The steps on whose boards a window has been seen broken already. Whoever looks back and returns to the last page comes to the same one: there it lies broken, and does not
 * break a second time (2026-12-29). Looked back at step by step, or played again, the blow is shown whole. */
const SEEN = new WeakSet<object>();
const LAY = { current: false };

export function Hero({ who, side, layout }: { who: Who; side: Side; layout: Layout }) {
  const play = usePlay<Hearthstone>(), { card, table, preview, board } = play, again = useSecondClick(), foreseen = useForeseen(), chosen = who === 'you' && chosenPower(play) !== null;
  const hero = card(side.hero), power = card(side.power), weapon = side.weapon ? card(side.weapon) : undefined, box = layout.hero[who];
  const can = (id: string) => table.moves.some((m) => m.source === id && m.why_not === null), now = board.active === who;
  const lands = useLate(side.hero);
  const arms = preview?.board[who] as Side | undefined, coming = arms && typeof arms.weapon === 'string' && arms.weapon !== side.weapon ? arms.weapon : null;
  const comes = coming ? card(coming) : undefined;
  // A window that is about to go: by the stones on their way to it, by the move being weighed, or because he has fallen.
  const { beat, beats } = table, thrown = beat?.kind === 'stone' ? beat : null;
  const broken = side.life <= 0 && !thrown, stood = useRef(false);
  useEffect(() => { stood.current = !broken; }, [broken]);
  const lay = broken && !table.lookingBack && !!table.step && SEEN.has(table.step);
  useEffect(() => { if (broken && table.step) SEEN.add(table.step); }, [broken, table.step]);
  const ends = thrown?.into === side.hero && table.coming?.board[who].life === 0;
  const cracked = broken ? 1 : ends ? (0.8 * (beats.filter((b) => b.kind === 'stone').length - 1)) / Number(thrown.of) : arms?.life === 0 ? 0.82 : 0;
  // The country behind his window is at hand before it can burst.
  const art = hero?.art;
  useEffect(() => {
    const scene = sceneOf(art), timer = scene && setTimeout(() => void painted(scene), 5000);
    return () => clearTimeout(timer);
  }, [art]);
  const threw = useRef(false); // the stones have all landed when he falls
  useEffect(() => { threw.current = !!thrown; }, [thrown]);
  if (!hero || !power) return null;
  return (
    <>
      <Thing id={side.hero} className="hs-hero" data-who={who} data-lit={now ? '' : undefined} data-frozen={hero.frozen ? '' : undefined} data-falls={broken ? '' : undefined} style={{ ...at(box), '--rise': box.rise / box.h } as React.CSSProperties}>
        <Pane art={hero.art} shape="hero" edge={edgeOf(who)} size={[box.w, box.h]} />
        {hero.frozen && !broken && <Over what="frost" seed={3} size={[box.w, box.h]} />}
        {(broken || cracked > 0) && <Fall who={who} l={layout} art={hero.art} cracked={cracked} broken={broken} stood={lay ? LAY : stood} late={threw.current ? 0 : lands} />}
        <Gem kind="attack" of={`${side.hero}.attack`} className="hs-attack" quiet label="Attack" floats={false} />
        <Gem kind="armor" of={`${who}.armor`} className="hs-armor" quiet label="Armor" floats={false} />
        <Gem kind="health" of={`${who}.life`} className="hs-health" label="Health" most={hero.max_health} floats={false} />
        <Threat who={who} side={side} />
      </Thing>
      <div className="hs-arms" data-who={who} style={at(layout.arms[who])}>
        <Thing id={side.power} className="hs-power" data-lit={(who === 'you' ? can(side.power) : !side.power_used) ? '' : undefined} data-used={side.power_used ? '' : undefined} data-out={table.shows?.id === side.power ? '' : undefined}
          data-again={chosen ? '' : undefined} data-own-touch={who === 'you' && again ? '' : undefined} onClick={who === 'you' ? again : undefined} {...(who === 'you' ? foreseen.over : {})}>
          {who === 'you' && foreseen.shows}
          <Pane art={power.art} shape="round" edge={edgeOf(who)} size={layout.phone ? [54, 54] : [100, 100]} />
          <Gem kind="mana" n={power.power_cost} className="hs-cost" label="Mana" />
        </Thing>
        {side.weapon && weapon && (
          <Thing id={side.weapon} className="hs-weapon" data-lit={who === 'foe' || can(side.hero) ? '' : undefined}>
            <Pane art={weapon.art} shape="plate" edge={edgeOf(who)} />
            <Gem kind="attack" of={`${side.weapon}.attack`} className="hs-attack" label="Attack" floats={false} printed={weapon.printed_attack} />
            <Gem kind="uses" of={`${side.weapon}.health`} className="hs-health" label="Uses" good="up" floats={false} />
          </Thing>
        )}
        {coming && comes && <Thing id={coming} ghost className="hs-weapon" data-lit=""><Pane art={comes.art} shape="plate" edge={edgeOf(who)} /></Thing>}
      </div>
    </>
  );
}

/** So few cards left are the last two turns' worth. */
const LOW = 4;

/** What is left to draw, and what is gone. */
export function Piles({ who, side, layout }: { who: Who; side: Side; layout: Layout }) {
  const { card } = usePlay<Hearthstone>();
  const hidden = Math.max(0, side.hand_size - side.hand.length), name = who === 'you' ? 'Your' : 'Their', edge = edgeOf(who);
  const deck = (
    <span className="hs-deck" data-low={side.deck <= LOW ? '' : undefined}>
      {/* No -1 of mana on it: the mana of the next turn counts that already, and the stone that goes wears an arrow. Three signs for one thing were asked about (a player, 2026-12-29). */}
      <Pile of={`${who}.deck`} label={`${name} deck`} says={side.next_turn_draw_takes > 0 ? `Too few cards for the next draw. The oldest ${side.next_turn_draw_takes === 1 ? 'stone goes' : `${side.next_turn_draw_takes} stones go`} back to ${name.toLowerCase()} hand instead.` : undefined}><Back edge={edge} /></Pile>
      {side.next_turn_draw_hurts > 0 && <Gem kind="health" n={-side.next_turn_draw_hurts} className="hs-burnt" label={`${name} Health next turn:`} says={`${name} deck and hearth have too little for the next draw, so it hurts ${name.toLowerCase()} hero.`} />}
    </span>
  );
  const grave = (
    <span className="hs-gone">
      <Pile of={`${who}.graveyard`} label={`${name} graveyard`} says="Dead minions, played spells and melted stones lie here." className="hs-grave">{side.graveyard.length ? undefined : <Back edge={edge} />}</Pile>
    </span>
  );
  return (
    <div className="hs-piles" data-who={who} style={at(layout.piles[who])}>
      {deck}
      {who === 'foe' && (
        <div className="hs-backs" data-their-hand="" aria-label={`${side.hand_size} cards in their hand`} title={`${side.hand_size} cards in their hand${who === 'foe' && side.late_fire ? ', 2 more for going second' : ''}`} style={{ '--n': side.hand_size } as React.CSSProperties}>
          {Array.from({ length: hidden }, (_, i) => <span key={i} className="hs-behind"><Back edge="cool" /></span>)}
          {side.hand.map((id) => <Thing key={id} id={id} className="hs-behind">{known(card(id)) ? <Held id={id} card={card(id)!} edge="cool" /> : <Back />}</Thing>)}
        </div>
      )}
      {grave}
    </div>
  );
}
