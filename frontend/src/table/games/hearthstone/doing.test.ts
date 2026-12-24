import { renderHook } from '@testing-library/react';
import { createElement, type PropsWithChildren } from 'react';
import { expect, it } from 'vitest';
import { Here, type Play } from '../../here';
import { PACES } from '../../memory';
import game from './index';
import { BLOW, burnsIn, doingOf, inTime, useDoing } from './doing';
import { HIT_MS } from './paint/blow';
import sound, { cuesOf } from './sound';
import type { Beat, Step } from '../../types';
import { arrived, dealt, type Hearthstone } from './types';

const card = (id: string, attack: number, health: number, more: object = {}) => ({ id, name: id, kind: 'minion', class: 'Neutral', attack, health, max_health: health, keywords: [], ...more });
const side = (who: string, minions: string[], more: object = {}) => ({ hero: `${who}-hero`, power: `${who}-power`, weapon: null, life: 30, armor: 0, damage_this_turn: 0, minions, hearth: [], face_down: [], graveyard: [], hand: [], hand_size: 0, stones: 1, dim_now: 0, dim_next: 0, mana: 2, ...more });
const board = (you: object, foe: object, cards: ReturnType<typeof card>[]) => ({ turn: 5, active: 'you', phase: 'main', you, foe, cards: Object.fromEntries(cards.map((c) => [c.id, c])) }) as unknown as Hearthstone;
const contact = BLOW.back + BLOW.drive;

it('shows a trade in which both die as one blow, and both numbers with it', () => {
  const was = board(side('you', ['bear', 'cat']), side('foe', ['wolf', 'owl']), [card('bear', 4, 2), card('cat', 1, 1), card('wolf', 3, 3), card('owl', 1, 4)]);
  const now = board(side('you', ['cat'], { graveyard: ['bear'] }), side('foe', ['owl'], { graveyard: ['wolf'] }), [card('bear', 4, 2), card('cat', 1, 1), card('wolf', 3, 3), card('owl', 1, 4)]);
  const d = doingOf(was, now, { kind: 'attack', source: 'bear', targets: ['wolf'], by: 'you' }, null, false, false, 1);
  expect([...d.hits]).toEqual([['wolf', { much: 3, at: contact }], ['bear', { much: 2, at: contact }]]);
  expect(d.late.get('wolf.health')).toBe(contact);
});

it('strikes one that dies into its hearth like any other: the Moon Queen was gone before the blow, and nobody seemed to hit her', () => {
  const cards = [card('friend', 4, 2), card('queen', 6, 4, { class: 'Mage' })], was = board(side('you', ['friend']), side('foe', ['queen']), cards), now = board(side('you', [], { graveyard: ['friend'] }), side('foe', [], { hearth: ['queen'] }), cards);
  const d = doingOf(was, now, { kind: 'attack', source: 'friend', targets: ['queen'], by: 'you' }, null, false, false, 1), lies = d.ashes.get('queen')!;
  expect(d.hits.get('queen')).toEqual({ much: 4, at: contact });
  expect(d.born).toBeNull();
  expect(lies).toBeGreaterThan(contact + 300);
  expect(d.late.get('foe.mana')).toBe(lies); // the mana is there with her stone
  const heard = new Map(cuesOf(d).map((c) => [c.voice, c.after! * 1000]));
  expect(heard.has('graze')).toBe(false);
  expect(heard.get('burnCold')).toBeGreaterThan(contact);
  expect(game.dies!('foe.minions', 'foe.hearth', was.cards.queen)).toBe(true); // so the preview shows her broken
});

it('keeps a hero’s old number until the blow is there, in a match that is shown faster too', () => {
  const was = board(side('you', []), side('foe', ['wolf']), [card('wolf', 5, 3)]), now = board(side('you', [], { life: 27, armor: 0 }), side('foe', ['wolf']), [card('wolf', 5, 3)]);
  const d = doingOf(was, now, { kind: 'attack', source: 'wolf', targets: ['you-hero'], by: 'foe' }, null, false, false, 0.62);
  expect(d.by).toBe('foe');
  expect(d.hits.get('you-hero')).toEqual({ much: 3, at: contact * 0.62 });
  expect(d.late.get('you.life')).toBe(contact * 0.62);
});

it('tells one that is set from those that are called, and a stone that is new', () => {
  const cards = [card('wolf', 5, 3), card('hound', 1, 1), card('hound2', 1, 1)], was = board(side('you', [], { hand: ['wolf'] }), side('foe', []), cards);
  const set = doingOf(was, board(side('you', ['wolf', 'hound']), side('foe', []), cards), { kind: 'play', source: 'wolf', targets: [], by: 'you' }, null, false, false, 1);
  expect([set.set, set.called, set.born]).toEqual(['wolf', ['hound'], null]);
  const power = doingOf(was, board(side('you', ['hound']), side('foe', []), cards), { kind: 'power', source: 'you-power', targets: [], by: 'you' }, null, false, false, 1);
  expect([power.set, power.called]).toEqual([null, ['hound']]);
  const burnt = doingOf(was, board(side('you', [], { hearth: ['wolf'] }), side('foe', []), cards), { kind: 'burn', source: 'wolf', targets: [], by: 'you' }, null, false, false, 1);
  expect([burnt.set, burnt.born]).toEqual([null, 'wolf']);
  expect(burnt.late.get('you.mana')).toBeGreaterThan(200); // the mana is there with the stone
});

it('burns what another card has burned (Feed the Fire, Quick Hands) as any burn: Pit Lord was held up with all its words and no fire, and gone before one could read them', () => {
  const spell = card('bolt', 0, 0, { kind: 'spell', class: 'Shaman', ember: 'Deal 1 damage.' }), cards = [card('wolf', 5, 3), spell], was = board(side('you', ['wolf']), side('foe', []), cards), now = board(side('you', ['wolf']), side('foe', [], { hearth: ['bolt'] }), [card('wolf', 5, 2, { max_health: 3 }), spell]);
  const lands = (kind: string) => doingOf(was, now, { kind, source: 'bolt', targets: [], by: 'foe' }, null, false, false, 1).hits.get('wolf')!.at;
  expect(lands('pick')).toBe(lands('burn'));
  expect([{ kind: 'burn', placement: null }, { kind: 'pick', placement: 'hearth' }, { kind: 'pick', placement: 'hand' }, { kind: 'play', placement: 'you.minions:0' }].map(burnsIn)).toEqual([true, true, false, false]);
});

it('shows and says that a minion has grown, and its numbers change as the gold closes', () => {
  const was = board(side('you', ['bear', 'cat'], { hand: ['oath'] }), side('foe', []), [card('bear', 1, 1), card('cat', 2, 3), card('oath', 0, 0, { kind: 'spell', class: 'Paladin' })]);
  const now = board(side('you', ['bear', 'cat']), side('foe', []), [card('bear', 5, 5), card('cat', 2, 2, { max_health: 3 }), card('oath', 0, 0, { kind: 'spell', class: 'Paladin' })]);
  const d = doingOf(was, now, { kind: 'play', source: 'oath', targets: ['bear'], by: 'you' }, null, false, false, 1);
  expect([...d.grown.keys()]).toEqual(['bear']);
  expect(d.late.get('bear.attack')).toBe(d.grown.get('bear')!.at);
  const says = cuesOf(d).find((c) => c.voice === 'growsGreat')!;
  expect(says.after! * 1000).toBeCloseTo(d.grown.get('bear')!.at - 220);
});

it('melts a stone when the one who does it has landed, is healed then too, and takes a stone back at once', () => {
  const cards = [card('breaker', 4, 3), card('ember', 1, 1)], was = board(side('you', [], { hand: ['breaker'], hearth: ['oak'], life: 20 }), side('foe', [], { hearth: ['ember'] }), cards);
  const heard = (you: object, foe: object, kind = 'play', source = 'breaker') => new Map(cuesOf(doingOf(was, board(you, foe, cards), { kind, source, targets: [], by: 'you' }, null, false, false, 1)).map((c) => [c.voice, c.after! * 1000]));
  const melts = heard(side('you', ['breaker'], { hearth: ['oak'], life: 20 }), side('foe', [], { graveyard: ['ember'] }));
  expect(melts.get('melt')).toBeGreaterThan(melts.get([...melts.keys()].find((v) => v.startsWith('set'))!)!);
  const heals = heard(side('you', ['breaker'], { hearth: ['oak'], life: 24 }), side('foe', [], { hearth: ['ember'] }));
  expect(heals.get('heal')).toBeCloseTo(melts.get('melt')!);
  expect(heard(side('you', [], { hand: ['breaker', 'oak'], life: 20 }), side('foe', [], { hearth: ['ember'] }), 'take', 'oak').get('take')).toBe(0);
});

it('knows a minion that steps out of a hearth as the stone it was, though it has another id', () => {
  const cards = [card('river', 9, 9, { name: 'Old River' }), card('oak', 2, 2), card('new', 9, 9, { name: 'Old River' }), card('awaken', 0, 0, { kind: 'spell', class: 'Druid' })];
  const was = board(side('you', []), side('foe', [], { hearth: ['oak', 'river'] }), cards), now = board(side('you', []), side('foe', ['new'], { hearth: ['oak'], graveyard: ['awaken'] }), cards);
  const d = doingOf(was, now, { kind: 'play', source: 'awaken', targets: ['river'], by: 'foe' }, null, false, false, 1), heard = cuesOf(d).map((c) => c.voice);
  expect([...d.rises]).toEqual([['new', 'river']]);
  expect(heard).toContain('rises');
  expect(heard).not.toContain('melt');
});

it('lets a giant out of the fire land as heavy as one out of a hand, and what he does begins once he stands: the Green Star struck out of an empty bed', () => {
  const cards = [card('star', 8, 8, { class: 'Druid', cost: 10 }), card('hound', 3, 3), card('shade', 1, 1, { cost: 1 })], struck = [cards[0], card('hound', 3, 0, { max_health: 3 }), cards[2]];
  const from = (you: object, by = 'you') => { const was = board(side('you', [], you), side('foe', ['hound']), cards); return doingOf(was, board(side('you', ['star']), side('foe', [], { graveyard: ['hound'] }), struck), { kind: 'play', source: 'star', targets: ['hound'], by: by as 'you' }, null, false, false, 1); };
  const hand = from({ hand: ['star'] }), fire = from({ hearth: ['star'] }), at = (d: typeof fire, voice: string) => cuesOf(d).find((c) => c.voice === voice)!.after! * 1000;
  expect([hand.set, fire.set, [...fire.rises]]).toEqual(['star', null, [['star', 'star']]]);
  expect(fire.lands.get('star')!.weight).toBe(hand.lands.get('star')!.weight);
  for (const d of [hand, fire]) {
    expect(d.hits.get('hound')!.at).toBeGreaterThan(d.lands.get('star')!.at);
    expect(at(d, 'setGreat')).toBe(d.lands.get('star')!.at);
  }
  expect(fire.lands.get('star')!.at).toBeLessThan(600); // slower is not heavier
  const shade = doingOf(board(side('you', []), side('foe', []), cards), board(side('you', ['shade']), side('foe', []), cards), { kind: 'power', source: 'you-power', targets: [], by: 'you' }, null, false, false, 1);
  expect(cuesOf(shade).map((c) => c.voice).filter((voice) => /set|rises|gather/.test(voice))).toEqual(['gather']);
});

it('lands several out of the fire one after the other within a second, the heaviest last, and nobody strikes before he stands', () => {
  const cards = [card('lord', 6, 6, { cost: 9 }), card('pit', 5, 6, { cost: 4 }), card('dragon', 4, 4, { cost: 5 }), card('shade', 1, 1)], was = board(side('you', []), side('foe', [], { hearth: ['pit', 'shade', 'dragon'] }), cards), now = board(side('you', []), side('foe', ['pit', 'shade', 'dragon']), cards);
  const d = doingOf(was, now, { kind: 'play', source: 'gate', targets: [], by: 'foe' }, null, false, false, 1), order = [...d.lands].sort(([, a], [, b]) => a.at - b.at);
  expect(order.map(([id]) => id)).toEqual(['shade', 'dragon', 'pit']);
  expect(order[2][1].at).toBeLessThanOrEqual(1000);
  expect(order[2][1].at - order[1][1].at).toBeGreaterThan(120);
  const one = { ...was, foe: { ...was.foe, hearth: ['pit'] } } as Hearthstone, step = { kind: 'pick', source: 'pit', targets: [], by: 'foe', beats: [], board: board(side('you', []), side('foe', ['pit']), cards) } as unknown as Step<Hearthstone>;
  const waits = (kind: string) => game.leaves!(step, one, { by: 'foe', kind } as Step<Hearthstone>) * PACES.normal, stands = doingOf(one, step.board, step, null, false, false, 0.92).lands.get('pit')!.at;
  expect(waits('attack')).toBeCloseTo(stands);
  expect(waits('pick')).toBeLessThan(stands); // the next one sets out while he comes down
});

it('loses one that is sent home in smoke, with a sound of his weight, and lets nobody think that he died: Ember Mountain was a small card on its way in 0.07 s', () => {
  const cards = [card('giant', 8, 8, { cost: 12 }), card('cat', 1, 1), card('smoke', 0, 0, { kind: 'spell', class: 'Rogue' })], was = board(side('you', ['giant', 'cat']), side('foe', [], { hand: ['smoke'] }), cards);
  const back = (id: string) => doingOf(was, board(side('you', ['giant', 'cat'].filter((x) => x !== id), { hand: [id] }), side('foe', [], { graveyard: ['smoke'] }), cards), { kind: 'play', source: 'smoke', targets: [id], by: 'foe' }, null, false, false, 1);
  const voices = (id: string) => cuesOf(back(id)).map((c) => c.voice);
  expect([...back('giant').home.keys()]).toEqual(['giant']);
  expect(back('giant').home.get('giant')!.at).toBeGreaterThan(100); // once the spell is there
  expect(back('giant').hits.size).toBe(0);
  expect(voices('giant')).toContain('homeGreat');
  expect(voices('cat')).toContain('home');
  expect(voices('giant').some((voice) => /^fall/.test(voice))).toBe(false);
});

it('casts a spell of theirs that sets something off: Open Heart was in no hand and no pile yet, so it was gone without a sound, and all were hit out of nowhere', () => {
  const spell = card('heart', 0, 0, { kind: 'spell', class: 'Priest' }), was = board(side('you', ['bear']), side('foe', [], { hand_size: 3 }), [card('bear', 4, 5)]);
  const hit = board(side('you', ['bear']), side('foe', [], { hand_size: 2 }), [card('bear', 4, 3, { max_health: 5 })]), end = board(side('you', ['bear'], { life: 28 }), side('foe', [], { hand_size: 2, graveyard: ['heart'] }), [card('bear', 4, 3, { max_health: 5 }), spell]);
  const own = { kind: 'does', source: 'heart', targets: [], says: null, down: true, set: {} } as unknown as Beat, heard = sound.hears!({ is: 'beat', step: { n: 9, kind: 'play', by: 'foe', source: 'heart', targets: [], beats: [own], board: end } as unknown as Step<Hearthstone>, beat: own, before: was, after: hit, theirs: true, usual: [] });
  expect(heard!.map((c) => c.voice)).toEqual(expect.arrayContaining(['cast', 'Priest']));
});

it('is heard as it is seen: the blow on the contact, the glass after it, and only with voices it has', () => {
  const cards = [card('bear', 7, 2, { tribe: 'Beast', cost: 6 }), card('wolf', 3, 3, { cost: 2 })];
  const was = board(side('you', ['bear']), side('foe', ['wolf']), cards), now = board(side('you', [], { graveyard: ['bear'] }), side('foe', [], { graveyard: ['wolf'] }), cards);
  const heard = new Map(cuesOf(doingOf(was, now, { kind: 'attack', source: 'bear', targets: ['wolf'], by: 'you' }, null, false, false, 1)).map((c) => [c.voice, c.after! * 1000]));
  expect(heard.get('Beast')).toBeCloseTo(contact);
  expect(heard.get('fall')).toBeGreaterThan(contact);
  expect(heard.get('fallGreat')).toBeGreaterThan(contact);
  const turned = { ...board(side('you', [], { life: 20, hearth: ['bear'], stones: 3, dim_now: 0, dim_next: 0, mana: 4, face_down: [] }), side('foe', ['wolf'], { weapon: 'axe', armor: 5 }), cards), active: 'foe' } as Hearthstone;
  const all = [...heard.keys(), ...['play', 'power', 'burn', 'trap', 'end', 'stone', 'tired'].flatMap((kind) => cuesOf(doingOf(board(side('you', ['bear'], { face_down: [] }), side('foe', []), cards), turned, { kind, source: 'bear', targets: ['you-hero'], by: 'you' }, null, false, true, 1)).map((c) => c.voice))];
  expect(all.length).toBeGreaterThan(20);
  expect(all.filter((voice) => !(voice in sound.voices))).toEqual([]);
});

it('gives the browser no moment before a movement begins: a hero that struck on Fast did not move', () => {
  const back = BLOW.back + BLOW.drive, whole = 400, frames = [{}, { offset: (back * 0.62 - HIT_MS) / whole }, { offset: 0.2 }, { offset: 0.1 }, { offset: 1.2 }, {}];
  expect(frames[1].offset).toBeLessThan(0);
  expect(inTime(frames).map((f) => f.offset)).toEqual([undefined, 0, 0.2, 0.2, 1, undefined]);
});

it('a last blow that is told once more, as the match ends with it, is still on its way: his window broke before it was hit', () => {
  const cards = [card('bow', 0, 0, { kind: 'power', class: 'Hunter' })], was = board(side('you', [], { life: 2 }), side('foe', []), cards), now = () => board(side('you', [], { life: 0 }), side('foe', []), cards);
  const told = (n: number, b: Hearthstone) => ({ board: b, table: { step: { n, kind: 'power', source: 'foe-power', targets: [], by: 'foe', beats: [], undoes: null }, coming: null, beat: null, lookingBack: false } }) as unknown as Play;
  let play = told(3, was);
  const { result, rerender } = renderHook(() => useDoing(), { wrapper: ({ children }: PropsWithChildren) => createElement(Here.Provider, { value: play }, children) });
  play = told(4, now());
  rerender();
  const late = result.current!.late.get('you-hero');
  expect(late).toBeGreaterThan(100);
  play = told(4, now());
  rerender();
  expect(result.current?.late.get('you-hero')).toBe(late);
});

it('draws your cards once the glass of the one their last blow killed is down: it rained over just the place where they came, and nobody could read them', () => {
  const wait = (last: Partial<Step<Hearthstone>>, now: Hearthstone, next: Partial<Step<Hearthstone>> = { by: 'foe', kind: 'end' }) => {
    const step = { kind: 'attack', source: 'wolf', targets: ['cat'], by: 'foe', beats: [], board: now, ...last } as unknown as Step<Hearthstone>;
    return game.leaves!(step, was, next as Step<Hearthstone>) * PACES.normal;
  };
  const cards = [card('cat', 1, 1), card('bear', 4, 5), card('wolf', 3, 3)], was = { ...board(side('you', ['cat', 'bear']), side('foe', ['wolf']), cards), active: 'foe' } as Hearthstone;
  const killed = board(side('you', ['bear'], { graveyard: ['cat'] }), side('foe', ['wolf']), cards), hurt = board(side('you', ['cat', 'bear']), side('foe', ['wolf']), [cards[0], card('bear', 4, 2, { max_health: 5 }), cards[2]]);
  expect(wait({}, killed)).toBeGreaterThan(contact + 700);
  expect(wait({ kind: 'play', source: 'bolt' }, killed)).toBeGreaterThan(700);
  expect(wait({}, killed, { by: 'foe', kind: 'attack' })).toBe(0); // their own next blow waits for what the frame says
  expect(wait({ targets: ['bear'] }, hurt)).toBe(0);
});

it('keeps light on who came this turn until you end it: they went out like a lamp, as if they were spent', () => {
  const now = board(side('you', []), side('foe', []), []), later = { ...now, active: 'foe' } as Hearthstone, of = (more: object) => card('healer', 3, 3, more) as unknown as Hearthstone['cards'][string];
  expect(arrived(now, 'you', of({ new: true, can_attack: false }))).toBe(true);
  expect(arrived(now, 'you', of({ new: true, can_attack: true }))).toBe(false); // with Rush or Charge it has all of the light
  expect(arrived(now, 'you', of({ new: false, can_attack: false }))).toBe(false); // it has struck
  expect(arrived(later, 'you', of({ new: true, can_attack: false }))).toBe(false);
});

it('changes the picture of one that becomes another under what does it, and takes no wound from it: the frog stood there before the bolt, with "-4" (the critic, 2026-12-24)', () => {
  const song = card('song', 0, 0, { kind: 'spell', class: 'Shaman' }), frog = { ...card('keeper', 0, 1, { keywords: ['Taunt'] }), name: 'Frog' };
  const was = board(side('you', ['keeper', 'cat']), side('foe', []), [card('keeper', 3, 5), card('cat', 1, 1), song]), now = board(side('you', ['keeper', 'cat']), side('foe', []), [frog, card('cat', 1, 1), song]);
  const d = doingOf(was, now, { kind: 'play', source: 'song', targets: ['keeper'], by: 'foe' }, null, false, false, 1), at = d.became.get('keeper')!;
  expect([[...d.became.keys()], d.hits.size, d.grown.size]).toEqual([['keeper'], 0, 0]);
  expect(at).toBeGreaterThan(200); // the coin, and the way there
  expect(['as:keeper', 'keeper.attack', 'keeper.health'].map((key) => d.late.get(key))).toEqual([at, at, at]);
  expect(cuesOf(d).filter((c) => c.voice === 'Shaman').map((c) => c.after)).toEqual([at / 1000]);
  const giant = { ...card('keeper', 8, 8), name: 'Ember Mountain' }; // one that becomes something larger has not grown either
  expect(doingOf(was, board(side('you', ['keeper', 'cat']), side('foe', []), [giant, card('cat', 1, 1), song]), { kind: 'pick', source: 'keeper', targets: ['cat'], by: 'foe' }, null, false, false, 1).grown.size).toBe(0);
});

it('throws his Armor and does not wound him, and a great blow stands for a moment (the critic, 2026-12-24)', () => {
  const rush = card('rush', 0, 0, { kind: 'spell', class: 'Warrior' }), heroes = [card('you-hero', 0, 27, { kind: 'hero', max_health: 30 }), card('foe-hero', 0, 30, { kind: 'hero' })], cards = [rush, ...heroes];
  const was = { ...board(side('you', [], { life: 27 }), side('foe', [], { life: 14, armor: 21 }), cards), active: 'foe' } as Hearthstone;
  const after = (life: number) => ({ ...board(side('you', [], { life, damage_this_turn: 27 - life }), side('foe', [], { life: 14, armor: 27 - life === 21 ? 0 : 21 }), cards), active: 'foe' }) as Hearthstone;
  const step = (life: number) => ({ kind: 'play', source: 'rush', targets: ['you-hero'], by: 'foe', beats: [], board: after(life) }) as unknown as Step<Hearthstone>;
  const d = doingOf(was, after(6), step(6), null, false, false, 1);
  expect([dealt(was, after(6), 'foe'), dealt(was, after(6), 'you')]).toEqual([0, 21]);
  expect([...d.hits]).toEqual([['you-hero', { much: 21, at: d.flung!.at }]]);
  expect(d.flung!.who).toBe('foe');
  expect(d.late.get('foe.armor')).toBe(d.flung!.leaves);
  expect(cuesOf(d).map((c) => c.voice)).toEqual(expect.arrayContaining(['flung', 'hurt']));
  const wait = (life: number) => game.leaves!(step(life), was, { by: 'foe', kind: 'attack' } as Step<Hearthstone>) * PACES.normal;
  expect(wait(6)).toBeGreaterThan(d.flung!.at * 0.92 + 550);
  expect(wait(17)).toBeGreaterThan(550); // a third of thirty
  expect(wait(18)).toBe(0);
  // Armor that a blow takes is a wound, though his life stays.
  const struck = { ...board(side('you', [], { life: 27 }), side('foe', [], { life: 14, armor: 16, damage_this_turn: 5 }), cards), active: 'foe' } as Hearthstone;
  expect([dealt(was, struck, 'foe'), doingOf(was, struck, { kind: 'attack', source: 'you-hero', targets: ['foe-hero'], by: 'you' }, null, false, false, 1).flung]).toEqual([5, null]);
});

it('lights stones that shine again one after the other, each with its note, higher each time: five came at once and without a sound (the critic, 2026-12-24)', () => {
  const stars = card('stars', 0, 0, { kind: 'spell', class: 'Shaman' }), hearth = ['a', 'b', 'c', 'd', 'e', 'f', 'g'], cards = [stars, ...hearth.map((id) => card(id, 1, 1))];
  const lit = (mana: number) => board(side('you', [], { hearth, stones: 7, dim_now: 0, dim_next: 0, mana }), side('foe', [], { stones: 0, dim_next: 0 }), cards);
  const d = doingOf(lit(3), lit(8), { kind: 'play', source: 'stars', targets: [], by: 'you' }, null, false, false, 1), notes = cuesOf(d).filter((c) => /^shines/.test(c.voice));
  expect([d.kindles!.who, d.kindles!.from, d.kindles!.at.length]).toEqual(['you', 2, 5]);
  expect(notes.map((c) => c.voice)).toEqual(['shines0', 'shines1', 'shines2', 'shines3', 'shines4']);
  expect(notes.map((c) => c.after! * 1000)).toEqual(d.kindles!.at);
  expect(d.late.get('you.mana')).toBe(d.kindles!.at[4]);
  expect(notes.every((c) => c.voice in sound.voices)).toBe(true);
  expect(doingOf(lit(8), lit(3), { kind: 'play', source: 'stars', targets: [], by: 'you' }, null, false, false, 1).kindles).toBeNull(); // paying is none
});
