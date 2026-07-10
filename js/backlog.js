/* backlog.js — Story 003: Backlog (tarefas não planejadas) */

window.init_backlog = function() {
  renderBacklogView();
};

function renderBacklogView() {
  const container = document.getElementById('backlog-view');
  if (!container) return;

  container.innerHTML = `
    <div class="section-card full-bleed-card mb-3">
      <div class="row g-2">
        <div class="col-12">
          <label class="form-label">Título da tarefa</label>
          <input id="novo-titulo" class="form-control" placeholder="Ex: Revisar proposta">
        </div>
      </div>
      <div class="row g-2 mt-2">
        <div class="col-12">
          <label class="form-label">Objetivo</label>
          <select id="novo-objetivo" class="form-select" style="width:100%"></select>
        </div>
      </div>
      <div class="row g-2 mt-2">
        <div class="col-9">
          <label class="form-label">Prioridade</label>
          <select id="novo-prioridade" class="form-select"><option value="baixa">Baixa</option><option value="media">Média</option><option value="alta">Alta</option></select>
        </div>
        <div class="col-3">
          <label class="form-label">Peso</label>
          <input id="novo-peso" type="number" min="1" max="10" value="1" class="form-control">
        </div>
      </div>
      <div class="row g-2 mt-2">
        <div class="col-12">
          <button id="btn-add-tarefa" class="btn btn-primary" style="width:100%">Adicionar ao Backlog</button>
        </div>
      </div>
    </div>
    <div id="lista-backlog"></div>
  `;

  populateObjetivoOptions();
  document.getElementById('btn-add-tarefa').addEventListener('click', addTarefaFromBacklog);
  renderBacklogList();
}

function populateObjetivoOptions() {
  const sel = document.getElementById('novo-objetivo');
  const objetivos = Store.getObjetivos();
  sel.innerHTML = `<option value="">(sem objetivo)</option>` + objetivos.map(o => `<option value="${o.id}">${escHTML(o.titulo)}</option>`).join('');
}

function addTarefaFromBacklog() {
  const titulo = document.getElementById('novo-titulo').value.trim();
  const objetivoId = document.getElementById('novo-objetivo').value || null;
  const prioridade = document.getElementById('novo-prioridade').value || 'media';
  const peso = Math.max(1, parseInt(document.getElementById('novo-peso').value || '1', 10));
  if (!titulo) return alert('Digite o título da tarefa.');

  const tarefas = Store.getTarefas();
  const id = 't' + Date.now();
  const nova = { id, objetivoId, titulo, prioridade, peso, progresso: 0, dataPlanejada: null, dataCriacao: new Date().toISOString().split('T')[0], subtarefas: [] };
  tarefas.push(nova);
  Store.saveTarefas(tarefas);
  document.getElementById('novo-titulo').value = '';
  renderBacklogList();
}

function renderBacklogList() {
  const listEl = document.getElementById('lista-backlog');
  const tarefas = Store.getTarefas().filter(t => t.dataPlanejada !== Store.hoje());
  const objetivos = Store.getObjetivos();
  if (!tarefas.length) { listEl.innerHTML = '<div class="empty-state">Backlog vazio.</div>'; return; }
  // Group tasks: first those without objective, then groups by objetivo (alphabetical)
  const withoutObj = tarefas.filter(t => !t.objetivoId).sort((a,b) => a.titulo.localeCompare(b.titulo));
  const withObj = tarefas.filter(t => t.objetivoId);

  // build map objetivoId -> tasks
  const groups = {};
  withObj.forEach(t => {
    groups[t.objetivoId] = groups[t.objetivoId] || [];
    groups[t.objetivoId].push(t);
  });

  // sort objective ids by objective title
  const objetivoOrder = Object.keys(groups).sort((a,b) => {
    const ao = findObjetivo(objetivos, a).titulo || '';
    const bo = findObjetivo(objetivos, b).titulo || '';
    return ao.localeCompare(bo);
  });

  let html = '';

  // helper for collapsed state persisted in localStorage
  const COLLAPSE_KEY = 'lp_backlog_collapsed';
  function loadCollapsed() {
    try { return JSON.parse(localStorage.getItem(COLLAPSE_KEY)) || []; } catch { return []; }
  }
  function saveCollapsed(arr) { localStorage.setItem(COLLAPSE_KEY, JSON.stringify(arr)); }
  const collapsedArr = loadCollapsed();

  // render sem objetivo group first if any
  if (withoutObj.length) {
    const gid = 'none';
    const collapsed = collapsedArr.includes(gid);
    html += `<div class="group-header" data-group="${gid}" role="button" tabindex="0">Sem objetivo <span class="group-count">(${withoutObj.length})</span> <i class="bi bi-chevron-down group-chevron" aria-hidden="true"></i></div>`;
    html += `<div class="group-body" data-group="${gid}"${collapsed ? ' style="display:none"' : ''}>`;
    withoutObj.forEach(t => {
      html += `
          <div class="task-item mb-2" data-id="${t.id}">
            <div class="task-info">
              <div class="task-title fw-semibold">${escHTML(t.titulo)}</div>
            </div>
            <div class="action-icons d-flex align-items-center" style="margin-left:8px">
              <button class="icon-btn text-success btn-schedule" title="Agendar Hoje"><i class="bi bi-calendar-plus" aria-hidden="true"></i></button>
              <button class="icon-btn text-secondary btn-edit" title="Editar"><i class="bi bi-pencil" aria-hidden="true"></i></button>
              <button class="icon-btn text-danger btn-del" title="Excluir"><i class="bi bi-trash" aria-hidden="true"></i></button>
            </div>
          </div>
        `;
    });
    html += `</div>`;
    if (objetivoOrder.length) html += '<hr class="group-sep">';
  }

  // render objective groups
  objetivoOrder.forEach((oid, idx) => {
    const obj = findObjetivo(objetivos, oid);
    const list = (groups[oid] || []).sort((a,b) => a.titulo.localeCompare(b.titulo));
    const gid = oid;
    const collapsed = collapsedArr.includes(gid);
    html += `<div class="group-header" data-group="${gid}" role="button" tabindex="0" style="color:${obj.cor}">${escHTML(obj.titulo)} <span class="group-count">(${list.length})</span> <i class="bi bi-chevron-down group-chevron" aria-hidden="true"></i></div>`;
    html += `<div class="group-body" data-group="${gid}"${collapsed ? ' style="display:none"' : ''}>`;
    list.forEach(t => {
      html += `
          <div class="task-item mb-2" data-id="${t.id}">
            <div class="task-info">
              <div class="task-title fw-semibold">${escHTML(t.titulo)}</div>
            </div>
            <div class="action-icons d-flex align-items-center" style="margin-left:8px">
              <button class="icon-btn text-success btn-schedule" title="Agendar Hoje"><i class="bi bi-calendar-plus" aria-hidden="true"></i></button>
              <button class="icon-btn text-secondary btn-edit" title="Editar"><i class="bi bi-pencil" aria-hidden="true"></i></button>
              <button class="icon-btn text-danger btn-del" title="Excluir"><i class="bi bi-trash" aria-hidden="true"></i></button>
            </div>
          </div>
        `;
    });
    html += `</div>`;
    if (idx < objetivoOrder.length - 1) html += '<hr class="group-sep">';
  });

  listEl.innerHTML = html;

  // bind action buttons inside groups
  listEl.querySelectorAll('.task-item').forEach(el => {
    const id = el.getAttribute('data-id');
    const del = el.querySelector('.btn-del'); if (del) del.addEventListener('click', (e) => { e.stopPropagation(); deleteTarefa(id); });
    const edt = el.querySelector('.btn-edit'); if (edt) edt.addEventListener('click', (e) => { e.stopPropagation(); editTarefa(id); });
    const sch = el.querySelector('.btn-schedule'); if (sch) sch.addEventListener('click', (e) => { e.stopPropagation(); scheduleHoje(id); });
  });

  // bind group header toggle
  const COLLAPSE_KEY = 'lp_backlog_collapsed';
  function loadCollapsed() { try { return JSON.parse(localStorage.getItem(COLLAPSE_KEY)) || []; } catch { return []; } }
  function saveCollapsed(arr) { localStorage.setItem(COLLAPSE_KEY, JSON.stringify(arr)); }
  const headers = listEl.querySelectorAll('.group-header');
  headers.forEach(h => {
    h.addEventListener('click', () => {
      const gid = h.getAttribute('data-group');
      const body = listEl.querySelector(`.group-body[data-group="${gid}"]`);
      if (!body) return;
      const arr = loadCollapsed();
      const idx = arr.indexOf(gid);
      if (idx === -1) {
        arr.push(gid);
        body.style.display = 'none';
        h.classList.add('collapsed');
      } else {
        arr.splice(idx,1);
        body.style.display = '';
        h.classList.remove('collapsed');
      }
      saveCollapsed(arr);
    });
    // keyboard accessibility
    h.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); h.click(); } });
  });
}

function deleteTarefa(id) {
  if (!confirm('Excluir tarefa do backlog?')) return;
  let tarefas = Store.getTarefas();
  tarefas = tarefas.filter(t => t.id !== id);
  Store.saveTarefas(tarefas);
  // remove from planejamentos
  let planej = Store.getPlanejamentos();
  planej.forEach(p => { p.tarefaIds = p.tarefaIds.filter(x => x !== id); });
  Store.savePlanejamentos(planej);
  renderBacklogList();
}

function editTarefa(id) {
  const tarefas = Store.getTarefas();
  const t = tarefas.find(x => x.id === id);
  if (!t) return;
  const novo = prompt('Título da tarefa', t.titulo);
  if (novo === null) return;
  t.titulo = novo.trim() || t.titulo;
  Store.saveTarefas(tarefas);
  renderBacklogList();
}

function scheduleHoje(id) {
  const hoje = Store.hoje();
  let planej = Store.getPlanejamentos();
  let p = planej.find(x => x.data === hoje);
  if (!p) { p = { data: hoje, tarefaIds: [] }; planej.push(p); }
  if (!p.tarefaIds.includes(id)) p.tarefaIds.push(id);
  Store.savePlanejamentos(planej);
  // also set tarefa.dataPlanejada
  const tarefas = Store.getTarefas();
  const t = tarefas.find(x => x.id === id);
  if (t) { t.dataPlanejada = hoje; Store.saveTarefas(tarefas); }
  renderBacklogList();
}
