---
name: responsive-design
description: Make Smartger interfaces usable and consistent across mobile, tablet, and desktop.
---

# Smartger Responsive Design

## Purpose
Implement responsive layouts for Smartger without losing access to important project facts, evidence, maps, or comparison tools.

## Requirements
- Treat 390px mobile width as a key validation target.
- Use fluid layouts and content-driven breakpoints; avoid device-specific hacks.
- Prevent horizontal overflow, clipped Mongolian text, and inaccessible controls.
- Convert wide tables into suitable mobile cards, stacked rows, or deliberate horizontal scrolling with clear affordances.
- Keep filters usable on small screens; use drawers or collapsible sections when appropriate.
- Preserve map controls, legends, and project status context on mobile.
- Ensure touch targets and spacing are comfortable.

## Workflow
1. Inspect existing responsive patterns and CSS conventions.
2. Identify the narrowest important content and longest labels.
3. Implement the smallest scoped change.
4. Test at 390px, tablet, and desktop widths where tooling permits.
5. Report any untested viewport or browser behavior honestly.

Do not claim responsive testing passed unless it was actually run.
