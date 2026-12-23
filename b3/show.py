import json,sys
worst=[]
n=0
for l in open(sys.argv[1]):
    m=json.loads(l); n+=1
    if m.get('err'): print(m['seed'], m['err'].strip().splitlines()[-1][:160]); continue
    for r in m['rows']:
        if r[3]=='STOPPED': print('STOPPED',m['seed'],m['pair'],r)
        else: worst.append((r[4],r[3],r[5],r[1],r[2],m['seed'],r[0],m['pair']))
print(n,'boards',len(worst),'decisions')
print('bot s   ',[w for w in sorted(worst,key=lambda w:-w[0])[:int(sys.argv[2])]])
print('list s  ',[w for w in sorted(worst,key=lambda w:-w[1])[:4]])
print('MB      ',[w for w in sorted(worst,key=lambda w:-w[2])[:4]])
