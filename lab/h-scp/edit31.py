f='~/wt/h-scp/frontend/src/table/road/road.css'
s=open(f).read()
a=".rd-theirs, .rd-mine, .rd-made { display: grid; grid-template: minmax(0, 1fr) / 100%; position: relative; }\n"
b=".rd-take h2 { position: absolute; left: 14px; top: 6px; z-index: 2; font-size: 20px; pointer-events: none; }\n"
assert s.count(a)==1 and s.count(b)==1
s=s.replace(a,".rd-theirs, .rd-mine, .rd-made { display: grid; grid-template: minmax(0, 1fr) / 100%; position: relative; }\n.rd-theirs, .rd-mine { grid-template-rows: auto minmax(0, 1fr); } /* the name has a line of its own: tall cards lay over it (SCP, 2026-12-28) */\n")
s=s.replace(b,".rd-take h2 { padding: 7px 16px 0; font-size: 20px; line-height: 1.15; }\n")
c=".rd-take h2 { position: static; padding: 3px 10px 0; font-size: 17px; } .rd-theirs, .rd-mine { grid-template: auto minmax(0, 1fr) / 100%; }"
assert s.count(c)==1
s=s.replace(c,".rd-take h2 { padding: 3px 10px 0; font-size: 17px; }")
d=".rd-take h2 { position: static; place-self: center;"
assert s.count(d)==1
s=s.replace(d,".rd-take h2 { padding: 0; place-self: center;")
open(f,'w').write(s)
