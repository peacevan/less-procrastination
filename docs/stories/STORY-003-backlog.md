# Story 003

## Título

Backlog

---

## User Story

Como usuário

Quero consultar e priorizar minhas tarefas no backlog

Para não perder de vista tudo que precisa ser feito.

---

## Critérios de Aceitação

- Exibir tarefas do backlog
- Permitir adicionar novas tarefas ao backlog
- Permitir editar tarefas do backlog
- Permitir filtrar ou agrupar por objetivo
- Permitir mover tarefas do backlog para o planejamento diário

-pode ser movido qualquer tarefa indepedende do objetivo

---

## BDD

Funcionalidade: Backlog

Cenário: Existe tarefa no backlog

Dado que existam tarefas no backlog

Quando abrir a seção de backlog

Então devo ver as tarefas listadas e poder priorizá-las.

---

## Checklist

- [ ] HTML
- [ ] CSS
- [ ] JavaScript
- [ ] Teste manual
- [ ] Commit

## Observação de Implementação

- Implementação como SPA: **Sim**. A seção de Backlog será uma `view` cliente, navegável via roteador, com deep links para filtros e itens individuais.
