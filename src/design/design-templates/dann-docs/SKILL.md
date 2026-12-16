---
name: dann-docs
description: |
  Documentation layout with a persistent sidebar, on-page table of contents,
  code blocks with copy buttons, and previous/next navigation.
  Trigger keywords: "docs", "documentation", "guide", "API reference".
triggers: ["docs","documentation","guide","api reference","knowledge base"]
od:
  mode: prototype
  platform: desktop
  scenario: content
  preview: { type: html, entry: index.html }
  design_system:
    requires: true
    sections: [color, typography, layout]
  craft:
    requires: [typographic-rhythm, layout-grid, accessibility-baseline, anti-slop-expanded]
  outputs: { primary: index.html }
---

# Documentation

## Layout

- Three columns: 240px nav, fluid content capped at 72ch, 220px TOC.
- Sticky header 56px; sidebar scrolls independently.
- TOC highlights the section in view; hide below 1200px.
- Code blocks: 13px mono, 1.6 line-height, copy button top-right, no horizontal
  scroll under 640px (wrap instead).

## Typography

- Body 16px/1.7. Headings 28/20/16.
- Inline code: 0.875em, subtle background, 4px radius.
- Callouts: note/info/warn/danger, left border 3px, no emoji.

## Content rules

- Every page starts with a one-sentence summary.
- Prerequisites before steps. Numbered steps for procedures.
- No "simply", "just", "obviously".
- Every code block is runnable and has a language.
