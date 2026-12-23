mkdir -p /tmp/pk4/out/faces
for a in $(cat /tmp/pk4/arts.txt); do curl -s "http://127.0.0.1:8741/api/pic/pokemon/$a?w=640" -o /tmp/pk4/out/faces/$a.img; done; ls /tmp/pk4/out/faces | wc -l
