/* backlog.js — Story 003: Backlog */

window.init_backlog = function () {
  renderBacklogView();
};

// ─── helpers ───────────────────────────────────────────────────
function escHTML(s) {
  return String(s || '').replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

function loadGroupState() {
  try { return JSON.parse(localStorage.getItem('lp_backlog_groups') || '{}'); } catch { return {}; }
}

function saveGroupState(oid, collapsed) {
  const s = loadGroupState();
  s[oid] = !!collapsed;
  localStorage.setItem('lp_backlog_groups', JSON.stringify(s));
}

// ─── main view ─────────────────────────────────────────────────
function renderBacklogView() {
  const container = document.getElementById('backlog-view');
  if (!container) return;

  container.innerHTML = `
    <div class="px-3 pt-3 pb-2">
      <div class="mb-2">
        <label class="form-label">Título da tarefa</label>
        <input id="novo-titulo" class="form-control" placeholder="Ex: Revisar proposta">
      </div>
      <div class="mb-2">
        <label class="form-label">Objetivo</label>
        <select id="novo-objetivo" class="form-select"></select>
      </div>
      <div class="row g-2 mb-2">
        <div class="col-9">
          <label class="form-label">Prioridade</label>
          <select id="novo-prioridade" class="form-select">
            <option value="baixa">Baixa</option>
            <option value="media">Média</option>
            <option value="alta">Alta</option>
          </select>
        </div>
        <div class="col-3">
          <label class="form-label">Peso</label>
          <input id="novo-peso" type="number" min="1" max="10" value="1" class="form-control">
        </div>
      </div>
      <button id="btn-add-tarefa" class="btn btn-primary w-100 mb-3">Adicionar ao Backlog</button>
    </div>
    <div id="lista-backlog" class="px-2"></div>
  `;

  // populate objetivo select
  const objetivos = Store.getObjetivos();
  const selObj = document.getElementById('novo-objetivo');
  selObj.innerHTML = '<option value="">— Sem objetivo —</option>' +
    objetivos.map(o => `<option value="${o.id}">${escHTML(o.titulo)}</option>`).join('');

  document.getElementById('btn-add-tarefa').addEventListener('click', addTarefa);

  renderBacklogList();
}

// ─── list render ───────────────────────────────────────────────
function renderBacklogList() {
  const listEl = document.getElementById('lista-backlog');
  if (!listEl) return;

  Store.seed();
  const tarefas = Store.getTarefas();
  const objetivos = Store.getObjetivos();
  const groupState = loadGroupState();

  const withoutObj = tarefas.filter(t => !t.objetivoId).sort((a, b) => a.titulo.localeCompare(b.titulo));
  const withObj = tarefas.filter(t => !!t.objetivoId);

  // build map objetivoId -> tasks
  const groups = {};
  withObj.forEach(t => {
    groups[t.objetivoId] = groups[t.objetivoId] || [];
    groups[t.objetivoId].push(t);
  });

  // sort objective ids alphabetically
  const objMap = {};
  objetivos.forEach(o => { objMap[o.id] = o; });
  const objetivoOrder = Object.keys(groups).sort((a, b) => {
    return (objMap[a]?.titulo || '').localeCompare(objMap[b]?.titulo || '');
  });

  function taskItemHTML(t) {
    return `
      <div class="task-item mb-1" data-id="${t.id}">
        <div class="task-priority priority-${t.prioridade || 'baixa'}"></div>
        <div class="task-info">
          <div class="task-title fw-semibold">${escHTML(t.titulo)}</div>
        </div>
        <div class="action-icons d-flex align-items-center" style="margin-left:8px">
          <button class="icon-btn text-success btn-schedule" title="Agendar Hoje"><i class="bi bi-calendar-plus"></i></button>
          <button class="icon-btn text-secondary btn-edit" title="Editar"><i class="bi bi-pencil"></i></button>
          <button class="icon-btn text-danger btn-del" title="Excluir"><i class="bi bi-trash"></i></button>
        </div>
      </div>`;
  }

  function groupHTML(title, gid, items, color) {
    const count = items.length;
    const collapsed = !!groupState[gid];
    const colorStyle = color ? `style="color:${color}"` : '';
    return `
      <div class="group" data-gid="${gid}">
        <div class="group-header" data-gid="${gid}" role="button" tabindex="0" ${colorStyle}>
          <span class="group-title">${escHTML(title)}</span>
          <span class="group-count">${count}</span>
          <button class="collapse-toggle" aria-label="Expandir/Retrair">
            <i class="bi ${collapsed ? 'bi-chevron-down' : 'bi-chevron-up'}"></i>
          </button>
        </div>
        <div class="group-list${collapsed ? ' collapsed' : ''}">
          ${items.map(taskItemHTML).join('')}
        </div>
      </div>`;
  }

  let html = '';

  if (withoutObj.length) {
    html += groupHTML('Sem objetivo', 'noobj', withoutObj, null);
    if (objetivoOrder.length) html += '<hr class="group-sep">';
  }

  objetivoOrder.forEach((oid, idx) => {
    const obj = objMap[oid] || { titulo: oid };
    const list = (groups[oid] || []).sort((a, b) => a.titulo.localeCompare(b.titulo));
    html += groupHTML(obj.titulo, oid, list, obj.cor);
    if (idx < objetivoOrder.length - 1) html += '<hr class="group-sep">';
  });

  if (!html) {
    html = '<div class="empty-state text-muted px-2 py-4 text-center">Nenhuma tarefa no backlog.</div>';
  }

  listEl.innerHTML = html;

  // bind group header toggle
  listEl.querySelectorAll('.group-header').forEach(h => {
    const toggle = () => {
      const gid = h.getAttribute('data-gid');
      const gl = listEl.querySelector(`.group[data-gid="${gid}"] .group-list`);
      if (!gl) return;
      const now = gl.classList.toggle('collapsed');
      const icon = h.querySelector('.collapse-toggle i');
      if (icon) icon.className = 'bi ' + (now ? 'bi-chevron-down' : 'bi-chevron-up');
      saveGroupState(gid, now);
    };
    h.addEventListener('click', toggle);
    h.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
  });

  // bind action buttons (stopPropagation so they don't trigger header toggle)
  listEl.querySelectorAll('.task-item').forEach(el => {
    const id = el.getAttribute('data-id');
    el.querySelector('.btn-del')?.addEventListener('click', e => { e.stopPropagation(); deleteTarefa(id); });
    el.querySelector('.btn-edit')?.addEventListener('click', e => { e.stopPropagation(); editTarefa(id); });
    el.querySelector('.btn-schedule')?.addEventListener('click', e => { e.stopPropagation(); scheduleHoje(id); });
  });
}

// ─── actions ───────────────────────────────────────────────────
function addTarefa() {
  const titulo = (document.getElementById('novo-titulo')?.value || '').trim();
  if (!titulo) { alert('Informe o título da tarefa.'); return; }
  const objetivoId = document.getElementById('novo-objetivo')?.value || '';
  const prioridade = document.getElementById('novo-prioridade')?.value || 'baixa';
  const peso = parseInt(document.getElementById('novo-peso')?.value || '1', 10) || 1;

  const tarefas = Store.getTarefas();
  const nova = {
    id: 't' + Date.now(),
    objetivoId: objetivoId || null,
    titulo,
    prioridade,
    peso,
    progresso: 0,
    dataPlanejada: null,
    dataCriacao: Store.hoje(),
    horaInicioPrevista: '',
    horaFimEstimado: '',
    observacao: '',
    subtarefas: []
  };
  tarefas.push(nova);
  Store.saveTarefas(tarefas);

  document.getElementById('novo-titulo').value = '';
  renderBacklogList();
}

function deleteTarefa(id) {
  if (!confirm('Excluir tarefa?')) return;
  let tarefas = Store.getTarefas().filter(t => t.id !== id);
  Store.saveTarefas(tarefas);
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
  const tarefas = Store.getTarefas();
  const t = tarefas.find(x => x.id === id);
  if (t) { t.dataPlanejada = hoje; Store.saveTarefas(tarefas); }
  renderBacklogList();
}
