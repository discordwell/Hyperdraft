import json,re
def edit(f, pairs):
    t=open(f,encoding='utf-8').read()
    for a,b in pairs:
        assert t.count(a)==1,(f,t.count(a),a[:90]); t=t.replace(a,b)
    open(f,'w',encoding='utf-8').write(t)
R='~/wt/cats/'
edit(R+'src/cards/cats/house.py',[
('''BREED_SHORT = {  # the same in a few words, for the label of a cat that fights
    SLEEK: f"Leads: {SLEEK_LEADS} better",
    FLUFFY: "Loses: stays with its owner",
    SCRAPPY: "Leads: the smaller number wins",
    SNEAKY: "Leads under a blanket",
}''','''BREED_SHORT = {  # the same in a few words, beside the patch each cat wears
    SLEEK: f"Leads: {SLEEK_LEADS} better",
    FLUFFY: "Loses: goes home",
    SCRAPPY: "Leads: smaller wins",
    SNEAKY: "Leads unseen",
}''')])
edit('rules.json',[(', "leads": 2 }',''', "leads": 2,
  "kinds": { "sleek": "Leads: 2 better", "fluffy": "Loses: goes home", "scrappy": "Leads: smaller wins", "sneaky": "Leads unseen" } }''')])
edit(R+'tests/cards/cats/test_cats_rules.py',[('"leads": E.SLEEK_LEADS}','"leads": E.SLEEK_LEADS, "kinds": BREED_SHORT}')])
t=open('Door.tsx').read()
t=t.replace("const kind = (of: Breed, says: string, children: ReactNode)","const kind = (of: Breed, children: ReactNode)").replace("<b>{says}</b>","<b>{rules.kinds[of]}</b>")
t=t.replace("{kind('sleek', `Leads: ${rules.leads} better`, ","{kind('sleek', ").replace("{kind('fluffy', 'Loses: goes home', ","{kind('fluffy', ").replace("{kind('scrappy', 'Leads: smaller wins', ","{kind('scrappy', ").replace("{kind('sneaky', 'Leads unseen', ","{kind('sneaky', ")
t=t.replace("floor = h - (SMALL ? 34 : 42), u = SMALL ? 1 : 0.86","floor = h - (SMALL ? 46 : 42), u = SMALL ? 0.94 : 0.86")
t=t.replace("x={278} y={H - 64} h={52}","x={274} y={H - 128} h={SMALL ? 60 : 48}").replace("x={590} y={H - 64} h={52}","x={592} y={H - 128} h={SMALL ? 60 : 48}")
t=t.replace("z = SMALL ? 0.72 : 0.6;","z = SMALL ? 0.68 : 0.57;").replace("side(-322 * z + 130,","side(-322 * z + 136,").replace("side(-322 * z + 440,","side(-322 * z + 456,")
open('Door.tsx','w').write(t)
edit('paint/signs.ts',[
("scrappy: '#c25a2b'","scrappy: '#94391f'"),
('''  g.fillStyle = won ? '#f5cd55' : '#c79a5a';''','''  g.fillStyle = won ? '#f5cd55' : '#b99a86';'''),
('''    tag(g, 13, -11, 24, 9, false);
    tag(g, -16, 17, 14.5, 3, true);
''','''    tag(g, 15, -13, 22, 9, false);
    tag(g, -13, 13, 18, 3, true);
'''),
('''export function patch(g: Brush, kind: Kind, leads = 2) {''','''export function patch(g: Brush, kind: Kind, leads = 0) {'''),
('''    num(g, `+${leads}`, -3, -9, 62, cream);
''','''    num(g, leads ? `+${leads}` : '+', -3, -9, 62, cream); // on a cat that lies in a house a number would look like what it does there
'''),
])
t=open('paint/signs.ts').read()
a=t.index("  } else { // who is it?"); b=t.index("export type Sign = Kind")
t=t[:a]+'''  } else { // two eyes under a blanket
    g.save();
    g.clip(felt);
    g.fillStyle = '#1b1433';
    g.fillRect(-43, -43, 86, 86);
    for (const x of [-17, 17]) {
      g.fillStyle = '#ffe07a';
      g.fill(pathOf(ell(x, 19, 11.5, 10.5)));
      g.fillStyle = '#1b1433';
      g.fill(pathOf(ell(x, 19, 3, 9)));
    }
    const cloth = pathOf(curve([[-52, 14], [-46, -14], [-33, -40], [-14, -28], [0, -30], [14, -28], [33, -40], [46, -14], [52, 14], [34, 6], [17, 9], [0, 4], [-17, 9], [-34, 6]]));
    gouache(g, cloth, '#f3e7cc', { tex: 0.35 });
    g.clip(cloth);
    for (const [y, colour] of [[-20, '#4d68b8'], [-5, '#c93654']] as const) {
      g.strokeStyle = colour;
      g.lineWidth = 7;
      g.stroke(pathOf(curve([[-52, y + 9], [0, y], [52, y + 9]], false), false));
    }
    g.restore();
  }
  g.restore();
}

'''+t[b:]
open('paint/signs.ts','w').write(t)
edit('Signs.tsx',[
('''/** The patch that says what kind of cat it is. `idle`: its kind changes nothing in this trick. */
export function Patch({ of, size, idle, style }: { of: Breed; size: number; idle?: boolean; style?: CSSProperties }) {''','''/** The patch that says what kind of cat it is. `idle`: its kind changes nothing in this trick; `plain`: without a number. */
export function Patch({ of, size, idle, plain, style }: { of: Breed; size: number; idle?: boolean; plain?: boolean; style?: CSSProperties }) {'''),
("n={of === 'sleek' ? rules.leads : undefined}","n={of === 'sleek' && !plain ? rules.leads : undefined}"),
])
edit('Stage.tsx',[("idle={spot.idle} style={{ position","idle={spot.idle} plain={where === 'house' || where === 'gone'} style={{ position")])
edit('Board.tsx',[
('''size={(at.phone ? 17 : 22) * at.s} />{card.breed_short}''','''size={(at.phone ? 15 : 22) * at.s} />{card.breed_short}'''),
('''{line && <span>{low && <Patch of="scrappy" size={size * 0.3} />}{line}''','''{line && <span>{low && <Patch of="scrappy" size={size * 0.34} />}{line}'''),
])
css=open('cats.css').read()
def rep(a,b):
    global css
    assert css.count(a)==1,(css.count(a),a[:80]); css=css.replace(a,b)
rep('''.cats-kind { display''','''.cats-stake > span > .cats-patch { position: absolute; right: calc(100% - .5em); top: calc(50% - .9em); }
.cats-stake small > .cats-patch { margin-right: .3em; }
.cats-kind { display''')
rep('.cats-stake > span:not(.cats-token) { padding','.cats-stake > span:not(.cats-token) { position: relative; padding')
rep('.cats[data-phone] .cats-words b {','.cats[data-phone] .cats-words small { margin-top: 0; }\n.cats[data-phone] .cats-kind { margin-top: 1px; line-height: 1; }\n.cats[data-phone] .cats-words b {')
open('cats.css','w').write(css)
edit('layout.ts',[('''words: { foe: { x: 4, y: sill + 12, w: 188, h: 48 }, you: { x: 198, y: sill + 12, w: 188, h: 48 } },''','''words: { foe: { x: 4, y: sill + 14, w: 188, h: 48 }, you: { x: 198, y: sill + 16, w: 188, h: 48 } },''')])
