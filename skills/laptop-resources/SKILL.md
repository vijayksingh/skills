---
name: laptop-resources
description: Keep a small Mac laptop usable while agents do heavy work on it. Use it before running anything that can eat memory, disk or CPU on the laptop: a Rust or Swift release build, cargo or xcodebuild, a test suite, a check script, a frame-by-frame render or replay rig, a data or training job, a benchmark, a scoring run, a dev server, or anything that makes temp folders. Also use it when someone says the laptop is slow, hot, out of memory, out of disk or "leaking memory", when free memory or disk looks low, and before several agents or jobs run at once. Even if the word "memory" never comes up, a build or a test run on the laptop is the trigger.
---

# The laptop is shared and small: run heavy work through the guard

On a 16 GB Mac with several coding agents building and testing at once, one day ran out three ways:
- a test rig that drew 200,000 frames without draining its memory reached 8 GB, twice;
- a `cargo build --release --examples` ran 8 compiler jobs at 1.6 GB each, 13 GB in all, with 175 MB left;
- 335 test runs left their temp folders behind, 4.2 GB, and the disk fell to 197 MB free.

Each time, the person using the laptop noticed first. The agents' instructions already said "check memory first";
the check was skipped every time. So the check is a tool here, not a reminder.

## The rules

1. **Heavy work goes through `kit/heavy`** (install it on your PATH, for example `~/.local/bin/heavy`).
   `heavy [--mem GB] [--disk GB] [--cap GB] [--wait MIN] [--swap GB] -- <command>`
   It waits until there is room (default 3 GB of free memory, 5 GB of free disk, and swap under 8 GB), caps parallel builds at 2 jobs,
   watches the job's whole process tree (compressed memory included) and stops that tree past its cap (default
   4 GB), and gives the job a private temp folder that is removed afterwards, failed or not. Exit 70 means no room;
   71 means it went over the cap, which is a fault to find, not a number to raise.
   Heavy means release builds (`cargo build --release`, `xcodebuild`), check scripts, frame rigs and renders, any data,
   training, scoring or benchmark job, and anything you expect to run over a minute.
2. **Rust builds use two jobs, everywhere.** `kit/cargo-config.toml` goes in `~/.cargo/config.toml` and sets
   `jobs = 2` for every build. Build only what you need (`--example a --example b`, not `--examples`).
3. **What doesn't fit goes to a bigger machine.** Training, data generation, long scoring runs and full browser
   suites run on a server, detached, with a marker file you watch. The laptop builds, installs and looks at pictures.
4. **One heavy job per project at a time, and look before starting.** Check what's already running:
   `top -l 1 -o mem -n 8 -stats pid,command,mem,cmprs`. Count compressed memory (`cmprs`), not just resident: a leak
   hides there, and `ps` doesn't show it. If another agent's job is running, wait; never kill a process you didn't
   start without the person's word.
5. **Anything that makes a temp folder removes it.** In a script, `OUT=$(mktemp -d)` is followed by
   `trap 'rm -rf "$OUT"' EXIT INT TERM`. Keep only the small results you were asked for.
6. **Anything that loops over frames, pages or items must hold memory flat.** Drain an autorelease pool per frame in
   Swift (`autoreleasepool { }`), write rows to a file as you make them instead of holding them all, and read big
   arrays once (`z = dict(np.load(f))`, never `z["x"]` inside a loop). Before running it at full length, prove it flat:
   run it for 20 to 30 seconds and sample `top -l 1 -pid <pid> -stats mem` every second. If it climbs per frame, it
   leaks; fix that first.
7. **Disk has a floor of 5 GB.** Check `df -h /` before builds. Build outputs go in one known place per project, never
   a new folder per run. When a git worktree's task ends, delete its `target`, `.build` and `dist`, and remove it with
   `git worktree remove`.
8. **One dev server per project**, found and reused before starting another, stopped when the task ends.

## When someone says it's leaking or slow

1. Look, counting compressed memory: `top -l 1 -o mem -n 10 -stats pid,command,mem,cmprs,time`.
2. Find who owns the top users: walk parents with `ps -o ppid= -p <pid>`, and see the folder with
   `lsof -a -p <pid> -d cwd -Fn`.
3. Your own: stop it by pid (the whole tree), and fix the cause per rule 6 before running it again.
4. Someone else's: say which agent and what it's doing, and stop it only on the person's word. Then tell that agent
   what happened and which rule it broke.
5. Say what it was in one line. Not every slowness is a leak: a big parallel build looks like one.

## A heavy step inside a script you didn't write

Wrap the whole script: `heavy --cap 6 -- sh scripts/check.sh`. If one step inside it leaks, fix that step and give it
its own guard: sample its footprint every second and fail it past a cap, so a leak fails loudly instead of filling
the machine.
