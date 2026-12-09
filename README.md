<h1 align="center">skills</h1>

<p align="center"><b>Agent skills for interface motion, interactive lessons and careful code.</b><br>Each skill is a folder your coding agent loads when the task calls for it. Written for Claude Code; most also run in Codex and other agents that read <code>SKILL.md</code>.</p>

<p align="center">
  <a href="https://agentskills.io"><img src="https://img.shields.io/badge/Agent_Skills-compatible-1b1b19?style=flat-square" alt="Agent Skills compatible"></a>
  <a href="#catalogue"><img src="https://img.shields.io/badge/skills-11-1b1b19?style=flat-square" alt="11 skills"></a>
  <a href="#install"><img src="https://img.shields.io/badge/install-npx_skills_add-d7d7d0?style=flat-square&labelColor=1b1b19" alt="Install with npx skills add"></a>
</p>

<p align="center">
  <a href="#catalogue">Catalogue</a> ·
  <a href="#gallery">Gallery</a> ·
  <a href="#install">Install</a> ·
  <a href="#how-a-skill-works">How a skill works</a> ·
  <a href="#how-the-demos-are-made">Demos</a> ·
  <a href="#adding-a-skill">Adding a skill</a>
</p>

<p align="center">
  <img src="assets/craft-interactive-visualizations.webp" width="720" alt="A binary search game: sixteen closed boxes and the prompt Find 37. A pointer opens boxes and throws away halves; when it keeps a box that is already ruled out, the code line hi = mid turns red and a note explains why the loop would never end. After the fix, box 9 opens to 37 and bars show 16, 8, 3, 1 boxes left.">
</p>
<p align="center"><sub><a href="skills/craft-interactive-visualizations"><code>craft-interactive-visualizations</code></a>: the learner plays binary search, a wrong mental model fails in front of them, and the code follows the same state.</sub></p>

---

## Catalogue

| Skill | What it gives you back | Use it for |
|---|---|---|
| [**craft-interactive-visualizations**](skills/craft-interactive-visualizations) | A Concept Game brief and build: a small world where the learner operates the mechanism and a wrong model fails. | Explorable explanations, simulators, interactive diagrams, R3F learning stages. |
| [**art-direct-web-heroes**](skills/art-direct-web-heroes) | A visual-language contract and an implemented hero that passes a swap test and a ten-question anti-slop gate. | Heroes and key visuals that look generic or AI-made. |
| [**frosted-icons**](skills/frosted-icons) | Animated icons whose motion acts out what clicking them does, storyboarded and recorded at real speed, in frosted glass or drawn by hand in paper and ink. Includes an orchestrated mode: the lead writes every storyboard, parallel jobs build, the lead tests each result and steers the misses. | Icon sets with hover, press and selected states; hand-drawn or notebook-style animated icons. |
| [**lesson-pipeline**](skills/lesson-pipeline) | A finished interactive lesson from a concept: seven agents, an independent critic, a fix loop and a commit. | Building a lesson end to end. |
| [**lesson-audit**](skills/lesson-audit) | A scored audit (PP1–PP5, D1–D10) of a lesson or learning game, with a SHIP / ITERATE / RETHINK verdict. | A quality gate before a lesson ships. |
| [**brutal-critique**](skills/brutal-critique) | An independent critique from the render code: topic evals, storyboard claims vs reality, honest scores, ranked fixes. | Checking a lesson whose self-audit looks too generous. |
| [**technical-writing**](skills/technical-writing) | Critiques scored on 10 dimensions with named anti-patterns, and plans for new pieces, judged against four writers' craft. | Articles, lessons and docs that explain a technical idea. |
| [**coding-craftsman**](skills/coding-craftsman) | Plans, reviews and refactors that cite the rule behind each comment: actions vs calculations, functional core, illegal states. | Feature planning, PR review, refactoring, design trade-offs. |
| [**halftone-prints**](skills/halftone-prints) | Photos printed in dots that keep their detail: one ink, inverted, block-printed cloth or four-colour retro, with inks chosen from the photo and every print judged at real size. Comes with a tool that picks the print from any photo, and a playground to try it. | Covers, posters and backgrounds in a halftone, risograph or retro-print style. |
| [**playground-craft**](skills/playground-craft) | Playgrounds that feel like toys: the artefact is the hero, controls are pictures of what they do, every change says what it did, and every control is clicked and measured before anyone sees it. | A playground, sandbox or tuner for something you built, or one whose controls seem to do nothing. |
| [**colab-gpu-runs**](skills/colab-gpu-runs) | Colab GPU training that survives a sleeping laptop, failed uploads and hung commands: launched from a server, GPUs asked for every two minutes, data in checked pieces, the job detached with a check-in, resumable checkpoints, and proof the bill stopped. A tested shell kit. | Any training run on Colab from the command line, or one that keeps dying, hanging or failing to upload. |

The four lesson skills work together: `lesson-pipeline` calls `craft-interactive-visualizations` to design, `brutal-critique` to grade and `lesson-audit` for the rubric. Each also works alone.

## Gallery

The frosted-icons GIFs are real-speed recordings: the glass ones made with that skill's own capture tool, the paper ones recorded from its review page in a headless browser. Its live demo, both styles playing by themselves and answering a pointer, is [`assets/demos/frosted-icons/`](assets/demos/frosted-icons/). Every other demo is a small web page in [`assets/demos/`](assets/demos), built for this README to show what each skill produces, and recorded frame by frame. To watch one live, run `python3 -m http.server` in the repository and open `http://localhost:8000/assets/demos/<skill>/`.

<table>
  <tr>
    <td width="25%"><a href="skills/frosted-icons"><img src="skills/frosted-icons/assets/play.gif" alt="Play: the mark splits into the pause bars and the film steps on"></a></td>
    <td width="25%"><a href="skills/frosted-icons"><img src="skills/frosted-icons/assets/copy.gif" alt="Copy: a glass duplicate flies to the card behind and a check draws"></a></td>
    <td width="25%"><a href="skills/frosted-icons"><img src="skills/frosted-icons/assets/compare.gif" alt="Compare: the divider uncovers the line and it bends from linear into eased"></a></td>
    <td width="25%"><a href="skills/frosted-icons"><img src="skills/frosted-icons/assets/sound.gif" alt="Sound: the ball's hit spikes the waveform and it rings out"></a></td>
  </tr>
  <tr>
    <td colspan="4"><sub><b>frosted-icons</b>: play turns into pause, a copy lands on the clipboard and a check draws, a divider bends a line from linear to eased, a ball's hit makes the sound. Real-speed recordings of a real pointer; more in the <a href="skills/frosted-icons">skill's README</a>.</sub></td>
  </tr>
  <tr>
    <td width="25%"><a href="skills/frosted-icons"><img src="skills/frosted-icons/assets/paper-pencil.gif" alt="Pencil, drawn by hand: it writes a line and comes out shorter by what it wrote"></a></td>
    <td width="25%"><a href="skills/frosted-icons"><img src="skills/frosted-icons/assets/paper-eraser.gif" alt="Eraser, drawn by hand: it rubs a scribble into crumbs and its end goes grey"></a></td>
    <td width="25%"><a href="skills/frosted-icons"><img src="skills/frosted-icons/assets/paper-undo.gif" alt="Undo, drawn by hand: the last line is reeled back up into the arrow"></a></td>
    <td width="25%"><a href="skills/frosted-icons"><img src="skills/frosted-icons/assets/paper-new-page.gif" alt="New page, drawn by hand: the page turns over the spine and a plus is written on the fresh one"></a></td>
  </tr>
  <tr>
    <td colspan="4"><sub><b>frosted-icons, paper and ink</b>: the same behaviour drawn with a fineliner, coloured pencil and graphite. A pencil wears down as it writes, an eraser turns the mark into crumbs, undo reels the line back, a page turns. Live demo: <a href="assets/demos/frosted-icons/">assets/demos/frosted-icons/</a>.</sub></td>
  </tr>
</table>

<table>
  <tr>
    <td width="50%"><a href="skills/playground-craft"><img src="assets/playground-craft.webp" alt="A handwriting practice page on an iPad: a settings margin takes 13% of the screen and the page 58%; the settings move behind a More button and the page grows to 72%; then tapping g in the alphabet at the head of the page writes the model g on the row."></a></td>
    <td width="50%"><a href="skills/art-direct-web-heroes"><img src="assets/art-direct-web-heroes.webp" alt="A purple gradient hero reading The future of ocean data fails a swap test, then wipes to a hero reading Every tide is a sum, where four tidal constituent waves draw in and add up to one tide curve."></a></td>
  </tr>
  <tr>
    <td><sub><b>playground-craft</b>: measured on an iPad, the page went from 58% to 72% once the once-a-session settings moved behind More.</sub></td>
    <td><sub><b>art-direct-web-heroes</b>: a generic hero fails the swap test; one built from the subject passes the gate. Illustration drawn in SVG.</sub></td>
  </tr>
  <tr>
    <td><a href="skills/lesson-pipeline"><img src="assets/lesson-pipeline.webp" alt="Seven pipeline stages in a row with a token moving through them. The brutal-critique stage first shows ITERATE 33/50, the token loops back from the polisher, and the critic changes to SHIP 42/50 before the run is committed."></a></td>
    <td><a href="skills/brutal-critique"><img src="assets/brutal-critique.webp" alt="Eight storyboard claims checked against the render code. Five are HONEST, three are FICTION; fidelity reaches 63 percent, under the 80 percent line, and the report flags STORYBOARD INFLATION. The self-audit of 46 is struck through for an honest 29."></a></td>
  </tr>
  <tr>
    <td><sub><b>lesson-pipeline</b>: an example run, including the critic sending the lesson back once.</sub></td>
    <td><sub><b>brutal-critique</b>: the storyboard is a claim; the render code is the truth.</sub></td>
  </tr>
  <tr>
    <td><a href="skills/lesson-audit"><img src="assets/lesson-audit.webp" alt="An audit report: PP1 and PP2 fail, PP3 to PP5 pass, ten dimensions fill in with evidence, two are capped at 2 because of the failed principles, and the total of 31 of 50 gives ITERATE."></a></td>
    <td><a href="skills/technical-writing"><img src="assets/technical-writing.webp" alt="A draft paragraph about hash maps with three passages flagged AP-S1, AP-P2 and AP-P7, beside a rewrite that starts with 8 drawers and 9 names and asks the reader to predict what happens."></a></td>
  </tr>
  <tr>
    <td><sub><b>lesson-audit</b>: principles cap scores, and the verdict comes from fixed thresholds.</sub></td>
    <td><sub><b>technical-writing</b>: anti-patterns named by ID, then a rewrite that leads with a problem.</sub></td>
  </tr>
  <tr>
    <td><a href="skills/coding-craftsman"><img src="assets/coding-craftsman.webp" alt="A checkout function with each line tagged as a calculation or an action. The lines move into a pure priceOrder function and a processOrder shell that calls Stripe, the database and email."></a></td>
  </tr>
  <tr>
    <td><sub><b>coding-craftsman</b>: actions and calculations separated into a functional core and an imperative shell.</sub></td>
  </tr>
</table>

The reports in the review and critique demos are examples written in each skill's output format, not transcripts of real runs.

## Install

This repository is a collection: each folder in [`skills/`](skills) is one skill. Install the ones you want.

**With the [skills CLI](https://github.com/vercel-labs/skills)** (needs a recent Node.js):

```bash
# see what is here
npx skills add vijayksingh/skills --list

# one skill, for you, in Claude Code
npx skills add vijayksingh/skills --skill playground-craft -g -a claude-code

# every skill, for this project only
npx skills add vijayksingh/skills --skill '*'
```

Swap `-a claude-code` for `-a codex`, `-a opencode` or `-a antigravity` to set up another agent.

**With git**, clone once and link the skills you want into your agent's skills folder:

```bash
git clone https://github.com/vijayksingh/skills.git ~/src/skills
ln -s ~/src/skills/skills/playground-craft ~/.claude/skills/playground-craft
```

`git pull` in the clone updates every linked skill.

| Agent | Skills folder, for you | For one project |
|---|---|---|
| Claude Code | `~/.claude/skills/<name>` | `.claude/skills/<name>` |
| Codex | `~/.agents/skills/<name>` | `.agents/skills/<name>` |
| OpenCode | `~/.config/opencode/skills/<name>` | `.opencode/skills/<name>` |
| Antigravity | `~/.gemini/antigravity/skills/<name>` | `.agents/skills/<name>` |

`lesson-pipeline` needs one more step (copying its agents and command into your project); see [its README](skills/lesson-pipeline#install).

Once installed, there is nothing to invoke: the agent reads each skill's description and loads it when your request matches. You can also call one by name, for example `/playground-craft` in Claude Code or `$web-animation-design` in Codex.

## How a skill works

A skill is a folder with a `SKILL.md` at its root:

```text
skills/playground-craft/
├── SKILL.md            # frontmatter + instructions the agent follows
├── README.md           # for people: what it does, a demo, how to install
├── PRACTICAL-TIPS.md   # longer material, read only when needed
└── evals/
    └── evals.json      # test prompts and what a correct run produces
```

1. **Frontmatter decides when it loads.** `name` and `description` are always in the agent's context; the description says what the skill does and when to use it, so the agent can match it to a request. `compatibility` says which agents and tools it assumes.
2. **The body loads only when it is used.** The rest of `SKILL.md` enters the context when the skill triggers, so a collection of skills costs almost nothing until one is needed.
3. **References load on demand.** Files in `references/`, `rules/` or `agents/` are read at the step that needs them, which keeps long material out of the way until then.
4. **Evals say what good looks like.** Each `evals/evals.json` has three realistic prompts (one direct, one that never names the domain, one edge case or out-of-scope request) and the checks a correct run should pass, taken from the skill's own rules. They follow the format used by Anthropic's [skill-creator](https://github.com/anthropics/skills).

## How the demos are made

Each demo is a small HTML page in `assets/demos/<skill>/index.html`, built on shared tokens in [`assets/demos/_shared/`](assets/demos/_shared). The page exposes `render(t)` for a time in milliseconds, so it can be recorded frame by frame without dropped frames:

```bash
node scripts/record-demo.mjs playground-craft
```

This writes `assets/playground-craft.webp` (animated, looping) and a still `assets/playground-craft.png`. It needs Node 22 or later, Google Chrome or Chromium, and `img2webp` (`brew install webp`). Set `CONTACT=sheet.png` to also get a contact sheet of every eighth frame for review.

## Adding a skill

1. Make `skills/<name>/SKILL.md` with `name`, `description` and `compatibility` in the frontmatter. Say in the description what it produces and when to use it.
2. Add `evals/evals.json` with three prompts and expected outputs.
3. Add a `README.md` with a demo. If the demo is a recording, put its page in `assets/demos/<name>/` and run the recorder.
4. Add a row to the catalogue above.

## License

MIT. See [LICENSE](LICENSE).
