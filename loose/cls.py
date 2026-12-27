import re,sys
for f in sys.argv[1:]:
    print('#####',f)
    L=open(f).read().split('\n')
    i=0
    while i<len(L):
        if re.match(r'(@dataclass|@mypyc|class )',L[i]):
            j=i
            while j<len(L) and not L[j].startswith('class '): j+=1
            k=j+1
            while k<len(L) and (L[k].startswith((' ','\t')) or not L[k]) and not re.match(r'    def (?!__init__|copy|clone|copied)',L[k]): k+=1
            print('\n'.join(L[i:k])[:4500]); i=k
        else: i+=1
