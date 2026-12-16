# Dark Mode

Dark mode is not an inverted light theme. It is a separate palette with its
own contrast budget.

## Tokens

```css
:root {
  color-scheme: light dark;
  --bg: #ffffff;
  --bg-subtle: #f7f7f8;
  --surface: #ffffff;
  --surface-raised: #ffffff;
  --fg: #111111;
  --fg-muted: #6b6b6b;
  --border: rgb(0 0 0 / 0.09);
  --accent: #2f6feb;
}

@media (prefers-color-scheme: dark) {
  :root {
    --bg: #0b0b0c;
    --bg-subtle: #121214;
    --surface: #161618;
    --surface-raised: #1d1d20;
    --fg: #f3f3f4;
    --fg-muted: #a1a1a6;
    --border: rgb(255 255 255 / 0.10);
    --accent: #7aa2ff;
  }
}
```

## Rules

- Never pure `#000` background or pure `#fff` text. Use `#0b0b0c` / `#f3f3f4`.
- Elevation in dark mode = lighter surface, not larger shadow.
- Desaturate brand colours by 10–15% in dark mode.
- Images: add a subtle `filter: brightness(0.9)` only if they glare.
- Borders carry more weight than shadows in dark; shadows disappear.

## Contrast

- Body text ≥ 4.5:1 against `--bg`.
- Muted text ≥ 4.5:1 for anything that must be read; 3:1 only for disabled.
- Accent on surface ≥ 3:1 for large text/icons, 4.5:1 for body.
- Never rely on colour alone for state.

## Common failures

- White cards on a black page with 1px pure-white borders.
- Saturated blue links that vibrate on dark.
- Shadows invisible in dark but still in the CSS.
- Mismatched code block themes.
- `color-scheme` missing → native controls stay light.

## Testing

Check every screen in both modes, plus `prefers-contrast: more` and forced
colours (`@media (forced-colors: active)`).
