# Typographic Rhythm

## Scale

Use a modular scale (1.25 major third) and cap at 6 sizes.

| Token | Size | Line height | Use |
|---|---|---|---|
| `--text-xs` | 12px | 1.5 | Labels, meta |
| `--text-sm` | 14px | 1.5 | UI, secondary |
| `--text-base` | 16px | 1.6 | Body |
| `--text-lg` | 20px | 1.5 | Lead paragraph |
| `--text-xl` | 25px | 1.3 | Section heading |
| `--text-3xl` | 40px | 1.1 | Page title |
| `--text-5xl` | 64px | 1.0 | Hero |

Mobile: multiply display sizes by 0.65, keep body at 16px.

## Measure

- 45–75 characters per line. 65ch is the default.
- Never let a paragraph run edge-to-edge in a wide container.
- Headings can be wider than body but never narrower than 20ch.

## Vertical spacing

- Heading → paragraph: 8–12px.
- Paragraph → paragraph: 1em (or `--space-4`).
- Section → section: 64–96px.
- Use `margin-block-start` only; avoid margin collapse surprises.

## Hierarchy

- One `h1` per page.
- Do not skip heading levels.
- Weight and colour can carry hierarchy; you rarely need more than 3 sizes
  in one view.

## Details

- Use `font-variant-numeric: tabular-nums` for tables and prices.
- Hyphenation: `hyphens: auto` only for justified text; never justify on the web.
- Widows and orphans: `text-wrap: pretty` where supported.
- Links: underline by default, remove only when another affordance exists.

## Anti-slop

- No all-caps body text.
- No letter-spacing on lowercase body text.
- No system-font stack mixed with a display font without a fallback plan.
- No 300-weight body text on white.
