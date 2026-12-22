import sys,time; sys.path.insert(0,'/tmp')
t=time.time()
import y3
print('import',round(time.time()-t,2),flush=True)
for i in range(int(sys.argv[1])):
    t=time.time(); u=time.process_time(); r=y3.game(("goat","warrior",i,{"tries":100,"ahead":2},{"tries":100,"ahead":2},()));print(r[:3],round(time.time()-t,2),round(time.process_time()-u,2),flush=True)
