p='scene/stage.ts'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80])
    s=s.replace(a,b)
r("""  /** The last of its lives is gone: it falls and lies there. */
  down?: number;
""","""  /** The last of its lives is gone, or its player's is: it falls and lies there. */
  down?: number;
  /** Its player has won: since when it jumps for joy. */
  cheers?: number;
""")
r("""  /** The last blow of the match has fallen on it: it goes over, and lies there. */
  fell(id: string) {
    const l = this.live.get(id);
    if (!l) return;
    const t = now();
    l.down = t;
    l.dir = this.wayOf;
""","""  /** The last blow of the match has fallen on it: the picture stands, it goes over and lies there, those who fought for it
   * drop after it, one by one, and the others jump. */
  fell(id: string, its: string[], others: string[]) {
    const l = this.live.get(id);
    if (!l) return;
    const t = now() + LAST_HOLD;
    l.down = t;
    l.dir = this.wayOf;
    const from = ([x, , z]: P3) => Math.hypot(x - l.a.at[0], z - l.a.at[2]);
    const all = (ids: string[]) => ids.flatMap((k) => (k === id ? [] : this.live.get(k) ?? [])).sort((a, b) => from(a.a.at) - from(b.a.at));
    all(its).forEach((k, i) => { k.down = t + 260 + i * 80; k.dir = this.wayOf; });
    all(others).forEach((k, i) => { k.cheers = t + 420 + hash(i, 41) * 160; });
""")
r("""lasts: 420, r: 2.1, col: [1, 0.93, 0.8], a: 1 });
    this.dust(l.a.at, t + 520, 1);
    this.wake(1800);
  }
""","""lasts: 420, r: 2.1, col: [1, 0.93, 0.8], a: 1 });
    this.dust(l.a.at, t + 520, 1);
    this.wake(3400);
  }

  /** The match is looked back at: they stand again. */
  stand() {
    for (const l of this.live.values()) l.down = l.cheers = undefined;
    this.wake(200);
  }
""")
r("""    const t = now() + LAST_HOLD;
    l.down = t;""","""    const t = now();
    l.down = t + LAST_HOLD;""")
r("k.down = t + 260 + i * 80;","k.down = t + LAST_HOLD + 260 + i * 80;")
r("k.cheers = t + 420 +","k.cheers = t + LAST_HOLD + 420 +")
r("this.dust(l.a.at, t + 520, 1);","this.dust(l.a.at, t + LAST_HOLD + 520, 1);")
r("const BACK = 270;","const BACK = 270;\nconst LAST_HOLD = 170; // the last blow of all stands longer")
r("""        const k = Math.min(1, Math.max(0, (t - l.down - HOLD) / 520));
        tip = (l.dir[0] < 0 ? 1 : -1) * (k ** 2.2) * 84;
      }
""","""        const k = Math.min(1, Math.max(0, (t - l.down) / 520));
        tip = (l.dir[0] < 0 ? 1 : -1) * (k ** 2.2) * 84;
        up *= 1 - k;
      }
      const joy = l.cheers === undefined ? -1 : (t - l.cheers) / 340;
      if (joy >= 0 && joy < 4 && !calm()) up += Math.abs(Math.sin(joy * Math.PI)) * (0.42 - a.weight * 0.16);
""")
r("(l.down !== undefined && t - l.down < 700)","(l.down !== undefined && t - l.down < 700) || (joy < 4 && l.cheers !== undefined)")
open(p,'w').write(s)

p='World.tsx'; s=open(p).read()
r("""      if (beat.last) stage.fell(at);
""","")
r("""    else if (beat.kind === 'burn' && at)""","""    else if (beat.kind === 'burn' && at)""")
r("""    // once for each beat
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, beat]);
""","""    if (beat.last && at && board) {
      const lost = board.you.id === at ? 'you' : 'foe';
      const all = (who: Who) => [board[who].id, ...Object.keys(board.cards).filter((id) => board.cards[id].side === who && MOBS.has(board.cards[id].kind))];
      stage.fell(at, all(lost), all(other(lost)));
    }
    // once for each beat
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, beat]);
  useEffect(() => { if (table.lookingBack) stage?.stand(); }, [stage, table.lookingBack]);
""")
r("import { MOBS, STUFFS, known,","import { MOBS, STUFFS, known, other,")
r("""  const question = wanted(board);
""","""  // the world comes closer to whom the last blow has felled
  const last = (table.beat?.last ? table.beat.targets?.[0] : table.over && !table.lookingBack && SIDES.map((s) => board[s]).find((s) => s.health <= 0 || s.oil >= s.oil_limit)?.id) || null;
  const falls = last ? view.actors.find((a) => a.id === last)?.at : undefined;
  const near = falls && places.cam.project(falls);
  const question = wanted(board);
""")
r("""data-asked={question ? '' : undefined} style={{ '--foot'""","""data-asked={question ? '' : undefined} data-last={near ? '' : undefined} style={{ ...(near && { '--last': `${near[0].toFixed()}px ${near[1].toFixed()}px` }), '--foot'""")
open(p,'w').write(s)

p='beats.ts'; s=open(p).read()
r("const LAST = 2.6;","const LAST = 1.9;")
r("""    case 'oil': return { kind: 'oil', targets: [figure(side)], set:""","""    case 'oil': return { kind: 'oil', targets: [figure(side)], ...(Number(log.now) >= board[side].oil_limit && { last: true, lasts: LAST }), set:""")
open(p,'w').write(s)
p='sound.ts'; s=open(p).read()
r("""    case 'oil': return [{ voice: 'drip', pan }];""","""    case 'oil': return [{ voice: 'drip', pan }, ...(beat.last ? [{ voice: 'last' }] : [])];""")
open(p,'w').write(s)
p='index.tsx'; s=open(p).read()
r("""  calmDeck: true,
""","""  calmDeck: true,
  ends: (steps) => (steps[steps.length - 1]?.label === 'conceded' ? 500 : 1000), // they fall and jump (`Stage.fell`)
""")
open(p,'w').write(s)
p='minecraft.css'; s=open(p).read()
r(""".mc-over-world { position: absolute; inset: 0; opacity: 0;""","""/* the last blow: everything comes a little closer to who falls */
.mc :is(.mc-sky, .mc-world, .mc-banks, .mc-over-world) { transform-origin: var(--last, 50% 50%); }
@media (prefers-reduced-motion: no-preference) { .mc[data-last] :is(.mc-sky, .mc-world, .mc-banks, .mc-over-world) { transform: scale(1.12); transition: transform 1.9s cubic-bezier(.12, .7, .2, 1) .17s; } }
.mc-over-world { position: absolute; inset: 0; opacity: 0;""")
open(p,'w').write(s)
