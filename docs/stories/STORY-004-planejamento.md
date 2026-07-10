# Story 004

## Título

Planejamento Diário

---

## User Story

Como usuário

Quero planejar minhas tarefas para hoje a partir do backlog

Para saber exatamente o que devo executar e manter o foco.

---

## Critérios de Aceitação

- Exibir tarefas planejadas para hoje
- Permitir selecionar tarefas do backlog para o planejamento diário
- Permitir remover tarefas do planejamento
- Mostrar o objetivo associado a cada tarefa planejada
- O planejamento deve ser persistido localmente

---

## BDD

Funcionalidade: Planejamento Diário

Cenário: Planejar tarefas do dia

Dado que existam tarefas no backlog

Quando selecionar tarefas para o planejamento de hoje

Então devo ver essas tarefas listadas como planejamento diário.

---

## Checklist

- [ ] HTML
- [ ] CSS
- [ ] JavaScript
- [ ] Teste manual
- [ ] Commit

## Observação de Implementação

- Implementação como SPA: **Sim**. O Planejamento Diário será uma `view` cliente; ações devem atualizar o estado sem recarregar a página.
