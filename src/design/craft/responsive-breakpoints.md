# Responsive Breakpoints

## Breakpoints

```css
/* Mobile first */
/* 0    – 639  : base */
@media (min-width: 640px)  { /* sm  */ }
@media (min-width: 768px)  { /* md  */ }
@media (min-width: 1024px) { /* lg  */ }
@media (min-width: 1280px) { /* xl  */ }
@media (min-width: 1536px) { /* 2xl */ }
```

Five breakpoints is enough. Add one only when a real layout breaks.

## Fluid type

```css
h1 { font-size: clamp(2rem, 1.2rem + 3.2vw, 4rem); }
p  { font-size: clamp(1rem, 0.95rem + 0.25vw, 1.125rem); }
```

## Layout patterns

- **Stack → row** at `md` for two-column content.
- **Sidebar** collapses below `lg`; use a drawer, not a squashed column.
- **Tables**: horizontal scroll with a sticky first column below `md`; never
  shrink text below 14px.
- **Nav**: hamburger below `md`, inline above. Do not hide primary actions.

## Touch targets

- Minimum 44×44px (iOS) / 48×48px (Android).
- 8px minimum gap between adjacent targets.
- Bottom-fixed primary actions on mobile; respect `env(safe-area-inset-bottom)`.

## Viewport

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
```

Never disable zoom (`user-scalable=no`).

## Testing matrix

| Width | Device |
|---|---|
| 320 | iPhone SE |
| 375 | iPhone 13 mini |
| 390 | iPhone 14 |
| 414 | iPhone Plus |
| 768 | iPad portrait |
| 1024 | iPad landscape |
| 1280 | Laptop |
| 1920 | Desktop |

Test at 200% zoom and with long translations (German, Indonesian).
