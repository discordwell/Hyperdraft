p='Shards.tsx'; t=open(p).read()
for a,b in [("const LONG = 900;","const LONG = 760;"),
("translate(${x * 0.5 * far}px, ${y * 0.4 * far + away * 22 * far - lift}px)","translate(${x * 0.95 * far}px, ${y * 0.6 * far + away * 40 * far - lift}px)"),
("translate(${x * 1.1 * far}px, ${y * 0.8 * far + away * 40 * far + (58","translate(${x * 1.75 * far}px, ${y * 1.05 * far + away * 66 * far + (58"),
("translate(${x * 1.2 * far}px, ${y * 0.84 * far + away * 42 * far + (60","translate(${x * 1.85 * far}px, ${y * 1.1 * far + away * 68 * far + (60"),
("spin = (Math.random() - 0.5) * 150","spin = (Math.random() - 0.5) * 260")]:
    assert t.count(a)==1,a; t=t.replace(a,b)
open(p,'w').write(t)
