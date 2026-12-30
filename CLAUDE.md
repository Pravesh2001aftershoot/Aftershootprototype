# CLAUDE.md — working rules for this repo

Aftershoot RawUX prototype: a responsive React + MUI recreation of the RawUX desktop prototype described in [handover.md](handover.md).

Read these before changing anything:

| File | Holds |
|---|---|
| [PRD.md](PRD.md) | What the product does: screens, flows, behaviour, what is real vs mocked |
| [DesignSystem.md](DesignSystem.md) | Token layers (L0 / L1 semantic / L1 component) and every design-system component with its props |
| [Architecture.md](Architecture.md) | Codebase map, stores, data flow, conventions, how to run and deploy |
| [handover.md](handover.md) | The original RawUX handover. Source of truth for behaviour when PRD.md is silent |

@AGENTS.md

## Rule 1 — Keep the three docs in sync on EVERY change

Any change to code, behaviour, tokens, components, dependencies or scripts is not finished until the matching docs are updated **in the same change**:

| You changed… | Update |
|---|---|
| A screen, flow, interaction, copy, shortcut, or what is real vs mocked | **PRD.md** (the screen's section and its flow list) |
| A token (any layer), a DS component, its props, variants or states | **DesignSystem.md** (token tables / component entry) |
| Files, folders, stores, state shape, data flow, dependencies, scripts, build/deploy | **Architecture.md** (code map / state / scripts) |

If a change touches more than one area, update every matching doc. Each doc has a "Changelog" section at the end: add one dated line (YYYY-MM-DD) per change. Never leave a doc describing behaviour that no longer exists.

`npm run check:sync` verifies the mechanical part (every DS component has a story and a DesignSystem.md entry, every feature folder is in Architecture.md). A Stop hook in `.claude/settings.json` runs it; fix what it reports before finishing.

## Rule 2 — UI is built only from the design system

- All UI is composed from `src/design-system` (import from `design-system`, never from a component file path in features).
- Every DS component is built on **MUI (Material UI, `@mui/material`)** — not Microsoft Fluent / any other kit.
- Never hard-code colours, spacing, radii or font sizes in features. Use the token helpers: `t()` semantic, `c()` component, `space()`, `radius()`, `stroke()`, `textStyle()`.
- Icons: only `<Icon name="…">` (Phosphor, kebab-case names registered in `src/design-system/components/Icon/icons.ts`). Sizes S 12 · M 16 · L 20 · XL 24 (`size="s" | "m" | "l" | "xl"`). Regular weight by default, `filled` for active/selected/primary/status. Need a new icon? Add it to `icons.ts`.
- MUI layout primitives (`Box`, `Stack`, `Drawer`, `useMediaQuery`, `Collapse`) are fine in features. Visual MUI components (Button, Dialog, Menu, Slider…) must go through a DS wrapper.
- Need something the DS lacks? Add a DS component (see Rule 3) rather than styling one-off UI in a feature.

## Rule 3 — Token structure (do not flatten)

1. **L0 primitives** — `src/design-system/tokens/l0.ts`. Raw values only (`ui-color-blue-600`, `ui-spacing-12`, `ui-rounded-lg`).
2. **L1 semantic** — `src/design-system/tokens/l1.semantic.ts` (dark + light, same keys) and `l1.typography.ts`. Purpose names: `ui-surface-0…3`, `ui-type-0…4`, `ui-edge-0…6`, `ui-rating-*`. Values reference L0.
3. **L1 component** — `src/design-system/tokens/l1.components.ts`. One token per component decision (`c-button-primary-surface`, `c-slider-track`…). Values reference L1 semantic.

A DS component reads only L1 component tokens for colour (plus spacing/radius/type helpers). A feature reads L1 semantic (or component tokens of components it composes). L0 is read directly only for decoration/status with no semantic meaning.

## Rule 4 — Storybook stays in step with components

- Every DS component has a colocated `<Name>.stories.tsx` (CSF Factories: `import preview from '../../../../.storybook/preview'`).
- **When you change a component (props, variants, states, look), update its stories in the same change** — add a story for any new variant/state, remove stories for removed ones, keep `args` valid.
- New component ⇒ new stories + DesignSystem.md entry + export from `src/design-system/index.ts`.
- Token changes ⇒ the Foundations MDX pages in `src/design-system/docs/` read the token files directly; check they still render.
- Use the Storybook MCP server (`.mcp.json` → `storybook`, served by `@storybook/addon-mcp` while `npm run storybook` runs) to look up components and props before building UI, and to verify stories after a change.
- Run `npx storybook tools test run --changed` after component changes.

## Rule 5 — Responsive by default

Every screen works from 360px phones to wide desktop. Use MUI breakpoints (`xs 0, sm 600, md 900, lg 1200, xl 1536`). Below `md`, side panels become drawers / bottom sheets; the workspace rail becomes a bottom bar on `xs`/`sm`.

## Commands

| Task | Command |
|---|---|
| App dev server | `npm run dev` (http://localhost:5180) |
| Storybook (+ MCP at /mcp) | `npm run storybook` (http://localhost:6006) |
| Type-check | `npm run typecheck` |
| Docs/stories sync check | `npm run check:sync` |
| Story tests | `npx storybook tools test run` |
| Production build | `npm run build` (→ `dist/`, deployable to Vercel or AWS Amplify) |

## Other conventions

- State: Zustand stores in `src/app/store/`. Derived state through hooks in `selectors.ts`; do not re-implement filter or rating rules in components.
- Mock data must be deterministic (use `src/app/lib/hash.ts`), never `Math.random()` at render.
- Commit only when asked.
