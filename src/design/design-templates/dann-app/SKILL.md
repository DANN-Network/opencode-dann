---
name: dann-app
description: |
  Mobile app shell — bottom tab bar, sticky header, feed cards, and a floating
  compose action. Renders as a phone frame on desktop and full-bleed on mobile.
  Trigger keywords: "mobile app", "app screen", "feed", "tab bar".
triggers: ["mobile app","app screen","feed","tab bar","ios","android"]
od:
  mode: prototype
  platform: mobile
  scenario: application
  preview: { type: html, entry: index.html }
  design_system:
    requires: true
    sections: [color, typography, layout, components]
  craft:
    requires: [layout-grid, motion-discipline, pixel-discipline, responsive-breakpoints, anti-slop-expanded]
  outputs: { primary: index.html }
---

# Mobile App Shell

## Rules

- Safe areas: `env(safe-area-inset-*)` on the header and tab bar.
- Touch targets ≥ 44px; the tab bar is 56px + safe area.
- Max 5 tabs. Active tab uses label + icon, inactive icon only is acceptable
  only if the icons are unambiguous.
- Header: 44px, title centred or left, one action on the right.
- Lists: 72px rows, 16px padding, 1px separators inset to the text.
- Pull-to-refresh, empty, loading, and error states are part of the design.
- No hamburger menu for primary navigation on mobile.
