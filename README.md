# Ondo Perps order form

Take-home for Ondo Finance's Senior Product Designer, Design Systems role: the Perps order form reverse-engineered into design system pieces, improved, and taken to code.

**Live sandbox:** [githubbox.com/aa-wilson78/ondo-perps-order-form](https://githubbox.com/aa-wilson78/ondo-perps-order-form) opens this repo in CodeSandbox.

**Guidelines:** [GUIDELINES.md](GUIDELINES.md) covers token naming and governance, changing a token, components, errors, motion and accessibility.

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
```

Gellix can't ship in code, so the font stack falls back to Inter.

## Token principles

- Code is the source of truth. Figma consumes the tokens.
- Names follow `{namespace}-{context}-{target}-{modifiers}` in lowercase kebab-case, the convention I authored for Water Tower at Warner Bros. Discovery.
- Core tokens are aliased only, never consumed directly. Handoff uses component tokens.

## How this was built

I used Claude for parts of this work. The git history shows the split: commits co-authored with Claude contain files Claude generated; commits under my name alone contain my own work.
