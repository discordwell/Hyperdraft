import subprocess,sys,re
"""pick.py <file> <regex>: stages the hunks of a file in which the regex is found"""
f,rx=sys.argv[1:]
d=subprocess.run(['git','diff','-U0','--',f],capture_output=True,text=True).stdout
head,*h=re.split(r'(?m)^(?=@@ )',d)
take=[x for x in h if re.search(rx,x)]
print(f,len(take),'of',len(h))
subprocess.run(['git','apply','--cached','--unidiff-zero','-'],input=head+''.join(take),text=True,check=True)
