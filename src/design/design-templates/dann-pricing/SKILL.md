---
name: dann-pricing
description: |
  Pricing page with three tiers, monthly/annual toggle, feature comparison,
  and an FAQ. Conversion-focused without dark patterns.
  Trigger keywords: "pricing", "plans", "subscription page".
triggers:
  - "pricing"
  - "plans"
  - "subscription"
od:
  mode: prototype
  platform: desktop
  scenario: marketing
  preview:
    type: html
    entry: index.html
  design_system:
    requires: true
    sections: [color, typography, layout, components]
  craft:
    requires: [layout-grid, typographic-rhythm, microcopy, anti-slop-expanded]
  inputs:
    - name: product_name
      type: string
      required: true
    - name: currency
      type: string
      default: "$"
  outputs:
    primary: index.html
---

# Pricing

## Rules

- Three tiers. The middle one is recommended, marked by scale and a label,
  not by a rainbow gradient.
- Show the annual discount as an explicit number ("Save 20%").
- Feature lists align; the same row exists in every card even if empty.
- Every limitation is stated, not hidden in the FAQ.
- One CTA per card, identical wording pattern.
- No countdown timers, no fake scarcity, no pre-checked add-ons.

## Layout

- Card width 320–360px, gap 24px, equal height.
- Price: 48px, tabular figures, billing period in 14px muted.
- Feature rows: 32px, check icon 16px, left-aligned.
- Comparison table below, sticky header, grouped by category.
