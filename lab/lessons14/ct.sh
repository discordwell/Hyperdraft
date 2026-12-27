#!/bin/bash
cd ~/wt/mend2-kindling; $LEAD/bin/client-tests > ~/lab/lessons14/ct.txt 2>&1; tail -30 ~/lab/lessons14/ct.txt
