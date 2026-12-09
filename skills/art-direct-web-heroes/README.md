# Art-Direct Web Heroes

Makes hero sections that could only belong to one product and one subject, instead of a gradient blob and a slogan.

<p align="center"><img src="../../assets/art-direct-web-heroes.webp" width="720" alt="A dark generic landing page hero, a purple gradient blob with The future of ocean data, fails an anti-slop gate: the swap test answer is Yes, it could sell any product, and Belonging, Specificity and Meaning fail. It wipes to a light hero reading Every tide is a sum., with four thin tidal constituent waves (M2, K1, O1, S2) that draw in and add up to one tide curve with a marked high water. The gate now passes."></p>
<p align="center"><sub>A generic hero fails the swap test; a hero built from the subject itself passes the anti-slop gate. (Illustration drawn in SVG; real runs can also use image generation.) Source: <a href="../../assets/demos/art-direct-web-heroes/index.html"><code>assets/demos/art-direct-web-heroes</code></a>.</sub></p>

## What you get back

- A diagnosis of what is wrong with the current hero (concept, palette, type, composition, crop, integration).
- A written **visual-language contract**: thesis, one subject-specific gesture, base, ink, accents, type, geometry, density, forbidden motifs.
- The implemented hero: raster artwork without text where needed, with all text, labels and live values rendered in HTML/SVG in the product's fonts.
- A browser check at the real route and one narrow width, and a report of what was and was not verified.

## The rules it works by

- Three layers only: **thesis**, **concept**, **evidence**. Anything else goes.
- The **swap test**: if the product name changed, would the visual still work? If yes, it is generic.
- Give each reference image a role (product, art direction, concept, composition) and copy relationships, not objects.
- Never trust generated text; render it in code.
- A ten-question **anti-slop gate** before calling it done.

## When to use it

- **Use it for** hero, banner, key-visual or section-art work that looks generic, mismatched or AI-made.
- **Not for** routine component layout polish.

## Install

```bash
npx skills add vijayksingh/skills --skill art-direct-web-heroes
```

Or copy the folder by hand into `~/.claude/skills/art-direct-web-heroes` (Claude Code) or `~/.agents/skills/art-direct-web-heroes` (Codex and other agents). See the [main README](../../README.md#install) for all options.

## Try it

- Our landing page hero for Tidewise (a tide-prediction API for marine apps) is a purple-to-blue gradient blob with 'The future of ocean data' and a dashboard screenshot. It looks like every AI startup. Here's the repo, the hero is in…
- I need a hero image for a blog post series about how compilers lower code into SSA form. I have these three reference images I like (attached: a Swiss poster, a topographic map, a Linear changelog header). Can you make something that fits our site?

More prompts, with what a correct run produces, are in [`evals/evals.json`](evals/evals.json).

## What's inside

| Path | What it is |
|---|---|
| `SKILL.md` | the standard, workflow, gate and verification steps |
| `references/image-generation-brief.md` | how to brief an image model |
| `agents/openai.yaml` | Codex display metadata |
| `evals/evals.json` | three test prompts with expected results |

`references/image-generation-brief.md` covers prompting when the concept needs raster art.

**Requirements:** Written for Claude Code and Codex (agents/openai.yaml). Raster artwork needs an image-generation tool; verification needs a browser that can render the page.
