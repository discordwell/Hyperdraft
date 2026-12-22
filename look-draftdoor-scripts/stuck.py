import sys,os;sys.path.insert(0,"/tmp/look-draftdoor-scripts")
from c import *
D="/tmp/look-draftdoor-data/"
# the code file cannot be read while the bot's turn is saved
code,run=new(against="regular"); tool("sit",code=code,name="T"); draftall(code); cf=D+code+".json"
from threading import Thread
t=Thread(target=lambda:tool("play",code=code,moves=["begin"])); t.start(); time.sleep(0.15); os.chmod(cf,0); time.sleep(3); os.chmod(cf,0o644) if os.stat(cf).st_mode&0o777==0 else None; t.join()
print("code file:",open(cf).read())
