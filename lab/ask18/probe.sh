cd ~/lab/ask18; python3 lab.py dump > /dev/null; python3 lab.py test > t5.txt; grep "^[a-z]" t5.txt|tr '\n' ' '; diff <(grep "^ " t0.txt|cut -d, -f1,2|sort) <(grep "^ " t5.txt|cut -d, -f1,2|sort) | grep '[<>]'
python3 lab.py ask finance "my calf wont block" "lost 5 when my wolf died why" "my hound cant attack" "unicorn is grey cant buy it"|cut -c1-160|awk '/^##/{n=0} n<3{print} {n++}'
