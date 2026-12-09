# skills

Agent skills for Claude Code, Codex and any agent that reads `SKILL.md`. Each one is a folder the agent loads when a task calls for it.

```bash
npx skills add vijayksingh/skills
```

## Lessons and writing

<table>
<tr><td width="50%" valign="top"><a href="skills/craft-interactive-visualizations"><img src="assets/craft-interactive-visualizations.webp" alt="craft-interactive-visualizations demo"></a><br><b><a href="skills/craft-interactive-visualizations">craft-interactive-visualizations</a></b><br>Explorable explanations where the learner runs the mechanism and a wrong model fails in front of them.</td><td width="50%" valign="top"><a href="skills/technical-writing"><img src="assets/technical-writing.webp" alt="technical-writing demo"></a><br><b><a href="skills/technical-writing">technical-writing</a></b><br>Critiques and plans for articles and docs, scored on ten dimensions against four writers' craft.</td></tr>
<tr><td width="50%" valign="top"><a href="skills/lesson-pipeline"><img src="assets/lesson-pipeline.webp" alt="lesson-pipeline demo"></a><br><b><a href="skills/lesson-pipeline">lesson-pipeline</a></b><br>Concept to committed interactive lesson: seven agents, and a critic that never wrote the code it grades.</td><td width="50%" valign="top"><a href="skills/lesson-audit"><img src="assets/lesson-audit.webp" alt="lesson-audit demo"></a><br><b><a href="skills/lesson-audit">lesson-audit</a></b><br>A scored audit of a lesson or learning game. The verdict is ship, iterate or rethink.</td></tr>
<tr><td width="50%" valign="top"><a href="skills/brutal-critique"><img src="assets/brutal-critique.webp" alt="brutal-critique demo"></a><br><b><a href="skills/brutal-critique">brutal-critique</a></b><br>Checks every claim in a lesson's storyboard against its render code.</td><td width="50%"></td></tr>
</table>

## Interface

<table>
<tr><td width="50%" valign="top"><a href="skills/frosted-icons"><img src="assets/frosted-icons.webp" alt="frosted-icons demo"></a><br><b><a href="skills/frosted-icons">frosted-icons</a></b><br>Animated icons whose motion acts out what clicking them does, in frosted glass or paper and ink.</td><td width="50%" valign="top"><a href="skills/art-direct-web-heroes"><img src="assets/art-direct-web-heroes.webp" alt="art-direct-web-heroes demo"></a><br><b><a href="skills/art-direct-web-heroes">art-direct-web-heroes</a></b><br>Heroes drawn from their subject, held to a swap test and a ten-question gate.</td></tr>
<tr><td width="50%" valign="top"><a href="skills/playground-craft"><img src="assets/playground-craft.webp" alt="playground-craft demo"></a><br><b><a href="skills/playground-craft">playground-craft</a></b><br>Playgrounds and practice pages shaped by their domain, with every control clicked and measured.</td><td width="50%" valign="top"><a href="skills/halftone-prints"><img src="assets/halftone-prints.webp" alt="halftone-prints demo"></a><br><b><a href="skills/halftone-prints">halftone-prints</a></b><br>Photos printed in dots, one ink or four, every print judged at real size.</td></tr>
</table>

## Code and training

<table>
<tr><td width="50%" valign="top"><a href="skills/coding-craftsman"><img src="assets/coding-craftsman.webp" alt="coding-craftsman demo"></a><br><b><a href="skills/coding-craftsman">coding-craftsman</a></b><br>Plans, reviews and refactors that name the rule behind each comment.</td><td width="50%" valign="top"><a href="skills/colab-gpu-runs"><img src="assets/colab-gpu-runs.webp" alt="colab-gpu-runs demo"></a><br><b><a href="skills/colab-gpu-runs">colab-gpu-runs</a></b><br>Paid Colab GPU runs that survive a sleeping laptop, failed uploads and hung commands.</td></tr>
<tr><td width="50%" valign="top"><a href="skills/laptop-resources"><img src="assets/laptop-resources.webp" alt="laptop-resources demo"></a><br><b><a href="skills/laptop-resources">laptop-resources</a></b><br>Heavy builds, tests and render rigs on a 16 GB Mac, through a guard that waits for room and stops leaks.</td><td width="50%" valign="top"><b><a href="skills/ml-experiments">ml-experiments</a></b><br>Experiments that tell the truth: data proven disjoint, every tool tested on a known answer before its number counts.</td></tr>
</table>

## Install

```bash
# pick from the list
npx skills add vijayksingh/skills --list

# one skill, for you, in Claude Code
npx skills add vijayksingh/skills --skill playground-craft -g -a claude-code
```

Use `-a codex`, `-a opencode` or `-a antigravity` for another agent. `lesson-pipeline` also copies its agents into your project; [its readme](skills/lesson-pipeline#install) has the step.

The demos are pages in [`assets/demos`](assets/demos), recorded with `node scripts/record-demo.mjs <skill>`.

## License

MIT. The demo fonts (Space Grotesk, DM Sans, JetBrains Mono) are under the SIL Open Font License; see [`assets/demos/_shared/fonts`](assets/demos/_shared/fonts).
