/* execucao.js — Story 005: Execução */

const ATIVA_KEY = 'lp_execucao_ativa'; // id da tarefa sendo executada

window.init_execucao = function () {
  Store.seed();
  renderExecucaoView();
};

// ─── helpers ─────────────────────────────────────────────────────────────────
function excEscHTML(s) {
  return String(s || '').replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

function getAtivaId() {
  return localStorage.getItem(ATIVA_KEY) || null;
}

function setAtivaId(id) {
  if (id) localStorage.setItem(ATIVA_KEY, id);
  else localStorage.removeItem(ATIVA_KEY);
}

function temPendentesImportantes(ignorarId) {
  const hoje = Store.hoje();
  const now = new Date();
  return Store.getTarefas().some(t => {
    if (t.id === ignorarId || (t.progresso || 0) >= 100) return false;
    if ((typeof Status !== 'undefined') && Status.computeStatus(t, now) === 'atrasada') return true;
    if (t.dataPlanejada === hoje && t.prioridade === 'alta') return true;
    return false;
  });
}

function getObjetivoTitulo(objetivos, oid) {
  return (objetivos.find(o => o.id === oid) || {}).titulo || '';
}

// ─── render principal ─────────────────────────────────────────────────────────
function renderExecucaoView() {
  const hoje = Store.hoje();
  const tarefas = Store.getTarefas();
  const objetivos = Store.getObjetivos();
  const planejamentos = Store.getPlanejamentos();
  const planHoje = planejamentos.find(p => p.data === hoje);
  const tarefasHoje = planHoje
    ? tarefas.filter(t => planHoje.tarefaIds.includes(t.id))
    : [];

  // métricas
  const metEl = document.getElementById('execucao-metricas');
  if (metEl) {
    const exec = Store.calcExecucao(tarefasHoje);
    metEl.innerHTML = `
      <div class="col-6">
        <div class="metric-box metric-success">
          <div class="metric-value">${exec}%</div>
          <div class="metric-label">Execução</div>
        </div>
      </div>
      <div class="col-6">
        <div class="metric-box metric-danger">
          <div class="metric-value">${100 - exec}%</div>
          <div class="metric-label">Procrastinação</div>
        </div>
      </div>`;
  }

  const ativaId = getAtivaId();
  const ativa = tarefasHoje.find(t => t.id === ativaId) || null;

  renderAtivaBox(ativa, objetivos);
  renderPendentesList(tarefasHoje.filter(t => (t.progresso || 0) < 100 && t.id !== ativaId), objetivos);
  renderConcluidasList(tarefasHoje.filter(t => (t.progresso || 0) >= 100), objetivos);
}

// ─── tarefa ativa ─────────────────────────────────────────────────────────────
function renderAtivaBox(ativa, objetivos) {
  const el = document.getElementById('execucao-ativa');
  if (!el) return;

  if (!ativa) {
    el.innerHTML = `
      <div class="execucao-empty-ativa text-muted text-center py-4">
        <i class="bi bi-play-circle" style="font-size:2.5rem"></i>
        <div class="mt-2">Selecione uma tarefa abaixo para iniciar.</div>
      </div>`;
    return;
  }

  const objTitulo = getObjetivoTitulo(objetivos, ativa.objetivoId);
  const prog = ativa.progresso || 0;

  el.innerHTML = `
    <div class="execucao-card-ativa card border-0 mb-3">
      <div class="card-body">
        <div class="d-flex align-items-center justify-content-between mb-1">
          <span class="badge bg-success">Em execução</span>
          <button class="btn btn-sm btn-outline-secondary" id="btn-pausar">
            <i class="bi bi-pause-fill"></i> Pausar
          </button>
        </div>
        ${objTitulo ? `<div class="text-muted" style="font-size:0.78rem">${excEscHTML(objTitulo)}</div>` : ''}
        <h5 class="card-title mt-1 mb-3">${excEscHTML(ativa.titulo)}</h5>

        <div class="mb-2 text-muted" style="font-size:0.8rem">Progresso atual: <strong>${prog}%</strong></div>
        <div class="progress mb-3" style="height:8px">
          <div class="progress-bar bg-success" style="width:${prog}%"></div>
        </div>

        <div class="d-flex gap-2 flex-wrap" id="exec-prog-btns">
          ${[0, 25, 50, 75, 100].map(v => `
            <button class="btn btn-sm ${v === prog ? 'btn-success' : 'btn-outline-success'} exec-prog-btn flex-fill" data-value="${v}">${v}%</button>
          `).join('')}
        </div>
      </div>
    </div>`;

  // bind progress buttons
  el.querySelectorAll('.exec-prog-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const novoProgresso = parseInt(btn.dataset.value, 10);
      salvarProgressoExecucao(ativa.id, novoProgresso);
    });
  });

  // bind pause
  el.querySelector('#btn-pausar')?.addEventListener('click', () => {
    setAtivaId(null);
    renderExecucaoView();
  });
}

// ─── lista pendentes ──────────────────────────────────────────────────────────
function renderPendentesList(pendentes, objetivos) {
  const el = document.getElementById('execucao-pendentes');
  if (!el) return;

  if (!pendentes.length) {
    el.innerHTML = `<div class="section-title mt-3">Pendentes</div><div class="empty-state text-muted py-2">Sem tarefas pendentes para hoje.</div>`;
    return;
  }

  const items = pendentes.map(t => {
    const objTitulo = getObjetivoTitulo(objetivos, t.objetivoId);
    const prog = t.progresso || 0;
    return `
      <div class="task-item mb-2" data-id="${t.id}">
        <div class="task-priority priority-${t.prioridade || 'baixa'}"></div>
        <div class="task-info">
          <div class="task-title">${excEscHTML(t.titulo)}</div>
          ${objTitulo ? `<div class="task-objetivo">${excEscHTML(objTitulo)}</div>` : ''}
          <div class="mt-1" style="font-size:0.75rem;color:var(--color-muted)">${prog}% concluído</div>
        </div>
        <button class="btn btn-sm btn-primary btn-iniciar ms-2" data-id="${t.id}">
          <i class="bi bi-play-fill"></i>
        </button>
      </div>`;
  }).join('');

  el.innerHTML = `
    <h6 class="section-title mt-3">Pendentes <span class="badge bg-secondary ms-1">${pendentes.length}</span></h6>
    ${items}`;

  el.querySelectorAll('.btn-iniciar').forEach(btn => {
    btn.addEventListener('click', () => iniciarTarefa(btn.getAttribute('data-id')));
  });
}

// ─── lista concluídas ─────────────────────────────────────────────────────────
function renderConcluidasList(concluidas, objetivos) {
  const el = document.getElementById('execucao-concluidas');
  if (!el || !concluidas.length) {
    if (el) el.innerHTML = '';
    return;
  }

  const items = concluidas.map(t => `
    <div class="task-item mb-1">
      <div class="task-priority priority-baixa" style="background:var(--color-success)"></div>
      <div class="task-info">
        <div class="task-title text-decoration-line-through text-muted">${excEscHTML(t.titulo)}</div>
      </div>
      <i class="bi bi-check-circle-fill text-success ms-2"></i>
    </div>`).join('');

  el.innerHTML = `
    <h6 class="section-title mt-3">Concluídas <span class="badge bg-success ms-1">${concluidas.length}</span></h6>
    ${items}`;
}

// ─── ações ────────────────────────────────────────────────────────────────────
function iniciarTarefa(id) {
  const ativaId = getAtivaId();

  // se já há uma tarefa ativa diferente, avisa
  if (ativaId && ativaId !== id) {
    if (temPendentesImportantes(id)) {
      const ok = confirm('Você possui tarefas importantes pendentes.\n\nDeseja realmente iniciar outra atividade?');
      if (!ok) return;
    }
  }

  setAtivaId(id);

  // se progresso = 0, move para 25 automaticamente
  const tarefas = Store.getTarefas();
  const t = tarefas.find(x => x.id === id);
  if (t && (t.progresso || 0) === 0) {
    t.progresso = 25;
    Store.saveTarefas(tarefas);
    atualizarExecucaoDia();
  }

  renderExecucaoView();
}

function salvarProgressoExecucao(id, progresso) {
  const tarefas = Store.getTarefas();
  const t = tarefas.find(x => x.id === id);
  if (!t) return;

  t.progresso = progresso;
  Store.saveTarefas(tarefas);
  atualizarExecucaoDia();

  // se concluiu, limpa tarefa ativa
  if (progresso >= 100) setAtivaId(null);

  renderExecucaoView();
}

function atualizarExecucaoDia() {
  const hoje = Store.hoje();
  const tarefas = Store.getTarefas();
  const planejamentos = Store.getPlanejamentos();
  const planHoje = planejamentos.find(p => p.data === hoje);
  const tarefasHoje = planHoje ? tarefas.filter(t => planHoje.tarefaIds.includes(t.id)) : [];

  const exec = Store.calcExecucao(tarefasHoje);
  const execucoes = Store.getExecucoes();
  const idx = execucoes.findIndex(e => e.data === hoje);
  if (idx >= 0) execucoes[idx].execucao = exec;
  else execucoes.push({ data: hoje, execucao: exec });
  Store.saveExecucoes(execucoes);
}
