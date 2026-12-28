W='~/wt/h-scp/frontend/src/table/games/scp/'
def sub(f,*pairs):
    s=open(W+f).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(W+f,'w').write(s)
sub('types.ts',
("/** The break-in the other side is about to make, or in: once the curtain is open, or they have turned back, the rest of its step is told without it. */\nexport function breaksIn({ coming, beats, board }: { coming: { kind: string | null; placement: string | null } | null;",
 "/** The break-in the other side is about to make, or in: once the curtain is open, or they have turned back, the rest of its step is told without it.\n *  A card can send them in too (The Counterfeit Oracle; 2026-12-28: the corridor came so late behind it that the frame asked first, on a plate of its own). */\nexport function breaksIn({ coming, beats, board }: { coming: { kind: string | null; placement: string | null; beats?: readonly object[] } | null;"),
("  return coming?.kind === 'run' && !told(","  const sends = coming?.kind === 'run' || coming?.beats?.some((b) => (b as { what?: string }).what === 'run');\n  return coming && sends && !told("),
)
s=open(W+'promises.test.tsx').read()
s=s.rstrip()+'''

// 28: The Counterfeit Oracle sent the crew in, and the guards were asked "Choose one" on a plate of the frame's, over a corridor that was not there yet.
it('a card that sends the crew in has them there when the guards are asked, as a break-in has', () => {
  vi.useFakeTimers();
  const before = { ...board([]), you: side('guards'), foe: side('thieves') } as unknown as Scp, run = { place: 'cell/1', door: 'd' } as unknown as Scp['run'], table = { lookingBack: false, pace: 1000, beats: [], beat: null };
  for (const [kind, placement] of [['run', 'cell/1'], ['play', 'cell/1']]) {
    const coming = step({ ...before, run }, [{ what: 'run', place: 'cell/1' }], { kind, placement });
    const at = (now: Scp, tells: Step<Scp> | null) => ({ board: now, table: { ...table, coming: tells }, sent: null }) as unknown as Play;
    let play = at(before, coming);
    const { result, rerender, unmount } = renderHook(() => useArrived(play.board.run as Scp['run'], play.table as never), { wrapper: ({ children }) => <Here.Provider value={play}>{children}</Here.Provider> });
    act(() => void vi.advanceTimersByTime(900)); // the card is shown, or they are seen to climb
    play = at({ ...before, run } as Scp, null);
    rerender();
    act(() => void vi.advanceTimersByTime(50));
    expect([kind, result.current]).toEqual([kind, run]);
    unmount();
  }
});
'''
s=s.replace("import { Ending } from './Ending';","import { useArrived } from './Climb';\nimport { Ending } from './Ending';")
open(W+'promises.test.tsx','w').write(s)
