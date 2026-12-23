def ed(p, rs):
    s=open(p).read()
    for a,b in rs:
        assert s.count(a)==1,(p,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
ed('scene/stage.ts',[
("""  shot: { from: string; to: string } | null;
  cold""","""  shot: { from: string; to: string } | null;
  /** What has happened is still being told: something of its own may come between a shot and its hit. */
  telling: boolean;
  cold"""),
("if (!view.shot) o.left -= dt * 5;","if (!view.shot && !view.telling) o.left -= dt * 5;"),
("strike(how: How, sources: string[], targets: string[], who: Who, blowOf: (id: string) => Blow): void {\n    const m = this.view?.m;","strike(how: How, sources: string[], targets: string[], who: Who, ms: number, blowOf: (id: string) => Blow): void {\n    const m = this.view?.m;\n    const has = Math.min(0.44, there(ms));"),
("dur: 0.36, delay: i * 0.05, as: 'barrel'","dur: has - 0.15, delay: i * 0.05, as: 'barrel'"),
("far: Math.hypot(spot.x - base.x, spot.y - base.y), dur: 0.44, cone: false","far: Math.hypot(spot.x - base.x, spot.y - base.y), dur: has, cone: false"),
("size: 0.5, dur: 0.44, delay","size: 0.5, dur: has, delay"),
("c: course(base, nose, -60), dur: 0.44,","c: course(base, nose, -60), dur: has,"),
("""    if (late) late.t = 1;
""","""    const wave = this.rings.find((r) => r.to === id && r.blow);
    if (late) late.t = 1;
    else if (wave) wave.t = Math.max(wave.t, wave.dur);
"""),
])
ed('Board.tsx',[
("beat.hits!, beat.whose!, blow);","beat.hits!, beat.whose!, table.beatMs, blow);"),
("    shot: shot ? { from: shot.from, to: shot.to } : null,\n","    shot: shot ? { from: shot.from, to: shot.to } : null,\n    telling: beat !== null,\n"),
])
