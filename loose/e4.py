p='Blows.tsx'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
r("import { blowOf, gives,","import { blowOf, FLIES_MS, gives,")
open(p,'w').write(s)
p='sound.ts'; s=open(p).read()
r("""      if (step.kind === 'borrow' || step.kind === 'repay') return step.by === 'you' && performance.now() - pumped.at < 1500 ? null : [{ voice: step.kind === 'borrow' ? 'pump2' : 'vent', gain: step.by === 'you' ? 0 : -4 }]; // at the pump every stroke was heard""",
"""      if (step.kind === 'borrow' || step.kind === 'repay') return step.by !== 'you' || performance.now() - pumped.at < 1500 ? null : [{ voice: step.kind === 'borrow' ? 'pump2' : 'vent' }]; // at the pump every stroke was heard; theirs is heard as the air goes in""")
r("""owing: [{ voice: 'line', gain: 3 }], bill: [{ voice: 'paid' }], throw: list(beat?.at).length ? [{ voice: 'stamp', after: 0.35 }] : [{ voice: 'slip' }], wear: null, air: [{ voice: beat && beat.good ? 'vent' : 'pump3' }],""",
"""owing: [{ voice: 'line', gain: 3 }], bill: null, throw: beat?.alone !== true ? null : list(beat.at).length ? [{ voice: 'stamp', after: 0.35 }] : [{ voice: 'slip' }], wear: null,
      air: beat?.good ? [{ voice: 'vent', gain: -2 }] : [{ voice: 'pump2', gain: -3 }, ...(Number(beat?.much) > 1 ? [{ voice: 'pump4', after: 0.17, gain: -3 }] : [])],""")
r("return [{ voice: beat.good ? 'coins' : 'graze' }];","return beat.good ? [{ voice: 'coins' }] : null;")
r("// What the pictures sound by themselves: a blow, a burst, Debt on its way (`Blows.tsx`).","// What the pictures sound by themselves: a blow, a burst, Capital that is lost, Debt on its way (`Blows.tsx`). An order that does something is heard by what it does.")
r("""  coin: { ms: 280, level: -15, ...often, draw: (s) => clink(s, 0, 1) },""","""  // Heard more than anything else: the shortest, and soft.
  coin: { ms: 120, level: -20, ...often, draw: (s) => { const f = s.between(2350, 3300); s.modal(0, [{ f, decay: 0.07, amp: 0.5 }, { f: f * 1.52, decay: 0.09, amp: 0.3 }]); s.burst({ at: 0, dur: 0.005, type: 'highpass', freq: 5000, peak: 0.25 }); } },""")
open(p,'w').write(s)
