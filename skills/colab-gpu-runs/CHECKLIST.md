# Paid run checklist

For any paid or long run: a training run on Colab, RunPod or any cloud GPU, a big evaluation, a data build.
Go through it before, during and after every run. **Every line needs proof you can show** (a command and what it
printed), not a belief. A run does not move to the next gate with a line unproven.

> **"Done" is a claim until it is shown.** An agent (or a person) saying "launched", "uploaded", "fixed", "training" or
> "it works" is not evidence. The proof is the command you ran and what it printed, pasted next to the line. If you
> cannot paste it, the line is not checked. Every failure in the table at the bottom passed someone's "should work".

---

## The path, and its gates

![Ten gates: stage, rehearse, acquire, send, start, prove it trains, watch, stop, score, tidy and record; no proof in time sends you back to the rehearsal](assets/gates.svg)

The two yellow gates are the ones skipped on 2026-12-07; both skips cost a GPU.

![One day, eight drops, eight rules](assets/one-day-eight-drops.svg)

---

## 0. Stage (before anything is paid)

| ✓ | Check | Prove it with | Passes when |
|---|---|---|---|
| ☐ | The launcher runs on an **always-on server**, detached, with a pid file, a log and an exit marker | `ps -p $(cat run.pid)`; `ls run.log` | the process is alive on the server, not the laptop |
| ☐ | **Same tool versions** on every machine that launches | `colab version` (or the cloud CLI's) on each | identical |
| ☐ | **Signed in** on that server, without a prompt | `colab usage` from a non-interactive shell | prints a balance, asks for nothing |
| ☐ | **Every remote call has a time limit** | read the launcher: no bare remote call | every call wrapped (`perl -e 'alarm N; exec @ARGV'`) |
| ☐ | **Data and code staged once**, each file with a sha256 | `sha256sum` list saved beside the files | the list exists; pieces rejoin to the same sum |
| ☐ | **Nothing written by two launchers** | list each launcher's write paths | no path in common |
| ☐ | **One session name and output folder per run** | the launch commands | all different |
| ☐ | **The trainer resumes** from a checkpoint at its step, through the real launcher | a 5-step run, then resume it through the launcher, and read the job's own log | the first logged step is after the checkpoint's, the learning rate carries on |
| ☐ | **Checkpoints often enough**: about every 10 minutes of training | steps per minute (from a short run) × 10 | `--save-every` at or below that |
| ☐ | **The export / scoring path reproduces** the current model exactly | export the current checkpoint the same way, compare to the live files | byte-identical, or scores identical |
| ☐ | **An unattended chain checks each step's output before the next step starts** (data made, data built, GPU asked for) | read the chain script: after every step, a count or size test that stops it with a message | a step that produces nothing or too little stops the chain before money is asked for |
| ☐ | **Cost stated and approved**: card, hours, units an hour, total, floors, time cap | written in the request to whoever pays | they said yes to that number |

## 1. Rehearse on a cheap machine (CPU runtime or the smallest card)

Run **the same launcher**, same data, same commands, only the machine type changed. Not a simplified version.

| ✓ | Check | Prove it with | Passes when |
|---|---|---|---|
| ☐ | It asks, gets a machine, and **takes over a late grant** | launcher log; `colab sessions` | one session, ours |
| ☐ | **All data arrives whole** while the session stays alive | sha256 of every file on the machine; `colab sessions` after sending | sums match; session still listed |
| ☐ | **The job starts detached** and the check-in sees it | check-in output | `alive job-running` |
| ☐ | **A checkpoint comes home** and loads | `ls` on the server; a load test | file present, loads, right step |
| ☐ | **Kill test**: drop the launcher's connection mid-run | kill the launcher by pid, restart it | the job kept running; the new launcher takes over the session |
| ☐ | **Stop works and the bill stops** | `colab sessions`; `colab usage` twice, minutes apart | none of ours; balance flat |

**Only after every line here is proven does the same launcher ask for the paid card.**

## 2–5. Paid machine: prove it is training

| When | Check | Prove it with | Passes when |
|---|---|---|---|
| at the grant | the card is the one asked for, and it is ours | `colab sessions` | name + card match |
| ≤ data size ÷ measured rate + 5 min | data checked on the machine | sha256 printed by the machine | matches the staged list |
| right after the data | the job runs | check-in + `nvidia-smi` | `job-running`, GPU busy |
| ≤ 30 min after | first checkpoint home | `ls` on the server | file present |
| every check-in | step advancing, bill at the expected rate, no call stuck | log line, `colab usage`, call durations | all three |

Fails any of these → stop the session at once, find the cause, go back to gate 1. Never "let it run and see".

Say **"training"** only with all of: GPU busy, step advancing, a checkpoint home. "Launched" is not training.

## 6–7. Stop

| ✓ | Check | Prove it with | Passes when |
|---|---|---|---|
| ☐ | Every checkpoint and log is home | `ls` on the server vs the machine's list | same files |
| ☐ | The session is gone | `colab sessions` | none of ours |
| ☐ | The bill stopped | `colab usage` twice, minutes apart | balance flat |

## 8. Score: is it actually better?

| ✓ | Check | Prove it with | Passes when |
|---|---|---|---|
| ☐ | **A matched control**: same start, same steps, same seed, only the change differs | both runs' settings side by side | one difference only |
| ☐ | **Scored on a frozen test** no training data touched (no font, word or family overlap) | the leak audit's count | 0 leaks |
| ☐ | **The same scorer for both**, on the same machine and code version | file hashes of the scorer on that machine | identical; a scorer change re-scores everything |
| ☐ | **The baseline re-scored** with today's scorer, not an old number | the baseline report's date and code version | same as the runs' |
| ☐ | **Look at it**, not just the counts: random passes and failures, as the user would see them | a sheet of pictures, opened and looked at | the counts match what the eye sees |
| ☐ | **The tooling proved on a known answer** (rule 12): the scorer on the baseline, a model against itself, a planted fault | the old number reproduced; a 0 difference; the fault caught | all three, before any new number is believed |
| ☐ | **A prediction written before each measurement**, from first principles | the predicted value beside the measured one | close, or the gap explained before acting on it |
| ☐ | **The next experiment chosen from this one's result**, not from a plan made before it | the result line that motivated it | one hypothesis, the smallest test that can kill it |

## Etiquette: leave nothing behind

A run is not finished while it still holds a machine, a disk or someone else's time.

| ✓ | Check | Prove it with | Passes when |
|---|---|---|---|
| ☐ | **Remote files removed** before the session stops, if the session is kept: test files, staged pieces, old checkpoints | `colab ssh -s NAME -- ls /content` (or `colab ls`) | only what the next step needs |
| ☐ | **Staging copies deleted** once the run's data is safe elsewhere: upload pieces, joined bundles, scratch copies | `du -sh` of the staging folder before and after | the space is back; the originals still checksum |
| ☐ | **Checkpoints pruned**: keep the best, the last and the ones a decision used; the rest go | `ls` of the run folder | a short list, each one named in the record |
| ☐ | **Build output and dead worktrees removed** (Rust `target/`, `dist/`, merged worktrees) | `du -sh`; `git worktree list` | only active work remains |
| ☐ | **Shared machines left as found**: your processes gone (by pid), the free memory and disk back | `ps -u $USER`, `free -m`, `df -h` on the shared box | nothing of yours running; disk not fuller than before |
| ☐ | **Other people's work untouched**: no deleting, killing or overwriting what another session or person started | the pid files and folders are yours | every removal was of something you made |
| ☐ | **Nothing deleted that exists only once**: before removing, check that what matters is in git, on the server or in the data repository | a checksum of the kept copy | the kept copy matches |
| ☐ | **The good data kept somewhere durable** (see below), not left on a laptop or a temporary folder | its location and checksum in the record | another machine can fetch it |

### What counts as good data, and where it goes

Recordings of real hands (strokes with timing and pressure), labelled examples, curated test sets, drawings, and the
pictures that prove a result are worth more than any one run: they cost a person's time to make. Keep them in a
**Hugging Face dataset repository** (private unless the data's owner says public) with a manifest (what each file is, how it was made, its checksum, who it belongs to, whether it
is private). Regenerable things (training shards built by a script, build output, upload pieces) are not kept: their
script and its inputs are. Never publish anything private (people's recordings, personal pages) without its owner's word,
and decide public or private before the first push: a pushed file is hard to take back.

## 9. Record

| ✓ | Check |
|---|---|
| ☐ | Spend: units before and after, card, hours, written with the run |
| ☐ | Each thing that went wrong becomes a line in this checklist and a gotcha below, in the same turn |
| ☐ | The result, with its proof, in the project's journey |

---

## Gotchas (each one happened)

| Symptom | Real cause | Do instead |
|---|---|---|
| Run dies about an hour in, session gone | the **laptop slept**; the job ran inside its connection | launch from an always-on server; run the job detached |
| Launcher "running" for hours, nothing happening | a remote **download had no time limit** and hung after the connection dropped | a time limit on every call; the launcher's own deadline can't fire while a call hangs |
| `Upload failed` on a big file | Colab's upload is **one base64 request**; 60–190 MB fails, and on CLI 0.8.1 50 MB pieces failed every try (2026-12-08) while 20 MB went | 20 MB pieces with checksums, or one `colab ssh` stream |
| A GPU run trained on the old data, and the new data it was for wasn't in it | an **unattended prep chain** (make data, build, launch) had no check between steps: a filter dropped every input, 0 lines came out, and the chain still built and launched (2026-12-08) | after each step, test its output (lines > a floor, file size) and stop the chain if it fails |
| Session vanishes mid-upload | **uploads are not kernel activity**; ~20 min of uploading looked idle | keep the kernel busy (a printing `exec`) during the whole transfer |
| Job never starts: `gzip: unexpected end of file` | **two launchers packed the same file** at the same moment | nothing shared that is written; per-run file names |
| Restart script kills itself | `pkill -f pattern` / `pgrep -f` **matched the shell carrying the pattern** | record pids; stop by pid and its tree |
| "Every 2 minutes" is really every 8 | each GPU request **waited minutes** before giving up | cap each request (~90 s), then wait |
| A GPU billing that no script knows about | a request was **cut short but granted later** | check for your session name before each request and take it over |
| Works on the laptop, fails on the server | **different CLI versions** (0.8.0 vs 0.8.1 added timeouts) | same version everywhere; check it |
| Sign-in "doesn't work" over SSH | the SSH config **forces tmux**, or the `!` prompt has **no terminal** to paste a code into | `ssh -t -o RemoteCommand=none`; a real terminal |
| Server forgets the sign-in | Linux had **no keyring backend** | install with `--with keyrings.alt` |
| A run that was "working" was really dead for hours | the status came from **watching the launcher's log**, which stopped updating when the launcher froze | check the source: `colab sessions`, the check-in, the bill |
| Bars "missing" in a rendering check | the browser pane was **hidden**, so frames only ran on screenshots | check rendering in a headless browser with real frames |
| New model looked worse / better than it was | the **scorer changed** between runs (the judge got stricter) | re-score the baseline with the same scorer |
| Test score flattered the model | test items had **near-duplicates in training** (sister fonts of one family) | group families; audit overlap; 0 leaks |
| Held-out loss improving, "so the run works" | that loss was on the **old data**; it shows nothing is forgotten, not that new skills arrived | score on the frozen test of the new skills |
| Laptop disk full: a 48 GB project folder | **dead worktrees and build output** piled up, plus staging copies of data already safe elsewhere | tidy after every run; keep data once, in a data repository |
| Gate "missed" though nothing was wrong | the data rate to a **GPU runtime was 2.7 MB/s**, against 6.7 MB/s to the CPU rehearsal | set each gate's time from the rate measured to that machine, plus margin |
| A fallback ran and nobody knows why | the launcher logged "failed or differed" with **no exit code and no checksums** | every fallback logs the exit code, what it got and what it wanted |
| A "resumed" run quietly started from step 0 | the checkpoint was uploaded to `/content`, the job looked in its own folder, and **the launcher's "resuming" line was taken as proof** | prove a resume by the training log itself: the first step logged after N, and the learning rate where it left off |
| Hours of preparing, no run | **prep kept growing** in front of the run (more data, more sweeps) | one short premise check, then run; new ideas go to the next run |
| Steps too few to matter | 8,000 steps showed each new example **about once in seven** batches | work out exposures (steps × batch × share ÷ examples) before choosing steps |
| `colab ssh` refused with HTTP 429 | **one `colab ssh` per runtime**; another one (yours) was still connected | `exec` and `upload` still work meanwhile; never leave an ssh open |
| An ssh call right after another came back empty: a push "differs: ''" twice in 4 s, a pull failed mid-run | a runtime takes **one `colab ssh` at a time**; the next call came while the last was still letting go (HTTP 429) | retry on 429, 5 s apart (`_ssh` in kit/colab-lib.sh does it for every ssh call) |
| A stopped launcher kept asking for a GPU | the asking loop ran in a **`$(...)` subshell**, which a TERM to the script never reaches; and sh runs a trap only after the current `sleep 120` ends | call it as a plain function writing to a file; sleep with `sleep N & wait $!`; the trap kills children with `pkill -TERM -P $$`. Proved: a stop now ends it in 1 s under dash |
| A shared server stopped answering ssh for over 30 minutes | 7 model processes, then a 2-worker build, were **started beside another project's job without checking memory**; the box swapped until sshd could not answer (2026-12-08) | before each job on a shared box: `free -m`, one process's RSS measured, start only as many as fit with 2 GB spare, and check again before adding the next job; prefer the paid runtime for anything that needs the whole box |
| The first keepalive cell on a fresh runtime died ("Connection was lost"), and the launcher only noticed at the next check-in | it was started the moment `colab ssh` answered, while the runtime was still creating its kernel | `colab_keepalive_start`: a short exec until the kernel answers, then the cell, then its heartbeat file seen over ssh within 90 s, up to 3 tries. Proved: confirmed 25 s after the runtime was made |
| A launcher died mid-run with `Syntax error: "(" unexpected`, and its trap stopped a training job that had just started | the launcher's file was **overwritten while it ran** (a kit update copied over it); sh reads a script as it goes | launchers re-exec from a private copy at start (`LAUNCHER_COPY`), and updates go in as a new file renamed over the old one, never copied in place |
| Another project's Colab runtime "is gone" and its upload failed, on the same night | the shared server was swapping under someone else's jobs, so its launcher could not check in | `kit/heavy.sh`: every heavy job in one memory budget (rule 8b) |
| A `colab ssh` that started a background job never returns, and holds the one ssh slot | the client waits on the detached child while it still holds the session's output | start it with every stream redirected: `(setsid nohup sh job.sh > job.log 2>&1 < /dev/null & echo $! > job.pid)`; this returned in 2 s (2026-12-08). Or start it with `exec` running `Popen(start_new_session=True)` (kit/exp.sh) |
| `colab exec` raised "Connection was lost" and the job "started" | the exec died **before** the Popen ran; nothing was started | after every start, list the process by its pid before believing it |
| A scorer "exited 0" with every item failed | the judge **scored an empty folder** | count the outputs against the job list before judging; refuse to judge a partial set |
| `ERR_MODULE_NOT_FOUND` from `node_modules/.bin/tsx` on the runtime | the kit was packed with **symlinks followed** (`tar -h`), so `.bin/tsx` became a copy with broken relative imports (and the kit grew to 857 MB) | call the tool's own entry file (`node node_modules/tsx/dist/cli.mjs`), or pack without `-h` |
| CPU work moved to the GPU runtime ran slower | a Colab L4 runtime's **CPU core is about half as fast** as our server's (one font: 213 s against 107 s) | measure one item on both machines first; for CPU-bound work, split the items across both when the output is byte-identical |

## Tacit knowledge (measured, 2026-12)

- **Colab cards:** A100 is often taken; L4 usually comes within minutes to an hour. Rates seen: L4 ~2.7 units/h, A100
  ~9.6–14.5.
- **Speeds seen:** a 10M-parameter writer, max 6,400 px a batch: ~4.2 min per 1,000 steps on an L4. Uploads: 20 MB
  pieces ~1.5 MB/s (2.2 GB in ~13 min); one `colab ssh` stream ~6.7 MB/s (2.2 GB in 330 s on a CPU runtime, checksum
  matched, session alive throughout with a keep-alive running).
- **Colab publishes no fixed limits**: idle cutoffs are reported at 90–180 min and Pro sessions up to ~24 h, but
  sessions die far sooner when nothing touches the kernel. Plan for that, not for the published numbers.
- **`colab ssh`** needs an `id_ed25519`/`id_ecdsa` key on the launching box; it was refused (403) on some runtimes and
  worked on others, so always keep the pieces route.
- **Two runs on one GPU** divide it (each at about half speed); two sessions run truly side by side.
- **A control at matched steps is the only fair comparison.** "Better than the old model" can just be "trained longer".
- **The cheapest failure is the one found on a CPU runtime.** Every failure in the table above would have shown in a
  ten-minute rehearsal.
