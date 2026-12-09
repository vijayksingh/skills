---
name: ml-experiments
description: "Run machine-learning experiments without fooling yourself or the people you report to: prepare, separate and clean data; prove train and test are disjoint by the trainer's own rules; test every measuring tool on a known answer before believing it; keep training and deployed code in parity; score with paired comparisons and their uncertainty; look at outputs by eye; record corrections honestly. Use it before and during any training run, data build, test-set build, scoring, model comparison, model export or port, or any claim that a model is better, even when the word 'experiment' never comes up. Pairs with colab-gpu-runs for paid GPU runs."
---

# Experiments that tell the truth

Written after two days of training and comparing handwriting readers in which each mistake below happened once, and
each time someone was told a wrong number before it was caught.

Every mistake behind this skill had one shape: **a tool's output was believed before the tool was shown to be right
on a case whose answer was known.** A filter that never ran, a leak check that raised a false alarm, a scorer on a
stale build, a census that paired labels with the wrong ink, a launcher that called a healthy run dead. None of them
was hard to catch. Each was caught late, by a number that looked odd, after someone had already been told something
wrong. [`CHECKLIST.md`](CHECKLIST.md) holds the gates; the rules below say why.

## 1. No number counts until its tool passes a known-answer test

Before a script's output is used for any decision or told to anyone, run it where the answer is already known:
- **A filter or a split:** plant an item that must be removed and one that must stay; both must come out right, and
  the script must say how many it removed (a filter that removes 0 when it should remove some is broken).
- **A leak or overlap check:** feed it items known to be in training (all must be found) and items known not to be
  (none may be). [`kit/leak_audit.py`](kit/leak_audit.py) does this to itself before reporting.
- **A scorer:** score the baseline model and match its old number; score a model against itself (difference 0);
  plant one wrong label and see it counted.
- **A port to another language or device:** run both on the same inputs and compare readings line by line and totals.
- **A launcher or watcher:** kill a job on purpose and see it reported as dead, and let one finish and see it reported
  as done.
If the test fails, fix the tool and rerun the test before anything else. Say in the report which known-answer test
the number passed.

## 2. Data: prepared once, separated by the trainer's own rules, proven disjoint

- **Separate by the unit that matters, not by line:** a writer, a font family, a notebook page, a recording session.
  Two lines from one page in train and test teach the reader the page.
- **Check separation with the trainer's own rule**, read from the training code, not from a file's split label. The
  reader's trainer skips held-out-font rows that sit in the train split; a check that ignored that raised a false
  alarm.
- **Prove it at the ink level and at the text level** before the first score: `kit/leak_audit.py` for ink; the text of
  every test line against every training text (composed or synthetic data can carry a test line's words: "2^10 =
  1024" was in the composed maths 83 times, because a filter's edit never landed).
- **Synthetic and composed data never contain a test text.** The generator takes the test files as `--avoid` and
  reports how many it dropped; zero dropped is a warning, not a pass.
- **Labels are looked at before they are trained on or scored against:** draw a random sample of ink beside its label;
  a wrong label in a 17-line test is six points.
- **Every test set is frozen with its checksum** and lives outside training's reach; a test used to choose between
  many models is spent: keep a fresh, never-used set for the final claim.

## 3. Edits that do nothing are the quiet killer

A scripted find-and-replace whose anchor no longer matches changes nothing and says nothing. After any scripted edit:
assert the anchor was found (`assert old in s`), and grep the file for the new text. Never chain `s.replace(...)`
calls without checking each one landed.

## 4. Builds and versions: score only what is built from the code you think

- Before scoring, rebuild every crate or package the scorer links, building only the binaries it uses, with few
  parallel jobs on a small machine. A stale library once read a model 19.4% wrong instead of 6.6%, and crashed on the
  next one.
- A new model option (a frame, a feature, a decoder) changes the deployed reader too: grep the deployed code for every
  place the old assumption lives (fixed 5 features, 4 points a frame, padding rows) before trusting a score.
- Record which commit and which weights produced each number.

## 5. Training and deployment in parity

A model trained in PyTorch and run in Rust (or on an iPad) is two implementations. Before any number from the
deployed path is believed:
- run both on the same lines; compare readings line by line (the old reader's agreement is the control: about 93%)
  and compare totals (they must match within run noise);
- where they disagree on a few lines badly, find the rule that differs (padding, a numeric edge such as PyTorch's
  `zero_infinity`, a coordinate shift) and match it on purpose, with a comment naming the reference;
- time it on the device it will run on before it ships.

## 6. Runs: watched from launch, rehearsed small first

- Any change to a trainer gets a tiny CPU run (a few batches, then the scorer) before any paid run.
- Every launch starts its watcher in the same step; the watcher wakes on the run's end whether it finished or
  crashed. A crash noticed four hours late cost those four hours.
- A run counts as dead only by its own exit file or the backend saying so three looks running; a timed-out look is no
  answer. See colab-gpu-runs.

## 7. Comparing models: paired, with uncertainty, on clean sets

- Compare on the same lines, scored by the same scorer at the same commit; re-score the baseline, never reuse an old
  number.
- Give each difference its uncertainty: a paired bootstrap over the lines (resample lines, count how often the new
  model wins). Under about 90% is "no evidence", not "better".
- A few lines in a small set (17 live lines, 37 rows) move by more than run-to-run noise; say so instead of claiming.
- Before training more, look at every miss by eye and sort it by cause (a census): it decides whether
  the next step is data, the model, the rules after it, or a label.

## 8. Report and correct honestly

- Every claim comes with how it was measured and which known-answer test the tool passed.
- When a number told to anyone turns out wrong, the correction goes first in the next message and in the project's log,
  with what made it wrong and the rule that now prevents it, in the same turn. A correction is itself checked before it
  is sent: a false correction is as costly as the first error.

## 9. The machines

Heavy work does not run on a small laptop beside other jobs: build with few parallel jobs, check free memory and disk
first, and send data builds and long scoring to a server or the GPU machine itself (see colab-gpu-runs). Clean up
after every run.
