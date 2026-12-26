---
name: OmniForge Interface Style
description: Use when building or changing OmniForge's Electron UI, adding a view, panel, control, icon, or copy so it matches the pen-and-ink paper theme shared with Inkwell and the renderer's vanilla-JS conventions.
---

# OmniForge interface style

OmniForge is a local-first file and media workbench. It shares its look with
the Inkwell app: pen and ink on cream paper. Surfaces are sheets with
hand-drawn outlines, type is set like a printed notebook, and colour is used the
way coloured ink would be. It is not a marketing site and not a dashboard full
of chrome.

Read `AGENTS.md`, then `src/renderer/index.html`, `src/renderer/styles.css`, and
the nearest existing view in `src/renderer/app.js` before editing.

## Design language

- Every colour comes from a CSS custom property; never introduce a raw hex or
  `rgba()` value when a token fits.
- Outlined surfaces (panels, cards, dialogs, buttons, drop zones, job cards)
  keep a 1.5px transparent border and draw their edge on `::before` through
  `filter: url(#ink-rough)`. Set `--edge`, `--edge-w`, or `--edge-style` to
  change the line; never put the filter on an element that holds text. To give
  a new surface an outline, add its selector to the shared outline lists in the
  ink layer of `styles.css`. Elements with `overflow: hidden` need
  `::before { inset: 0 }`. Do not add `position: relative` to a surface that is
  already `position: fixed`.
- The SVG filters (`ink-rough`, `ink-rough-2`, `ink-wash`, `ink-fine`,
  `ink-blot`) live at the top of `index.html`. Hand-ruled lines, the pen
  stroke, tick, flourish, grain, and wash art live in `src/renderer/ink/`.
- Type: `var(--display)` (EB Garamond) for page titles, panel and section
  headings, tool-card titles, and the wordmark; `var(--font)` (Newsreader) for
  body text and controls; `var(--mono)` (Courier Prime) for paths, hashes,
  timings, and kbd hints; `var(--hand)` (Caveat) only for a rare margin note.
  Helper text and field labels are italic. The fonts are vendored in
  `src/renderer/fonts/` with their OFL licences; never load fonts from a CDN.
- Minimum text size is 10.5px; body text is 14px. Do not add smaller sizes.
- Fields are written lines (`ink/rule.svg` underneath, `rule-bold.svg` on
  focus), not boxes. The open sidebar page is underlined with the pen stroke.
- Every choice is a drop-down: `<select class="select">` for one option,
  `tickDropdown()` when several can be ticked. Do not add radio buttons,
  segmented switches, chips, or option cards. A lone on/off setting is a
  `.check-pill`.
- Primary actions are a full ink wash (`.primary-button`); secondary actions
  are an ink outline that washes in from the left on hover.
- Status pills and small badges are rubber stamps: Courier Prime capitals in a
  double ink frame, slightly crooked. Set `--kc` for the stamp colour.
- Ruled lines (`--rule`) and the red double margin (`--margin-rule`) belong to
  the sidebar edge, the Overview card, ledgers, and transcripts.
- Corners come from `--wob`, `--wob-btn`, `--wob-sm`, and `--blot` (the
  `--radius-*` tokens alias them) so no two corners match.
- Motion is small: pen strokes drawing in, washes flooding in. No entrance
  animations. Honor `prefers-reduced-motion`.
- The top bar is a solid `--chrome` strip. Keep it equal to the
  `titleBarOverlay` colour in `src/main/index.js`.

## Tokens

```css
--bg #efe7d4         --bg-soft #e9e0cb    --chrome #ebe2cd     --panel #faf5ea
--panel-raised #fdf9f0                    --paper-on-ink #fdf9f0
--wash (hover tint)  --line / --line-strong (pencil hairlines)
--pencil             --ink #1d1a16        --ink-line (default pen outline)
--rule (blue ruled line)  --margin-rule (red margin)  --highlight (yellow marker)
--text #1d1a16       --text-soft #3b342b  --muted #6b6152      --muted-2 #7c715f  --faint #998e7a
--lime / --lime-soft (aliases for ink)    --mint / --success #2e6b3a
--cyan #26607a       --blue #1f4a86       --violet #5b3f8c
--danger #a3291f     --red-ink #8e1d16    --warning #a0680e
--wob --wob-btn --wob-sm --blot           --radius-xs ... --radius-xl
--shadow / --shadow-soft / --shadow-lift
--display EB Garamond   --font Newsreader   --mono Courier Prime   --hand Caveat
```

`--lime` and `--lime-soft` are aliases for ink, not green. Use them for
selected states, never as a highlight colour.

## Page structure

The shell is fixed: 236px sidebar, top bar, global legal warning, and the
scrolling `.view` container. Every view is one template string returned by a
`renderX()` function and injected with `viewEl.innerHTML`.

Standard tool page:

```js
return `<div class="tool-layout">
  <div style="display:grid;gap:14px">
    <div class="panel">
      <div class="panel-head"><div><h2>Title</h2><p>One sentence about the input.</p></div><span class="status-pill">${status}</span></div>
      <div class="panel-body">
        ${renderDropzone(tool, 'Drop …', 'Formats and hints')}
        ${renderFileList(tool)}
      </div>
    </div>
    <div class="panel">
      <div class="panel-head"><div><h2>Settings</h2><p>What the job will do.</p></div></div>
      <div class="panel-body">
        <div class="form-grid">…fields…</div>
        ${renderStartBar(tool, 'Action label', 'Result sentence.', disabled)}
      </div>
    </div>
  </div>
  ${renderGuide(tool)}
</div>`;
```

- The left column stacks panels with a 14px gap. The right column is the
  296px guide (`.side-panel`) built by `renderGuide`, which reads `GUIDES[tool]`.
- Use `.tool-layout.single` only for a full-width single-purpose view.
- Use `.form-grid` (2 columns) or `.form-grid.three` (3 columns) with
  `.field` wrappers. Labels are short nouns; helper text goes in `.field-note`.
- Use `.panel-body.tight` for dense lists.
- Breakpoints (1280, 1160, 980) already collapse the grid and sidebar. Reuse
  them; do not invent new ones for a single page.

## Reusable pieces

| Need | Use |
| --- | --- |
| Primary action + note | `renderStartBar(tool, label, note, disabled)` |
| File input | `dropzone` markup via `renderDropzone(tool, heading, subheading)` |
| Selected files | `renderFileList(tool)` |
| Menu with one choice | `<select class="select">` filled by `selectOptions(items, selected)`; items take a `hint` |
| Menu with several choices | `tickDropdown({ id, label, items, empty })` |
| Quality choice | `qualityPicker(tool, selected)` |
| Right-hand explainer | `GUIDES[tool]` + `renderGuide(tool)` |
| Empty state | `.empty-state` with a muted tool icon |
| Transient feedback | `showToast(message, 'success' | 'error', timeout)` |
| Status chip | `.status-pill` (`succeeded`, `failed`, `running`, …) |

Icons are inline SVG strings in `ICONS` (24×24 viewBox, `fill="none"`,
`stroke="currentColor"`, `stroke-width="1.7"`, round caps). Add one entry and
call `icon('name')`; never import an icon library or a font. Pick an existing
name when the meaning is close enough.

## Motion and sound

- Something moves or sounds only because something happened: a press, a file
  landing, a job finishing. Opening a page is not such an event; only its title
  is written in.
- `render()` and `renderQueue()` replace whole lists, so never put an entrance
  animation on a plain list selector. Use a class that app.js adds for one
  render (`landing`, `arriving`, `stamped`, `picked`), or `playAnimation(el, name)`
  for elements that persist.
- Give list rows a `data-flip` id and render through `renderWithMotion` so moved
  rows slide and removed rows fall off the page.
- Keyframes live in the motion section at the end of `styles.css`. Reuse
  `pen-draw`, `slip-in`, `sheet-in`, `blot-pop`, and `highlight-in` before adding
  one. Keep one-off motion under 500ms. CSS motion is covered by the
  reduced-motion block; script-driven motion must check `reducedMotion`.
- Sounds are recipes in `sounds.mjs`, never audio files. Call `playSound(name)`;
  one gesture plays only its highest-ranked sound, so handlers do not need to
  silence each other. Plain buttons and form controls already tap and tick.
- `showToast` plays `success` or `error` by itself. Pass its fourth argument for
  a better fit: `stamp` for queued work, `done` for finished work.

## Copy

- Sentence case, plain, concrete. Say what the result is.
- Labels name the outcome: "Remove audio", not "Go".
- Helper text explains the tradeoff in one short sentence.
- Errors start with the fix: "Add one video and one audio track first."
- No exclamation marks, no marketing adjectives, no emoji.
- Escape every dynamic string with `escapeHtml`, including attributes and
  titles.

## Renderer rules

- No frameworks, no bundler, no new dependencies. ES modules only where the
  file already uses them.
- Templates are pure functions of `state`. Do not read the DOM while rendering.
- Events are delegated: `data-action="…"` with `handleAction`, `data-view="…"`
  for navigation, `data-tool` / `data-option` for fields handled by
  `handleViewInput` and `handleViewChange`.
- Never add `onclick` attributes or per-element listeners inside templates.
- Keep new UI state under an existing namespace (`state.files`, `state.options`,
  `state.studio`, …) and seed defaults in the `state` literal at the top of
  `app.js`.
- Add nav entries to `src/renderer/index.html`; add view metadata to
  `VIEW_META`. The command palette, page title, and active nav state are
  derived from those automatically.
- Icon-only buttons need `aria-label` and a `title`. Keep focus styles intact.
- Verify with `node --check src/renderer/app.js` and `npm run smoke` for shell
  changes.

## Do not

- Do not add a CSS framework, component library, remote web font, or dark theme.
- Do not restyle the sidebar, top bar, queue drawer, or legal gate as part of a
  tool change.
- Do not use raw colors, hard-coded pixel radii, or one-off shadows.
- Do not animate page entrances or add hover glow to panels. See Motion and sound.
