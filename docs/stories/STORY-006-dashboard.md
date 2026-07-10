# Story 006

## Título

Dashboard

---

## User Story

Como usuário

Quero ver métricas de execução e procrastinação

Para entender meu desempenho diário e manter a consistência.

---

## Critérios de Aceitação

- Exibir métricas de hoje, semana, mês e ano
- Mostrar objetivos ativos
- Mostrar tarefas pendentes e atrasadas
- Exibir heatmap de execução
- Exibir taxa de procrastinação
- Mostrar próximo planejamento

---

## BDD

Funcionalidade: Dashboard

Cenário: Visualizar dashboard de métricas

Dado que existam dados de execução

Quando abrir a tela de dashboard

Então devo ver indicadores de progresso, heatmap e taxa de procrastinação.

---

## Checklist

- [ ] HTML
- [ ] CSS
- [ ] JavaScript
- [ ] Teste manual
- [ ] Commit

## Observação de Implementação

- Implementação como SPA: **Sim**. O Dashboard será uma `view` cliente; carregamento dinâmico de dados e visualizações (Chart.js) sem recarregar a página.
