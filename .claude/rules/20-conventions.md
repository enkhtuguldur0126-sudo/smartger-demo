# Code conventions (always applies)

- User-visible text goes in `src/i18n/{mn,en,zh}.json`, never hard-coded. Add mn and en together; zh may stay empty.
- Display data goes in `src/data/*.json` (fictional) or the database, never hard-coded in components.
- Colours only through CSS variables in `src/styles/theme.css`. Text contrast ≥ 4.5:1.
- Every figure shows a source and date; missing data shows an explicit "not found" state, never blank (`missing()` / `valueOf()` in `src/lib/data.js`).
- Mobile-first. Check layouts at phone width.
- Match the existing style: functional React components, ES modules, small files, plain JS (no TypeScript yet).
- Code comments may be Mongolian (existing style) or English; identifiers are English.
- No new library without a "why + is it free" note to the owner.
