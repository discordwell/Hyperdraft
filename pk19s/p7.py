p='~/wt/pokemon/frontend/src/table/pace.test.ts'
s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
r('''    it('but what falls on you has its time however often it comes', () => {''','''    it('a card they play for the third time in the match is held up half as long, whatever turn it is', () => { // the third Nest Ball stood as long as the first (critic-14a, 2026-12-24)
      const plays = foe('play', ['h1'], { source: 'v' }), yours = { by: 'you' as const, kind: 'turn', board: board(['h1', 'v']) };
      const told = inTurn(stepsOf([yours, plays, yours, plays, yours, plays]), {});
      expect(told[5].own?.id).toBe('v');
      expect(all(told[5])).toBeLessThan(all(told[1]) * 0.6);
    });
    it('but what falls on you has its time however often it comes', () => {''')
r('''describe('the length of the other side\\'s turn', () => {''','''it('Pokémon: one Ability of theirs used again and again is one breath, also from the Active', async () => { // six Psychic Embraces, 0.7 s each (critic-14a, 2026-12-24)
  const game = (await loadGame('pokemon'))!, { board } = positions.fight, by = board.foe.active!, was = board.cards[by as keyof typeof board.cards] as { hp_left: number };
  const embrace = (n: number): Partial<Step> => ({ by: 'foe', kind: 'ability', source: `${by}:ability`, targets: [by], board: { ...board, cards: { ...board.cards, [by]: { ...was, hp_left: was.hp_left - 20 * n } } } as unknown as Board,
    beats: [{ kind: 'strike', by, name: 'Psychic Embrace', at: [by], n: 0, type: 'Psychic' }, { kind: 'counters', on: by, n: 20, left: was.hp_left - 20 * n }] as unknown as Step['beats'] });
  const told = inTurn(stepsOf([embrace(0), ...[1, 2, 3, 4, 5, 6].map(embrace)]), game as Reader).slice(1).map((t) => (t.before + t.stands + t.beats.reduce((sum, b) => sum + b, 0)) * PACE_MS);
  expect(told.reduce((sum, ms) => sum + ms, 0)).toBeLessThan(2300);
  told.forEach((ms) => expect(ms).toBeGreaterThan(130)); // each number is still seen to change
});

describe('the length of the other side\\'s turn', () => {''')
r("import type { Board, Step } from './types';","import positions from './recorded/pokemon.json';\nimport type { Board, Step } from './types';")
open(p,'w').write(s)
