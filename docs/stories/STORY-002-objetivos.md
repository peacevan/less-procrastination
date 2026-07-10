# Story 002

## Título

Objetivos

---

## User Story

Como usuário

Quero visualizar e gerenciar meus objetivos de longo prazo

Para organizar resultados importantes e manter o foco diário.

---

## Critérios de Aceitação

- Exibir lista de objetivos
- Permitir criar novo objetivo
- Permitir editar objetivo existente
- Permitir ativar/desativar um objetivo
- Mostrar progresso dos objetivos
- Objetivos ativos aparecem na Home

---

## BDD

Funcionalidade: Objetivos

Cenário: Visualizar objetivos ativos

Dado que existam objetivos cadastrados

Quando abrir a seção de objetivos

Então devo visualizar a lista de objetivos com status e progresso.

o objetivo tem uma % de progresso 
mediate a quantida de tarefas  concluída

o objetivo te data inicio e data fim 

---

## Checklist

- [ ] HTML
- [ ] CSS
- [ ] JavaScript
- [ ] Teste manual
- [ ] Commit

## Observação de Implementação

- Possibilidade de ser implementado como Single Page Application (SPA): **Sim**.
- Navegação cliente (hash ou History API), views: Home, Objetivos, Backlog, Planejamento, Execução, Dashboard.
- Deep links devem abrir a view correta e manter estado (ex.: `#/objetivos/` ou `/objetivos`).
- Offline-first / PWA: dados no `localStorage`, sem backend.
