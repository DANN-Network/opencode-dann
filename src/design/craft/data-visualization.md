# Data Visualization

## Choose the chart

| Intent | Chart |
|---|---|
| Compare categories | Horizontal bar |
| Trend over time | Line |
| Distribution | Histogram / box |
| Correlation | Scatter |
| Part of whole | Stacked bar (avoid pie > 4 slices) |
| Flow | Sankey |
| Geography | Choropleth (normalise!) |

## Axes and scales

- Bar charts start at zero. Line charts may not, but label the break.
- Never dual y-axes without a strong reason.
- Use a log scale only for orders of magnitude; label it.
- Sort categories by value unless the order is meaningful.

## Colour

- One accent for the series you care about; grey the rest.
- Sequential: one hue, light → dark. Diverging: two hues, neutral middle.
- Never red/green alone (colour blindness). Add shape or label.
- Max 6–8 colours; beyond that, group into "Other".

## Labels

- Direct labels beat legends when ≤ 4 series.
- Format numbers: `1.2k`, `$4.1M`, `12.4%`. Keep decimals consistent.
- Units in the axis title, not on every tick.

## Interaction

- Hover shows a tooltip with the exact value.
- Click filters; it does not navigate unexpectedly.
- Keyboard: arrow keys move between points; Escape closes.
- Loading: skeleton with the chart's shape, not a spinner.

## Accessibility

- Provide a table alternative (`<details>` + `<table>`).
- `role="img"` with an `aria-label` summarising the insight.
- Never encode meaning by colour alone.

## Anti-slop

- No 3D charts.
- No gradients as data.
- No animated bars that re-run on every render.
- No truncated y-axis on a bar chart.
