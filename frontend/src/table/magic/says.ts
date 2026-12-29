/** What the signs of both tables say under the pointer and a held finger: one or two plain sentences, with the number the rules have worked out. */
import type { Move, Who } from '../types';
import type { Fate } from '../kit/compare';
import type { Card, Combat, Lane, MagicBoard } from './shape';

const HAPPENS = /^(?:[^\n.,]* — )?(?:When|Whenever|At)\b/;
/** Of an ability that happens by itself the words that say it, and not the whole of its card: "Flying Whenever Brago deals combat damage ..." ran together and was gone in a third of a second (2026-12-29). */
export function partOf(text: string): string {
  const lines = text.replace(/ ?\([^)]*\)/g, '').split('\n').filter((line) => line.trim()), happens = lines.filter((line) => HAPPENS.test(line));
  return (happens.length ? happens : lines).join('\n');
}
/** A life, and what the fight or the move in the hand leaves of it (from the least it can come to, to the most). `open`: they may still block. */
export function lifeSays(board: MagicBoard, who: Who, then: { least: number; most: number } | null, fight: Combat | null, open = false): string {
  const mine = who === 'you', { life } = board[who], ends = mine ? 'At 0 you lose.' : 'At 0 they lose.';
  if (!then) return `${life} life. ${ends}`;
  const { least, most } = then, left = least === most ? `${Math.max(0, least)}` : `${Math.max(0, least)} to ${Math.max(0, most)}`;
  const asked = mine && fight?.by === 'foe' && board.ask?.kind === 'block', blocks = !!fight?.lanes.some((l) => l.blockers.length);
  const when = least !== most ? '' : asked ? (blocks ? ', with your blocks as they stand' : ', if you block nothing') : open ? ', if they block nothing' : '';
  return `${life} life. After this ${fight ? 'attack ' : ''}${left}${when}${least !== most ? ': it depends on what is still to be chosen' : ''}. ${most <= 0 ? (mine ? 'Then you lose.' : 'Then they lose.') : ends}${answers(board, fight)}`;
}
/** What of theirs on the table can still change how the fight ends, by its names. */
function answers(board: MagicBoard, fight: Combat | null): string {
  const names = [...new Set((fight?.result?.answers ?? []).map((id) => board.cards[id]?.name).filter(Boolean))];
  return names.length ? ` They can still change it with ${names.length > 2 ? `${names.slice(0, 2).join(', ')} and others` : names.join(' and ')}.` : '';
}

/** Whether what a fight leaves of a `life` still hangs on nobody blocking. Not where a block would take nothing from it: it falls to what the attack does by itself, or to those they have nobody left to stand against. */
export function hangsOnBlocks({ lanes, could }: Combat, life: number): boolean {
  const met = lanes.filter((l) => could.some((c) => c.attacker === l.attacker)).map((l) => l.through ?? 0).sort((a, b) => b - a).slice(0, new Set(could.map((c) => c.blocker)).size);
  const stopped = met.reduce((sum, n) => sum + n, 0), all = lanes.reduce((sum, l) => sum + (l.through ?? 0), 0);
  return stopped > 0 && all - stopped < life;
}

/** The word that takes an attacker past all that could block it, where it has one with a sign. */
export const pastBy = (card: Card | undefined): string | undefined => ['flying', 'shadow', 'menace'].find((w) => card?.keywords?.includes(w));

/** What of one attacker gets through, and to whom. */
export function throughSays(board: MagicBoard, lane: Lane, by: Who, open = lane.open): string {
  const much = lane.most ? `${lane.through} to ${lane.most}` : `${lane.through}`, at = lane.at !== board.you.id && lane.at !== board.foe.id ? board.cards[lane.at]?.name : undefined;
  const to = at ?? (by === 'you' ? 'them' : 'you');
  if (lane.through === null) return `It attacks ${to}.`;
  if (!(lane.most ?? lane.through)) return `It attacks, and does no damage to ${to}.`;
  const word = lane.past && pastBy(board.cards[lane.attacker]);
  return `${much} damage gets through to ${to} here${lane.blockers.length ? ', past who blocks' : open ? ', if nobody blocks' : ''}.${lane.past ? ` None of yours can block it${word ? `: ${word}` : ''}.` : ''}`;
}

/** A card in exile, as it will lie there: for how long. The critic, 2026-12-24: "It is gone for as long as the Priest is here." */
export function awaySays({ held_by, returns }: Card): string {
  return held_by ? `It is gone for as long as ${held_by} is here.` : returns === 'end' ? 'It goes, and comes back when this turn ends.' : 'It is exiled and does not come back.';
}

/** What `awaySays` of a card that the move in the hand exiles, as `then` stands after it; undefined for any other. */
export const awayIn = (then: MagicBoard | undefined, id: string, fate: Fate | null | undefined): string | undefined => (fate?.kind === 'dies' && fate.to?.endsWith('exile') && then?.cards[id] ? awaySays(then.cards[id]) : undefined);

/** Of a card that lies in exile, what brings it back. */
export const heldSays = ({ held_by, returns }: Card): string | undefined =>
  held_by ? `Held by ${held_by}. It comes back when ${held_by} leaves the table.` : returns === 'end' ? 'It comes back when this turn ends.' : undefined;

/** Of a card on the table, what it keeps in exile. */
export function keepsSays({ name, held = [] }: Card, board: MagicBoard): string | undefined {
  const there = held.flatMap((id) => board.cards[id] ?? []), names = there.map((c) => c.name), all = [names.slice(0, -1).join(', '), names[names.length - 1]].filter(Boolean).join(' and ');
  if (!names.length) return undefined;
  return there.some((c) => c.held_by) ? `It holds ${all}. ${names.length > 1 ? 'They come' : 'It comes'} back when ${name} leaves the table.` : `Exiled with it: ${all}.`;
}

/** Counters that lie on a creature are in its numbers already. */
export function countersSay({ power, toughness, counters }: Card): string {
  const n = counters?.['+1/+1'] ?? 0, one = n === 1;
  return `${one ? 'One' : n} +1/+1 counter${one ? '' : 's'}. ${one ? 'It is' : 'They are'} in the ${power}/${toughness}.`;
}

/** The number on a shield: how far a class has come, or what lies on it. */
export function marksSay({ level, counters, room }: Card): string {
  if (level && room) return 'Both doors are open.';
  if (level) return `Level ${level}. What stands there up to level ${level} works.`;
  return Object.entries(counters ?? {}).map(([kind, n]) => `${n} ${kind} counter${n === 1 ? '' : 's'} on it.`).join(' ');
}

export function speedSays(speed: number, who: Who): string {
  const [turns, whose, lose] = who === 'you' ? ['your', 'your', 'they lose'] : ['their', 'their', 'you lose'];
  return speed >= 4 ? 'Speed 4, the most. What says “Max speed” works now.' : `Speed ${speed} of 4. It goes up once in each of ${turns} turns in which ${lose} life. At 4 what says “Max speed” on ${whose} cards works.`;
}

const COUNT = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven'];
const things = (n: string | number, one: string): string => `${COUNT[Number(n)] ?? n} ${one}${Number(n) === 1 ? '' : 's'}`;

/** What an answer that is a word and no card does, for who points at "Scry 2" (the critic, 2026-12-24: "the button says nothing under the pointer").
 * `some`: of several to be chosen, one is already. */
export function answerSays({ label }: Pick<Move, 'label'>, board: MagicBoard, some = false): string {
  const asks = board.cards[board.ask?.source ?? '']?.name ?? '', said = label.replace(`${asks}: `, ''), it = asks || 'It';
  const found = (like: RegExp, says: (n: string) => string) => { const m = like.exec(said); return m && says(m[1]); };
  return found(/^Scry (\d+)$/, (n) => `Look at the top ${things(n, 'card')} of your library. Leave each there or put it on the bottom.`)
    ?? found(/^Gain (\d+) life$/, (n) => `Your life goes from ${board.you.life} to ${board.you.life + Number(n)}.`)
    ?? found(/^(\w+) \+1\/\+1 counters?$/, (n) => `${it} gets ${n.toLowerCase()} +1/+1 counter${n === 'One' ? '' : 's'}. They stay on it.`)
    ?? found(/^(\w+) Servos$/, (n) => `${n} Servos come to your side: artifact creatures with 1 power and 1 toughness.`)
    ?? found(/^0 Myr tapped$/, () => 'All your Myr stay as they are, and can block.')
    ?? found(/^(\d+) Myr tapped$/, (n) => `${things(n, 'Myr').replace(/s$/, '').replace(/^./, (c) => c.toUpperCase())} ${n === '1' ? 'is' : 'are'} tapped. ${it} gets +${n}/+0 this turn and deals ${n} damage to them at once.`)
    ?? found(/^a Treasure instead$/, () => 'You get a Treasure. Give it up when you need one mana of any color.')
    ?? found(/^Keep the library as it is$/, () => 'You find no land, and the card you know stays on top.')
    ?? found(/^don't$/, () => 'You do without it, and the match goes on.')
    ?? found(/^no more$/i, () => (some ? 'That was all: it happens to those you have chosen.' : 'You choose nothing, and nothing happens.'))
    ?? `${said[0].toUpperCase()}${said.slice(1)}.`;
}

/** Where a card that was looked at goes, under each of its buttons: one card alone, or two. */
export const layingSays = {
  top: 'It is the next card you draw.', bottom: 'It goes under your library, and your next draw is another card.', grave: 'It goes to your graveyard, and your next draw is another card.',
  neither: 'Both go under your library, and your next draw is another card.', both: 'They are the next two cards you draw.', one: 'It is the next card you draw. The other goes under your library.', first: 'It is the next card you draw, and the other comes after it.',
} as const;

/** What lies on a creature and what it gets from that: of a card under it only the edge is seen, and nothing said where +2 and trample came from (2026-12-28). */
export const wornSays = (id: string, board: MagicBoard | null): string => [...(board?.you.others ?? []), ...(board?.foe.others ?? [])].filter((o) => board!.cards[o]?.on === id).map((o) => {
  const { cards } = board!;
  const gives = cards[o].text.split('\n').find((line) => /^(Enchanted|Equipped) creature /.test(line))?.replace(/^\w+ creature/, 'it');
  return `${cards[o].name} is on it${gives ? `: ${gives}` : '.'}`;
}).join('\n');

/** What is asked for, in the words that stand on the card that asks: "Exile another target permanent." */
export function asking(prompt: string, text = ''): string {
  const part = text.replace(/ ?\([^)]*\)/g, '').split(/\n|(?<=\.) /).find((s) => s.toLowerCase().includes(prompt.toLowerCase()));
  const said = part?.replace(/^(When|Whenever|At|If you do)\b[^,]*, /, '').replace(/ ?—$/, '') ?? '';
  return prompt.length < 5 || !said || said.length > 130 ? prompt : said[0].toUpperCase() + said.slice(1);
}
