# Perps order form: system guidelines

How to use and change the tokens and components in this repo. The rules are written for designers and engineers alike: the same change should be possible from Figma or from code, and end up in both.

The token naming convention and the governance rule below are mine. I authored them for Water Tower at Warner Bros. Discovery and applied them here. I also made the system decisions this guideline records: the 8px grid with its one 4px exception, errors shown at the field with a one-tap fix, and the lighter danger red. Claude drafted the text from my working log; I reviewed it and wrote the reasoning in Layout. (Aaron Wilson)

## 1. Code is the source of truth

Tokens live in `tokens/tokens/` as W3C DTCG JSON. Everything else is generated from them:

| Output | Path | Used by |
| --- | --- | --- |
| CSS custom properties | `tokens/build/web/tokens.css` | React components |
| Figma variables | `tokens/build/figma/variables.json` | The Figma file (collections `perps / Core`, `Constant`, `Component`) |

Never edit a generated file or a Figma variable value by hand. A value that differs between Figma and code is drift, and code wins.

## 2. Token names

Grammar: `{namespace}-{context}-{target}-{modifiers}`, lowercase kebab-case.

- `perps-feedback-danger-text`, `perps-action-subtle-background-hover`, `perps-trade-cta-long-background`
- The namespace (`perps-`) is a placeholder. Each system derives its own (Posa, Nebula, marketing) with the same grammar.
- Tier names never appear in a token name. No "core", "constant" or "component".
- Scales use t-shirt sizes: `2xs 4 · xs 8 · m 16 · l 24 · xl 32` for spacing, `xs 4 · s 8 · m 16 · pill` for radius.

## 3. Governance: three tiers

| Tier | What it holds | Published? | Who uses it |
| --- | --- | --- | --- |
| Core | Raw palette and scales (`color/red/400`) | No. Only aliased. | Other tokens, never a design or a component |
| Constant | Semantic roles (`feedback/danger/text`, `surface/sunken`) | Yes, for exploration | Designers exploring; components that need no component token |
| Component | A role scoped to one component (`trade-cta/long-background`) | Yes | Final handoff |

The rule: **core tokens stay unpublished and are only aliased; constant tokens are published for exploration; final handoff uses component tokens.**

Add a component token only when a component needs to differ from the semantic layer, or will need to change on its own later (the trade button by side, the selected segment). Otherwise the component uses the constant.

Interaction states (hover, pressed, disabled) are not authored. The build derives them from the base color in [OKLCH](https://oklch.com), a color space where changes in perceived lightness look equal to the human eye, and writes real values… and writes real values to CSS and Figma, so platforms that can't compute colors still get them.

## 4. Changing a token

1. Edit the DTCG JSON in `tokens/tokens/`. A new core value gets a `$description` that says why it exists.
2. `cd tokens && npm run build`
3. `npm run check`: WCAG contrast on the form's real foreground/background pairs, with translucent surfaces composited as they render. Add a pair when a new combination appears.
4. Sync Figma (through the Figma MCP), snapshot its variables to `figma-snapshot.json`, and run `npm run reconcile`. Exit 0 means no drift.
5. Commit the source and the generated output together.

`tokens/DRIFT.md` shows a real run: the danger text change, caught and synced.

## 5. Layout

- 8px grid. Layout spacing is a multiple of 8. 8 divides cleanly into halves and quarters, creating a predictable spacing rhythm that scales across screen sizes and speeds up design-to-code handoffs.
- 4px is allowed only inside compact components (segment items, chips, insets, icon gaps), so nested corners stay concentric. This is the only exception to the 8px rule.
- Panel: 318px wide, 16px padding, 16px between groups.

## 6. Components

- **Same names in Figma and code.** A Figma component property is the React prop in camelCase (`Tone` → `tone`, `Show action` → `showAction`). Rename both or neither.
- **Hover, focus and pressed come from the platform**, not props. Figma shows them as variants for review only.
- **Primitives are dumb.** They take values and emit changes. `OrderForm` is the only component with state, and every number on it comes from `deriveOrder` and every error from `validateOrder` in `src/lib/order.ts`. A component never calculates a price, margin or limit.
- **Icons are instance swaps** in Figma and a `suffix` slot in code, never a variant per icon.
- **Values only from tokens.** Raw hex or px in component CSS is allowed only for fixed geometry (a 6px dot, a 2px tick), with a comment.

## 7. Errors and messages

- Show the error at the field that caused it, with one fix the trader can tap: "Enter at least 0.0010 BTC." · **Use min**.
- Say the limit, not the rule. Sentence case, a period, no "please", no "invalid".
- Below minimum shows on blur (the trader may still be typing). Above maximum and insufficient margin show while typing.
- Any field error blocks the trade button. A market-wide condition (market closed) warns above the button and does not block.

## 8. Motion

A trader may place hundreds of orders a day and should never wait on motion. The full spec is on the Motion page in Figma.

- Direct manipulation (dragging, typing) is instant. Numbers never animate.
- Motion explains changes the trader didn't make with their hands: a field appearing, an alert arriving, the slider travelling to a typed value.
- Tokens: `fast 130ms` for color and exits, `base 230ms` for entrances that change layout. `slow 330ms` is reserved.
- Easing: `standard` within an element, `enter` for things appearing, `exit` for things leaving.
- Reduced motion: movement and height changes are instant; color crossfades stay at `fast`.

## 9. Accessibility

- Text meets WCAG AA (4.5:1) against the surface it actually sits on, including layered translucent surfaces. `npm run check` covers token pairs; `npm test` runs axe on each form state.
- Run axe in a real browser before a release too. jsdom can't measure contrast, and the layered surfaces are where failures hide (the neutral chip failed at 3.6:1 that way).
- Segmented controls are radio groups (arrow keys move and select). The slider is a native range input. Switches use `role="switch"`.
- Collapsed content is `inert`, so it leaves the tab order. Revealing TP/SL does not move focus.
- `text/muted` (3.0:1 on the base surface) is for placeholders only, never for information.

## 10. Prototyping in Figma

The interactive parts of the components carry their own prototype behavior, so a designer can build a clickable flow for a stakeholder in minutes without wiring each screen. I set these up in the Figma components:

| Component | Interaction |
| --- | --- |
| Switch | Click toggles on and off |
| SegmentedControl item | Click selects; the selected background moves to it |
| Button | Click shows the pressed state |
| TextField | Click moves from empty to focused |

Because the behavior lives in the main component, every instance in every screen gets it for free, and a fix in one place reaches every prototype.

Rules:
- Make a component interactive when a stakeholder would expect to click it in a review. Leave display-only components (Chip, KeyValueRow) static.
- Interactive variants use the motion tokens from section 8 (`fast 130ms` for state changes), so the prototype feels like the product.
- A prototype shows a flow; the numbers and rules live in code. Use the live sandbox when a review needs real values.

## 11. Contributing

1. Check that an existing component or token can't do the job. Most requests are a new variant or a new semantic role, not a new component.
2. Propose it with the screen it's for and the states it needs.
3. Build it in Figma and code against the same spec and property names, then run the checks in sections 4 and 9.
4. Log what changed and why in the change log.
