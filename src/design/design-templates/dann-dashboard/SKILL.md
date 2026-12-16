---
name: dann-dashboard
description: |
  Dense analytics dashboard with sidebar navigation, KPI row, chart grid, and
  data table. Built for operator workflows, not demo screenshots.
  Trigger keywords: "dashboard", "analytics", "admin panel", "metrics".
triggers:
  - "dashboard"
  - "analytics"
  - "admin panel"
  - "metrics"
od:
  mode: prototype
  platform: desktop
  scenario: application
  preview:
    type: html
    entry: index.html
  design_system:
    requires: true
    sections: [color, typography, layout, components]
  craft:
    requires: [layout-grid, typographic-rhythm, pixel-discipline, data-visualization, anti-slop-expanded]
  inputs:
    - name: product_name
      type: string
      required: true
    - name: primary_metric
      type: string
      default: "Monthly revenue"
  parameters:
    - name: sidebar_width
      type: spacing
      default: 248
      range: [220, 300]
  outputs:
    primary: index.html
---

# Dashboard

## Layout

- Fixed 248px sidebar, 56px top bar, content on an 8pt grid.
- KPI row: 4 cards max, one primary metric with a sparkline.
- Main chart spans 8 columns, secondary panel 4 columns.
- Table below the fold, sticky header, 40px rows.

## Rules

- Data density over whitespace. This is a tool, not a marketing page.
- Numbers right-aligned, tabular figures.
- One accent colour for the primary series; grey the rest.
- Every card states its time range.
- Empty, loading, and error states are part of the layout.
- No decorative illustrations.

## Anti-slop

- No gradient KPI cards.
- No 3D charts.
- No "Welcome back, Admin!" hero.
- No rounded-3xl everywhere; 10px radius max.
