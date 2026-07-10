/* planejamento.js — Story 004: Planejamento (organizar tarefas do dia) */

window.init_planejamento = function() {
  renderPlanejamentoView();
};

function renderPlanejamentoView() {
  const container = document.getElementById('planejamento-view');
  if (!container) return;

  container.innerHTML = `
    <div class="mb-2">
      <div class="d-flex justify-content-between align-items-center">
        <div>
          <div class="h6 mb-0">Planejamento</div>
          <div class="text-muted" style="font-size:0.82rem">Hoje · Amanhã · Semana (em breve)</div>
        </div>
        <div>
          <button id="btn-refresh-planejamento" class="btn btn-sm btn-outline-secondary">Atualizar</button>
        </div>
      </div>
    </div>

    <ul class="nav nav-tabs mb-2" id="planejamento-tabs" role="tablist">
      <li class="nav-item"><button class="nav-link active" data-key="hoje">Hoje</button></li>
      <li class="nav-item"><button class="nav-link" data-key="amanha">Amanhã</button></li>
      <li class="nav-item"><button class="nav-link" data-key="semana">Semanal</button></li>
    </ul>

    <div class="mb-2" id="planejamento-add">
      <div class="input-group input-group-sm">
        <input id="planejamento-title" class="form-control form-control-sm" placeholder="Adicionar atividade (título)" aria-label="Título">
        <select id="planejamento-objetivo" class="form-select form-select-sm" style="max-width:220px">
          <option value="">(avulsa / sem objetivo)</option>
        </select>
        <button id="planejamento-add-btn" class="btn btn-primary btn-sm">Adicionar</button>
      </div>
      <div class="form-text text-muted" style="font-size:0.78rem">Crie atividade avulsa ou associe a um objetivo existente.</div>
    </div>

    <div id="lista-planejamento"></div>
  `;

  document.getElementById('btn-refresh-planejamento').addEventListener('click', () => renderPlanejamentoList(currentViewDate()));

  // tabs
  const tabs = container.querySelectorAll('#planejamento-tabs [data-key]');
  tabs.forEach(t => t.addEventListener('click', (e) => {
    tabs.forEach(x => x.classList.remove('active'));
    e.currentTarget.classList.add('active');
    renderPlanejamentoList(currentViewDate());
  }));

  // populate objetivos select
  const objetivoSelect = document.getElementById('planejamento-objetivo');
  const objetivos = Store.getObjetivos();
  objetivos.forEach(o => {
    const opt = document.createElement('option');
    opt.value = o.id;
    opt.textContent = o.titulo;
    objetivoSelect.appendChild(opt);
  });

  document.getElementById('planejamento-add-btn').addEventListener('click', () => {
    const title = document.getElementById('planejamento-title').value.trim();
    const objetivoId = document.getElementById('planejamento-objetivo').value || null;
    if (!title) return alert('Informe o título da atividade');
    addPlannedTask(currentViewDate(), title, objetivoId);
    document.getElementById('planejamento-title').value = '';
  });

  renderPlanejamentoList(currentViewDate());
}

function currentViewDate() {
  const tab = document.querySelector('#planejamento-tabs .nav-link.active');
  const key = tab ? tab.getAttribute('data-key') : 'hoje';
  const hoje = Store.hoje();
  if (key === 'hoje') return hoje;
  if (key === 'amanha') return new Date(Date.now() + 86400000).toISOString().split('T')[0];
  return 'semana';
}

function renderPlanejamentoList() {
  const listEl = document.getElementById('lista-planejamento');
  const hoje = Store.hoje();
  const planejamentos = Store.getPlanejamentos();
  const plan = planejamentos.find(p => p.data === hoje) || { data: hoje, tarefaIds: [] };
  const tarefas = Store.getTarefas();
  const objetivos = Store.getObjetivos();

  if (!plan.tarefaIds.length) {
    listEl.innerHTML = `<div class="empty-state">Nenhuma tarefa planejada para ${hoje}.</div>`;
    return;
  }

  listEl.innerHTML = plan.tarefaIds.map((tid, idx) => {
    const t = tarefas.find(x => x.id === tid) || { titulo: '(tarefa removida)' };
    const objetivo = findObjetivo(objetivos, t.objetivoId);
    return `
      <div class="section-card mb-2 planejamento-row" data-id="${tid}">
        <div class="d-flex align-items-center justify-content-between">
          <div class="d-flex align-items-center gap-2">
            <div class="fw-semibold">${escHTML(t.titulo)}</div>
            <div class="text-muted" style="font-size:0.82rem">${escHTML(objetivo.titulo)}</div>
          </div>
          <div class="d-flex gap-2">
            <button class="btn btn-sm btn-outline-secondary btn-up" title="Mover para cima"><i class="bi bi-arrow-up" aria-hidden="true"></i><span class="visually-hidden">Mover para cima</span></button>
            <button class="btn btn-sm btn-outline-secondary btn-down" title="Mover para baixo"><i class="bi bi-arrow-down" aria-hidden="true"></i><span class="visually-hidden">Mover para baixo</span></button>
            <button class="btn btn-sm btn-outline-danger btn-unplan" title="Remover da agenda"><i class="bi bi-calendar-x" aria-hidden="true"></i><span class="visually-hidden">Remover da agenda</span></button>
          </div>
        </div>
      </div>
    `;
  }).join('');

  // bind
  listEl.querySelectorAll('.planejamento-row').forEach((el, idx) => {
    const id = el.getAttribute('data-id');
    el.querySelector('.btn-up').addEventListener('click', () => moveTarefa(id, -1));
    el.querySelector('.btn-down').addEventListener('click', () => moveTarefa(id, 1));
    el.querySelector('.btn-unplan').addEventListener('click', () => unplanTarefa(id));
  });

  // initialize SortableJS if available
  if (typeof Sortable !== 'undefined') {
    try {
      if (listEl._sortableInstance) listEl._sortableInstance.destroy();
      listEl._sortableInstance = new Sortable(listEl, {
        animation: 150,
        ghostClass: 'sortable-ghost',
        onEnd: function () {
          const ids = Array.from(listEl.querySelectorAll('.planejamento-row')).map(el => el.getAttribute('data-id'));
          const hoje = Store.hoje();
          const planejamentos = Store.getPlanejamentos();
          let plan = planejamentos.find(p => p.data === hoje);
          if (!plan) {
            plan = { data: hoje, tarefaIds: [] };
            planejamentos.push(plan);
          }
          plan.tarefaIds = ids;
          Store.savePlanejamentos(planejamentos);
          // re-render to re-bind buttons
          renderPlanejamentoList();
        }
      });
    } catch (e) {
      console.warn('Sortable init failed', e);
    }
  }
}

function addPlannedTask(date, title, objetivoId) {
  const tarefas = Store.getTarefas();
  const id = 't' + Date.now();
  const nova = {
    id,
    objetivoId: objetivoId || null,
    titulo: title,
    prioridade: 'media',
    peso: 1,
    progresso: 0,
    dataPlanejada: date,
    dataCriacao: new Date().toISOString().split('T')[0],
    subtarefas: [],
    horaInicioPrevista: date + 'T09:00:00',
    horaFimEstimado: date + 'T10:00:00',
    observacao: ''
  };
  tarefas.push(nova);
  Store.saveTarefas(tarefas);

  const planejamentos = Store.getPlanejamentos();
  let plan = planejamentos.find(p => p.data === date);
  if (!plan) { plan = { data: date, tarefaIds: [] }; planejamentos.push(plan); }
  plan.tarefaIds.push(id);
  Store.savePlanejamentos(planejamentos);
  renderPlanejamentoList(date);
}

function moveTarefa(id, delta) {
  const hoje = Store.hoje();
  const planejamentos = Store.getPlanejamentos();
  let plan = planejamentos.find(p => p.data === hoje);
  if (!plan) return;
  const idx = plan.tarefaIds.indexOf(id);
  if (idx === -1) return;
  const newIdx = idx + delta;
  if (newIdx < 0 || newIdx >= plan.tarefaIds.length) return;
  plan.tarefaIds.splice(idx, 1);
  plan.tarefaIds.splice(newIdx, 0, id);
  Store.savePlanejamentos(planejamentos);
  renderPlanejamentoList();
}

function unplanTarefa(id) {
  if (!confirm('Remover tarefa da agenda de hoje?')) return;
  const hoje = Store.hoje();
  const planejamentos = Store.getPlanejamentos();
  let plan = planejamentos.find(p => p.data === hoje);
  if (!plan) return;
  plan.tarefaIds = plan.tarefaIds.filter(x => x !== id);
  Store.savePlanejamentos(planejamentos);
  // clear tarefa.dataPlanejada
  const tarefas = Store.getTarefas();
  const t = tarefas.find(x => x.id === id);
  if (t) { t.dataPlanejada = null; Store.saveTarefas(tarefas); }
  renderPlanejamentoList();
}
