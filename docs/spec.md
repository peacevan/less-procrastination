# LessProcrastination
## MVP v0.1

> **Objetivo:** construir rapidamente um PWA funcional que ajude o usuário a manter o foco, reduzir a procrastinação e executar seus objetivos mais importantes.

---

# Filosofia

Este projeto utiliza uma versão **Lean** de **Specs Driven Development (SDD)**.

O objetivo NÃO é produzir documentação extensa.

O objetivo é utilizar a especificação para acelerar o desenvolvimento.

Cada Story deverá ser pequena o suficiente para ser implementada em poucas horas.

Fluxo:

Story

↓

Critérios de Aceitação

↓

BDD

↓

Implementação

↓

Teste Manual

↓

Commit

↓

Próxima Story

---

# Princípios

- Fazer primeiro funcionar.
- Interface simples.
- Código simples.
- Pequenas entregas.
- Refatoração constante.
- Offline First.
- Mobile First.
- Sem backend.
- Sem login.
- Sem banco de dados.
- Instalação como PWA.

---

# Objetivo do Produto

O LessProcrastination existe para responder diariamente três perguntas:

1. Qual é meu objetivo mais importante?
2. O que preciso executar hoje?
3. Estou realmente executando ou apenas ocupando meu tempo?

Todo o sistema deverá ajudar o usuário a responder essas perguntas.

---

# Stack

HTML5

CSS3

Bootstrap

JavaScript ES6

LocalStorage

PWA

Chart.js

---

# Modelo

Objetivo

↓

Backlog

↓

Planejamento Diário

↓

Tarefa

↓

Subtarefas

↓

Execução

↓

Dashboard

↓

Métricas

---

# Regras Gerais

## Objetivos

Representam resultados de longo prazo.

Exemplos:

- Conseguir novo emprego
- Aprender inglês
- Finalizar projeto
- Melhorar saúde

---

## Backlog

Representa tudo que precisa ser realizado.

As tarefas poderão permanecer meses no backlog.

---

## Planejamento Diário

Todo dia o usuário seleciona tarefas do backlog.

Um planejamento pode possuir tarefas de diversos objetivos.

Exemplo

Hoje

Objetivo: Emprego

Objetivo: Inglês

Objetivo: Projeto

---

## Tarefas

Toda tarefa possui

- objetivo
- prioridade
- peso
- progresso

Campos adicionais (agora obrigatórios/compatíveis):

- `horaInicioPrevista`: ISO datetime string com início previsto (ex.: `2026-07-10T09:00:00`).
- `horaFimEstimado`: ISO datetime string com fim estimado.
- `observacao`: texto livre, não exibido na Home (armazenamento para detalhes).

Status calculado (regra):

- `concluido` quando `progresso === 100`.
- `atrasada` quando agora > `horaFimEstimado` e `progresso < 100`.
- `em_andamento` quando está dentro do intervalo e `0 < progresso < 100`.
- `nao_iniciada` quando `progresso === 0`.

---

## Subtarefas

Toda tarefa poderá possuir subtarefas.

---

## Execução

O progresso poderá ser

0%

25%

50%

75%

100%

### Cronômetro (opcional)

A tela de Execução oferece um cronômetro por tarefa ativa.

- O registro de tempo é **opcional** — o usuário decide se quer cronometrar.
- Display em tempo real no formato `HH:MM:SS`.
- Ações disponíveis: **Iniciar**, **Parar**, **Zerar**.
- Ao parar, o tempo decorrido é somado ao campo `tempoGasto` da tarefa (em segundos).
- Zerar reseta apenas o display; o tempo já acumulado em `tempoGasto` é preservado.
- O estado do cronômetro (`startedAt`) persiste no `localStorage` sob a chave `lp_exec_timer`, sobrevivendo a recarregamentos de página.
- Ao concluir a tarefa (progresso = 100%) o cronômetro é parado automaticamente.

---

# Regra Principal do Produto

## Foco

O sistema deverá impedir que tarefas importantes sejam esquecidas.

Sempre que existir:

- tarefa atrasada
- tarefa planejada para hoje
- tarefa de alta prioridade

ela deverá aparecer destacada na Home.

Ao iniciar uma nova tarefa o sistema deverá perguntar:

"Você possui tarefas importantes pendentes.

Deseja realmente iniciar outra atividade?"

Botões

Continuar

Voltar para minhas pendências

Essa funcionalidade poderá ser desativada.

---

# Cálculo

Execução

Σ(peso × progresso)

/

Σ(peso)

---

Procrastinação

100

-

Execução

---

# Home

A Home é a tela mais importante do sistema.

Ela deverá abrir mostrando:

## Objetivos ativos

## Planejamento de hoje

## Pendências

## Atrasadas

## Execução do dia

## Taxa de procrastinação

## Heatmap (removido da Home)

## Próximo planejamento

---

# Dashboard

Mostrar

Hoje

Semana

Mês

Ano

Categorias

---

# Heatmap

## Próximo planejamento

# Importação

Markdown

Compatível com Obsidian.

JSON

---

# Exportação

Markdown

JSON

---

# Estrutura

```
lessprocrastination

index.html

pages/

components/

css/

js/

manifest.json

service-worker.js
```

---

# Processo SDD

Toda funcionalidade deverá seguir exatamente este modelo.

---

## Story

Como usuário

Quero

Para

---

## Critérios

Lista simples.

---

## BDD

Given

When

Then

---

## Implementação

HTML

CSS

JavaScript

---

## Teste Manual

Checklist.

---


## Single Page Application (SPA) — Aplicação inteira

- Decisão: **Sim** — toda a aplicação será implementada como Single Page Application (SPA).
- Requisitos mínimos:
  - Aplicação carregada a partir de `index.html` com navegação cliente (hash ou History API).
  - Views separadas: `Home`, `Objetivos`, `Backlog`, `Planejamento`, `Execução`, `Dashboard`.
  - Deep links e bookmarking devem abrir a view correta e restaurar estado básico.
  - Offline-first: PWA com service worker; persistência no `localStorage` (sem backend).
  - Tamanho e performance: recursos mínimos para abrir a Home em < 1s em redes móveis (meta).
  - Progressive Enhancement: comportar-se de forma razoável quando JS estiver indisponível (degenerate case).

Observação: optar por SPA facilita transições e UX fluida entre seções, e combina com a estratégia PWA/offline do projeto.


## Commit

Um commit por Story.

---

# Definição de Pronto (Definition of Done)

Uma Story somente poderá ser considerada concluída quando:

- Implementada
- Testada manualmente
- Sem erros visíveis
- Responsiva
- Persistindo dados corretamente
- Commit realizado

---

# Regras de Desenvolvimento

- Nunca trabalhar em mais de uma Story ao mesmo tempo.
- Nenhuma Story deve levar mais de um dia.
- Se uma Story ficar grande, quebrá-la.
- Não otimizar antes da necessidade.
- Não criar funcionalidades sem Story.
- Toda regra de negócio deve nascer de uma Story.

---

# Roadmap

## Epic 01

Home

Stories

- Mostrar tarefas pendentes
- Mostrar tarefas atrasadas
- Mostrar planejamento do dia
- Mostrar objetivos ativos

---

## Epic 02

Objetivos

Stories

- Criar objetivo
- Editar objetivo
- Excluir objetivo

---

## Epic 03

Backlog

Stories

- Criar tarefa
- Criar tarefa avulsa sem objetivo
- Criar subtarefa
- Prioridade
- Peso

---

## Epic 04

Planejamento Diário

Stories

- Planejar amanhã
- Selecionar tarefas
- Estimar tempo

---

## Epic 05

Execução

Stories

- Atualizar progresso
- Concluir subtarefa
- Pausar tarefa

---

## Epic 06

Dashboard

Stories

- Execução diária
- Procrastinação
- Estatísticas
- Heatmap

---

## Epic 07

Importação

Stories

- Importar Markdown
- Exportar Markdown
- Importar JSON
- Exportar JSON

---

## Epic 08

PWA

Stories

- Offline
- Instalação
- Atualização

---

# MVP First

Durante o desenvolvimento sempre responder:

> Esta funcionalidade ajuda o usuário a manter o foco?

Se a resposta for **não**, a funcionalidade não faz parte do MVP.

---

# Regra de Ouro

O LessProcrastination NÃO é um gerenciador de tarefas.

Ele é um sistema para ajudar o usuário a transformar **objetivos** em **execução consistente**, reduzindo a procrastinação por meio de planejamento, acompanhamento e métricas.

Toda decisão de implementação deve reforçar esse propósito.