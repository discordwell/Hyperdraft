p='~/wt/pokemon/frontend/src/table/games/pokemon/pull.test.tsx'
s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:100]); s=s.replace(a,b)
r("card = () => document.querySelector(`.pk-hand [data-thing=${id}]`)!;\n  const asked =","card = () => document.querySelector(`.pk-spread [data-thing=${id}]`)!; // it lies in the tray\n  const asked =")
r("document.querySelector(`.pk-hand [data-thing=${id}]`)!, marked = () => [...document.querySelectorAll('.pk-hand .t-chosen')]","document.querySelector(`.pk-spread [data-thing=${id}]`)!, marked = () => [...document.querySelectorAll('.pk-spread .t-chosen')]")
r("expect(document.querySelector('.pk-asked')!.textContent).toBe('Ultra Ball: discard 2');","expect(document.querySelector('.pk-spread-head strong')!.textContent).toBe('Ultra Ball: discard 2');\n    expect(document.querySelector('.pk-hand [data-id=c28]')).toBeNull(); // it is not in two places")
r("    await waitFor(() => expect(card('c98')).toBeTruthy()); // the other one lies beside it now\n","")
r('''// "Hail Blade: 0 damage so far", "Discard it: +60"''','''// "2 Miraidon ex / 1 Miraidon ex / None" were words over both Actives, the Energy of Electric Generator lay on a pale sheet over theirs, and
// "Attach none" was the bright button before anything was laid (critic-14a, 2026-12-24).
describe('every question that takes cards has one shape', () => {
  const { board, moves: [, , , , , , , end] } = recorded.fight, cards = board.cards as unknown as Record<string, object>;
  const names = () => [...document.querySelectorAll('.pk-spread-card')].map((e) => e.getAttribute('data-thing'));
  const big = () => document.querySelector('.t-controls .t-end')!, refuses = () => document.querySelector('.pk')!.hasAttribute('data-refuses');
  const ask = { picked: [], option_words: null, looked_at: [], final: [] };

  it('cards all alike lie in the tray, as many as can be taken are marked, and one press takes them', async () => {
    const two = { ...cards, c98: { ...cards.c28 }, c99: { ...cards.c28 } };
    await sit('fight', {
      board: { ...board, cards: two, ask: { ...ask, words: 'Tandem Unit: put up to 2 on your Bench', where: 'deck', options: ['c98'], source: 'Tandem Unit', may_stop: 'None', lay: { many: 2, least: 0, of: { c98: ['c98', 'c99'] }, got: 0, does: 'Put {} on the Bench', counted: true } } },
      moves: ['2', '1', '0'].map((n) => ({ ...end, id: `pick|${n}`, kind: 'pick', label: `Take ${n}`, targets: [] })),
    });
    expect(names()).toEqual(['c98', 'c99']);
    expect(document.querySelector('.pk-asked')).toBeNull();
    await waitFor(() => expect(big().textContent).toBe('Bench 2'));
    press(document.querySelector('.pk-spread [data-thing=c99]')!, 'mouse');
    await waitFor(() => expect(big().textContent).toBe('Bench 1'));
    await later(450);
    press(document.querySelector('.pk-spread [data-thing=c98]')!, 'mouse');
    await waitFor(() => expect(big().textContent).toBe('None'));
    expect(refuses()).toBe(true);
    await later(450);
    press(document.querySelector('.pk-spread [data-thing=c98]')!, 'mouse');
    await waitFor(() => expect(big().textContent).toBe('Bench 1'));
    fireEvent.click(big());
    await waitFor(() => expect(sent).toEqual(['pick|1']));
  });

  it.each(['mouse', 'touch'])('with a %s, Energy goes from the tray on to a Pokémon, pulled or pressed, and is made by the button', async (by) => {
    const me = board.you.active!, energy = { name: 'Lightning Energy', kind: 'Energy' };
    const { mine } = await sit('fight', {
      board: { ...board, cards: { ...cards, e1: energy, e2: energy }, ask: { ...ask, words: 'Electric Generator: attach 2 Lightning Energy', where: 'play', options: [me], source: 'Electric Generator', may_stop: 'No more', lay: { many: 2, energy: 'Lightning', cards: ['e1', 'e2'] } } },
      moves: [{ ...end, id: `pick|${me}`, kind: 'pick', label: 'Attach it', targets: [me] }, { ...end, id: 'stop', kind: 'stop', label: 'No more', targets: [] }],
    });
    expect(names()).toEqual(['e1', 'e2']);
    expect(big().textContent).toBe('Attach none');
    expect(refuses()).toBe(true);
    pull(document.querySelector('.pk-spread [data-thing=e2]')!, mine, WHERE.mine, by);
    await waitFor(() => expect(big().textContent).toBe('Attach 1'));
    expect(refuses()).toBe(false);
    expect(document.querySelector('.pk-spread [data-thing=e2]')!.hasAttribute('data-gone')).toBe(true);
    expect(sent).toEqual([]);
    await later(450);
    press(mine, by);
    await waitFor(() => expect(big().textContent).toBe('Attach 2'));
    fireEvent.click(big());
    await waitFor(() => expect(sent).toEqual([`pick|${me}`]));
  });
});

// "Hail Blade: 0 damage so far", "Discard it: +60"''')
open(p,'w').write(s)
