import re,sys
for f in sys.argv[1:]:
    print('##',f)
    for i,l in enumerate(open(f,encoding='utf8'),1):
        m=re.match(r"(\s*)(describe|it|test)(\.each\(.*?\))?\(\s*(['`\"])(.*)",l)
        if m: print(i,m[1]+m[5][:170])
