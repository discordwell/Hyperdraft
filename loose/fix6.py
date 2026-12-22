def sub(f, pairs):
    s = open(f).read()
    for a, b in pairs:
        assert s.count(a) >= 1, (f, a[:110]); s = s.replace(a, b)
    open(f, 'w').write(s)
sub('play.js', [
 ("leap = { id: 'carnage', t0: fresh ? T - .62 : T, dur: 1.15, slow: fresh };", "leap = { id: 'carnage', e: .6, dur: 1.15, hang: 1 };"),
 ("leap = { id: 'carnage', t0: T + .4, dur: 1.0 };", "leap = { id: 'carnage', e: -.4, dur: 1.0 };"),
 ("T += leap?.slow && T - leap.t0 > .6 && T - leap.t0 < .72 ? dt * .12 : dt;", "T += dt; if (leap) leap.e += leap.hang && leap.e < .74 ? dt * .05 : dt;"),
 ("if (leap && T > leap.t0 + leap.dur) {", "if (leap && leap.e > leap.dur) {"),
 ("if (st.phase === 'theirs' && leap && T > leap.t0) {", "const met = !leap && st.phase === 'busy' && st.sill.opp && st.sill.you; if (st.phase === 'theirs' && leap?.e > 0 || met) {"),
 ("winner(val(leap.id, 'opp'), val(st.sill.you, 'you')); pv = { to: w, ...gain(w, st.stake) };", "winner(val(leap?.id || st.sill.opp, 'opp'), val(st.sill.you, 'you')); pv = { to: w, by: Math.abs(val(leap?.id || st.sill.opp, 'opp') - val(st.sill.you, 'you')), ...gain(w, st.stake) };"),
 ("if (leap && T > leap.t0) { const t = clamp((T - leap.t0) / leap.dur)", "if (leap?.e > 0) { const t = clamp(leap.e / leap.dur)"),
 ("const A = [x - 24 * u, y - 24 * u], B = [sx1 + 40 * L.su, y0 + 22 * L.k], mine", "const lo = L.curtain[0][0] + L.curtain[0][2] + L.tagR * 1.5, hi = L.curtain[1][0] - L.tagR * 1.3, A = [Math.max(lo, x - 24 * u), y - (L.phone ? 62 : 24) * u], B = [Math.min(hi, sx1 + 40 * L.su), y0 + 22 * L.k], mine"),
])
s = open('play.js').read(); assert 't0: T + .4, dur: 1' not in s and 'leap.t0' not in s, 'old leap clock left'
