# stage.py <file> <hunk numbers, 1-based> ...   stages only those hunks (file:1,2 pairs)
import subprocess, sys
for a in sys.argv[1:]:
    f, _, n = a.partition(':'); d = subprocess.run(['git','diff','-U0',f],capture_output=True,text=True,check=True).stdout
    head, *h = d.split('\n@@'); want = [int(x) for x in n.split(',')] if n else range(1, len(h)+1)
    p = head + ''.join('\n@@' + h[i-1] for i in want); p = p if p.endswith('\n') else p + '\n'
    subprocess.run(['git','apply','--cached','--unidiff-zero','-'],input=p,text=True,check=True)
