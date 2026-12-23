# in a conflict of news lines the newer one stays
import re, sys
p = sys.argv[1]; s = open(p).read()
def pick(m):
    a, b = m.group(1), m.group(2); at = lambda t: max(re.findall(r"at: '([^']+)'", t) or [''])
    return a if at(a) >= at(b) else b
s = re.sub(r"<<<<<<< [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n", pick, s, flags=re.S); open(p, 'w').write(s)
