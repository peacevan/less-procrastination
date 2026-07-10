# Roadmap

## Short Term

- Story 004.1 — Drag-and-Drop reorder for Planejamento (low effort)
	- Objetivo: permitir reordenar tarefas do Planejamento por drag & drop.
	- Técnica recomendada: SortableJS (CDN/local) com `onEnd` persistindo `lp_planejamentos`.
	- Estimativa: 0.25–1.5 horas dependendo do escopo.

## Medium Term

- Story 004.2 — Drag from Backlog to Planejamento (agendamento via drag)
	- Objetivo: arrastar tarefas do Backlog diretamente para a lista do Planejamento.
	- Estimativa: 0.5–2 horas.

## Notes

- Priorizar suporte offline (incluir biblioteca local ou cache via `service-worker.js`).
