# Story 005

## Título

Execução

---

## User Story

Como usuário

Quero iniciar e atualizar o progresso das minhas tarefas

Para acompanhar o que estou executando e reduzir a procrastinação.

---

## Critérios de Aceitação

- Permitir iniciar uma tarefa planejada
- Exibir progresso da tarefa (0%, 25%, 50%, 75%, 100%)
- Permitir marcar tarefa como concluída
- Mostrar aviso se existem tarefas importantes pendentes antes de iniciar outra tarefa
- Atualizar o cálculo de execução e procrastinação

---

## BDD

Funcionalidade: Execução

Cenário: Iniciar tarefa com pendências importantes

Dado que existam tarefas importantes pendentes

Quando tentar iniciar uma nova tarefa

Então devo receber um aviso para confirmar a mudança de atividade.

---

## Checklist

- [ ] HTML
- [ ] CSS
- [ ] JavaScript
- [ ] Teste manual
- [ ] Commit

## Observação de Implementação

- Implementação como SPA: **Sim**. A tela de Execução será uma `view` cliente com interações dinâmicas e sem reloads completos.
