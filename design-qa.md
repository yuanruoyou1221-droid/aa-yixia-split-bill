# Design QA

- Source visual truth path: `D:\codex\aa-split-assistant\reference\aa-split-selected-ui.png`
- Implementation screenshot path: `D:\codex\aa-split-assistant\qa-editor-after-navigation-fix-crop.png`
- Side-by-side comparison evidence: `D:\codex\aa-split-assistant\qa-side-by-side-navigation-fix.png`
- Home-screen evidence: `D:\codex\aa-split-assistant\qa-home-screen.png`
- Result-screen evidence: `D:\codex\aa-split-assistant\qa-result-screen-final.png`
- Viewport: 390 x 844 mobile app surface
- State: default bill-editing state with the four-item sample bill

## Full-view comparison evidence

The source and implementation were rendered side by side at the same 390 x 844 aspect ratio. The final comparison confirms that the implementation preserves the selected hierarchy and major-region proportions: deep-indigo header, white brand and bill title, dominant total, four initial avatars, light bill surface, four expense rows, compact allocation summary, and mint settlement CTA.

## Focused region comparison evidence

No additional cropped comparison was required after the final full-view pass because the source and implementation were both readable at the comparison scale. Typography, row alignment, participant state indicators, icon scale, footer copy, and CTA geometry were legible in the same combined image.

## Required fidelity surfaces

- Fonts and typography: passed. The implementation uses the platform Chinese sans-serif stack with matching display/body hierarchy, tabular currency numerals, clear weights, and no clipped or wrapped primary copy.
- Spacing and layout rhythm: passed. The app surface is exactly 390 x 844, the final header height is 326 px, the footer remains visible, the default bill has no internal overflow, and no horizontal overflow is present.
- Colors and visual tokens: passed. Deep indigo, mint, off-white, muted gray, and semantic selection colors match the source direction with sufficient foreground contrast.
- Image quality and asset fidelity: passed. The design contains no raster content that needs recreation. Initial avatars remain code-native text UI, while all visible interface icons use the Phosphor icon library rather than handcrafted SVG, CSS drawing, emoji, or placeholders.
- Copy and content: passed. `AA一下`, `周末火锅局`, the four named participants, all four bill items, `已分配 ¥328.00 · 预计 3 笔转账`, and `生成结算` match the selected visual and product brief.

## Findings

The dynamic-participant implementation has no known calculation or build failure, but the current visual QA pass is blocked because the in-app browser policy rejected reopening the local preview after the code change. The last captured implementation screenshot predates the dynamic add-participant control and cannot be treated as current visual evidence.

Residual P3: the open-source icon glyphs are not pixel-identical to the generated mock's icons, but their visual weight, size, and meaning are consistent and production-appropriate.

## Comparison history

### Iteration 1 — blocked

- [P2] Brand color competed with the amount hierarchy.
  - Evidence: the source used a white `AA一下` wordmark while the implementation used mint.
  - Fix: changed the brand wordmark to white and increased it to 24 px.
- [P2] Header-to-content proportion was too compact.
  - Evidence: the implementation header ended roughly 20 px earlier than the source at the 390 x 844 target.
  - Fix: increased the header basis to 326 px and reduced each bill row to 87 px so all default content and the persistent CTA still fit.

### Iteration 2 — passed

- Post-fix evidence: `D:\codex\aa-split-assistant\qa-side-by-side-passed-v2.png`.
- No further P0/P1/P2 differences were visible.

### Iteration 3 — blocked by user-reported flow defects

- [P1] Participant avatars looked selectable but did not change the bill.
  - Fix: connected all four avatars to active-participant state, enforced a two-person minimum, and synchronized item assignments and settlement calculations.
- [P1] The prototype opened directly in the editor with no home screen.
  - Fix: added a 390 x 844 home screen with new-bill and recent-bill entry points using the established indigo/mint visual system.
- [P1] The editor back control called browser history and could be a no-op.
  - Fix: converted it to explicit in-app navigation back to the home screen.
- [P2] Rounded per-person amounts could display a one-cent sum mismatch after participant removal.
  - Fix: reconciled the rounding tail to the payer so displayed shares always sum to the bill total.

### Iteration 4 — passed

- Post-fix visual evidence: `D:\codex\aa-split-assistant\qa-side-by-side-navigation-fix.png`.
- The small `点击头像调整` helper is an intentional affordance addition; it does not change the selected layout hierarchy.
- No P0/P1/P2 differences remain.

### Iteration 5 — blocked

- User requested an open-ended participant list rather than four fixed people.
- Implemented named participant creation in both new-bill setup and the editor, horizontally scrollable header avatars, wrapping participant pickers, and dynamic item/settlement membership.
- Added calculation tests for six active participants and inactive-member filtering; both pass.
- Browser-rendered post-change evidence is unavailable because the in-app browser policy rejected the local preview URL. A fresh side-by-side comparison could not be captured safely.

## Functional verification

- Edited the beer item from ¥60 to ¥72 and added 小周; the total updated from ¥328 to ¥340.
- Added a new ¥20 item; row count changed from four to five and the total updated to ¥348.
- Reset the sample bill; total and four original rows were restored.
- Generated settlement; transfers were 小王 ¥100.70, 小陈 ¥74.81, and 小周 ¥51.79 to 小李, totaling ¥328.00.
- Shared the result; the UI confirmed `结算结果已复制`.
- Opened the editor from the recent bill card and returned to the home screen with the editor back button.
- Removed and restored participants from the header; counts, `全员` labels, and estimated transfer counts updated immediately.
- Confirmed the two-person minimum prevents a third removal.
- Created a new three-person `周日烧烤` bill and verified its empty state keeps settlement disabled until an expense is added.
- Generated a three-person settlement with displayed shares of ¥117.96, ¥117.97, and ¥92.07; the displayed sum equals ¥328.00 exactly.
- Checked browser console warnings and errors; none were present.
- Production build completed successfully.
- Dynamic-member unit tests passed for six participants and exact displayed-total reconciliation.

## Implementation checklist

- [x] Match the selected 390 x 844 visual target.
- [x] Keep primary controls visible with no horizontal overflow.
- [x] Make project edit, participant selection, amount update, add, reset, settlement, and sharing interactive.
- [x] Provide a functional home screen, new-bill setup, recent-bill continuation, and explicit editor-to-home navigation.
- [x] Verify calculation output and proportional service-fee allocation.
- [x] Run final browser and build checks.

## Follow-up polish

- Optional P3: tune individual icon glyph choices if a custom branded icon set is introduced later.

final result: blocked
