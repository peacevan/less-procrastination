# Story 007

## Título

Importar e Exportar

---

## User Story

Como usuário

Quero importar e exportar meus dados em Markdown e JSON

Para fazer backup e editar minhas informações em outras ferramentas.

---

## Critérios de Aceitação

- Permitir exportar dados em Markdown compatível com Obsidian
- Permitir exportar dados em JSON
- Permitir importar dados a partir de Markdown
- Permitir importar dados a partir de JSON
- Validar conteúdo importado sem perder tarefas ou objetivos

---

## BDD

Funcionalidade: Importar e Exportar

Cenário: Exportar e importar dados

Dado que tenha dados salvos no aplicativo

Quando exportar e depois importar esses dados

Então devo recuperar os mesmos objetivos, backlog e planejamento.

---

## Checklist

- [ ] HTML
- [ ] CSS
- [ ] JavaScript
- [ ] Teste manual
- [ ] Commit

## Observação de Implementação

- Implementação como SPA: **Sim**. Importação/Exportação serão acionadas a partir da interface SPA; diálogos e upload/download devem funcionar sem reload.
