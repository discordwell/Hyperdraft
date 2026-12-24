cd ~/tools; WAY=Hard node doors.mjs 9791 ~/lab/door-64/here desk > ~/lab/door-64/here/desk.txt 2>&1 & 
cd ~/tools; WAY=Regular node doors.mjs 9791 ~/lab/door-64/here phone > ~/lab/door-64/here/phone.txt 2>&1; wait
sed 's/"buttons":\[.*\]//' ~/lab/door-64/here/desk.txt ~/lab/door-64/here/phone.txt | cut -c1-200
