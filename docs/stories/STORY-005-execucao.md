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
- Cronometrar o tempo de execução de uma tarefa (opcional — usuário decide quando iniciar/parar)
- Exibir o tempo decorrido em tempo real (HH:MM:SS) na tarefa ativa
- Acumular o tempo total gasto ao parar o cronômetro (campo `tempoGasto` em segundos)
- Permitir zerar o cronômetro a qualquer momento

---

## BDD

Funcionalidade: Execução

Cenário: Iniciar tarefa com pendências importantes

Dado que existam tarefas importantes pendentes

Quando tentar iniciar uma nova tarefa

Então devo receber um aviso para confirmar a mudança de atividade.

---

Cenário: Cronometrar tarefa ativa

Dado que o usuário iniciou uma tarefa

Quando clicar em "Iniciar Cronômetro"

Então o display deve começar a contar em HH:MM:SS em tempo real.

Cenário: Parar e registrar tempo

Dado que o cronômetro está em andamento

Quando clicar em "Parar"

Então o tempo decorrido deve ser somado ao `tempoGasto` da tarefa

E o cronômetro deve ser resetado.

Cenário: Zerar cronômetro

Dado que o cronômetro foi parado

Quando clicar em "Zerar"

Então o display deve voltar a 00:00:00

E o `tempoGasto` acumulado não deve ser alterado.

---

## Checklist

- [x] HTML — `pages/execucao.html`
- [x] CSS — estilos em `css/app.css` (`.execucao-card-ativa`, `.exec-timer`, `.exec-timer-display`)
- [x] JavaScript — `js/execucao.js`
- [x] Cronômetro — `js/execucao.js` (timer com `setInterval`, persistência em `lp_exec_timer`)
- [ ] Teste manual
- [x] Commit

## Implementação

### Arquivos

| Arquivo | Descrição |
|---|---|
| `pages/execucao.html` | Fragmento HTML da view SPA |
| `js/execucao.js` | Toda a lógica: tarefa ativa, lista pendente/concluída, cronômetro |
| `css/app.css` | Estilos do card de tarefa ativa e do cronômetro |

### Modelo de dados (campos adicionados à tarefa)

```json
{
  "tempoGasto": 3600
}
```

- `tempoGasto` — inteiro em **segundos**; acumulado cada vez que o usuário para o cronômetro. Não é resetado ao zerar o display.

### Persistência do cronômetro

Chave `lp_exec_timer` no `localStorage`:

```json
{
  "tarefaId": "t1",
  "startedAt": 1720612800000
}
```

- `startedAt` — timestamp Unix (ms) do momento em que o cronômetro foi iniciado.
- Sobrevive a recarregamentos de página; ao retornar à view o display continua a partir do ponto correto.
- Removida da chave quando o cronômetro é parado ou a tarefa é concluída.

### Lógica do cronômetro

```
Elapsed = Date.now() - startedAt
Display  → HH:MM:SS
Ao Parar → tarefa.tempoGasto += Math.floor(Elapsed / 1000)
```

### Observação de Implementação

- Implementação como SPA: **Sim**. View cliente carregada dinamicamente pelo roteador hash (`#/execucao`).
- O cronômetro é **opcional**: o usuário pode usar a tela de execução sem acioná-lo.
- O `setInterval` é limpo ao sair da view (evento `hashchange`) para evitar vazamento de memória.
