def edit(p,pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
    open(p,'w').write(s)
edit('beat.ts',[("""      return { kind: 'hurt', source: raw.by && !ids.includes(raw.by) ? raw.by : null, targets""","""      const source = raw.by && !ids.includes(raw.by) ? raw.by : null;
      return { kind: 'hurt', source, flies: SIDES.some((s) => board[s].floor.includes(source ?? '')), targets""")])
edit('blow.ts',[("""/** What an order throws""","""/** When what a beat takes is taken: as its blow lands, or as what a Trader lets fly at them gets there. Null: at once. */
export const landsIn = (beat: Beat | null | undefined, beatMs: number): number | null => blowOf(beat, beatMs)?.lands ?? (beat?.kind === 'hurt' && beat.flies === true ? Math.min(260, beatMs * 0.62) : null);

/** What an order throws""")])
edit('index.tsx',[("""  lands: (of, has) => blowOf(of as Beat, has)?.lands ?? null,""","""  lands: (of, has) => landsIn(of as Beat, has ?? 500),""")])
edit('Life.tsx',[("""blowOf(beat, beatMs)?.lands ?? 0;""","""landsIn(beat, beatMs) ?? 0;""")])
edit('sound.ts',[("""      hurt: [{ voice: 'bump' }],""","""      hurt: beat?.flies === true ? null : [{ voice: 'bump' }],""")])
s=open('Blows.tsx').read()
a=s.index("  // One that hurts by what is written on it lets fly at them"); b=s.index("""  return <><div className="fi-papers\"""")
s=s[:a]+"""  // One that hurts by what is written on it swells and lets fly at them: quills, crumbs, scraps of itself.
  useLayoutEffect(() => {
    const lands = beat?.flies === true ? landsIn(beat, beatMs) : null, from = el(`thing:${String(beat?.source)}`), box = own.current;
    if (lands === null || !from || !box) return;
    say('swish', { gain: -3 });
    say('bump', { after: still() ? 0 : lands / 1000 });
    if (still() || typeof from.animate !== 'function') return;
    const base = box.getBoundingClientRect(), size = 46 * (box.offsetWidth < 700 ? 0.6 : base.width / 1728), wait = lands * 0.32, a = from.getBoundingClientRect(), of = picture(`${String(board.cards[String(beat!.source)]?.draw)}.0`);
    const at = (r: DOMRect, k: number, wide: number) => `${r.left + r.width / 2 - base.left + (k - 2.5) * size * wide}px ${r.top + r.height * 0.4 - base.top + ((k * 2) % 5 - 2) * size * 0.4}px`;
    from.querySelector('.fi-air')?.animate([{ scale: '1' }, { scale: '.9 .94', offset: 0.18, easing: 'ease-in' }, { scale: '1.18 1.14', offset: 0.34, easing: 'ease-out' }, { scale: '.98', offset: 0.7 }, { scale: '1' }], { duration: lands * 1.9 });
    for (const target of list(beat!.targets)) {
      const b = el(`thing:${target}`)?.getBoundingClientRect();
      if (!b?.width) continue;
      const turn = Math.atan2(b.top + b.height * 0.4 - a.top - a.height * 0.4, b.left + b.width / 2 - a.left - a.width / 2) * 180 / Math.PI;
      for (let k = 0; k < 6; k++) {
        const bit = document.createElement('i');
        bit.className = 'fi-bit';
        bit.dataset.kind = 'quill';
        Object.assign(bit.style, { width: `${size}px`, height: `${size * 0.42}px`, rotate: `${turn}deg`, backgroundImage: `url(${of})`, backgroundPosition: `${30 + k * 8}% 40%`, backgroundSize: `${size * 5}px auto` });
        fly(box, bit, [{ translate: at(a, k, 0.3), scale: '.5' }, { translate: at(b, k, 0.42), scale: '1.1', opacity: 1, offset: 0.7, easing: 'ease-out' }, { translate: at(b, k, 0.5), scale: '.5', opacity: 0 }], { duration: (lands - wait) / 0.7, delay: wait + (k % 3) * 16, easing: 'cubic-bezier(.5,0,.9,.7)' });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beat && `${coming?.n}.${beats.length}`]);
"""+s[b:]
s=s.replace("import { blowOf, FLIES_MS, gives, letGo,","import { blowOf, FLIES_MS, gives, landsIn, letGo,")
open('Blows.tsx','w').write(s)
edit('finance.css',[(""".fi-bit[data-kind=dust]""",""".fi-throws .fi-bit { opacity: 0; } .fi-bit[data-kind=quill] { border-radius: 40% 100% 100% 40% / 50%; box-shadow: 0 0 0 calc(2 * var(--u)) #fff6e2, 0 4px 10px rgb(20 10 40 / .5); }
.fi-bit[data-kind=dust]""")])
