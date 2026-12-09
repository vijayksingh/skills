---
name: colab-gpu-runs
description: "Run paid GPU training on Google Colab from the command line (the google-colab-cli `colab` tool) without losing runs or money: launch from an always-on server, not a laptop; get a GPU by asking often and taking over late grants; move data, check in and harvest over `colab ssh` with checksums, and use the kernel only to keep the session alive; save and pull checkpoints so a lost runtime resumes instead of restarting; when training ends, hold the GPU for quick tests that find the model's limit before planning the next run; stop the session every time. Use it whenever a task starts, watches, fixes or plans a Colab run, mentions `colab new`, `colab exec`, compute units, A100 or L4 on Colab, or a training job that keeps dying, hanging or failing to upload, even if the word 'skill' never comes up."
compatibility: "Written for Claude Code; works with any agent that reads SKILL.md. Needs the Colab CLI (`uv tool install google-colab-cli`), a signed-in Google account with compute units, POSIX sh and perl on the launching machine, and Python 3 on the runtime."
metadata:
  short-description: Colab GPU training runs that survive sleep, hangs and failed uploads, and never leave a GPU billing
---

# Colab GPU runs

**Before, during and after every paid run, go through [`CHECKLIST.md`](CHECKLIST.md): ten gates, each line proven by a
command and what it printed, a rehearsal of the whole path on a cheap machine before any GPU, and a table of gotchas
that already happened. It applies to any paid run, not only Colab. A run does not pass a gate with a line unproven.**

A Colab run fails in boring ways: a laptop sleeps, an upload is too big, a command hangs, two launchers write the
same file, a stop command kills the wrong process. Each failure costs a GPU hour and a person's afternoon. This skill
is the set of rules that came out of one day (2026-12-07) in which a single training job was lost or stalled six
times before it ran, plus an earlier night (2026-12-04) of lost runtimes. Every rule below names the failure it
prevents. The kit in `kit/` implements them.

## The shape of a good run

![The shape of a run that doesn't die](assets/shape-of-a-run.svg)

```
always-on box (a server)          Colab runtime (GPU)
  launcher, detached  ──new──▶    session  NAME
    ├─ asks for a GPU every ~2 min (each request capped at 90 s)
    ├─ keepalive: ONE kernel cell for the whole job, writing a heartbeat file (the only use of the kernel)
    ├─ sends code + data as one stream over `colab ssh`, checksums both sides (20 MB pieces if ssh is refused)
    ├─ starts the job DETACHED over ssh ──────▶ setsid nohup job; pid, logs, outputs, checkpoints
    ├─ every two minutes: a check-in over ssh (job state, crashes, card use, heartbeat age)
    ├─ pulls new outputs and checkpoints home on each check-in; marks them sent only after the checksum matched
    └─ stops the session: job finished, job died, time cap, balance floor, or any exit (trap)
laptop: starts the launcher over SSH, watches its log, pulls results. Nothing breaks if it sleeps.
```

## Rules

### 1. Launch from an always-on machine, never a laptop
Run the launcher on a server, detached with `nohup`, writing its pid, its log and an exit-code
marker file. The laptop only starts it and reads its log over SSH.
*Failure prevented:* a laptop slept or lost its network; the training ran inside its `colab exec` connection, the
session was gone within about 40 minutes, and only the first checkpoint survived.

### 2. Every `colab` call has a time limit
Wrap every call: `perl -e 'alarm shift; exec @ARGV' SECONDS colab ...` (portable; macOS has no `timeout`). Typical
limits: `usage` and `sessions` 60 s, `new` 90 s, `upload` of one piece 900 s, `download` 300 s, `stop` 120 s, a check-in
`exec` 120 s.
*Failure prevented:* a `download` with no limit hung for 4 hours after the connection dropped, so the launcher's own
4-hour deadline never fired.

### 3. Ask for a GPU often, cap each request, take over late grants
Loop: request each card in order, each request limited to about 90 s, then wait about 2 minutes and try again, for up
to a few hours. Order the cards cheapest-adequate-first or fastest-first, as the person paying prefers (for example an A100
then an L4). Before each request, check `colab sessions` for your session name: a request you
cut short can still be granted later, and that session is yours to use, never to leave billing.
*Failure prevented:* uncapped requests sat several minutes per card, so "every 2 minutes" was really every 8.

### 4. Two channels: `colab ssh` for everything, the kernel only for liveness
Measured on 2026-12-08, on an L4 runtime and a CPU runtime, from an always-on Linux server (CLI 0.8.1):

| Route | What it is | Measured |
|---|---|---|
| `colab ssh -s N -- 'cmd'` | a shell over a WebSocket, no kernel | answers in about 5 s; 20 MB back in 10 s, 529 MB in 95 s (5.6 MB/s), byte-exact both ways |
| `colab upload` / `download` | one base64 JSON request per file through the Jupyter contents API | about 1-2.5 MB/s; 60 MB pieces fail on 0.8.1 |
| `colab exec` | a cell on the session's **one** kernel | cells run one at a time; a call that times out on your side **keeps running and keeps its place in the queue** |

So:
- **Files go over ssh as one stream**, checksum taken on both sides: `kit/colab-lib.sh` has `colab_push` (stdin to
  `cat > file`) and `colab_pull` (a tar.gz built on the runtime, its sha256 compared after). Pieces through
  `upload` stay as the fallback for runtimes that refuse ssh (some answered 403); `colab_ssh_ok` tells you which.
- **Probes, check-ins, starting the job and harvests go over ssh** (`colab_sh N SECONDS 'line'`). A shell script on
  the runtime (`kit/harvest-example.sh state|list|ack`) keeps each call one short line.
- **The kernel runs exactly one thing: the keepalive cell**, for the whole job, writing a heartbeat file every 2 s.
  The check-in reads the file's age over ssh and starts a new cell only when it is stale. Nothing else ever queues.
- A runtime takes **one `colab ssh` at a time**. A call made just after another can get HTTP 429 while the last one
  lets go: every ssh call in the kit goes through `_ssh`, which retries a 429 up to five times, 5 s apart.
- `colab ssh` needs `~/.ssh/id_ed25519` or `id_ecdsa` on the launching box. Pass `< /dev/null` and redirect stdout to
  a file. Never pipe the payload into anything on the remote side but stdout (`tar ... | tee f | sha256sum` sent the
  archive into the checksum and 0 bytes home).
*Failures prevented (2026-12-08, an L4 with 8 busy processes):* check-ins and harvests over `exec` timed out on our
side, kept running on the runtime, and stacked up until the kernel did not answer for over seven minutes; a harvest
had marked 100 finished outputs as sent while none had come home. The same runtime answered ssh in 5 s.

### 5. The job runs detached; an output or checkpoint counts as home only after a checked pull
Start the job over ssh with `setsid nohup sh job.sh > job.log 2>&1 < /dev/null &` and write its pid. The check-in
(over ssh, every two minutes) reports: the job alive or stopped, parts done, crashes (a `Traceback` in a log), outputs
finished, the card's use and memory, the heartbeat's age. Each check-in pulls new outputs; the runtime records them as
sent (`ack`) **only after the pull's checksum matched at home**. On `job-stopped`, pull until nothing is left, then stop.
*Failures prevented:* training inside one blocking `colab exec` died with that connection (2026-12-07); outputs marked
sent before they arrived (2026-12-08).

### 5b. Several processes on one card; write results as you go
When the work per step has a CPU part (sampling rules, decoding), one process leaves the card idle: an L4 sat at 0%
with one core at 98%. Run several processes, each on its own slice (`--part i/n`), each capped with
`torch.cuda.set_per_process_memory_fraction(0.92/n)`, and catch `torch.OutOfMemoryError` by halving the batch. Write
outputs in small groups as they finish, never all at the end: a process that died on memory lost every output it had.
Measured: 1 process 0.20 s a try with the card at 0%; 8 processes 0.047 s a try together with the card at 96%.

### 6. Checkpoints are frequent, pulled home, and resumable
Save every ~10 minutes of training (a checkpoint holds the weights and the step), pull new ones to the always-on box on
each check-in, and give the trainer a resume option (`--init ckpt --start-step N`, continuing the learning-rate
schedule). A restart script finds the latest checkpoint home and resumes from it by itself.
*Failure prevented:* a lost runtime cost a whole run instead of ten minutes.

### 7. Several runs: one session each, nothing shared that is written
Independent runs (a model and its control) get their own session names and output folders; on one GPU they only
divide the card. Anything both launchers touch must be written once, before either starts (staged pieces, the code
bundle) or be skipped when present.
*Failure prevented:* two launchers repacked the same `code.tgz` at the same moment; one runtime got a truncated
bundle and the job never started.

### 8. Stop by pid, never by pattern
Record each launcher's pid; stop its whole process tree by that pid. Never `pkill -f PATTERN`: the pattern also
matches the shell that carries it.
*Failure prevented:* a restart script found launchers by part of their command line, and killed its own SSH session.

### 8b. A shared box gets a memory budget, not a promise
Every heavy job on a shared server runs through `kit/heavy.sh`, inside one user slice (`gw-heavy.slice`) whose total
memory is capped (`HEAVY_BUDGET`, default 8G, no swap; set at runtime only): a job that outgrows it is killed on its own
and the box carries on. Measure one process first and give `--mem` per job as well.
*Failure prevented (2026-12-08):* seven model processes (1.5 GB each, measured afterwards) plus a build took a 16 GB
server into swap for 2.5 hours; another project's launchers on it could not check in, so one of its Colab runtimes was
reclaimed as idle and an upload failed. Proved: a 600 MB job in a 300 MB budget was killed alone (exit 137).

### 9. Money: floors, caps, and proof of zero
Before starting: read the balance (`colab usage`), refuse below a start floor. While running: stop below a stop floor
and at a hard time cap. On every exit (`trap ... EXIT INT TERM`): `colab stop`. After: confirm `colab sessions` has none
of yours and `colab usage` shows the rate it should. Typical rates seen: L4 about 2.7 units/hour, A100 about 9.6 to 14.5.
State the cost before a run and the spend after it. Ask the person paying before any new spend.

### 10. Same tools on every machine
Compare `colab version` on every machine that runs a launcher; behaviour changed between 0.8.0 and 0.8.1 (request
timeouts). Sign-in is the account holder's, once per machine: on Linux install with `uv tool install google-colab-cli --with
keyrings.alt` so the token can be stored, then the account holder runs `ssh -t -o RemoteCommand=none SERVER '~/.local/bin/colab
usage'` (the `-o RemoteCommand=none` matters if the SSH config opens tmux) and pastes the code back. Never copy tokens
between machines.

### 11. When training ends, hold the GPU and find the model's limit before planning the next run
Getting a GPU can take an hour or more, so the end of a run is the cheapest moment to learn what the next run should
be: an hour spent testing on a held card is cheaper than planning the next run blind.
- **Take over before the launcher stops the runtime.** A launcher stops the session when the job ends; stop the launcher
  by its pid first (rule 8). That also kills its deadline, so start `kit/hold.sh` at once: a new hard deadline
  (`HOLD_UNTIL`) plus the 2-minute check-in that keeps the kernel busy and brings files home. The check-in must be a
  kernel cell (rule 4: a keepalive or an exec check-in): a hold that checked in with `colab status` and downloads was reclaimed as idle after about 50
  minutes, and the two tests running on it were lost before their final scores (2026-12-07). State the spend: the hold
  time times the card's rate, against the balance floor. Extra hold time past the run's budget is new money: say so, and
  hold that long only on the payer's word.
- **Score first, then test on the runtime itself.** Read the run's held-out scores the moment it ends. Then run quick
  experiments with `kit/exp.sh`, one at a time, each a few epochs from the run's weights, each answering one question
  (train longer? weight the new data more? a higher learning rate?). Read each result when it lands and choose the
  next test from it. Anything that needs no GPU (decoding, dictionaries, scoring another way) runs on the laptop at the
  same time.
- **Fix the data on the held runtime, don't release it.** If the run turns out to train on data that is wrong (here:
  labels found dirty after the GPU was granted), upload the clean file to the same runtime, stop the job by the pid it
  wrote, and start it again; its launcher keeps polling the same exit file. Six minutes lost, not another hour of waiting.
- **Stop when the tests stop paying,** or at the deadline: confirm `colab sessions` is empty and the balance stopped
  falling (rule 9).
*Failure prevented:* a runtime stopped the moment a run ended, and the next run was planned without knowing whether the
model was already at its limit.

### 11b. Full load before full money
A rehearsal with 3 small inputs on one process proved the path, not the load: the kernel jam, the memory crash and
the lost harvest all appeared only with 8 processes on 7,960 items. Rehearse on the CPU runtime with the real number
of processes and outputs that finish during the run (so the harvest runs while the job is busy), and on the paid card
read the first check-in's card use, memory and crash count before leaving it to run.

### 12. The tooling is guilty until a measurement clears it; measurements choose the next experiment
The tooling built around training and tuning often reports wrong things. This rule is for
the agent that orchestrates the run, and it holds for every script, scorer, launcher and log line, written by you or
by another model. A tool that says "done", "resumed", "improved" or "alive" has made a claim. You have not checked it.
- **Predict before you measure.** Before running anything, write down what a correct result must look like, from first
  principles: steps per minute from the last run, minutes for an upload from its size and the measured rate, the loss
  the step should reach, the pass rate a re-score of the baseline must reproduce. A result far from the prediction is a
  bug in the tool until shown otherwise.
- **Give every tool a known answer first.** Score a model against itself (the difference must be 0). Plant a fault the
  scorer must catch. Resume a run and read the step in the job's own log, not the launcher's line. Re-score the
  baseline and match its old number before trusting a new one. Feed the judge one word you have looked at.
- **Two routes to one number.** Count the same thing two ways (the report and the files on disk, the scorecard and
  the pictures, the log's step and the checkpoint's step). Where they disagree, the tooling is wrong, not the model.
- **Look at the raw thing.** Every number you report comes with the pictures, lines or files behind it, opened and
  looked at. A pass rate goes with the words that flipped, both ways, drawn by both models.
- **Then let the measurements drive.** One hypothesis, the smallest test that can kill it, read the result, choose
  the next test from it. Keep going while it pays (rule 11 holds the GPU for this): train longer, weight the data,
  change the learning rate. Each one is measured against the same frozen test and the same control. When the
  measurements show a tool lying, fix the tool before running the next test.
*Failures prevented (all 2026-12-07):*
- A judge stretched each word's box and passed bad writing.
- A symlink left the test suite empty, so a partial score read as complete.
- A launcher logged "resuming" while the job restarted from step 0, because the resume file sat in the wrong folder.
- This kit's own `hold.sh` kept a runtime "alive" with downloads only, which Colab does not count as activity. It now
  runs the check-in on the kernel.

## The kit

- `kit/colab-lib.sh`: shell functions for the rules: `cl` (timed call), `colab_balance`, `colab_acquire`
  (rule 3), `colab_sh` / `colab_push` / `colab_pull` / `colab_ssh_ok` (rule 4, ssh), `colab_keepalive_start` (the one
  kernel cell, confirmed by its heartbeat), `colab_put` + `colab_join` and `colab_keep_start` / `colab_keep_stop` (the
  upload fallback), `colab_stop_trap` (rule 9; INT and TERM exit).
- `kit/detach.py`: run with `colab exec -f` to start the job detached (rule 5).
- `kit/checkin.py`: the check-in (rule 5).
- `kit/keepalive.py`: the one kernel cell that keeps the session alive, with a heartbeat file (`BEAT`), ending early
  when a stop file appears (rule 4).
- `kit/heavy.sh`: runs a heavy job on a shared box inside a memory budget (rule 8b).
- `kit/hold.sh`: holds a runtime after training, with a hard deadline and the check-in (rule 11).
- `kit/exp.sh`: starts one quick experiment, detached, on a held runtime (rule 11).
- `kit/harvest-example.sh`: the runtime side of the ssh check-in (`state`, `list`, `ack`), for jobs that write many
  output files.

## Before you say a run is going

Check, and say what you checked: the session holds a GPU (`colab sessions`); the job is running on it (the check-in
says alive, and `nvidia-smi` shows use); a checkpoint has come home; the launcher is on the always-on box with a pid
file. "Launched" is not "training".
