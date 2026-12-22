p='~/wt/frame/frontend/src/table/useTable.test.tsx'; s=open(p).read()
s=s.replace("""    await later(210);
    expect([result.current.step?.n, result.current.coming?.n, result.current.yours]).toEqual([0, 1, false]);
    await later(560);
    expect([result.current.step?.n, result.current.coming]).toEqual([1, null]);
    await later(460);
    expect(result.current.coming?.n).toBe(2);
    expect(result.current.moves).toEqual([]);
    await later(560);
""","""    await later(210);
    expect([result.current.step?.n, result.current.coming?.n, result.current.yours]).toEqual([0, 1, false]);
    for (let ms = 0; ms < 1000 && result.current.step?.n === 0; ms += 50) await later(50);
    expect([result.current.step?.n, result.current.coming, result.current.moves]).toEqual([1, null, []]);
    for (let ms = 0; ms < 1000 && !result.current.coming; ms += 50) await later(50);
    expect([result.current.step?.n, result.current.coming?.n, result.current.moves]).toEqual([1, 2, []]);
    await later(1000);
""")
a=s.index("  it('holds up a card nobody has seen until it can be read"); b=s.index("  it('changes the numbers beat by beat")
s=s[:a]+"""  /** How long a card stays held up, to 50 ms. */
  const stays = async (result: { current: ReturnType<typeof useTable> }, id: string) => {
    let ms = 0;
    while (ms < 3000 && result.current.shows?.id !== id) await later((ms += 50, 50));
    for (ms = 0; ms < 5000 && result.current.shows?.id === id; ms += 50) await later(50);
    return ms;
  };
  const card = (name: string, text: string) => ({ name, text });
  const holding = (cards: Record<string, ReturnType<typeof card>>) => ({ turn: 1, you: {}, foe: {}, cards });

  it('holds up a card nobody has seen until its words can be read, shorter when it comes again, and goes on to what it does when asked', async () => {
    const [a, b, t] = [card('Bolt', 'Deal 3 damage to any target.'), card('Bolt', 'Deal 3 damage to any target.'), card('Jaws', 'Bites.')];
    answers = [page([step(0, null, { board: holding({}) })], 'foe'), page([
      step(1, 'foe', { source: 'a', board: holding({ a }) }),
      step(2, 'foe', { source: 'b', board: holding({ a, b, t }), beats: [{ kind: 'hit', words: 'Hit' }, { kind: 'trap', source: 't' }] }),
    ], 'you')];
    const { result } = renderHook(() => useTable('x', 1000));
    await later(0);
    await later(210);
    expect(result.current.shows).toEqual({ id: 'a', fresh: true });
    expect(await stays(result, 'a')).toBeGreaterThan(1000);
    expect([result.current.step?.n, result.current.coming]).toEqual([1, null]);
    for (let ms = 0; ms < 1000 && !result.current.coming; ms += 50) await later(50);
    expect(result.current.shows).toEqual({ id: 'b', fresh: false });
    act(() => result.current.next());
    expect([result.current.step?.n, result.current.beat?.kind]).toEqual([1, 'hit']);
    act(() => result.current.next());
    expect(result.current.shows).toEqual({ id: 't', fresh: true });
    act(() => result.current.next());
    expect(result.current.step?.n).toBe(2);
  });

  // Every match held every card up as new, and that was a third of the longest wait in every game (2026-12-22).
  it('gives a card with more words longer, and holds none up as new that this browser has shown in another match, unless its words have changed', async () => {
    const shown = async (text: string) => {
      answers = [page([step(0, null, { board: holding({}) })], 'foe'), page([step(1, 'foe', { source: 'a', board: holding({ a: card('Bolt', text) }) })], 'you')];
      const { result, unmount } = renderHook(() => useTable('x', 1000));
      const ms = await stays(result, 'a');
      unmount();
      return ms;
    };
    const first = await shown('Deal 3 damage to any target.');
    const again = await shown('Deal 3 damage to any target.');
    const changed = await shown('Deal 2 damage to any target. If it falls, its owner draws a card and loses a stone.');
    expect(again).toBeLessThan(first / 2);
    expect(changed).toBeGreaterThan(first);
  });

  it('does not wait on what it finds in place of the cards read before', async () => {
    localStorage.setItem('hyperdraft:table:read:g', '{"Bolt": 3}');
    answers = [page([step(0, null, { board: holding({}) })], 'foe'), page([step(1, 'foe', { source: 'a', board: holding({ a: card('Bolt', 'Deal 3.') }) })], 'you')];
    const { result } = renderHook(() => useTable('x', 1000));
    await later(3000);
    expect([result.current.step?.n, result.current.yours]).toEqual([1, true]);
  });

"""+s[b:]
s=s.replace("beforeEach(() => {\n  vi.useFakeTimers();","beforeEach(() => {\n  localStorage.clear();\n  vi.useFakeTimers();")
open(p,'w').write(s)
