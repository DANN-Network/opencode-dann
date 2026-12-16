# Motion Discipline

Motion communicates hierarchy, causality, and state. If it does none of those,
delete it.

## Duration

| Interaction | Duration | Easing |
|---|---|---|
| Hover / focus | 100–150ms | ease-out |
| Button press | 80–120ms | ease-out |
| Dropdown / popover | 150–200ms | cubic-bezier(0.2, 0, 0, 1) |
| Modal | 200–250ms | cubic-bezier(0.2, 0, 0, 1) |
| Page transition | 250–350ms | cubic-bezier(0.4, 0, 0.2, 1) |
| Layout shift | 250–400ms | spring, low bounce |

Never exceed 400ms for UI. Anything above 500ms feels broken.

## Easing tokens

```css
:root {
  --ease-out: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);
  --ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);
}
```

Use `linear` only for progress bars and spinners.

## What to animate

- Opacity and transform. Never `width`, `height`, `top`, `left`.
- `clip-path` for reveals, `scale` for emphasis, `translate` for direction.
- Stagger lists by 30–50ms, cap the total at 400ms.

## Reduced motion

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

## Anti-slop motion

- No parallax on text.
- No autoplay video with sound.
- No "fade in everything on scroll" for every section.
- No bouncing arrows or pulsing CTAs.
- No skeleton shimmer on content that loads instantly.

## Performance

- Animate only compositor-friendly properties.
- `will-change` on at most one element at a time.
- Test at 4x CPU throttle; if it drops frames, simplify.
