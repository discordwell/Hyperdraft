"""plant.py: put one fault at a time into the game's code, run a test, put the code back."""
import subprocess, sys
ROOT='~/wt/clean-old/'
def plant(name, file, old, new, tests, page=False):
    p=ROOT+file; was=open(p).read()
    assert was.count(old)>=1,(name,was.count(old))
    open(p,'w').write(was.replace(old,new,1))
    try:
        if page: r=subprocess.run(['npx','vitest','run',*tests],cwd=ROOT+'frontend',capture_output=True,text=True)
        else: r=subprocess.run([sys.executable,'-m','pytest','-q','-x','-p','no:cacheprovider',*tests],cwd=ROOT,capture_output=True,text=True)
        out=[l for l in (r.stdout+r.stderr).splitlines() if l.startswith('FAILED') or ' FAIL ' in l or '×' in l][:2]
        print(('red  ' if r.returncode else 'GREEN'),name,'|',' '.join(out)[:170],flush=True)
    finally: open(p,'w').write(was)
