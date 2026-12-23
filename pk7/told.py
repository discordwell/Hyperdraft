import json,sys
L=json.load(open(f'/tmp/pk7/out/{sys.argv[1]}/list.json')); last=None; rows=[]
for t,p,say in L['list']:
    if say!=last: rows.append([t,say]); last=say
rows.append([L['list'][-1][0],'(film ends)'])
for a,b in zip(rows,rows[1:]): 
    h=' '.join(n for ms,n,g in L['heard'] if a[0]-40<=ms<b[0]-40); print(f"{a[0]:6} {b[0]-a[0]:5}  {a[1][:80]:80} {h}")
