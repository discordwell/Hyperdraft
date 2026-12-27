import pathlib
p = pathlib.Path('~/wt/mend2-cats/frontend/src/table/games/cats/Signs.test.tsx'); s = p.read_text()
s = s.replace("import type { Bet, Span } from './bets';", "import { rivalsSay, ticketSays, type Bet, type Span } from './bets';")
s += '''
it('says in words what a ticket shows, to who holds the cat', () => {
  expect(ticketSays({ by: [2, 2, 2], who: 'you', place: 'sunbeam' })).toBe('With this move your sunbeam gets 2 points.');
  expect(ticketSays({ by: [0, 6, 9], who: 'foe', if: 'foe', mostly: true })).toBe('If they win this trick, their house gets 0 to 9 points, mostly 6. It hangs on the cat that meets yours.');
  expect(ticketSays({ by: [-3, 0, 4], who: 'you', asks: 'foe' })).toBe('With this move your house gets or loses: −3 to +4 points. They still choose something then.');
  expect(ticketSays({ by: [-5, -5, -1], who: 'you', if: 'you' })).toBe('If you win this trick, your house loses 1 to 5 points. It hangs on the cat that meets yours.');
  expect(ticketSays({ by: [1, 1, 1], who: 'foe', kind: 'better' })).toBe('With this move their cats are 1 better.');
});

it('says in words by how many of theirs a cat is beaten', () => {
  expect(rivalsSay([['a', 3, true], ['b', 9, false], ['c', 1, false]], false)).toBe('1 of the 3 cats they may answer with beats yours here.');
  expect(rivalsSay([['a', 3, true], ['b', null, null], ['c', 1, true]], true)).toBe('2 to 3 of the 3 cats that may lie under the blanket beat yours here.');
  expect(rivalsSay([['a', 3, false]], false)).toBe('None of the 1 cats they may answer with beat yours here.');
});
'''
p.write_text(s)
