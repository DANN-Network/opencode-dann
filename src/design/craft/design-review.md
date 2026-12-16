# Design Review Checklist

Run this before delivering any UI. Every item is pass/fail.

## Hierarchy

- [ ] One clear primary action per screen.
- [ ] Heading levels are semantic and sequential.
- [ ] The most important content is above the fold at 1440×900 and 390×844.
- [ ] No more than 3 font sizes in a single view.

## Layout

- [ ] Spacing follows the 4/8pt scale.
- [ ] Containers cap text at 65–75ch.
- [ ] No horizontal scroll at 320px.
- [ ] Alignment is consistent within a section.

## Colour

- [ ] Body text ≥ 4.5:1 contrast.
- [ ] Accent used for one purpose, not decoration.
- [ ] Dark mode has no pure black/white.
- [ ] States (hover, focus, active, disabled) are all defined.

## Type

- [ ] Line height 1.5–1.65 for body.
- [ ] No all-caps body text.
- [ ] Numbers in tables use tabular figures.
- [ ] Long words and URLs wrap.

## Motion

- [ ] Transitions ≤ 250ms for UI.
- [ ] `prefers-reduced-motion` respected.
- [ ] No animation on page load that blocks reading.

## Content

- [ ] Real copy, no lorem ipsum.
- [ ] Buttons are verb + object.
- [ ] Errors say what to do next.
- [ ] Empty states have an action.

## Accessibility

- [ ] Keyboard reachable; visible focus.
- [ ] Images have alt text; decorative images are `alt=""`.
- [ ] Form inputs have labels.
- [ ] Touch targets ≥ 44px.
- [ ] Zoom to 200% does not break layout.

## Performance

- [ ] Images are sized and lazy-loaded.
- [ ] Fonts are subset and `font-display: swap`.
- [ ] No layout shift above 0.1 CLS.

## Anti-slop

- [ ] No default Tailwind indigo.
- [ ] No purple→blue gradient hero.
- [ ] No emoji as icons.
- [ ] No glassmorphism on everything.
- [ ] No 3 identical feature cards with generic icons.
- [ ] No "Empower your workflow" copy.
