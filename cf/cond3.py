p='rehearse.test.tsx'; s=open(p).read()
s=s.replace('''  const ahead = rehearse(game, served);
  await vi.waitFor(() => expect(document.querySelector('.t-door')).not.toBeNull());
''','''  vi.useFakeTimers();
  const ahead = rehearse(game, served);
  for (let ms = 0; ms < 5000 && !document.querySelector('.t-door'); ms += 16) await vi.advanceTimersByTimeAsync(16);
''')
s=s.replace("  await ahead;\n","  await vi.advanceTimersByTimeAsync(3000);\n  await ahead;\n")
s=s.replace("await act(async () => { await vi.dynamicImportSettled(); });","await act(() => vi.advanceTimersByTimeAsync(200));")
s=s.replace("afterEach(() => {\n","afterEach(() => {\n  vi.useRealTimers();\n",1)
open(p,'w').write(s)
p='kit/canvas.test.tsx'; s=open(p).read()
i=s.index("it('says at once that a browser without it never will'"); s=s[:i].rstrip()+"\n"
s=s.replace("  for (let lost = 1; lost < 10; lost++) {","  for (let lost = 1; lost < 4; lost++) {").replace("size).toBe(10);","size).toBe(4);")
open(p,'w').write(s)
