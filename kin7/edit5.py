exec(open('/tmp/kin7/edit1.py').read().split("# ---- acts.ts")[0])
sub('Fx.tsx',[("measure(form).face ?? [0.5, 0, 0];","measure(form).face ?? [0.5, 0.4, 0.2]; // a small one is mostly face")])
sub('Slip.tsx',[
("""      <span className="kin-beads">{beads.slice(0, 6).map((l, i) => <Bead key={i} of={l} />)}</span>
      {creature && hit && <span className="kin-slip-paw"><Paw cost={hit.cost} has={card.lights?.length ?? hit.cost}>{hit.damage ?? '★'}</Paw></span>}
      {creature && <span className="kin-slip-heart"><Heart share={(card.health ?? 1) / (card.full_health ?? card.health ?? 1)}>{card.health}</Heart></span>}
      {card.kind === 'ghost' && card.haunt && <span className="kin-slip-heart"><HauntSign name={card.haunt.name} words={card.haunt.text} /></span>}
""","""      <span className="kin-slip-side">
        {creature && <span className="kin-slip-heart"><Heart share={(card.health ?? 1) / (card.full_health ?? card.health ?? 1)}>{card.health}</Heart></span>}
        {card.kind === 'ghost' && card.haunt && <span className="kin-slip-heart"><HauntSign name={card.haunt.name} words={card.haunt.text} /></span>}
        {creature && hit && <span className="kin-slip-paw"><Paw cost={hit.cost} has={card.lights?.length ?? hit.cost}>{hit.damage ?? '★'}</Paw></span>}
        <span className="kin-beads">{beads.slice(0, 6).map((l, i) => <Bead key={i} of={l} />)}</span>
      </span>
"""),
])
sub('kindling.css',[
(""".kin-beads { position: absolute; left: 5.5%; bottom: 3.4%; display: flex; gap: 3cqw; } /* at the left: that is what a full hand still shows */
.kin-slip-paw, .kin-slip-heart { position: absolute; bottom: 1.5%; }
.kin-slip-paw { right: 30%; }
.kin-slip-heart { right: 1%; }
.kin-slip-paw .kin-pips { top: auto; bottom: 100%; }
""","""/* One above the other at the left: that is what a full hand still shows of each card. */
.kin-slip-side { position: absolute; left: 2.5cqw; bottom: 3.4%; width: var(--s); display: flex; flex-direction: column; align-items: center; gap: 1.5cqw; }
.kin-slip-side > :empty { display: none; }
.kin-slip-paw { margin-bottom: 4.5cqw; } /* what it asks for lies under it */
.kin-beads { display: flex; flex-direction: column; gap: 3cqw; }
"""),
(""".kin-slip[data-size=large] .kin-photo { height: 72%; }
""",""".kin-slip[data-size=large] .kin-photo { height: 72%; }
.kin-slip[data-size=large] .kin-slip-side { left: 3.5cqw; bottom: 35cqw; }
.kin-slip[data-size=large] .kin-slip-paw { margin-bottom: 0; }
.kin-slip[data-size=large] .kin-beads { position: absolute; left: 3cqw; top: calc(100% + 31.6cqw - var(--b)); flex-direction: row; }
"""),
(""".kin-ring[data-empty] { opacity: .28; }
""",""".kin-ring[data-empty] { opacity: .28; }
.kin-ring[data-behind] { opacity: 0; transition: opacity .3s; } /* nobody stands in it: whoever is that large stands behind the table */
"""),
(""".kin-body { position: absolute; left: 0;""","""/* The table's edge, for whoever stands behind it: it does not move with them. */
.kin-behind { position: absolute; left: 0; top: 0; width: 100%; clip-path: inset(-200% -400% 0 -400%); }
.kin-body { position: absolute; left: 0;"""),
(""".kin-being[data-size=vast][data-front] .kin-foot { display: none; }
""",""".kin-behind ~ .kin-foot, .kin-being[data-size=vast][data-front] .kin-foot { left: 3%; right: 3%; bottom: auto; top: calc(var(--h) * .9); height: calc(34 * var(--u)); transform: none; border-radius: 0; background: radial-gradient(50% 100% at 50% 0, #2a2742a6, #2a274247 50%, #2a274200); }
.kin-behind .kin-paper i { background: linear-gradient(to top, #0d0a26 10%, #0d0a2600 40%), linear-gradient(to right, #ffe7a8c0, #ffe7a800 46%, #1c2c5a66); }
"""),
("""52% { transform: translateY(-11%) scale(.97, 1.05); animation-timing-function: cubic-bezier(.5, 0, .8, .4); }""","""52% { transform: translateY(var(--hop, -11%)) scale(.97, 1.05); animation-timing-function: cubic-bezier(.5, 0, .8, .4); }"""),
(""".kin-hand .t-fate { display: none; }
""",""".kin-hand .t-fate { display: none; }
.kin[data-over] .kin-hand { translate: 0 130%; transition: translate .5s .55s cubic-bezier(.5, 0, .9, .6); pointer-events: none; } /* it is over: the theatre stands there */
"""),
(""".t-table[data-game=kindling] .t-float { font-size: 30px; }
""",""".t-table[data-game=kindling] .t-float { font-size: 30px; animation-duration: .5s; }
"""),
])
s=open(D+'kindling.css').read()
s=s.replace(".kin-behind ~ .kin-foot, .kin-being[data-size=vast]",".kin-being[data-size=vast]")
s=s.replace(".kin-behind .kin-paper i { background",".kin-behind .kin-paper.kin-paper i { background")
s=s.replace(".kin-behind { position: absolute; left: 0; top: 0; width: 100%; clip-path",".kin-behind { --hop: -5%; position: absolute; left: 0; top: 0; width: 100%; clip-path")
open(D+'kindling.css','w').write(s)
sub('Table.tsx',[
("""  const won = lookingBack || !over || over.won === null ? undefined : over.won ? 'you' : 'foe';
""","""  const ended = lookingBack ? null : over;
  const won = ended ? (ended.won === null ? undefined : ended.won ? 'you' : 'foe') : undefined;
"""),
("data-won={won} data-asks","data-won={won} data-over={ended ? '' : undefined} data-asks"),
])
