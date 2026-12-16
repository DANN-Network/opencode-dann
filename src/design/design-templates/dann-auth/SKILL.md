---
name: dann-auth
description: |
  Authentication screens — sign in, sign up, password reset, and OTP — with
  real validation states, accessible labels, and provider buttons.
  Trigger keywords: "login", "sign in", "sign up", "auth", "password reset".
triggers: ["login","sign in","sign up","auth","password reset","otp"]
od:
  mode: prototype
  platform: desktop
  scenario: application
  preview: { type: html, entry: index.html }
  design_system:
    requires: true
    sections: [color, typography, layout, components]
  craft:
    requires: [layout-grid, form-validation, microcopy, accessibility-baseline, anti-slop-expanded]
  outputs: { primary: index.html }
---

# Auth

## Rules

- Single column, 360–400px, vertically centred, max-height without scroll.
- Label above input; placeholder is an example, never the label.
- Validate on blur, not on every keystroke. Error text replaces helper text.
- Show/hide password toggle with an accessible name.
- Disabled submit until required fields are non-empty; never hide it.
- One primary action. Social providers below a divider.
- No "Remember me" pre-checked. No dark patterns in the reset flow.

## States

Default, focus, filled, error, success, disabled, loading. Design all of them.
