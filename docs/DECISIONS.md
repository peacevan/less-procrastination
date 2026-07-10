## Decision: Cronômetro opcional na Execução (Story 005)

- Date: 2026-07-10
- Decision: O registro de tempo de execução por tarefa é **opcional** — o usuário decide se quer cronometrar.

Rationale:

- Forçar o cronômetro adicionaria fricção e poderia desestimular o uso do app.
- Tempo acumulado em `tempoGasto` (segundos) permite futuramente gerar relatórios de horas por objetivo sem alterar o modelo core.
- Persistir `lp_exec_timer` no `localStorage` (e não na tarefa) mantém o estado do timer separado dos dados, simplificando serialização e backup.

Implementation notes:

- `startedAt` armazena o timestamp Unix do início; o tempo exibido é calculado dinamicamente: `Date.now() - startedAt`.
- `setInterval` de 1 segundo atualiza apenas o elemento `#exec-timer-display`, sem re-renderizar a view inteira.
- Limpar o intervalo no evento `hashchange` evita vazamento de memória ao navegar para outra view.
- Ao concluir a tarefa (progresso = 100%) o cronômetro é parado e limpo automaticamente.

Status: Implementado

---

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
