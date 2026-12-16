---
name: dann-commerce
description: |
  E-commerce product listing with filters, a product grid, and a cart drawer.
  Optimised for scan-and-compare behaviour on mobile and desktop.
  Trigger keywords: "shop", "store", "ecommerce", "product grid", "catalog".
triggers: ["shop","store","ecommerce","product grid","catalog","cart"]
od:
  mode: prototype
  platform: desktop
  scenario: commerce
  preview: { type: html, entry: index.html }
  design_system:
    requires: true
    sections: [color, typography, layout, components]
  craft:
    requires: [layout-grid, typographic-rhythm, pixel-discipline, responsive-breakpoints, anti-slop-expanded]
  inputs:
    - name: store_name
      type: string
      required: true
  outputs: { primary: index.html }
---

# Commerce

## Rules

- Product card: image 4:5, name (2 lines max), price, one badge max.
- Price uses tabular figures; show compare-at price struck through.
- Filters as a left rail on desktop, bottom sheet on mobile.
- Cart is a drawer; the count updates without a page reload.
- Every image has a real alt text; no placeholder grey boxes.
- Free-shipping threshold stated once, near the cart total.
- No fake countdowns, no "only 2 left" unless it is real inventory data.
