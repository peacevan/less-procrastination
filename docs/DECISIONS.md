## Decision: Drag-and-Drop for Planejamento (Story 004)

- Date: 2026-07-10
- Decision: Prefer using SortableJS to enable drag-and-drop reordering in the Planejamento view.

Rationale:

- SortableJS provides reliable drag & drop across desktop and touch devices with minimal code.
- It reduces implementation time compared to building a custom HTML5 drag/drop solution and has fewer edge cases on mobile.

Implementation notes:

- Can be loaded via CDN for quick iteration, but include a local fallback (`js/vendor/Sortable.min.js`) or cache via service worker for offline-first behavior.
- On `onEnd` event, update `lp_planejamentos` by saving the new `tarefaIds` order.
- Keep existing keyboard controls (move up/down buttons) to preserve accessibility.

Status: Proposed / Ready to implement
