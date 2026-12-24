"""pick.py REGEX FILE... : stages the hunks (no context) of these files that match."""
import subprocess,re,sys
rx,*files=sys.argv[1:]
d=subprocess.run(['git','diff','-U0','--']+files,capture_output=True,text=True).stdout
out=[];head=None;put=False
for part in re.split(r'(?m)^(?=diff --git |@@ )',d):
    if part.startswith('diff'): head=part; put=False; continue
    if not part or not re.search(rx,part): continue
    if not put: out.append(head); put=True
    out.append(part)
subprocess.run(['git','apply','--cached','--unidiff-zero'],input=''.join(out),text=True,check=True)
