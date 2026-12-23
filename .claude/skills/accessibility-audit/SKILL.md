---
name: accessibility-audit
description: Audit and improve Smartger accessibility, semantics, keyboard support, and readable contrast.
---

# Smartger Accessibility Audit

## Purpose
Improve access for users with varied abilities, devices, and input methods.

## Checklist
- Semantic landmarks, headings, buttons, links, labels, and form descriptions.
- Full keyboard navigation with visible focus and logical tab order.
- Dialog focus entry, containment, Escape behavior, and focus return.
- Sufficient text and UI contrast; do not rely on color alone.
- Accessible names for icon-only controls.
- Form errors associated with fields and explained in text.
- Status changes and async feedback announced appropriately.
- Tables have meaningful headers; charts have text summaries or data alternatives.
- Respect reduced-motion preferences.
- Images have useful alt text; decorative images are ignored by assistive technology.

## Workflow
Inspect first, report severity and affected locations, then implement only the approved scope. Do not claim WCAG conformance from an informal review; state the checks performed and remaining limitations.
