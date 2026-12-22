import re
def edit(f, pairs):
    t=open(f,encoding='utf-8').read()
    for a,b in pairs:
        assert t.count(a)==1,(f,t.count(a),a[:90]); t=t.replace(a,b)
    open(f,'w',encoding='utf-8').write(t)
t=open('Story.tsx').read()
a=t.index('/** The round that decided it'); b=t.index("const HOUSE: Record")
t=t[:a]+'''/** The round that decided it: of those from the last time the loser was not behind to the one after which the match was no
 * longer open, the one that brought the winner most; the later of two. Null where nobody won. */
export function turningOf(rounds: readonly Pick<Round, 'round' | 'swing'>[], ahead: number, of: number): number | null {
  const way = Math.sign(ahead);
  if (!way) return null;
  let up = 0, level = -1, open = -1;
  rounds.forEach((r, i) => {
    up += r.swing * way;
    if (up <= 0) level = i;
    if (!lost(up, of - r.round)) open = i;
  });
  const most = Math.max(...rounds.slice(level + 1, open + 2).map((r) => r.swing * way));
  return rounds.slice(level + 1, open + 2).filter((r) => r.swing * way === most).pop()?.round ?? null;
}

'''+t[b:]
t=t.replace('const turned = turningOf(rounds, lead(last), last.rounds), most','const at = turningOf(rounds, lead(last), last.rounds), turned = rounds.find((r) => r.round === at), most')
open('Story.tsx','w').write(t)
edit('Door.tsx',[
('''import { Tag, Token } from './Signs';''','''import { Patch, Tag, Token } from './Signs';
import type { Breed } from './types';'''),
('''      <span className="cats-at cats-intro-home" style={{ left: beam.x - 130 * BIG, top: beam.y }}><Cat k="biscuit" pose="curl"''','''      <span className="cats-at cats-intro-home" style={{ left: beam.x - 130 * BIG, top: beam.y }}><Cat k="delilah" pose="curl"'''),
('''      {meets('biscuit', ''','''      {meets('delilah', '''),
('''  ['dinners', 252, 214, 'eatfront', 'curl', false], ['toby', 392, 214, 'eatfront', 'sprawl', true], ['cinnamon', 178, 274, 'eat', 'belly', false], ['snuggles', 462, 274, 'eat', 'sprawl', true],
''','''  ['landlord', 252, 214, 'eatfront', 'curl', false], ['ottoman', 392, 214, 'eatfront', 'sprawl', true], ['biscuit', 178, 274, 'eat', 'belly', false], ['pomf', 462, 274, 'eat', 'sprawl', true],
'''),
('''<Cat k="kevin" pose="leap" u={1.35} flip first />''','''<Cat k="eduardo" pose="leap" u={1.35} flip first />'''),
('''<Sat k="kevin" x={330}''','''<Sat k="eduardo" x={330}'''),
('''interface Told {''','''/** The four patches, each on a cat that does what its kind does: it goes first and better, it walks home, the small one wins, nobody sees it. */
export function KindsPicture() {
  const h = SMALL ? 230 : 170, floor = h - 26;
  const sits = (k: string, x: number, n: number, won: boolean, className = '') => (
    <span className={`cats-at ${className}`} style={{ left: x, top: floor }}><Cat k={k} pose="sit" mood={won ? 'up' : 'back'} u={0.98} first /><Tag r={21} won={won} style={{ left: 0, top: -44 }}>{n}</Tag></span>
  );
  const kind = (of: Breed, says: string, children: ReactNode) => (
    <div className="cats-kinds" data-kind={of} style={{ height: h }}>
      <i style={{ top: floor - 22 }} />
      {children}
      <Patch of={of} size={62} style={{ position: 'absolute', left: 10, top: 10 }} />
      <b>{says}</b>
    </div>
  );
  return (
    <Scene w={640} h={h * 2} cover className="cats-intro">
      <div className="cats-intro-kinds">
        {kind('sleek', `Leads: ${rules.leads} better`, <>
          {sits('brigadier', 150, 9 + rules.leads, true)}
          <span className="cats-intro-plus" style={{ left: 214, top: floor - 74 }}><Num size={36}>{`+${rules.leads}`}</Num></span>
        </>)}
        {kind('fluffy', 'Loses: goes home', <>
          {sits('brigadier', 112, 11, true)}
          <Drawing name="couch" u={1.05} style={{ left: 256, top: floor - 4 }} />
          <span className="cats-at cats-intro-walks" style={{ left: 200, top: floor }}><Cat k="biscuit" pose="leap" u={0.9} first /></span>
          <span className="cats-at cats-intro-lies" style={{ left: 256, top: floor - 24 }}><Cat k="biscuit" pose="curl" u={0.72} first /></span>
        </>)}
        {kind('scrappy', 'Leads: the smaller number wins', <>
          {sits('earl', 122, 5, true)}
          {sits('brigadier', 232, 9, false)}
        </>)}
        {kind('sneaky', 'Leads under a blanket', <>
          <Drawing name="blanket" u={0.98} style={{ left: 170, top: floor }} />
          <Tag r={21} style={{ left: 170, top: floor - 44 }}>?</Tag>
        </>)}
      </div>
    </Scene>
  );
}

interface Told {'''),
])
css=open('cats.css').read()
css=css.replace('''.cats-token { position: relative;''','''.cats-patch { position: relative; flex: none; display: inline-block; vertical-align: -.3em; rotate: -5deg; pointer-events: none; }
.cats-patch[data-idle] { opacity: .5; }
.cats-kind { display: flex; align-items: center; gap: .35em; margin-top: .2em; line-height: 1.05; font-weight: 700; }
.cats-kind[data-idle] { opacity: .62; }
.cats-token { position: relative;''',1)
css=css.replace('''.cats-label b { font:''','''.cats-label > .cats-patch { position: absolute; left: calc(-9px * var(--k)); top: calc(-17px * var(--k)); }
.cats-label b { font:''',1)
css=css.replace('''.cats-intro-well, .cats-intro-ill {''','''.cats-intro-kinds { position: absolute; inset: 0; display: grid; grid-template-columns: 1fr 1fr; }
.cats-kinds { position: relative; overflow: hidden; box-shadow: inset 0 0 0 2px #fff4dc; }
.cats-kinds[data-kind=sleek] { background: #2f7f86; } .cats-kinds[data-kind=fluffy] { background: #8c4f74; } .cats-kinds[data-kind=scrappy] { background: #a9532f; } .cats-kinds[data-kind=sneaky] { background: #3f3663; }
.cats-kinds > i { position: absolute; left: 0; right: 0; bottom: 0; background: linear-gradient(rgb(255 236 190 / .34), rgb(255 236 190 / .2)); }
.cats-kinds > b { position: absolute; left: 0; right: 0; bottom: 5px; text-align: center; font: 800 17px/1 var(--t-font); color: #fff4dc; text-shadow: 0 1px 3px rgb(20 10 40 / .7); }
.cats-intro-plus { position: absolute; display: grid; place-items: center; padding: 6px 10px; border-radius: 99px; color: #2a2236; background: radial-gradient(circle at 32% 26%, #fff2b8, #f0c758 46%, #e0ad3c); box-shadow: 0 0 0 3px #b07f2c; }
.cats-intro-walks { animation: cats-intro-walks 5s infinite; }
.cats-intro-lies { animation: cats-intro-lies 5s infinite; }
.cats-intro-well, .cats-intro-ill {''',1)
css=css.replace('''@keyframes cats-intro-well {''','''@keyframes cats-intro-walks { 0%, 14% { transform: translate(-24px, 0); opacity: 1; } 30% { transform: translate(14px, -30px); opacity: 1; } 38% { transform: translate(44px, -18px); opacity: 1; } 39%, 96% { transform: translate(44px, -18px); opacity: 0; } 97%, 100% { transform: translate(-24px, 0); opacity: 1; } }
@keyframes cats-intro-lies { 0%, 38% { opacity: 0; } 39%, 95% { opacity: 1; } 96%, 100% { opacity: 0; } }
@keyframes cats-intro-well {''',1)
css=css.replace('''.cats-intro-ill, .cats-intro-comes { display: none; } }''','''.cats-intro-ill, .cats-intro-comes, .cats-intro-walks { display: none; } }''',1)
css=css.replace('''.cats-card[data-breed=sleek] { background-color: #35528c; }''','''.cats-card[data-breed=sleek] { background-color: #2c6f7c; }''',1)
open('cats.css','w').write(css)
