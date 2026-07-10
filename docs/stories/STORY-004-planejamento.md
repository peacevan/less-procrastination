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

- Permitir planejar tarefas para Amanha e visualizar planejamento semanal (visão semanal placeholder)
- Permitir adicionar atividade avulsa ou criada associada a um objetivo diretamente na tela de Planejamento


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

- Layout:
	- Título da atividade em negrito; rótulo do objetivo abaixo em texto menor e mutado.
	- Botões de ação (mover cima/baixo, remover) com ícones e `btn-sm` para reduzir espaço.
	- Espaçamento reduzido entre itens para melhorar densidade de informação.

- Navegação/Views:
	- Três abas: `Hoje`, `Amanhã`, `Semanal`.
	- `Hoje` e `Amanhã` mostram os planejamentos por data e permitem reordenar (drag & drop) e editar.
	- `Semanal`: placeholder informando que visão semanal será implementada futuramente.

- Adicionar atividade:
	- Campo compacto no topo da view para criar atividade avulsa ou associar a um objetivo existente.
	- Ao adicionar, cria-se uma nova `tarefa` com `dataPlanejada` igual à aba selecionada e adiciona-se seu id em `lp_planejamentos`.

Status: Implementado (Hoje/Amanhã abas, add avulso/por objetivo, layout ajustado). Drag-and-drop já integrado para reordenação.

---

## Melhoria Futura: Drag-and-Drop (Reordenar Planejamento)

Descrição:

- Permitir que o usuário reordene as tarefas planejadas arrastando e soltando (drag & drop) diretamente na tela de Planejamento.
- Possível extensão: arrastar tarefas do Backlog para o Planejamento (agendar por drag), ou arrastar entre timeslots caso seja adicionado agendamento por horário.

Objetivos:

- Melhorar a usabilidade em dispositivos móveis e desktop, tornando a reordenação mais rápida e intuitiva.
- Persistir a nova ordem em `lp_planejamentos` (atualizar o array `tarefaIds`).

Recomendações técnicas:

- Usar SortableJS (CDN ou versão local) — opção recomendada por simplicidade e suporte a touch.
	- Inicializar Sortable na lista de elementos do Planejamento.
	- No evento `onEnd`, gravar a nova ordem em `Store.savePlanejamentos(...)` e re-renderizar a view.
- Alternativa: implementar HTML5 Drag & Drop nativo — sem dependências, porém exige tratamento extra para touch e acessibilidade.

Offline / PWA:

- Se a biblioteca for carregada via CDN, o PWA deve cacheá-la no `service-worker.js` para garantir funcionamento offline após o primeiro carregamento.
- Melhor prática para ambientes sem conexão confiável: incluir uma cópia local de `Sortable.min.js` em `js/vendor/` e referenciar localmente.

Accessibility / QA:

- Garantir que ações de reordenação sejam acessíveis via teclado (alternativa: botões de mover para cima/baixo, que já existem).
- Testar em iOS/Android (touch), em navegadores desktop e em modo PWA (instalado/offline).
- Escrever testes manuais: arrastar item e verificar `lp_planejamentos` atualizado; arrastar do Backlog para Planejamento (se implementado).

Prioridade e estimativa:

- Estimativa: 0.5–2 horas dependendo do escopo (apenas reorder: ~15–30 min; drag entre listas: ~30–60 min; implementação nativa: ~1–2h).

Notas:

- Manter suporte às ações alternativas (setas mover cima/baixo) para usuários que não usam drag.
- Evitar mudanças que quebrem a persistência atual (`dataPlanejada`, `tarefaIds`) — o handler deve apenas reordenar o array existente.
