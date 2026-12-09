# ml-experiments

Machine-learning experiments that tell the truth: data separated by the trainer's own rules and proven disjoint, every
measuring tool tested on a known answer before its number counts, training and deployed code checked against each
other, and model comparisons scored with their uncertainty.

Every rule in [`SKILL.md`](SKILL.md) names a mistake that happened in two days of training and comparing handwriting
readers. Each one was caught late, after a wrong number had already been reported:
- a test-text filter whose edit never applied, so test lines leaked into composed training data;
- a leak check that raised a false alarm, because it counted rows the trainer never trains on;
- a score taken on a stale build;
- labels paired with the wrong ink;
- a healthy run stopped by its own launcher.

## The main ideas

- **No number counts until its tool passes a known-answer test.** Plant an item a filter must remove, items a leak
  check must find and must not find, a baseline a scorer must reproduce.
- **Separate data by the unit that matters** (writer, font family, page, session), check it with the trainer's own
  rule, and prove train and test disjoint at the level of the data itself, not only its labels.
- **Assert every scripted edit landed.** A find-and-replace whose anchor stopped matching changes nothing and says
  nothing.
- **Rebuild everything the scorer uses** before scoring, and check the deployed implementation against the training
  one, reading by reading.
- **Watch every run from launch;** rehearse any trainer change on a few CPU batches first.
- **Compare models on the same items, with a paired bootstrap.** Under about 90% is "no evidence", not "better".
- **Look at the misses by eye** and sort them by cause before training more.
- **Correct wrong numbers first, and check the correction too.**

## Files

| File | Does |
|---|---|
| [`SKILL.md`](SKILL.md) | the rules, each with the mistake behind it |
| [`CHECKLIST.md`](CHECKLIST.md) | gates before data is used, before a number is believed, before a run, before a model is called better |
| [`kit/leak_audit.py`](kit/leak_audit.py) | an example leak check for handwriting lines that tests itself on known answers before it reports |

Pairs with [colab-gpu-runs](../colab-gpu-runs) for paid GPU runs.
