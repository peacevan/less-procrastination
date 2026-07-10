# Changelog

## 2026-07-10 — Story 005: Execução + Cronômetro

- Implementada view SPA `#/execucao` (`pages/execucao.html` + `js/execucao.js`).
- Tarefa ativa destacada com card verde, barra de progresso e botões 0–100%.
- Lista de pendentes do dia com botão Iniciar e check de tarefas importantes.
- Lista de concluídas com ícone de check.
- **Cronômetro opcional** por tarefa: iniciar/parar/zerar; display HH:MM:SS em tempo real.
- Tempo acumulado salvo no campo `tempoGasto` (segundos) da tarefa.
- Timer persiste entre recarregamentos via `lp_exec_timer` no `localStorage`.
- Execução diária atualizada em `lp_execucoes` ao alterar progresso.
- Nav inferior expandida para 6 itens com item "Executar" (`#/execucao`).

## 2026-07-10 — SPA unificado

- Definição: a aplicação será uma Single Page Application (SPA) cobrindo todas as páginas.
- Atualizadas: `spec.md` e as stories para refletir a mudança para SPA global.
- Implementação inicial: roteador hash-based (`js/router.js`) e fragments em `pages/`.

Notas: mudança orientada para melhorar transições, performance PWA e suporte offline.
