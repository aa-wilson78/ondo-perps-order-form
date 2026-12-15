# Drift check: Figma against code

Code is the source of truth. `scripts/reconcile.mjs` compares the variables the build generates (`build/figma/variables.json`) with a snapshot of the Figma file's local variables, read through the Figma MCP and saved as `figma-snapshot.json` (gitignored).

```bash
npm run build
npm run reconcile   # exit 0 = in sync, 1 = drift
```

## Run on Mon 12/14

The danger text token was lightened in code for contrast (red-500 measured 4.49:1 on the sunken surface). Figma had not been updated yet.

**Before the sync**

```
Perps reconcile: 86 variables in code, 85 in Figma

  In code, missing from Figma (1)
    - Core/color/red/400

  Aliased to a different variable (1)
    - Constant/feedback/danger/text [Value]: code Core/color/red/400, figma Core/color/red/500

2 drift finding(s). Code is the source of truth: fix Figma, or change the token and rebuild.
```

The fix went to Figma, not back into code: add `color/red/400` to Core and re-alias `feedback/danger/text` to it.

**After the sync**

```
Perps reconcile: 86 variables in code, 86 in Figma

No drift. Figma matches code.
```

## What this check can't see

It compares variables, not how components use them. The neutral Chip's label used `text/secondary` on `surface/lit` (3.6:1); axe caught that in the browser, not this script. It was fixed in both places by hand: the CSS and the Figma Chip both now use `text/primary`. Checking component bindings against code would close that gap; it's in the backlog.
