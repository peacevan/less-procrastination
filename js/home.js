/**
 * home.js — Lógica da tela Home (STORY-001)
 */

let _activeTarefaId = null;

// Inicialização SPA-friendly: expor `init_home` e deixar o roteador chamar quando necessário.
window.init_home = function() {
  Store.seed();
  renderHome();
  initProgressSheet();
};

// Para compatibilidade com carga direta sem roteador, inicializa se não houver hash ou for raiz.
if (!location.hash || location.hash === '#/' || location.hash === '#') {
  window.init_home();
}

function renderHome() {
  const hoje          = Store.hoje();
  const tarefas       = Store.getTarefas();
  const objetivos     = Store.getObjetivos();
  const planejamentos = Store.getPlanejamentos();
  const execucoes     = Store.getExecucoes();

  const now = new Date();
  document.getElementById('app-date').textContent =
    now.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });

  const planHoje    = planejamentos.find(p => p.data === hoje);
  const tarefasHoje = planHoje
    ? tarefas.filter(t => planHoje.tarefaIds.includes(t.id))
    : [];

  atualizarMetricas(tarefasHoje);
  renderObjetivos(objetivos.filter(o => o.ativo));
  // Pendências: tarefas do planejamento de hoje com progresso < 100
  const pendencias = tarefasHoje.filter(t => t.progresso < 100);
  renderPendencias(pendencias, objetivos);
  // Concluídas: tarefas do planejamento de hoje com progresso === 100
  const concluidas = tarefasHoje.filter(t => t.progresso === 100);
  renderConcluidas(concluidas, objetivos);
}

function atualizarMetricas(tarefasHoje) {
  const exec = Store.calcExecucao(tarefasHoje);
  document.getElementById('execucao-pct').textContent       = exec + '%';
  document.getElementById('procrastinacao-pct').textContent = (100 - exec) + '%';
}

// ----- Progress Bottom Sheet -----

function initProgressSheet() {
  document.getElementById('progress-overlay').addEventListener('click', closeSheet);
  document.querySelectorAll('.prog-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      // read additional fields
      const horaInicio = document.getElementById('progress-hora-inicio').value || null;
      const horaFim = document.getElementById('progress-hora-fim').value || null;
      const observacao = document.getElementById('progress-observacao').value || '';
      const novoProgresso = parseInt(btn.dataset.value, 10);

      // if user is starting the task (was 0 and now >0), check for important pendings
      const tarefas = Store.getTarefas();
      const tarefa = tarefas.find(t => t.id === _activeTarefaId) || {};
      const estavaZero = (tarefa.progresso === 0 || tarefa.progresso === undefined);
      if (estavaZero && novoProgresso > 0) {
        if (hasImportantPendings(_activeTarefaId)) {
          const ok = confirm('Você possui tarefas importantes pendentes. Deseja realmente iniciar outra atividade?');
          if (!ok) return;
        }
      }

      salvarProgresso(_activeTarefaId, novoProgresso, { horaInicio, horaFim, observacao });
      closeSheet();
    });
  });
}

function hasImportantPendings(activeId) {
  const hoje = Store.hoje();
  const tarefas = Store.getTarefas();
  const now = new Date();
  for (const t of tarefas) {
    if (t.id === activeId) continue;
    if ((typeof Status !== 'undefined') && Status.computeStatus(t, now) === 'atrasada' && t.progresso < 100) return true;
    if (t.dataPlanejada === hoje && t.progresso < 100) return true;
    if (t.prioridade === 'alta' && t.progresso < 100) return true;
  }
  return false;
}

function openSheet(tarefaId, titulo, progressoAtual) {
  _activeTarefaId = tarefaId;
  document.getElementById('progress-sheet-title').textContent = titulo;
  document.querySelectorAll('.prog-btn').forEach(btn => {
    btn.classList.toggle('active', parseInt(btn.dataset.value, 10) === progressoAtual);
  });
  document.getElementById('progress-overlay').classList.add('open');
  document.getElementById('progress-sheet').classList.add('open');

  // populate fields from tarefa
  const tarefas = Store.getTarefas();
  const t = tarefas.find(x => x.id === tarefaId) || {};
  const inicioEl = document.getElementById('progress-hora-inicio');
  const fimEl = document.getElementById('progress-hora-fim');
  const obsEl = document.getElementById('progress-observacao');
  if (t.horaInicioPrevista) {
    inicioEl.value = t.horaInicioPrevista.replace(':00Z', '').replace('Z','');
  } else inicioEl.value = '';
  if (t.horaFimEstimado) {
    fimEl.value = t.horaFimEstimado.replace(':00Z', '').replace('Z','');
  } else fimEl.value = '';
  obsEl.value = t.observacao || '';
}

function closeSheet() {
  _activeTarefaId = null;
  document.getElementById('progress-overlay').classList.remove('open');
  document.getElementById('progress-sheet').classList.remove('open');
}

function salvarProgresso(tarefaId, novoProgresso, opts = {}) {
  const tarefas = Store.getTarefas();
  const idx = tarefas.findIndex(t => t.id === tarefaId);
  if (idx === -1) return;
  tarefas[idx].progresso = novoProgresso;
  if (opts.horaInicio !== undefined && opts.horaInicio !== null) tarefas[idx].horaInicioPrevista = opts.horaInicio;
  if (opts.horaFim !== undefined && opts.horaFim !== null) tarefas[idx].horaFimEstimado = opts.horaFim;
  if (opts.observacao !== undefined) tarefas[idx].observacao = opts.observacao;
  Store.saveTarefas(tarefas);
  renderHome();
}

// ----- Renders -----

function renderObjetivos(objetivos) {
  const el = document.getElementById('objetivos-list');
  if (!objetivos.length) {
    el.innerHTML = '<div class="empty-state">Nenhum objetivo ativo.</div>';
    return;
  }
  el.innerHTML = objetivos.map(o => `
    <div class="objetivo-item">
      <div class="objetivo-dot" style="background:${o.cor}"></div>
      <span>${escHTML(o.titulo)}</span>
    </div>
  `).join('');
}

function renderConcluidas(tarefas, objetivos) {
  const listEl = document.getElementById('concluidas-list');
  if (!listEl) return;
  if (!tarefas.length) {
    listEl.innerHTML = '<div class="empty-state">Nenhuma tarefa concluída hoje.</div>';
    return;
  }
  listEl.innerHTML = tarefas.map(t => taskItemHTML(t, findObjetivo(objetivos, t.objetivoId))).join('');
  bindTaskClicks(listEl, tarefas);
}

function renderPendencias(pendencias, objetivos) {
  const section = document.getElementById('section-pendencias');
  if (!pendencias.length) { section.style.display = 'none'; return; }
  section.style.display = 'block';
  const el = document.getElementById('pendencias-list');
  el.innerHTML = pendencias.map(t => taskItemHTML(t, findObjetivo(objetivos, t.objetivoId))).join('');
  bindTaskClicks(el, pendencias);
}

function renderAtrasadas(atrasadas, objetivos) {
  // Atrasadas card removed from UI; keep noop for compatibility
  return;
}

function bindTaskClicks(container, tarefas) {
  container.querySelectorAll('.task-item').forEach((el, i) => {
    el.addEventListener('click', () => openSheet(tarefas[i].id, tarefas[i].titulo, tarefas[i].progresso));
  });
}

function renderHeatmap(execucoes, hoje, execucaoHoje) {
  // heatmap removed — function kept as noop for compatibility
  return;
}

// ----- Helpers -----

function heatClass(val) {
  if (val === undefined) return 'h-0';
  if (val >= 100) return 'h-100';
  if (val >= 75)  return 'h-75';
  if (val >= 50)  return 'h-50';
  if (val >= 25)  return 'h-25';
  return 'h-0';
}

function findObjetivo(objetivos, id) {
  return objetivos.find(o => o.id === id) || { titulo: 'sem objetivo', cor: '#94a3b8' };
}

function taskItemHTML(tarefa, objetivo) {
  const progClass = { 100: 'p-100', 75: 'p-75', 50: 'p-50', 25: 'p-25', 0: 'p-0' }[tarefa.progresso] || 'p-0';
  const now = new Date();
  const status = (typeof Status !== 'undefined') ? Status.computeStatus(tarefa, now) : 'nao_iniciada';
  const statusLabel = {
    'concluido': 'Concluído',
    'nao_iniciada': 'Não iniciada',
    'em_andamento': 'Em andamento',
    'atrasada': 'Atrasada'
  }[status] || status;

  const statusIcon = {
    'concluido': '<i class="bi bi-check-circle-fill text-success" aria-hidden="true"></i>',
    'nao_iniciada': '<i class="bi bi-clock text-muted" aria-hidden="true"></i>',
    'em_andamento': '<i class="bi bi-clock text-warning" aria-hidden="true"></i>',
    'atrasada': '<i class="bi bi-clock-fill text-danger" aria-hidden="true"></i>'
  }[status] || '<i class="bi bi-circle text-muted" aria-hidden="true"></i>';

  const inicio = tarefa.horaInicioPrevista ? new Date(tarefa.horaInicioPrevista) : null;
  const fim = tarefa.horaFimEstimado ? new Date(tarefa.horaFimEstimado) : null;
  const timeStr = inicio && fim
    ? (inicio.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' → ' + fim.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }))
    : '';

  // classes
  const classes = ['task-item'];
  if (status === 'atrasada') classes.push('atrasada');
  if (status === 'em_andamento') classes.push('em-andamento');
  if (tarefa.progresso < 100 && tarefa.dataPlanejada === Store.hoje()) classes.push('pendencia');

  return `
    <div class="${classes.join(' ')}" role="button" tabindex="0">
      <div class="task-priority priority-${tarefa.prioridade}"></div>
      <div class="task-info">
        <div class="task-title">${escHTML(tarefa.titulo)}</div>
        <div class="task-meta" style="color:${objetivo.cor}">${escHTML(objetivo.titulo)} ${timeStr ? ' · ' + timeStr : ''}</div>
      </div>
      <div class="task-progress">
        <span class="status-icon" title="${escHTML(statusLabel)}">${statusIcon}<span class="visually-hidden">${escHTML(statusLabel)}</span></span>
        <span class="progress-badge ${progClass}">${tarefa.progresso}%</span>
      </div>
    </div>
  `;
}

function escHTML(str) {
  const d = document.createElement('div');
  d.appendChild(document.createTextNode(str || ''));
  return d.innerHTML;
}
