# the real app with a slow / broken disk, set by files in ./ctl
import os,time,pathlib
from src.table import store
C=pathlib.Path('/tmp/look-probe/ctl'); C.mkdir(exist_ok=True); real=store.save
def save(m,*a,**k):
    if (C/'slow').exists(): time.sleep(float((C/'slow').read_text()))
    if (C/'os').exists(): raise OSError(28,'No space left on device')
    if (C/'val').exists(): raise ValueError('not an OSError')
    return real(m,*a,**k)
store.save=save
from src.server.main import socket_app
