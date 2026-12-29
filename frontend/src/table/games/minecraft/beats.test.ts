/** What a step of a Minecraft match shows, moment by moment: each test names what was seen wrongly, and when (December 2026). */
import { expect, it } from 'vitest';
import { played } from '../../beats';
import { fatesOf } from '../../kit/compare';
import { insideOf } from '../../Log';
import { tellingOf } from '../../pace';
import type { Beat, Move, Step } from '../../types';
import { armored, soonOf } from './beats';
import type { Side } from './board';
import minecraft from './index';
import { move, page, stand, world } from './scene.fixture';
import sound from './sound';
import type { McBoard } from './board';

type Told = Record<string, unknown>;
/** What the world alone says of a moment (beats.ts, for World.tsx). */
type Moment = Beat & { bed?: object | null; breaks?: boolean; falls?: boolean; last?: boolean; card?: string; block?: string; lands?: string; fells?: string[]; faller?: string; into?: number; breathes?: string; blows?: string[] };
const HILLS = 1;
const step = (board: McBoard, by: 'you' | 'foe', beats: Told[], more: object = {}) => ({ ...page.steps[0], n: 1, by, kind: 'strike', board, beats, ...more }) as unknown as Step<McBoard>;
/** The moments of the step that leads from `before` to `after`: what each is, what is heard in it, and the board as it stands then. */
function told(before: McBoard, beats: Told[], more: { by?: 'you' | 'foe'; after?: McBoard } & Partial<Step> = {}) {
  const { by = 'you', after = before, ...rest } = more, all = step(after, by, beats, rest);
  let was = before;
  return played(all, before, minecraft.beat as never).map(({ beat, board }) => {
    const heard = (sound.hears({ is: 'beat', step: all, beat, before: was, after: board as McBoard, theirs: by === 'foe', usual: [] }) ?? []).map((c) => c.voice);
    const now = was = board as McBoard;
    return { ...(beat as Moment), heard, board: now, mobs: [now.lanes[HILLS].you.mobs, now.lanes[HILLS].foe.mobs], left: (id: string) => now.cards[id].health };
  });
}
/** How long the moments of a step of theirs last after so much of their turn has been waited for, in ms at the common pace. */
const lasts = (steps: Step[], n: number, waited = 0) => tellingOf(steps, n, minecraft as never, { others: (s) => s?.by === 'foe', read: () => true, waited });
const hurt = (id: string, left: number, n = 1) => ({ is: 'hurt', id, n, left }), dies = (id: string) => ({ is: 'die', id });

// 23: who was struck struck back a second later, since the core tells it last; a Creeper came back after its blast, to fall; three in the light burned
// one after another. What is one blow is told at once, and who falls is gone before the next thing.
it('what is one blow is seen at once, and whoever falls in it is gone then', () => {
  const [strike, met, fall, on, ...more] = told(stand({ hills: ['g', 'w'] }, { hills: ['z'] }), [{ is: 'strike', id: 'g', target: 'z', n: 5 }, hurt('z', 0), dies('z'), hurt('t2', 3), hurt('g', 0), dies('g')]);
  expect([strike.source, strike.targets, met.left('z'), met.left('g')]).toEqual(['g', ['z'], 0, 0]);
  expect(met.fells).toEqual(['z', 'g']); // 29: whoever the blow has killed goes over as it lands; it stood there whole again until the board had it gone
  expect([fall.mobs, on.targets, more]).toEqual([[['w'], []], ['t2'], []]);
  const [yours, both, ...rest] = told(stand({}, { hills: ['z'] }), [{ is: 'hit', side: 'you', target: 'z', n: 1 }, hurt('z', 2), { is: 'player', side: 'you', n: 3, left: 17 }], { kind: 'hit' });
  expect([yours.targets, both.left('z'), both.board.you.health, rest]).toEqual([['z'], 2, 17, []]);

  const [, blast, falls] = told(stand({ hills: ['g', 'w'] }, { hills: ['c'] }, { c: { name: 'Creeper' } }), [{ is: 'strike', id: 'c', target: 'you', n: 6 }, { is: 'player', side: 'you', n: 6, left: 14 }, hurt('c', 0), dies('c'), hurt('g', 1), hurt('w', 0), dies('w')], { by: 'foe' });
  expect([blast.board.you.health, blast.mobs[1], blast.left('g'), blast.left('w'), falls.mobs]).toEqual([14, [], 1, 0, [['g'], []]]);

  const three = stand({}, { hills: ['a', 'b', 'c'] }), burnt = told(three, ['a', 'b', 'c'].flatMap((id) => [{ is: 'burn', id }, dies(id)]), { kind: 'end_turn' });
  expect([burnt.length, burnt[0].targets, burnt[1].mobs[1]]).toEqual([2, ['a', 'b', 'c'], []]);
});

// 23: whoever does something as it comes had done it before it stood there.
it('who does something as it comes stands there before it does it', () => {
  const before = stand({ hand: ['d', 'e'] }, { hills: ['z'] }), after = stand({ hills: ['d'], hand: ['e'] }, { hills: ['z'] }), comes = { is: 'come', id: 'd', side: 'you', place: 'lane1' };
  const [come, does] = told(before, [comes, hurt('z', 1)], { kind: 'play', source: 'd', after });
  expect([come.mobs[0], come.board.you.hand, come.left('z'), does.left('z')]).toEqual([['d'], ['e'], 3, 1]);
  expect(told(before, [comes], { kind: 'play', source: 'd', after })).toEqual([]); // and who only comes is there at once
});

// 28: a Creeper struck a player to 0, their Sangromancer healed them by 1 as it burst, and the figure lay on the ground while the match went on.
it('a player at 0 falls only where they wake in the Bed, not where something heals them in the same step', () => {
  const before = stand({ hills: ['g'] }, { hills: ['c'] }), after = (health: number) => ({ ...before, you: { ...before.you, health } }), blow = [{ is: 'strike', id: 'c', target: 'you', n: 6 }, { is: 'player', side: 'you', n: 6, left: 0 }];
  const falls = (last: Told, health: number) => told(before, [...blow, last], { by: 'foe', after: after(health) }).map((m) => !!m.falls);
  expect(falls({ is: 'heal', side: 'you', n: 1, by: 'g' }, 1)).not.toContain(true);
  expect(falls({ is: 'wake', side: 'you' }, 20)).toContain(true);
});

// 29: a player struck, and 0.7 s later lost their last health to nobody; and a Diamond Sword was gone with the Bed, and nothing said so.
it('who is felled by the blow back falls in the same moment, and what is gone with the Bed is named', () => {
  const start = stand({}, { hills: ['z'] }), sword = { ...world.cards.t2, name: 'Diamond Sword', kind: 'gear' as const, side: undefined };
  const before: McBoard = { ...start, cards: { ...start.cards, d: sword }, you: { ...start.you, health: 3, strike: 6, gear: { weapon: 'd', armor: null, tool: null } } };
  const after: McBoard = { ...start, you: { ...start.you, health: 20, bed: null } }, blows = [{ is: 'hit', side: 'you', target: 'z', n: 1 }, hurt('z', 2), { is: 'player', side: 'you', n: 3, left: 0 }];
  const [, both, wakes, ...more] = told(before, [...blows, { is: 'wake', side: 'you', now: 20 }], { kind: 'hit', after });
  expect([both.left('z'), both.board.you.health, both.falls, both.faller, more]).toEqual([2, 0, true, 'p1', []]);
  expect([wakes.says, wakes.board.you.health, wakes.board.you.bed, wakes.board.you.strike]).toEqual(['wakes in the Bed, without the Diamond Sword', 20, null, 1]);
  const ends = told({ ...before, you: { ...before.you, bed: null } }, blows, { kind: 'hit', after: { ...after, you: { ...after.you, health: 0 } } });
  expect(ends.at(-1)!.last).toBe(true); // whom nothing wakes falls for good, and that stays a moment of its own
});

// 29: the Ender Dragon roared, and then a torch, another torch and a wall fell over by themselves, one after another.
it('what falls as the Ender Dragon comes falls by her breath, and all of it at once', () => {
  const things = { w: { name: 'Wall', kind: 'block' as const, side: 'foe' as const }, i: { name: 'Iron Door', kind: 'block' as const, side: 'foe' as const } }, start = stand({ hand: ['d'] }, {}, { ...things, d: { name: 'Ender Dragon', attack: 7, health: 7, max_health: 7, keywords: ['Flies'] } });
  const base = (pieces: (string | null)[]) => start.foe.base.map((q, n) => ({ ...q, piece: pieces[n] ?? q.piece })), before: McBoard = { ...start, foe: { ...start.foe, base: base(['w', 'i']) } };
  const after: McBoard = { ...stand({ hills: ['d'] }, {}, { d: { name: 'Ender Dragon', attack: 7, health: 7, max_health: 7, keywords: ['Flies'] } }) };
  const [comes, falls, ...more] = told(before, [{ is: 'come', id: 'd', side: 'you', place: 'lane1' }, dies('w'), dies('i')], { kind: 'play', source: 'd', after });
  expect([comes.breathes, comes.blows, comes.board.foe.base.slice(0, 2).map((q) => q.piece)]).toEqual(['d', ['w', 'i'], ['w', 'i']]);
  expect([falls.board.foe.base.slice(0, 2).map((q) => q.piece), falls.heard.includes('slam'), more]).toEqual([[null, null], true, []]);
});

// 29: a full board of theirs was fifteen to twenty seconds of watching, and the sixth blow took as long as the first.
it('blow after blow of theirs is told in less from the third on, and a heavy one, one that kills and the first two keep their time', () => {
  const ids = ['a', 'b', 'c', 'd', 'e', 'f'], board = (health: number) => { const b = stand({}, { hills: ids }); return { ...b, you: { ...b.you, health } }; };
  const row = (much: number, more: Told[] = []) => {
    const steps = [step(board(20), 'foe', []), ...ids.map((id, i) => step(board(18 - i * 2), 'foe', [{ is: 'strike', id, target: 'you', n: i === 5 ? much : 2 }, { is: 'player', side: 'you', n: i === 5 ? much : 2, left: 18 - i * 2 }, ...(i === 5 ? more : [])], { n: i + 1, source: id }))] as Step[];
    return ids.map((_, i) => { const { before, stands, beats } = lasts(steps, i + 1); return before + stands + beats.reduce((x, y) => x + y, 0); });
  };
  const light = row(2);
  expect(light[5]).toBeLessThan(light[0] * 0.6);
  expect([light[2] < light[1], light[3] < light[2], light[1] > light[0] * 0.85]).toEqual([true, true, true]);
  for (const kept of [row(6), row(2, [dies('t1')])]) expect(kept[5]).toBeGreaterThan(light[5] * 1.4);
});

// 29: what fell on you was heard within 1.2 dB over a whole match, one health lost or five.
it('what falls on you is heard by how much it takes', () => {
  const heard = (n: number) => told(stand({}, { hills: ['m'] }), [{ is: 'strike', id: 'm', target: 'you', n }, { is: 'player', side: 'you', n, left: 20 - n }], { by: 'foe' })[1].heard;
  expect([1, 3, 6].map(heard)).toEqual([['graze'], ['hurt'], ['hurt', 'slam']]);
});

// 29: "strikes your base down the hills", and the striker leapt into another lane at a player who stood there: a blow lands down its own lane, and only whom it meets there it meets at once.
it('a blow down an open lane lands on the base of that lane when its player stands elsewhere, and on them when they stand in it', () => {
  const lands = (stands: string, target: string) => { const b = stand({}, { hills: ['m'] }); return told({ ...b, you: { ...b.you, stands, bed: null, base: b.you.base.map((q) => ({ ...q, piece: null })) } }, [{ is: 'strike', id: 'm', target, n: 2 }, { is: 'player', side: 'you', n: 2, left: 18 }], { by: 'foe' })[0]; };
  expect([lands('forest', 'base').into, lands('hills', 'base').into, lands('hills', 'you').into]).toEqual([1, undefined, undefined]);
  expect(lands('forest', 'base').targets).toEqual(['p1']);
});

// 29: seventy blows in eight films had one voice, whoever struck.
it('one hears what a mob is made of as it comes and as it strikes, and people have the plain swing', () => {
  const strikes = (name: string) => told(stand({}, { hills: ['m'] }, { m: { name } }), [{ is: 'strike', id: 'm', target: 'you', n: 2 }, { is: 'player', side: 'you', n: 2, left: 18 }], { by: 'foe' })[0].heard;
  expect([strikes('Wolf Pack'), strikes('Iron Golem'), strikes('Village Guard')]).toEqual([['growl'], ['iron'], ['swing']]);
  const comes = (name: string) => told(stand({}, {}), [{ is: 'come', id: 'm', side: 'foe', place: 'lane1' }], { by: 'foe', kind: 'play', source: 'm', after: stand({}, { hills: ['m'] }, { m: { name } }) })[0].heard;
  expect([comes('Spider'), comes('Creeper')]).toEqual([['rise', 'legs'], ['rise', 'fuse']]);
});

// 29: in eight films of whole matches the beginning of their turn was not heard once: the frame asked for it, and this game let only a drawn card through.
it('that their turn begins is heard as yours ends', () => {
  const after = { ...world, active: 'foe' as const }, ends = step(after, 'you', [], { kind: 'end_turn' });
  const heard = sound.hears({ is: 'beat', step: ends, beat: null, before: world, after, theirs: false, usual: [{ voice: 'end' }, { voice: 'theirs' }, { voice: 'draw' }] } as never) ?? [];
  expect(heard.map((c) => c.voice)).toEqual(['theirs', 'draw']);
});

// 23: a Bed broke in the middle of a blow, and nobody had seen it. 24: so it was with the end of a match. The world stands still for either.
it('a Bed that breaks and a player who falls for good are a moment of their own, and who wakes in a Bed has none of it', () => {
  const strikes = [{ is: 'strike', id: 'g', target: 'base', n: 5 }], me = (n: number, left: number) => ({ is: 'player', side: 'you', n, left });
  const before = stand({}, { hills: ['g'] }), bed = [...strikes, hurt('t1', 0), dies('t1'), me(3, 17)];
  const all = told(before, bed, { by: 'foe' }), breaks = all.findIndex((b) => b.breaks);
  expect([all[0].bed, all[breaks].board.you.bed, all.filter((b) => b.breaks).length]).toEqual([{ who: 'you', q: 7 }, null, 1]);
  const { beats } = lasts([step(before, 'foe', []), step(before, 'foe', bed)] as Step[], 1);
  expect(beats[breaks]).toBeGreaterThan(beats.at(-1)!);
  const fallen = (wakes: boolean) => {
    const as = (health: number, bed: string | null) => ({ ...before, you: { ...before.you, health, bed } });
    return told(as(2, wakes ? 't1' : null), [...strikes, me(5, 0), ...(wakes ? [{ is: 'wake', side: 'you', now: 20 }] : [])], { by: 'foe', after: as(wakes ? 20 : 0, null) });
  };
  expect([false, true].map((wakes) => fallen(wakes).some((b) => b.last))).toEqual([true, false]);
  expect(fallen(false).find((b) => b.last)!.heard).toContain('last');
});

// 23: late in a long turn of theirs their blow at you was over before it had been seen; and each of six torches was told like a deed of its own.
it('a blow at you takes its time however long their turn has been, and a row of torches takes none', () => {
  const before = stand({}, { hills: ['g'] }), steps = [step(before, 'foe', []), step({ ...before, you: { ...before.you, health: 15 } }, 'foe', [{ is: 'strike', id: 'g', target: 'you', n: 5 }, { is: 'player', side: 'you', n: 5, left: 15 }], { source: 'g', targets: ['p1'] })] as Step[];
  expect(lasts(steps, 1, 12).beats[0]).toBeGreaterThan(lasts(steps, 1).beats[0] / 2);
  const rows = [0, 2, 3].reduce<Step<McBoard>[]>((all, q, i) => {
    const { board } = all[i], id = `n${i}`, foe = { ...board.foe, base: board.foe.base.map((s, k) => (k === q ? { ...s, piece: id } : s)) };
    return [...all, step({ ...board, foe, cards: { ...board.cards, [id]: { ...board.cards.t2, name: 'Torch', health: 1 } } }, 'foe', [{ is: 'come', id, name: 'Torch', side: 'foe', place: `foe${q}` }], { n: i + 1, kind: 'craft', source: 'torch', placement: `sq${q}` })];
  }, [step(world, 'foe', [])]) as Step[];
  const torch = (n: number) => { const { before, stands, beats } = lasts(rows, n, 1); return before + stands + beats.reduce((a, b) => a + b, 0); };
  expect([lasts(rows, 1).inside[0].beat.source, torch(2) < lasts(steps, 1).beats[0]]).toEqual(['p2', true]);
});

// 24: a Ratman's diamond was one number less on one side and "+1 diamond" on the other, and a card that a Whispering Wraith tore slid under the edge.
it.each([['foe', 'you'], ['you', 'foe']] as const)('what %s takes is seen leaving, with whoever takes it, and is theirs only then', (by, from) => {
  const has = (side: Side, diamond: number, piece: string | null, more: object = {}): Side => ({ ...side, materials: { ...side.materials, diamond }, base: side.base.map((s, q) => (q === 1 ? { ...s, piece } : s)), ...more });
  const start = stand({ [by]: 0 } as object, {}, { r: { name: 'Ratman' }, w: { name: 'Wall', kind: 'block' }, n: { name: 'Wall', kind: 'block' }, c: { name: 'Zombie' } });
  const lanes = (torch: boolean) => start.lanes.map((l, n) => (n === HILLS ? { ...l, torch, [by]: { ...l[by], mobs: ['r'] } } : l));
  const before: McBoard = { ...start, lanes: lanes(true), [from]: has(start[from], 3, 'w', { hand: from === 'you' ? ['c'] : [], hand_size: 1 }), [by]: has(start[by], 0, null) };
  const after: McBoard = { ...start, lanes: lanes(false), [from]: has(start[from], 1, null, { graveyard: ['c'] }), [by]: has(start[by], 2, 'n') };
  const takes = (...beats: Told[]) => told(before, beats, { by, after, kind: 'end_turn' }), rich = (b: McBoard) => [b[from].materials.diamond, b[by].materials.diamond];
  const [rob, gain, ...more] = takes({ is: 'rob', by: 'r', side: from, mats: { diamond: 2 } }, { is: 'gain', side: by, mats: { diamond: 2 } });
  expect([rob.kind, rob.source, rich(rob.board), gain.source, rich(gain.board), more]).toEqual(['rob', 'r', [1, 0], 'r', [1, 2], []]);
  const [tears] = takes({ is: 'discard', id: 'c', name: 'Zombie', side: from, by: 'r' });
  expect([tears.source, tears.card, tears.board.you.hand]).toEqual(['r', 'c', before.you.hand]); // yours leaves its gap until it is torn
  const [carries, ...then] = takes({ is: 'carry', id: 'w', by: 'r' }, dies('w'), { is: 'come', id: 'n', name: 'Wall', side: by, place: by === 'you' ? 'sq1' : 'foe1' });
  expect([carries.source, carries.block, carries.lands, carries.board[from].base[1].piece, carries.board[by].base[1].piece, then]).toEqual(['r', 'w', 'n', null, 'n', []]); // one and the same block
  const [breath, dark] = takes({ is: 'gust', id: 'r' }, dies('w'), dies('t1'), { is: 'snuff' });
  expect([breath.source, dark.board[from].base[1].piece, dark.board.you.bed, dark.board.lanes.some((l) => l.torch)]).toEqual(['r', null, null, false]); // and all goes out at once
});

// 24: Putrefy lay in the hand and the Wolf crumbled 30 cm away, heard before anything was seen; Sheoldred took 2 and did nothing for it.
it.each(['you', 'foe'] as const)('what an event of %s does passes from its card to whom it is for, and is felt only there', (by) => {
  const on = by === 'you' ? 'foe' : 'you', lane = (mobs: string[]) => (on === 'you' ? [{ hills: mobs }, {}] : [{}, { hills: mobs }]) as [object, object], event = { e: { name: 'Putrefy', kind: 'event' as const, side: undefined, lane: undefined } };
  const before = stand(...lane(['a', 'b']), event), casts = (left: string[], ...beats: Told[]) => {
    const after = stand(...lane(left), event);
    return told(before, beats, { by, kind: 'play', source: 'e', targets: ['a'], after: { ...after, [by]: { ...after[by], graveyard: ['e'] } } });
  };
  const [cast, falls] = casts(['b'], { is: 'play', id: 'e', side: by, to: 'a' }, { is: 'die', id: 'a', name: 'Wolf Pack', side: on });
  expect([cast.source, cast.targets, cast.heard.includes('fall'), cast.mobs.flat(), falls.heard, falls.mobs.flat()]).toEqual(['e', ['a'], false, ['a', 'b'], ['fall'], ['b']]);
  expect(casts(['a', 'b'], { is: 'play', id: 'e', side: by, to: null }, hurt('a', 2), hurt('b', 2))[0].targets).toEqual(['a', 'b']); // one for all goes to all at once
  expect(casts(['a', 'b'], { is: 'play', id: 'e', side: by, to: 'lane0' })).toEqual([]);
  expect(casts(['a', 'b'], { is: 'reaches', id: 'a', side: by }, { is: 'player', side: by, n: 2, left: 18 })[0]).toMatchObject({ source: 'a', targets: [world[by].id] });
});

// 24: what an event of theirs would do stood nowhere while it was held up over one of yours.
it('an event of theirs says over whom it is aimed at what it does, while it is held up', () => {
  const before = stand({ hills: ['g'] }), up = (name: string, after: McBoard, targets = ['g']) => soonOf(before, step({ ...after, cards: { ...after.cards, e: { name, kind: 'event', keywords: [], says: '', text: '' } } }, 'foe', [], { kind: 'play', source: 'e', targets }));
  const weak = { ...before, cards: { ...before.cards, g: { ...before.cards.g, attack: 1, health: 2 } } }, { g: _, ...others } = before.cards;
  const hurts = up('Disfigure', weak)!, kills = up('Putrefy', { ...before, cards: others, lanes: world.lanes })!;
  expect([hurts.fate('g'), hurts.change('g.attack')?.to, hurts.change('g.health')?.to, kills.fate('g')?.kind, kills.change('g.health')]).toEqual([null, 1, 2, 'dies', null]);
  expect(up('Goatman’s Hex', weak, [])).toBeNull(); // aimed at nobody
});

// 29: their pickaxe mined after the blow that had felled me: "+4 wood" was the largest word of the match.
it('nothing is told after the blow that ends the match', () => {
  const start = stand({}), over = { ...start, you: { ...start.you, health: 0, bed: null } }, blow = [{ is: 'hit', side: 'foe', lane: 1, target: 'you', n: 6 }, { is: 'player', side: 'you', n: 6, left: 0 }], mined = { is: 'gain', side: 'foe', mats: { wood: 4 } };
  expect(told(start, [...blow, mined], { by: 'foe', after: over, kind: 'hit' }).map((m) => m.kind)).toEqual(['strike', 'hurt']);
  expect(told(start, [blow[0], { ...blow[1], left: 14 }, mined], { by: 'foe', after: { ...start, you: { ...start.you, health: 14 } }, kind: 'hit' }).map((m) => m.kind)).toEqual(['strike', 'hurt', 'gain']);
});

// 29: "You play Strip Mine" said nothing of what it brought, and a Wall was missing after "plays Ender Dragon on the front forest square of your base".
it('the sentence of a card says what it brings and what it destroys, once', () => {
  const dug = [{ is: 'play', id: 's', side: 'you' }, { is: 'gain', side: 'you', mats: { wood: 3 } }, { is: 'gain', side: 'you', mats: { iron: 1, diamond: 1 } }], board = stand({}, {}, { s: { name: 'Strip Mine', kind: 'event' }, w: { name: 'Wall', kind: 'block', side: 'you' }, x: { name: 'Torch', kind: 'block', side: 'you' }, y: { name: 'Torch', kind: 'block', side: 'you' }, e: { name: 'Ender Dragon' } });
  const lines = (by: 'you' | 'foe', source: string, label: string, beats: Told[]) => { const all = step(board, by, beats, { kind: 'play', source, label }); return [minecraft.tell!(all as never, board as never), ...insideOf(all as never, board as never, minecraft as never, page, true).map((l) => l.says)]; };
  expect(lines('you', 's', 'Play Strip Mine', dug)).toEqual(['plays Strip Mine (+3 wood, +1 iron, +1 diamond)']);
  const base = { ...board, you: { ...board.you, base: board.you.base.map((q, i) => (i < 3 ? { ...q, piece: ['w', 'x', 'y'][i] } : q)) } }, after = step(world, 'foe', ['w', 'x', 'y'].map((id) => ({ ...dies(id), name: board.cards[id].name, side: 'you' })), { kind: 'play', source: 'e', label: 'Play Ender Dragon on the front forest square of your base (your Wall 4 → 0)', board: { ...world, cards: { ...world.cards, e: board.cards.e } } });
  expect([minecraft.tell!(after as never, base as never), ...insideOf(after as never, base as never, minecraft as never, page, true).map((l) => l.says)]).toEqual(['plays Ender Dragon and destroys your Wall and 2 Torches']);
});

// 23: "gone: Iron Golem" of one that a Shulker Sentry had sent back to its owner's hand, and not a word of a Bed.
it('says of a thing that it is gone when it was destroyed, the Bed too, and not when it went back to a hand', () => {
  const before = stand({ hills: ['g'] }), said = (after: McBoard, ...beats: Told[]) => insideOf(step(after, 'foe', beats) as Step, before, minecraft as never, page).map((l) => l.says).join('\n');
  expect(said(stand({ hand: ['g'] }), hurt('g', 5), { is: 'home', id: 'g', side: 'you' })).not.toMatch(/gone/i);
  const { t1: _, ...cards } = before.cards;
  expect(said({ ...before, you: { ...before.you, bed: null, base: before.you.base.map((q) => ({ ...q, piece: null })) }, cards }, { is: 'die', id: 't1', name: 'Bed', side: 'you' })).toMatch(/gone: Bed/);
});

// 24: a skull stood over what a strike only meets, and not over what falls.
it('what falls in a base has a skull, and what stands behind it has no sign', () => {
  const base = (piece: string | null) => ({ ...world.foe, base: world.foe.base.map((s, q) => (q === 1 ? { ...s, piece } : s)) }), first = (q: number) => ({ ...world.you, meets: { walks: [null, q, null], climbs: [null, 7, null] } });
  const before: McBoard = { ...world, you: first(1), foe: base('w'), cards: { ...world.cards, w: { ...world.cards.t2, name: 'Wall', kind: 'block', square: 1 } } };
  expect([...fatesOf(before, { ...world, you: first(7) }, minecraft.dies)].map(([id, fate]) => [id, fate.kind])).toEqual([['w', 'dies']]);
});

// 24: a strike of 3 at the Miner in Diamond Armor took nothing, and only the heart that had not moved said so afterwards.
it('knows whose armor takes its share of a strike of yours, and that of nobody who is not struck', () => {
  const wall: McBoard = { ...stand({}, { hills: ['g'] }), foe: { ...world.foe, armor: 3 }, you: { ...world.you, armor: 2, meets: { walks: [null, 7, null], climbs: Array(3).fill(null) } } };
  const hit = (more: Partial<Move>, health = 20) => { const { you, foe } = armored(wall, move('h', { kind: 'hit', source: 'p1', ...more }), { ...wall, foe: { ...wall.foe, health } }); return [you && 'you', foe && 'foe'].filter(Boolean); };
  expect([hit({ targets: ['p2'] }), hit({ placement: 'base0' }), hit({ targets: ['g'] })]).toEqual([['foe'], ['foe'], ['you']]); // who strikes back meets yours
  expect([hit({ placement: 'base1' }), hit({ placement: 'base1' }, 18)]).toEqual([[], ['foe']]); // it falls on the piece that stands there, or goes on to them
  expect(hit({ kind: 'play', targets: ['p2'] })).toEqual([]);
});
