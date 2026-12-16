# Layout & Grid

## The 8pt system

All spacing is a multiple of 4, with 8 as the default rhythm. Allowed steps:
`4 8 12 16 24 32 40 48 64 80 96 128`. Anything else is a bug unless it is a
1px border or an optical correction.

```css
:root {
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-6: 24px;
  --space-8: 32px;
  --space-12: 48px;
  --space-16: 64px;
  --space-24: 96px;
}
```

## Containers

| Token | Width | Use |
|---|---|---|
| `--content` | 65ch | Long-form text |
| `--prose` | 72ch | Articles with media |
| `--app` | 1280px | Dashboards, dense UI |
| `--wide` | 1440px | Marketing, galleries |
| `--full` | 100% | Edge-to-edge sections |

Never let text span the full width of a 1440px container. Cap it.

## Grid

- 12 columns on desktop, 8 on tablet, 4 on mobile.
- Gutter: 24px desktop, 16px tablet, 12px mobile.
- Margin: 64px desktop, 32px tablet, 20px mobile.
- Use `minmax()` and `clamp()` instead of fixed breakpoint soup.

```css
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(280px, 100%), 1fr));
  gap: var(--space-6);
}
```

## Vertical rhythm

- Section padding: 96px desktop / 64px tablet / 48px mobile.
- Heading to body: 16px. Body to body: 24px (measure-based, not fixed).
- Never stack two identical spacings around a divider; one side gets the
  larger value.

## Alignment rules

- Left-align body text. Centering is for short headlines (≤ 2 lines) and CTAs.
- Optical alignment beats mathematical alignment for icons and quotes.
- One primary axis per section. Do not center one block and left-align the
  adjacent one without a clear container boundary.

## Density

| Context | Row height | Padding |
|---|---|---|
| Marketing | 64px+ | 24–32px |
| App / dashboard | 40–48px | 12–16px |
| Data table | 36–44px | 8–12px |
| Mobile list | 56–72px | 16px |

## Anti-patterns

- Cards with 3 different corner radii in the same view.
- A 12-column grid used with arbitrary percentage widths.
- Hero sections taller than the viewport with no scroll cue.
- Mixed container widths in one page without a reason.
