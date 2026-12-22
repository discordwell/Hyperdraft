"""Holds one slot for at most ~5 minutes and runs the jobs of ~/scp-lab/jobs (NN.sh, lowest first) one after another."""
import os,subprocess,sys,glob,time
os.chdir('~/scp-lab'); t0=idle=time.time()
while time.time()-t0<300 and time.time()-idle<12:
    for f in sorted(glob.glob('jobs/*.sh')):
        n=os.path.basename(f)[:-3]
        try: os.rename(f,f'out/{n}.sh')
        except OSError: continue
        with open(f'out/{n}.txt','w') as o:
            o.write('started\n'); o.flush()
            t=time.time(); subprocess.run(['bash',f'out/{n}.sh'],stdout=o,stderr=subprocess.STDOUT); o.write(f'done {time.time()-t:.0f} s\n')
        idle=time.time(); break
    else: time.sleep(.5)
