# Story 009

## Título

Cadastro de tarefa avulsa

---

## User Story

Como usuário

Quero registrar uma tarefa rápida sem precisar vincular um objetivo imediatamente

Para capturar ações urgentes sem interromper meu fluxo de trabalho.

---

## Critérios de Aceitação

- Permitir criar tarefa avulsa com título e descrição
- Exibir campo de objetivo opcional
- Permitir salvar a tarefa sem objetivo
- Permitir atribuir prioridade e peso na criação
- Permitir associar um objetivo à tarefa depois
- Persistir a tarefa localmente

---

## BDD

Funcionalidade: Tarefa avulsa

Cenário: Criar tarefa sem objetivo

Dado que eu queira registrar uma ação urgente

Quando abrir o formulário de nova tarefa

Então devo poder salvar a tarefa sem preencher o objetivo

E depois vincular essa tarefa a um objetivo existente.

---

## Checklist

- [ ] HTML
- [ ] CSS
- [ ] JavaScript
- [ ] Teste manual
- [ ] Commit

## Observação de Implementação

- Implementação como SPA: **Sim**. Formulário de tarefa avulsa será exibido como `view` ou modal dentro da SPA.
