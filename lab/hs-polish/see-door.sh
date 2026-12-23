#!/bin/bash
# see-door.sh desk|phone <from> <to>: films the door and lays out what follows the press on Play (ms after it), with what is heard
cd ~/lab/hs-polish; bash godoor.sh $1 > /tmp/ps/door.log 2>&1; cd ~/wt/mend2-hearthstone/shots; ~/venv/bin/python - $1 $2 $3 <<'P'
import json,sys,subprocess,os
z,a,b=sys.argv[1:]; d=f'film-door-hearthstone-{z}'; f=json.load(open(d+'/film.json')); t=[x['ms'] for x in f['marks'] if x['say']=='press start'][0]
print(t,[(round(s['ms']-t),s['name']) for s in f['sounds'] if t<s['ms']<t+6000])
subprocess.run([os.path.expanduser('~/venv/bin/python'),os.path.expanduser('~/lab/hs-polish/crop.py'),d,'/tmp/ps/less.jpg',str(t+int(a)),str(t+int(b)),'90','0,0,1,1',*(['6','320'] if z=='desk' else ['12','156'])])
P
