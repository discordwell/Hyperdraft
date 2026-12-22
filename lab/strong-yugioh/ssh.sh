#!/bin/bash
ssh -F $HOME/.ssh/$WORKERS worker4 "cd ~/lab/strong-yugioh; $*"
