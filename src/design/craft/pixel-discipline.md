# Pixel Discipline

The difference between amateur and professional is 1–2px, applied consistently.

## Borders and dividers

- 1px everywhere. Use `rgb(0 0 0 / 0.08)` on light, `rgb(255 255 255 / 0.10)` on dark.
- Never 2px unless it is a focus ring or an active tab indicator.
- Dividers inset by the container padding, not full-bleed, unless the layout
  is a table.

## Radii

| Element | Radius |
|---|---|
| Input / button | 8px |
| Card | 12px |
| Modal / sheet | 16px |
| Pill / badge | 999px |
| Avatar | 50% |

One radius per component class. Do not mix 6/8/10 in the same view.

## Iconography

- 16/20/24px grid, 1.5px stroke at 24, 2px at 16.
- Align icons optically with the text cap height, not the line box.
- Icon + label gap: 8px. Icon-only buttons: 40×40 minimum touch target.

## Shadows

```css
--shadow-sm: 0 1px 2px rgb(0 0 0 / 0.06);
--shadow-md: 0 4px 12px rgb(0 0 0 / 0.08);
--shadow-lg: 0 12px 32px rgb(0 0 0 / 0.12);
```

No coloured glows, no 0 0 40px purple halos.

## Focus

```css
:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
  border-radius: inherit;
}
```

Never `outline: none` without a replacement.

## Optical corrections

- Buttons with all-caps: add 0.02em letter-spacing.
- Icons next to text: shift down 1px on 16px icons.
- Centered text in a circle: shift up 1px.
- Tables: right-align numbers, use tabular figures.

## Anti-slop checks

- No 1px border plus shadow plus gradient on the same card.
- No mixed icon styles (outline + filled) in one nav.
- No text smaller than 12px.
- No line-height below 1.4 for body copy.
