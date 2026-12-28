from pathlib import Path
p = Path("~/wt/h-scp/tests/table/test_scp_promises.py"); s = p.read_text()
i = s.index("    for boss in (d.boss for d in SITES):\n        at = At(\"zero 0 vault guillotine zero\""); j = s.index("\n\n\n", i)
s = s[:i] + '''    for boss in (d.boss for d in SITES):
        at = At("zero 0 desk vault", posts=boss.key, crew="sato cross helix", money=40).run(1)
        told = at.board("guards")["cards"]
        for key in ("desk", "vault"):
            before = at.s.money[GUARDS]
            at.do("close")
            assert before - at.s.money[GUARDS] == told[f"k{at.id(key)}"]["cost"], (boss.name, key)
            at.do(next(m for m in at.s.moves() if m[0] == "break"))''' + s[j:]
p.write_text(s)

p = Path("~/wt/h-scp/frontend/src/table/games/scp/promises.test.tsx"); s = p.read_text()
a = '''// 24: The Archive Sprint said "Choose one", twice.'''
assert s.count(a) == 1
s = s.replace(a, '''// 27, a phone: whoever let the finger rest on the lamp was told what it is, and from then on it stayed where it was however far the finger went.
it('a lamp comes along when the finger that has rested on it pulls', () => {
  const heat = { id: 'heat' } as Move, make = vi.fn(), none = () => undefined;
  const Lamp = () => {
    const { at, take } = useCarry(() => heat);
    return <i data-testid="lamp" data-at={at ? '' : undefined} onPointerDown={take} />;
  };
  const { getByTestId } = render(<Here.Provider value={{ table: { yours: true }, sent: false, rest: none, look: none, drop: none, make } as unknown as Play}><Lamp /></Here.Provider>);
  const lamp = getByTestId('lamp'), finger = (type: string, x: number, on: Element | Window = window) => act(() => void on.dispatchEvent(Object.assign(new MouseEvent(type, { bubbles: true, clientX: x, clientY: 300 }), { pointerId: 1, pointerType: 'touch' })));
  lamp.hasPointerCapture = () => false;
  document.elementFromPoint = () => lamp;
  finger('pointerdown', 40, lamp);
  finger('pointercancel', 40, lamp); // told what it is: `reading.ts`
  finger('pointermove', 90);
  expect(lamp.dataset.at).toBe('');
  finger('pointerup', 90);
  expect(make).toHaveBeenCalledWith(heat);
});

''' + a)
p.write_text(s)
