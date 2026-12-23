def sub(p, pairs):
    t=open(p).read()
    for a,b in pairs:
        assert t.count(a)==1,(p,a[:60],t.count(a)); t=t.replace(a,b)
    open(p,'w').write(t)
sub('Turns.tsx',[
("/** At rest the water moves a little: the sun glints on it, here and there. */","/** At rest the sun glints on the water, here and there, and the shadow of a cloud goes over the court. */"),
("  return <div className=\"yg-water\" aria-hidden style={{ top: y }}>","  return <><div className=\"yg-cloud\" aria-hidden /><div className=\"yg-water\" aria-hidden style={{ top: y }}>"),
("}s` }} />)}</div>;","}s` }} />)}</div></>;"),
])
sub('yugioh.css',[
(".yg-sweep { position",".yg-cloud { position: absolute; left: 0; top: -12%; z-index: -3; width: 760px; height: 112%; opacity: .16; background: radial-gradient(48% 34% at 40% 34%, #23305a, transparent), radial-gradient(40% 28% at 66% 52%, #23305a, transparent), radial-gradient(44% 26% at 38% 72%, #23305a, transparent); animation: yg-drifts 52s linear -14s infinite; pointer-events: none; }\n.yg-sweep { position"),
("@keyframes yg-glints","@keyframes yg-drifts { from { transform: translateX(-800px); } to { transform: translateX(max(100vw, 1000px)); } }\n@keyframes yg-glints"),
(".yg-water { display: none; }",".yg-water, .yg-cloud { display: none; }"),
])
