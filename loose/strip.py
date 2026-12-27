import re,sys,glob
for p in glob.glob('frontend/src/draft/*.ts'):
    if p.endswith('index.ts') or '.test.' in p: continue
    s=open(p).read(); out=[]; lines=s.split('\n'); i=0
    while i<len(lines):
        l=lines[i]
        m=re.match(r'^  (blurb|rack|rulesSheet|difficulties|watchBot|botPresets):(.*)$',l)
        if m:
            # comments directly above belong to it
            while out and re.match(r'^  //',out[-1]): out.pop()
            if l.rstrip().endswith((',')) : i+=1; continue
            # a block: runs to the line of the same indent that closes it
            i+=1
            while not re.match(r'^  [}\]].*,$',lines[i]) and not (m.group(1)=='blurb' and lines[i].startswith('    ') and lines[i].endswith(',')): i+=1
            i+=1; continue
        out.append(l); i+=1
    open(p,'w').write('\n'.join(out))
