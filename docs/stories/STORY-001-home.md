# Story 001

## Título

Tela Inicial

---

## User Story

Como usuário

Quero visualizar minhas tarefas pendentes

Para lembrar imediatamente do que preciso executar.

---

## Critérios de Aceitação

- Mostrar tarefas pendentes
- Mostrar tarefas atrasadas
- Mostrar objetivos ativos
- Mostrar execução do dia
- Tocar em qualquer tarefa abre seletor de progresso rápido
- Seletor exibe as opções: 0% · 25% · 50% · 75% · 100%
- Seleção salva imediatamente e atualiza execução/procrastinação sem recarregar
- Seletor deve fechar ao tocar fora ou após selecionar

 - Remover o cartão de "Histórico de Execução" (heatmap) da Home
 - No Planejamento de Hoje: tarefas concluídas devem aparecer em uma subseção "Concluídas"; tarefas concluídas não aparecem no card de Pendências.
 - A Home mostra apenas dois cards relacionados ao planejamento: `Pendências de Hoje` e `Concluídas`.
	 - `Pendências de Hoje`: tarefas do planejamento para hoje com `progresso < 100`.
	 - `Concluídas`: tarefas do planejamento para hoje com `progresso === 100`.

---

## BDD

Funcionalidade: Home

Cenário: Existem tarefas pendentes

Dado que existam tarefas planejadas

Quando abrir o aplicativo

Então devo visualizar as tarefas por prioridade.

---

Cenário: Atualizar progresso de tarefa

Dado que exista uma tarefa no planejamento de hoje

Quando tocar na tarefa

Então um seletor rápido de progresso deve aparecer

E ao selecionar um valor o progresso deve ser salvo imediatamente

E os indicadores de execução e procrastinação devem ser recalculados.

---

## Checklist

- [x] HTML
- [x] CSS
- [x] JavaScript
- [ ] Teste manual
- [ ] Commit

## Teste manual

- Verificações realizadas:
	- Seed de dados carregada e exibida na Home.
	- Seletor de progresso abre e salva valores (0/25/50/75/100).
	- Métricas de Execução/Procrastinação atualizam após salvar progresso.
	- Pendências e Atrasadas aparecem conforme dados de seed.

Checklist final:

- [x] Teste manual
- [x] Commit

## Observação de Implementação

- Implementação como SPA: **Sim**. A Home será uma `view` carregada no `index.html` via roteador cliente (hash/History API). Deep links devem abrir a Home quando apropriado.