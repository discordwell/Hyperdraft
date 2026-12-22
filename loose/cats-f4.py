t=open('Door.tsx').read()
a=t.index('/** What the bowl holds, and what one cat more does'); b=t.index('interface Told {')
t=t[:a]+'''/** The four patches, each on a cat that does what its kind does: it leads better, it goes home, the small one wins, nobody sees it. */
function Kinds({ w, h }: { w: number; h: number }) {
  const floor = h - (SMALL ? 34 : 42), u = SMALL ? 1 : 0.86, mid = SMALL ? w * 0.62 : w * 0.56;
  const sits = (k: string, x: number, n: number, won: boolean, size = u) => (
    <span className="cats-at" style={{ left: x, top: floor }}><Cat k={k} pose="sit" mood={won ? 'up' : 'back'} u={size} first /><Tag r={21 * size + 2} won={won} style={{ left: 0, top: -46 * size }}>{n}</Tag></span>
  );
  const kind = (of: Breed, says: string, children: ReactNode) => (
    <div className="cats-kinds" data-kind={of} style={{ width: w, height: h }}>
      <i style={{ top: floor - 16 }} />
      {children}
      <Patch of={of} size={SMALL ? 66 : 50} style={{ position: 'absolute', left: 8, top: 8 }} />
      <b>{says}</b>
    </div>
  );
  return (
    <div className="cats-intro-kinds" data-small={SMALL ? '' : undefined}>
      {kind('sleek', `Leads: ${rules.leads} better`, sits('brigadier', mid, 9 + rules.leads, true))}
      {kind('fluffy', 'Loses: goes home', <>
        <Drawing name="couch" u={u} style={{ left: mid, top: floor - 2 }} />
        <span className="cats-at cats-intro-walks" style={{ left: mid - 34, top: floor }}><Cat k="biscuit" pose="leap" u={u * 0.84} first /></span>
        <span className="cats-at cats-intro-lies" style={{ left: mid, top: floor - 24 * u }}><Cat k="biscuit" pose="curl" u={u * 0.72} first /></span>
      </>)}
      {kind('scrappy', 'Leads: smaller wins', <>{sits('brigadier', mid + w * 0.2, 9, false, u * 0.92)}{sits('earl', mid - w * 0.16, 5, true, u * 0.92)}</>)}
      {kind('sneaky', 'Leads unseen', <><Drawing name="blanket" u={u} style={{ left: mid, top: floor }} /><Tag r={21 * u + 2} style={{ left: mid, top: floor - 44 * u }}>?</Tag></>)}
    </div>
  );
}

/** What each patch says; and what the bowl holds, and what one cat more does to everybody there. */
export function HousePicture() {
  const W = 640, H = SMALL ? 522 : 340, row = SMALL ? 162 : 176, z = SMALL ? 0.72 : 0.6;
  const back = ROUND.slice(0, 2), front = ROUND.slice(2);
  const well = ([k, x, y, pose, , flip]: (typeof ROUND)[number]) => <Sat key={k} k={k} x={x} y={y} u={1.35} pose={pose} flip={flip} />;
  const ill = ([k, x, y, , pose, flip]: (typeof ROUND)[number]) => <Sat key={k} k={k} x={x} y={y} u={1.35} pose={pose} flip={flip} mood="sick" />;
  const side = (left: number, children: ReactNode) => <div style={{ position: 'absolute', left, top: H - 340 * z, width: W, height: 340, transform: `scale(${z})`, transformOrigin: '0 0' }}>{children}</div>;
  return (
    <Scene w={W} h={H} cover className="cats-intro">
      <div className="cats-intro-floor" />
      {side(-322 * z + 130, <>{back.map(well)}<BowlAt x={322} y={262} w={186} fill={1} />{front.map(well)}</>)}
      {side(-322 * z + 440, <>{back.map(ill)}<BowlAt x={322} y={262} w={186} fill={1.5} sick />{front.map(ill)}<Sat k="eduardo" x={330} y={330} u={1.35} pose="belly" mood="sick" /></>)}
      <Plate n={rules.holds * rules.bowl} x={278} y={H - 64} h={52} />
      <Plate n={(rules.holds + 1) * rules.sick} x={590} y={H - 64} h={52} sick />
      <Kinds w={SMALL ? W / 2 : W / 4} h={row} />
    </Scene>
  );
}

'''+t[b:]
open('Door.tsx','w').write(t)
def edit(f, pairs):
    t=open(f,encoding='utf-8').read()
    for a,b in pairs:
        assert t.count(a)==1,(f,t.count(a),a[:90]); t=t.replace(a,b)
    open(f,'w',encoding='utf-8').write(t)
t=open('index.tsx').read()
import re
a=t.index("    { title: 'Four kinds of cat'"); b=t.index("  ],\n  Picture: DoorPicture")
t=t[:a]+'''    { title: 'Mind the patch, and the bowl', text: `Its patch says what kind a cat is. A bowl feeds ${rules.holds} cats; with one more, all of them are sick. So when their bowl is full, let them win at it.`, picture: <HousePicture /> },
'''+t[b:]
t=t.replace('HousePicture, KindsPicture, TrickPicture','HousePicture, TrickPicture')
open('index.tsx','w').write(t)
css=open('cats.css').read()
def rep(a,b):
    global css
    assert css.count(a)==1,(css.count(a),a[:80]); css=css.replace(a,b)
rep('.cats-intro-kinds { position: absolute; inset: 0; display: grid; grid-template-columns: 1fr 1fr; }','.cats-intro-kinds { position: absolute; left: 0; top: 0; right: 0; display: flex; flex-wrap: wrap; }')
rep('bottom: 5px; text-align: center; font: 800 17px/1 var(--t-font); color: #fff4dc;','bottom: 7px; text-align: center; font: 800 16px/1 var(--t-font); color: #fff4dc;')
rep('.cats-intro-walks { animation','.cats-intro-kinds[data-small] b { font-size: 27px; }\n.cats-intro-walks { animation')
# the old bowl picture's motion is gone with it
rep('.cats-intro-well, .cats-intro-ill { position: absolute; inset: 0; }\n','')
rep('.cats-intro-well { animation: cats-intro-well 6s infinite; }\n','')
rep('.cats-intro-ill { animation: cats-intro-ill 6s infinite; }\n','')
rep('.cats-intro-comes { animation: cats-intro-comes 6s infinite; }\n','')
css=re.sub(r'@keyframes cats-intro-(well|ill|comes) \{.*\n','',css)
rep('.cats-intro-ill, .cats-intro-comes, .cats-intro-walks { display: none; }','.cats-intro-walks { display: none; }')
open('cats.css','w').write(css)
