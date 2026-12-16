# Ondo Perps order form

Take-home for Ondo Finance's Senior Product Designer, Design Systems role: the Perps order form reverse-engineered into design system pieces, improved, and taken to code.

**Live sandbox:** [open in CodeSandbox](https://githubbox.com/aa-wilson78/ondo-perps-order-form/tree/a0d2320ab7cbf6257be526e9a1706440750c6e7e), pinned to the submitted code. Click the `dev:5173` preview.

**Figma:** [Ondo Perps Order Form – Takehome](https://www.figma.com/design/AplMpp8tIJfDk0sK6HaciS/Ondo-Perps-Order-Form-%E2%80%93-Takehome)

## Deliverables

| | Deliverable | Where |
| --- | --- | --- |
| A | Decomposition and spec | Figma: [Components](https://www.figma.com/design/AplMpp8tIJfDk0sK6HaciS/Ondo-Perps-Order-Form-%E2%80%93-Takehome?node-id=4034-310) (primitives, composites, spec table), [Improved Order Form](https://www.figma.com/design/AplMpp8tIJfDk0sK6HaciS/Ondo-Perps-Order-Form-%E2%80%93-Takehome?node-id=4046-310) (9 states, before/after board) |
| B | Tokens and Figma variables | [`tokens/`](tokens/) (DTCG source, build, contrast and drift checks); Figma local variables `perps / Core`, `Constant`, `Component` |
| C | Motion spec | Figma: [Motion](https://www.figma.com/design/AplMpp8tIJfDk0sK6HaciS/Ondo-Perps-Order-Form-%E2%80%93-Takehome?node-id=4061-310); motion tokens in [`tokens/tokens/constant/motion.json`](tokens/tokens/constant/motion.json) |
| D | React + TypeScript | [`src/`](src/) and the live sandbox above |
| E | Guidelines | [GUIDELINES.md](GUIDELINES.md) |
| + | Drift check | [`tokens/DRIFT.md`](tokens/DRIFT.md): a real code-to-Figma drift caught and synced |

**Code Connect:** mappings for TradeCTA and LeverageControl are in `src/components/composites/*.figma.tsx` and parse cleanly (`npm run figma:parse`). They aren't published: Figma only accepts Code Connect from Organization or Enterprise plans (tested Tue 12/15 on a Professional plan).

## Structure

| Folder | What's in it |
| --- | --- |
| `tokens/` | Design tokens. W3C DTCG JSON is the source of truth; it builds to CSS custom properties and Figma variables. |
| `src/lib/` | Order logic: the brief's formulas and validation as pure functions, with tests |
| `src/components/` | Primitives and composites that mirror the Figma components and their property names, plus `OrderForm` |
| `src/App.tsx` | A state panel: the 9 Figma states, the brief's 6 example orders, and account toggles |

## Run it

```bash
npm install
npm run dev    # the form and state panel
npm test       # order logic, form behavior, and an axe accessibility check on each state

cd tokens && npm install
npm run build      # DTCG JSON → CSS + Figma variables
npm run check      # WCAG contrast; exits 1 on purpose, see below
```

`npm run check` fails one pair on purpose: `text/muted` on the base surface is 3.02:1. It's the audit finding kept as a build rule, and the token is limited to placeholders.

Gellix can't ship in code, so the font stack falls back to Inter.

## Token principles

- Code is the source of truth. Figma consumes the tokens.
- Names follow `{namespace}-{context}-{target}-{modifiers}` in lowercase kebab-case, the convention I authored for Water Tower at Warner Bros. Discovery.
- Core tokens are aliased only, never consumed directly. Handoff uses component tokens.

## How this was built

I used Claude for parts of this work. The git history shows the split: commits co-authored with Claude contain files Claude generated; commits under my name alone contain my own work.
