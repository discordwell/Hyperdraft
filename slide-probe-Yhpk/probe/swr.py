import sys,subprocess,time,re
from pathlib import Path
W=Path('/tmp/slide-probe-Yhpk'); sys.path[:0]=[str(W),str(W/'tests')]
from roguelike_shelf import put
def f(t): return {"wiki/index.html":f"<html><body><p>page-{t}</p><script src=assets/site.js></script></body></html>","wiki/assets/site.js":f"document.body.append('script-{t}');//"+"x"*2000}
def see():
    o=subprocess.run(['google-chrome','--headless=new','--no-sandbox','--disable-gpu',f'--user-data-dir={W}/chrome','--virtual-time-budget=2000','--dump-dom','http://127.0.0.1:8437/roguelike/wik/wiki/index.html'],capture_output=True,text=True,timeout=40).stdout
    return re.findall(r'page-\w+|script-(?:first|second)',o)
put(W/'shelf','wik',f('first'),commit='aaaaaaaa'); print('first visit',see()); time.sleep(2)
put(W/'shelf','wik',f('second'),commit='bbbbbbbb'); print('after publish',see()); print('next visit',see())
