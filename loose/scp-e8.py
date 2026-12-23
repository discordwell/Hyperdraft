p='~/wt/mend2-scp/frontend/src/table/games/scp/sound.ts'; s=open(p).read()
def sub(a,b):
    global s
    assert a in s,a[:80]; s=s.replace(a,b,1)
sub("s.chain(s.osc('sawtooth', 110, 0.03, 0.55, 138), s.filter('bandpass', 520, 1.1), s.swell(0.03, 0.12, 0.08, 0.32, 0.5));","for (const f of [220, 332]) s.chain(s.osc('triangle', f, 0.03, 0.55, f * 1.26), s.swell(0.03, 0.14, 0.08, 0.32, 0.16));")
sub("s.chain(s.osc('sawtooth', 90, 0, 0.4), s.filter('bandpass', 420, 0.9), s.env(0.01, 0.05, 0.36, 0.5));","for (const f of [180, 361]) s.chain(s.osc('triangle', f, 0, 0.4), s.env(0.01, 0.05, 0.36, 0.2));")
sub("freq: 540, q: 0.5, peak: 0.5, sways: { times: 5, by: 0.22, moves: 0.1 }","freq: 480, q: 1.1, peak: 0.42, sways: { times: 5, by: 0.4, moves: 0.16 }")
sub("freq: 1250, q: 0.7, peak: 0.16, sways: { times: 8, by: 0.35, moves: 0.12 }","freq: 1150, q: 1.6, peak: 0.14, sways: { times: 9, by: 0.6, moves: 0.2 }")
sub("      s.hall(1.8, 1500","      s.from(-0.2, () => s.strew(22, (at) => bubble(s, at, s.between(260, 620), s.between(0.02, 0.08))));\n      s.hall(1.8, 1500")
sub("import { MODES, chain,","import { MODES, bubble, chain,")
open(p,'w').write(s)
