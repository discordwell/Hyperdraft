f='~/wt/h-scp/frontend/src/table/games/scp/House.tsx'
s=open(f).read()
a="const at = from + (i * Math.min(80, room - 76)) / Math.max(1, held.length - 1, (room - 76) / 80);"
assert s.count(a)==1
s=s.replace(a,"const at = from + i * Math.min(80, (room - 76) / Math.max(1, held.length - 1));")
open(f,'w').write(s)
