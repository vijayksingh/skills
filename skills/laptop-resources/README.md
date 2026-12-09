# laptop-resources

Heavy work on a small Mac without starving it: builds, test suites, render rigs and data jobs run by coding agents,
several at once, on a 16 GB laptop.

![A 16 GB laptop, two heavy jobs, one guard](../../assets/laptop-resources.webp)

On one day the laptop ran out three ways. A test rig that drew 200,000 frames without draining its memory reached
8 GB, twice. A `cargo build --release --examples` ran 8 compiler jobs at 1.6 GB each. And 335 test runs left their
temp folders behind until the disk had 197 MB free. The agents' instructions already said to check memory first.
They skipped the check every time, so here the check is a tool.

## What's in it

- [`SKILL.md`](SKILL.md): when it applies, the eight rules, and what to do when someone says the laptop is leaking.
- [`kit/heavy`](kit/heavy): the guard. `heavy [--mem GB] [--disk GB] [--cap GB] [--wait MIN] [--swap GB] -- <command>`
  - waits for room (3 GB of memory, 5 GB of disk and swap under 8 GB by default) and caps parallel builds at 2 jobs;
  - watches the job's whole process tree every 2 seconds, compressed memory included, and stops that tree past its
    cap (4 GB by default);
  - gives the job a private temp folder and removes it when the job ends, failed or not;
  - exits 70 when there's no room and 71 when the job went over its cap.
- [`kit/cargo-config.toml`](kit/cargo-config.toml): `jobs = 2` for every Rust build, for `~/.cargo/config.toml`.
- [`evals/evals.json`](evals/evals.json): four prompts and what a good answer does.

## Install

```bash
npx skills add vijayksingh/skills --skill laptop-resources -g -a claude-code
```

Then put the guard on your PATH and cap Rust builds:

```bash
install -m 755 ~/.claude/skills/laptop-resources/kit/heavy ~/.local/bin/heavy
```

```bash
cp ~/.claude/skills/laptop-resources/kit/cargo-config.toml ~/.cargo/config.toml
```

The second command replaces an existing `~/.cargo/config.toml`; merge the `[build]` section by hand if you have one.

## How it was checked

A job whose child process kept allocating 100 MB at a time, run with `--cap 1`, was stopped at 1.7 GB with exit 71, and
its temp folder was gone afterwards. (The first version measured a multi-process job as 0 MB, so its cap never fired; an
audit caught it.) The guard is macOS-only: it reads `vm_stat`, `df -g` and `top`'s compressed-memory column. For a
Linux server with a memory budget per job, see `kit/heavy.sh` in [colab-gpu-runs](../colab-gpu-runs).
