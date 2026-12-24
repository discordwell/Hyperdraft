p='~/wt/pokemon/frontend/src/table/play.tsx'
s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
r("  const aims = useRef(false);\n  if (!sent) aims.current = !!hold?.source && (hasThings(asked) || hold.picked.length > 0);","  const aims = useRef(false), uses = useRef(false);\n  if (!sent) {\n    aims.current = !!hold?.source && (hasThings(asked) || hold.picked.length > 0);\n    uses.current = !!again; // where it lies\n  }")
r("  const carried = !!hold?.source && !points && !ways && !again && by !== 'tap';","  const carried = !!hold?.source && !points && !ways && !uses.current && by !== 'tap';")
open(p,'w').write(s)
p='~/wt/pokemon/frontend/src/table/games/pokemon/pull.test.tsx'
s=open(p).read()
r('''    if (by === 'touch') {
      await later(400);
      expect(sent).toEqual([]);
      press(tag(), by);
    }
    await waitFor(() => expect(sent).toEqual([move]));
  });
''','''    if (by === 'touch') {
      await later(400);
      expect(sent).toEqual([]);
      press(tag(), by);
    }
    await waitFor(() => expect(sent).toEqual([move]));
  });

  // A second one came up under it, its Hit Points a white strip at its feet, until the server had answered (2026-12-24).
  it('is used where it stands: no second one is taken along meanwhile', async () => {
    waits = true;
    const move = await bench();
    press(tag(), by);
    await later(400);
    press(tag(), by);
    await waitFor(() => expect(sent).toEqual([move]));
    await later(50);
    expect(document.querySelector<HTMLElement>('.t-held')!.hidden).toBe(true);
  });
''')
open(p,'w').write(s)
