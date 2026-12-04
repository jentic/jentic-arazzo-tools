# Theming @jentic/arazzo-ui

## Table of Contents

- [How theming works](#how-theming-works)
- [Color token reference](#color-token-reference)
  - [Surfaces and borders](#surfaces-and-borders)
  - [Text](#text)
  - [Brand and interaction](#brand-and-interaction)
  - [Status](#status)
  - [Accents](#accents)
  - [HTTP method badges](#http-method-badges)
  - [Validation highlight](#validation-highlight)
  - [Shadows, glows, and overlays](#shadows-glows-and-overlays)
- [Typography](#typography)
  - [Loading the fonts](#loading-the-fonts)
- [Components by view](#components-by-view)
  - [Docs view](#docs-view)
  - [Diagram view](#diagram-view)
- [Shared chrome](#shared-chrome)
- [Literal colors that bypass tokens](#literal-colors-that-bypass-tokens)
  - [Recoloring diagram arrows and the grid](#recoloring-diagram-arrows-and-the-grid)
- [Gaps and hardcoded values](#gaps-and-hardcoded-values)

This guide lists every color CSS custom property (`--arazzo-*`) the viewer uses, and which UI components each one affects, split into the **docs view** and the **diagram view**.

## How theming works

- All colors are defined once in [`src/styles/palette.ts`](../src/styles/palette.ts) (`themeTokens`), built from the literal `palette` object.
- `injectTheme()` in [`src/styles/theme.ts`](../src/styles/theme.ts) writes those tokens as CSS custom properties on `.arazzo-ui` / `.arazzo-ui-standalone`. The selector has zero specificity, so a host app can re-theme by overriding a token on either class (or on any ancestor element).
- Components read tokens with `var(--arazzo-…)`. Overriding a token changes every component that uses it.
- A few colors bypass CSS variables entirely. They come from `palette.*` as literal hex values and cannot be re-themed by overriding tokens. See [Literal colors that bypass tokens](#literal-colors-that-bypass-tokens).

Example:

```css
.arazzo-ui,
.arazzo-ui-standalone {
  --arazzo-primary: #1d4ed8;
  --arazzo-primary-hover: #1e40af;
  --arazzo-border: #cbd5e1;
}
```

## Color Token reference

Default values are the light theme from `palette.ts`. Values written as `rgb(… / a)` are translucent versions of a base color.

### Surfaces and borders

| Token | Default | Purpose |
| --- | --- | --- |
| `--arazzo-bg` | `var(--arazzo-primary-950)` = `#fbfaf9` | Page background |
| `--arazzo-bg-secondary` | `var(--arazzo-primary-850)` = `#eff5f2` | Secondary surfaces: headers, tab bars, code and badge backgrounds |
| `--arazzo-card` | `var(--arazzo-primary-900)` = `#ffffff` | Cards, nodes, dialogs, input backgrounds |
| `--arazzo-card-selected` | `var(--arazzo-primary-50)` = `#f0fff9` | Background of a selected card or node |
| `--arazzo-border` | `#d9e3de` | Default borders and dividers |
| `--arazzo-border-hover` | `#7ab8a1` | Border on hover |
| `--arazzo-input-border` | `#7a8a84` | Text input borders (3.6:1 contrast) |
| `--arazzo-overlay` | `rgb(21 40 34 / 0.45)` | Modal backdrop |

### Text

| Token | Default | Purpose |
| --- | --- | --- |
| `--arazzo-fg` | `#152822` | Primary text and headings |
| `--arazzo-fg-lighter` | `#495a54` | Body and secondary text, inherited root text color |
| `--arazzo-muted-fg` | `#5a6b65` | Captions, labels, metadata |
| `--arazzo-subtle-fg` | `#8a9792` | Lines, dividers, icons. Not for text (3:1 contrast) |
| `--arazzo-expression-fg` | `#305256` | Runtime expressions such as `$inputs` and `$response.body` |
| `--arazzo-on-accent` | `#ffffff` | Text drawn on a solid accent fill |
| `--arazzo-on-accent-divider` | `rgb(255 255 255 / 0.3)` | Divider on a solid accent fill |

### Brand and interaction

| Token | Default | Purpose |
| --- | --- | --- |
| `--arazzo-primary` | `#0b7a51` | Links, active tab, selected segment, method/reference highlights, icons |
| `--arazzo-primary-hover` | `#085e3e` | Hover state of primary links |
| `--arazzo-primary-fg` | `var(--arazzo-on-accent)` = `#ffffff` | Text on a primary fill |
| `--arazzo-primary-bg` | `rgb(12 141 94 / 0.08)` | Tinted primary background (drop zones, active tab backgrounds) |
| `--arazzo-ring` | `var(--arazzo-primary-300)` = `#0c8d5e` | Focus ring and node/edge highlight outline |
| `--arazzo-ring-glow` | `rgb(12 141 94 / 0.25)` | Soft glow around focused elements |
| `--arazzo-selected-bg` | `var(--arazzo-primary-100)` = `#ddf8ed` | Background of a selected step or workflow node |
| `--arazzo-selected-border` | `var(--arazzo-primary-700)` = `#bfe3d6` | Border of a selected step or workflow node |

### Status

| Token | Default | Purpose |
| --- | --- | --- |
| `--arazzo-success` | `var(--arazzo-primary-500)` = `#06744c` | Success text, icons, and edges |
| `--arazzo-success-hover` | `var(--arazzo-accent-green)` = `#0c8d5e` | Hover of success edges |
| `--arazzo-success-bg` | `rgb(12 141 94 / 0.08)` | Success badge background |
| `--arazzo-success-border` | `rgb(12 141 94 / 0.3)` | Success badge border |
| `--arazzo-warning` | `#8e5a0b` | Warning text and retry edges |
| `--arazzo-warning-hover` | `var(--arazzo-accent-orange)` = `#d48611` | Hover of retry/warning edges |
| `--arazzo-warning-bg` | `rgb(212 134 17 / 0.08)` | Warning badge background |
| `--arazzo-warning-border` | `rgb(212 134 17 / 0.3)` | Warning badge border |
| `--arazzo-danger` | `#c32230` | Error text and failure edges |
| `--arazzo-danger-hover` | `var(--arazzo-accent-pink)` = `#c62a37` | Hover of failure edges |
| `--arazzo-danger-bg` | `rgb(195 34 48 / 0.06)` | Error panel and badge background |
| `--arazzo-danger-border` | `rgb(195 34 48 / 0.3)` | Error panel and badge border |
| `--arazzo-info` | `var(--arazzo-accent-blue)` = `#206bb6` | Info text and external workflow nodes |
| `--arazzo-info-bg` | `rgb(32 107 182 / 0.08)` | Info background |
| `--arazzo-info-border` | `rgb(32 107 182 / 0.3)` | Info border |

### Accents

| Token | Default | Purpose |
| --- | --- | --- |
| `--arazzo-accent-orange` | `#d48611` | Alias source for `--arazzo-warning-hover` |
| `--arazzo-accent-green` | `#0c8d5e` | Alias source for `--arazzo-success-hover` |
| `--arazzo-accent-pink` | `#c62a37` | Alias source for `--arazzo-danger-hover` |
| `--arazzo-accent-blue` | `#206bb6` | Alias source for `--arazzo-info` |

The `--arazzo-primary-{50…950}` scale is only used to derive the tokens above. Override the semantic tokens rather than the scale.

### HTTP method badges

Each badge has its own foreground and background token, so a badge can be re-themed without touching the status colors. The foreground of GET and POST aliases `--arazzo-info` and `--arazzo-success`; override the badge token to detach it.

| Token | Default | Purpose |
| --- | --- | --- |
| `--arazzo-badge-get-fg` / `-bg` | `var(--arazzo-info)` / `rgb(32 107 182 / 0.08)` | GET |
| `--arazzo-badge-post-fg` / `-bg` | `var(--arazzo-success)` / `rgb(12 141 94 / 0.08)` | POST |
| `--arazzo-badge-put-fg` / `-bg` | `#8e5a0b` / `rgb(212 134 17 / 0.08)` | PUT |
| `--arazzo-badge-patch-fg` / `-bg` | `#b3450f` / `rgb(179 69 15 / 0.08)` | PATCH |
| `--arazzo-badge-delete-fg` / `-bg` | `#c32230` / `rgb(195 34 48 / 0.06)` | DELETE |
| `--arazzo-badge-other-fg` / `-bg` | `var(--arazzo-fg-lighter)` / `var(--arazzo-bg-secondary)` | Any other method (HEAD, OPTIONS, ...) |

### Validation highlight

Colors for the location highlight shown in the docs view when a diagnostic is picked in the Validation section.

| Token | Default | Purpose |
| --- | --- | --- |
| `--arazzo-highlight-info-bg` / `-ring` | `#dbeafe` / `#60a5fa` | Info (and the default when no severity is set) |
| `--arazzo-highlight-error-bg` / `-ring` | `#fee2e2` / `#f87171` | Error |
| `--arazzo-highlight-warning-bg` / `-ring` | `#fef3c7` / `#f59e0b` | Warning |

### Shadows, glows and overlays

These are not plain colors, but they embed one, so they re-theme with the same tokens.

| Token | Default | Purpose |
| --- | --- | --- |
| `--arazzo-shadow` | `0 1px 2px 0 rgb(21 40 34 / 0.06)` | Small elevation, e.g. the URL input and the docs view |
| `--arazzo-shadow-pop` | layered `rgb(21 40 34 / …)` | Popovers and the diagram navigation help |
| `--arazzo-shadow-node` | `0 2px 8px rgb(0 0 0 / 0.1)` | Resting node shadow |
| `--arazzo-shadow-node-strong` | `0 2px 8px rgb(0 0 0 / 0.15)` | Selected or start/end node shadow |
| `--arazzo-shadow-label` | `0 2px 8px rgb(0 0 0 / 0.2)` | Edge labels |
| `--arazzo-shadow-dialog` | `0 20px 50px rgb(0 0 0 / 0.3)` | Request body dialog |
| `--arazzo-glow-success` | `0 8px 24px rgb(12 141 94 / 0.3)` | Start node glow |
| `--arazzo-glow-warning` | `0 8px 24px rgb(212 134 17 / 0.2)` | Workflow reference node glow |
| `--arazzo-glow-neutral` | `0 8px 24px rgb(0 0 0 / 0.3)` | End node glow |

`--arazzo-tab-max-width` is a layout token, not a color, and is set in `styles/index.css`. The font tokens are covered in [Typography](#typography).

## Typography

The viewer has three font-family tokens. They are defined in [`src/styles/index.css`](../src/styles/index.css) on both `.arazzo-ui` and `.arazzo-ui-standalone`, so overriding them on either class works.

| Token | Default | Used for |
| --- | --- | --- |
| `--arazzo-font-sans` | `'Nunito Sans', sans-serif` | Body text (the `.arazzo-ui` base rule), workflow tabs, and the URL input in the standalone header |
| `--arazzo-font-heading` | `'Sora', sans-serif` | Headings `h1`–`h6`, buttons, the docs view headings, and the standalone header title |
| `--arazzo-font-mono` | `'Geist Mono', ui-monospace, monospace` | Code, `pre`, `kbd` and `samp`, timeline operation labels, docs code blocks, the start node's expression text, and the request body dialog |

Example override:

```css
.arazzo-ui,
.arazzo-ui-standalone {
  --arazzo-font-sans: 'Inter', sans-serif;
  --arazzo-font-heading: 'Inter', sans-serif;
}
```

### Loading the fonts

The viewer's CSS does not load fonts. The built `dist/arazzo-ui.css` and the UMD bundles contain no `@import` or `@font-face`, and only reference font names. A host page that embeds the viewer must load each font it uses. Without that, the browser falls back to the generic family in each stack.

The repository's own pages load the brand fonts from Google Fonts with this `<link>` ([`public/index.html`](../public/index.html)):

```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link
  href="https://fonts.googleapis.com/css2?family=Nunito+Sans:wght@400;600;700;800&family=Sora:wght@400;500;600;700&family=Geist+Mono:wght@400;500;700&display=swap"
  rel="stylesheet"
/>
```

Equivalent `@import` in the host's own stylesheet:

```css
@import url('https://fonts.googleapis.com/css2?family=Nunito+Sans:wght@400;600;700;800&family=Sora:wght@400;500;600;700&family=Geist+Mono:wght@400;500;700&display=swap');
```

Notes:

- If you override a token with a different font (such as the `Inter` example above), load that font too. The viewer does not load it for you.
- The URL above requests Nunito Sans 400–800, Sora 400–700, and Geist Mono 400–700. Weights outside those are not loaded, so the browser synthesizes or substitutes them.
- Self-hosted fonts work the same way: declare them with `@font-face` in the host stylesheet, using the family names from the tokens.

### Not themable

- **Font sizes and weights** are hardcoded in the CSS and components (for example `14px` on the root). There is no size token.
- **Mermaid font family** is hardcoded to `'Nunito Sans'` in the docs view theme (`components/DocsView.tsx`). Overriding `--arazzo-font-sans` does not change it, and that font must still be loaded.

Changes to font sizes, weights, and the Mermaid font family require direct source edits in `ArazzoUI.tsx` and `components/DocsView.tsx`.

## Components by view

The split follows the source tree. Components in the **shared** table appear in both views or in the chrome around them.

### Docs view

Files: `components/DocsView.tsx`, `utils/documentation/*` (markdown and Mermaid generation), and the `.arazzo-docs-prose` rules in `styles/index.css`.

| Component / area | Tokens used |
| --- | --- |
| Document prose (`.arazzo-docs-prose` headings, paragraphs, links, blockquotes, `hr`, `pre`) | `--arazzo-fg`, `--arazzo-primary`, `--arazzo-primary-hover`, `--arazzo-muted-fg`, `--arazzo-border`, `--arazzo-bg`, `--arazzo-fg-lighter` |
| Section headings, cards, and metadata rows in `DocsView.tsx` | `--arazzo-fg`, `--arazzo-fg-lighter`, `--arazzo-muted-fg`, `--arazzo-border`, `--arazzo-border-hover`, `--arazzo-card`, `--arazzo-bg-secondary`, `--arazzo-shadow`, `--arazzo-font-heading`, `--arazzo-font-mono` |
| Operation method badges (GET / POST / PUT / PATCH / DELETE) in docs, via `utils/operationMethods.ts` | `--arazzo-badge-{get,post,put,patch,delete,other}-{fg,bg}` |
| Validation messages and badges (errors, warnings, info) | `--arazzo-danger`, `--arazzo-danger-bg`, `--arazzo-danger-border`, `--arazzo-warning`, `--arazzo-warning-bg`, `--arazzo-warning-border`, `--arazzo-success`, `--arazzo-success-bg`, `--arazzo-success-border`, `--arazzo-info`, `--arazzo-info-bg`, `--arazzo-info-border` |
| Input/expression values (`$inputs`, `$response.body`) | `--arazzo-expression-fg` |
| Step and workflow references, links inside generated markdown (`markdownFormatter.ts`) | `--arazzo-primary`, `--arazzo-fg` |
| Source-type icons (OpenAPI / Arazzo) in docs, via `utils/sourceIcon.ts` | `--arazzo-primary` |
| Subtle dividers and icons | `--arazzo-subtle-fg` |
| Glow on a highlighted item | `--arazzo-ring-glow` |
| Validation location highlight (`[data-highlight-severity]`) | `--arazzo-highlight-{info,error,warning}-{bg,ring}` |
| Mermaid sequence and flowchart diagrams rendered inside docs | Literal `palette.*` values (see [Literal colors](#literal-colors-that-bypass-tokens)) |
| Error boundary for the docs view | `--arazzo-danger`, `--arazzo-danger-bg`, `--arazzo-danger-border` |
| Text on solid accent fills in docs | `--arazzo-on-accent` |

### Diagram view

Files: `components/DiagramView.tsx`, `components/WorkflowTabs.*`, `components/DiagramNavigationHelp.*`, `components/RequestBodyDialog.tsx`, `nodes/*`, `edges/*`, and the React Flow rules in `styles/index.css`.

| Component / area | Tokens used |
| --- | --- |
| Step node (`nodes/StepNode.tsx`) | `--arazzo-card`, `--arazzo-card-selected`, `--arazzo-border`, `--arazzo-border-hover`, `--arazzo-bg-secondary`, `--arazzo-primary`, `--arazzo-fg`, `--arazzo-fg-lighter`, `--arazzo-muted-fg`, `--arazzo-on-accent`, `--arazzo-selected-bg`, `--arazzo-selected-border`, `--arazzo-ring`, `--arazzo-ring-glow`, `--arazzo-shadow-node`, `--arazzo-expression-fg`, `--arazzo-success(-bg/-border)`, `--arazzo-warning(-bg)`, `--arazzo-danger(-bg/-border)` |
| Step node operation badge (via `operationMethods.ts`) | Same as docs badges: `--arazzo-badge-*` |
| Step node source icon (via `sourceIcon.ts`) | `--arazzo-primary` |
| Start node (`nodes/StartNode.tsx`) | `--arazzo-success`, `--arazzo-on-accent`, `--arazzo-on-accent-divider`, `--arazzo-ring`, `--arazzo-ring-glow`, `--arazzo-glow-success`, `--arazzo-shadow-node-strong`, `--arazzo-font-mono` |
| End node (`nodes/EndNode.tsx`) | `--arazzo-bg-secondary`, `--arazzo-border`, `--arazzo-border-hover`, `--arazzo-fg`, `--arazzo-fg-lighter`, `--arazzo-ring`, `--arazzo-ring-glow`, `--arazzo-glow-neutral`, `--arazzo-shadow-node-strong` |
| Workflow node (`nodes/WorkflowNode.tsx`) | `--arazzo-card`, `--arazzo-card-selected`, `--arazzo-bg-secondary`, `--arazzo-border`, `--arazzo-fg`, `--arazzo-muted-fg`, `--arazzo-info(-bg)`, `--arazzo-selected-bg`, `--arazzo-selected-border`, `--arazzo-ring`, `--arazzo-ring-glow`, `--arazzo-shadow-node` |
| Workflow reference node (`nodes/WorkflowRefNode.tsx`) | `--arazzo-card`, `--arazzo-bg-secondary`, `--arazzo-border(-hover)`, `--arazzo-fg(-lighter)`, `--arazzo-muted-fg`, `--arazzo-primary`, `--arazzo-on-accent`, `--arazzo-expression-fg`, `--arazzo-success(-bg/-border)`, `--arazzo-warning(-bg/-border)`, `--arazzo-danger(-bg/-border)`, `--arazzo-glow-warning`, `--arazzo-ring(-glow)`, `--arazzo-shadow-node` |
| External workflow node (`nodes/ExternalWorkflowNode.tsx`) | `--arazzo-card`, `--arazzo-card-selected`, `--arazzo-bg-secondary`, `--arazzo-border(-hover)`, `--arazzo-fg`, `--arazzo-muted-fg`, `--arazzo-info(-bg)`, `--arazzo-selected-bg`, `--arazzo-selected-border`, `--arazzo-ring(-glow)`, `--arazzo-shadow-node` |
| Success edges (`edges/SuccessEdge.tsx`, `BundledSuccessEdge.tsx`) | `--arazzo-success`, `--arazzo-success-hover`, `--arazzo-on-accent`, `--arazzo-ring`, `--arazzo-shadow-label` |
| Failure edges (`edges/FailureEdge.tsx`, `BundledFailureEdge.tsx`) | `--arazzo-danger`, `--arazzo-danger-hover`, `--arazzo-warning`, `--arazzo-warning-hover`, `--arazzo-on-accent`, `--arazzo-ring`, `--arazzo-shadow-label` |
| Retry edges (`edges/RetryEdge.tsx`, `BundledRetryEdge.tsx`) | `--arazzo-warning`, `--arazzo-warning-hover`, `--arazzo-on-accent`, `--arazzo-ring`, `--arazzo-shadow-label` |
| Sequential edges (`edges/SequentialEdge.tsx`) | `--arazzo-muted-fg`, `--arazzo-fg-lighter`, `--arazzo-ring` |
| Edge arrowhead colors (`utils/conversion/arazzoToFlow.ts`) | Literal `palette.*` values (see [Literal colors](#literal-colors-that-bypass-tokens)) |
| Dashed lines to external references (`utils/conversion/documentToFlow.ts`) | `--arazzo-subtle-fg` |
| Diagram background grid (`DiagramView.tsx`) | Literal `palette.border` |
| Workflow tabs (`components/WorkflowTabs.tsx`, `.css`) | `--arazzo-bg-secondary`, `--arazzo-border`, `--arazzo-card`, `--arazzo-fg`, `--arazzo-fg-lighter`, `--arazzo-muted-fg`, `--arazzo-primary`, `--arazzo-primary-bg`, `--arazzo-font-sans`, `--arazzo-tab-max-width` |
| Navigation help dialog (`DiagramNavigationHelp.css`) | `--arazzo-card`, `--arazzo-bg-secondary`, `--arazzo-border`, `--arazzo-fg`, `--arazzo-overlay`, `--arazzo-shadow-pop` |
| Request body dialog, opened from a step node (`RequestBodyDialog.tsx`) | `--arazzo-card`, `--arazzo-bg`, `--arazzo-bg-secondary`, `--arazzo-border`, `--arazzo-fg`, `--arazzo-fg-lighter`, `--arazzo-muted-fg`, `--arazzo-primary`, `--arazzo-overlay`, `--arazzo-shadow-dialog`, `--arazzo-font-mono` |
| React Flow controls, attribution, and node/edge base rules (`styles/index.css`) | `--arazzo-card`, `--arazzo-border`, `--arazzo-bg`, `--arazzo-bg-secondary`, `--arazzo-fg-lighter`, `--arazzo-muted-fg`, `--arazzo-shadow` |
| Diagram error boundary | `--arazzo-danger`, `--arazzo-danger-bg`, `--arazzo-danger-border` |

## Shared chrome

These affect the viewer as a whole, outside either view.

| Component | Tokens used |
| --- | --- |
| Standalone header (`ArazzoUIStandalone.tsx`): bar, URL input, logo | `--arazzo-border`, `--arazzo-card`, `--arazzo-fg`, `--arazzo-primary`, `--arazzo-on-accent`, `--arazzo-bg-secondary`, `--arazzo-primary-bg`, `--arazzo-bg`, `--arazzo-font-heading`, `--arazzo-input-border` (URL field border, via `index.css`) |
| View mode toggle: Docs / Diagram (`components/ViewModeControl.tsx`) | `--arazzo-bg-secondary`, `--arazzo-border`, `--arazzo-fg-lighter`, `--arazzo-primary`, `--arazzo-primary-fg` |
| Loading and empty-state message (`ArazzoUI.tsx`) | `--arazzo-muted-fg` |
| Top-level error panel (`ArazzoUI.tsx`) | `--arazzo-danger`, `--arazzo-danger-bg`, `--arazzo-danger-border` |
| Root background and text (`.arazzo-ui`, `.arazzo-ui-standalone` in `index.css`) | `--arazzo-bg`, `--arazzo-fg-lighter` |

## Literal colors that bypass tokens

Some colors come from `palette.*` as hex strings, not from CSS variables. Overriding `--arazzo-*` tokens does **not** change these. Change `src/styles/palette.ts` instead.

| Where | What it colors |
| --- | --- |
| `utils/conversion/arazzoToFlow.ts` | Edge arrowhead colors (`fgLighter`, `success`, `danger`, `warning`). Edge strokes use tokens instead. |
| `components/DiagramView.tsx` | Background grid (`border`) |
| `components/DocsView.tsx` | Mermaid theme variables for the sequence and flowchart diagrams (`card`, `fg`, `primary`, `bgSecondary`, `subtleFg`, `fgLighter`, `borderHover`, `onAccent`, and others) |
| `utils/documentation/mermaidFlowchartGenerator.ts` | Per-node Mermaid `style` directives (`card`, `primary`, `fg`, `warning`, `danger`, `bgSecondary`, `borderHover`, `onAccent`) |

Mermaid and React Flow arrow markers need concrete colors (SVG marker IDs and Mermaid theme inputs cannot read CSS variables), which is why these use `palette` directly.

### Recoloring diagram arrows and the grid

- **Edge strokes** are set from tokens such as `--arazzo-success-hover` and `--arazzo-danger-hover`, so overriding those tokens recolors them. No extra CSS is needed.
- **Arrowheads** get literal colors from `palette.*`, which React Flow writes inline on each arrowhead. Token overrides do not reach them, and a stylesheet rule needs `!important` to beat the inline style.
- **The background grid** uses a literal color from `palette.border`, written as an SVG `fill` attribute. A normal rule overrides it, so `!important` is not needed. Overriding `--arazzo-border` does not change the grid.

```css
/* arrowheads: inline styles, so !important is required */
.arazzo-ui .react-flow__arrowhead polyline,
.arazzo-ui .react-flow__arrowhead path {
  fill: var(--sample-blue) !important;
  stroke: var(--sample-blue) !important;
}

/* background grid: attribute only, a plain rule is enough */
.arazzo-ui .react-flow__background circle {
  fill: var(--sample-grid);
}
```

To force every edge to one color, you can also override the stroke of the main edge path. This removes the success, failure, retry and sequential color coding. Edge labels are separate elements and keep their own colors.

```css
/* optional: one color for all edges, losing the semantic coding */
.arazzo-ui .react-flow__edge path[marker-end] {
  stroke: var(--sample-blue) !important;
}
```

## Gaps and hardcoded values

- **Alias tokens**: `--arazzo-success-hover`, `--arazzo-warning-hover`, `--arazzo-danger-hover`, and `--arazzo-info` default to accent tokens, so overriding an accent token changes the status it aliases.
- **Dark themes**: the default palette is light only. Overriding tokens is the only supported path; there is no dark variant in `palette.ts`.
