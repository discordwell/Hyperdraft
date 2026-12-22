# reads the current spec and options when its turn comes
cd ~/lab/cats; O=$(cat opts.txt)
./lab2n spec=spec.txt $O per=${PER:-60} th=2 its=${ITS:-800} cards=1 > m_$1.txt 2>&1; cp spec.txt m_$1.spec
