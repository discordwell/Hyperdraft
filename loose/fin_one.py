import sys,time; sys.argv=['x','1','quick','quick']
exec(open('/tmp/fin_duel.py').read().split("if __name__=='__main__'")[0])
st=defaultdict(float); t=time.time()
for s in (1,2):
    w,f=play(s,'Bull Run','Old Money','quick','quick',stats=st)
    print(w,f.turn,[x.capital for x in f.seats],round(time.time()-t,1),'s'); 
print({k:round(v,1) for k,v in st.items() if not k.startswith('P:')})
