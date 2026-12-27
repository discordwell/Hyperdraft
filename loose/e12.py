def edit(p,pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
    open(p,'w').write(s)
edit('Life.tsx',[("""  for (let i = 0; i < n; i++) say('coin', { after: (by > 0 ? 0.2 : 0) + i * quick / 1000, gain: (small ? -7 : 0) - i, pan: small ? 0.5 : -0.7 });
""","""  for (const i of small || n < 2 ? [0] : [0, n - 1]) say('coin', { after: (by > 0 ? 0.2 : 0) + i * quick / 1000, gain: small ? -7 : i && -2, pan: small ? 0.5 : -0.7 }); // heard so often: the first and the last of yours, one of theirs
""")])
edit('finance.css',[(""".fi-trader[data-can=use] .fi-air { filter""","""/* It strains at its rope towards the banner it will strike. */
.fi-trader[data-lined] .fi-air { transform: rotate(5deg) scale(1.09); } .fi-trader[data-who=foe][data-lined] .fi-air { transform: rotate(-6deg) scale(1.09); }
.fi-trader[data-can=use] .fi-air { filter""")])
