cd ~/wt/evening-frame; export PATH=$LEAD/bin:~/bin:$PATH; O=~/lab/door-64/far
rsync -a -e "ssh -F $HOME/.ssh/$WORKERS" ~/tools/*.mjs worker4:tools/
far bash -c 'pkill -f "[p]ort 8264"; cd frontend && npx vite build 2>&1 | tail -1' && (far -k serve 8264 | tail -1)
far -b $O bash -c "mkdir -p $O; cd ~/tools; node ~/tools/doors.mjs 8264 $O desk > $O/desk.txt 2>&1 & cd ~/tools; WAY=Hard node ~/tools/doors.mjs 8264 $O phone > $O/phone.txt 2>&1; wait"
sed 's/"buttons":\[.*\]//' $O/desk.txt $O/phone.txt | cut -c1-300
