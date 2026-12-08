# colab-gpu-runs

Paid GPU work on Google Colab from the command line (the `colab` CLI) that does not lose runs, stall, or leave a GPU
billing.

![The shape of a run that doesn't die: an always-on server holds the launcher, a Colab GPU holds the detached job, and everything between them is checked](assets/shape-of-a-run.svg)

Every rule in [`SKILL.md`](SKILL.md) names a failure that already happened. On one day a single training job on Colab
dropped eight times before it trained; on another, an L4 job with eight processes jammed the runtime's kernel for
seven minutes while `colab ssh` still answered in five seconds.

![One day, eight drops, eight rules](assets/one-day-eight-drops.svg)

## The main ideas

- Launch from an always-on server, detached, never from a laptop. Put a time limit on every `colab` call.
- Ask for a GPU every two minutes, cap each request, and take over grants that arrive late.
- Two channels. `colab ssh` carries files, check-ins and harvests: it measured 4 to 6 MB/s, about four times
  `upload`/`download`, and it answers when the kernel is busy. The kernel runs only one keepalive cell. `colab exec`
  calls queue on the session's single kernel, and one that times out on your side keeps its place in the queue.
- An output or checkpoint counts as home only after a pull whose checksum matched.
- When the work has a CPU part, run several processes on one card, each capped to its share of memory.
- Floors on the balance, a hard time cap, and `colab stop` on every exit.
- Rehearse the whole path on a free CPU runtime, at full load, before paying for a GPU.

## The kit

| File | Does |
|---|---|
| `kit/colab-lib.sh` | `cl` (timed call), `colab_balance`, `colab_acquire`, `colab_sh`, `colab_push`, `colab_pull`, `colab_ssh_ok`, `colab_stop_trap`; the upload fallback `colab_put`, `colab_join` |
| `kit/keepalive.py` | the one kernel cell that keeps a session alive, with a heartbeat file |
| `kit/harvest-example.sh` | the runtime side of an ssh check-in: `state`, `list`, `ack` |
| `kit/detach.py`, `kit/checkin.py` | start a job and check on it through `exec`, for runtimes that refuse ssh |
| `kit/hold.sh`, `kit/exp.sh` | hold a runtime after training and run quick experiments on it |

## The checklist

[`CHECKLIST.md`](CHECKLIST.md) is the part to use every time: ten gates, each line proven by a command and what it
printed, and a table of gotchas that already happened.

![Ten gates](assets/gates.svg)

## Use

```sh
. kit/colab-lib.sh
colab_stop_trap run1                                   # colab stop on any exit
colab_acquire run1 "A100 L4"                           # asks every 2 minutes
colab_ssh_ok run1 || echo "ssh refused: use colab_put / colab_join"
colab_push run1 data.tgz /content/data.tgz            # one stream, checksum compared
colab_sh run1 60 'cd /content && (setsid nohup sh job.sh > job.log 2>&1 < /dev/null & echo $! > job.pid)'
while sleep 120; do colab_sh run1 60 'tail -n 1 /content/job.log'; done
```

Run it from a server, detached. Install the skill with `npx skills add vijayksingh/skills`.
