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
  renderPendencias(tarefasHoje.filter(t => t.progresso < 100), objetivos);
  renderPlanejamento(tarefasHoje, objetivos);
  renderAtrasadas(tarefas.filter(t => t.dataPlanejada < hoje && t.progresso < 100), objetivos);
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
      salvarProgresso(_activeTarefaId, parseInt(btn.dataset.value, 10));
      closeSheet();
    });
  });
}

function openSheet(tarefaId, titulo, progressoAtual) {
  _activeTarefaId = tarefaId;
  document.getElementById('progress-sheet-title').textContent = titulo;
  document.querySelectorAll('.prog-btn').forEach(btn => {
    btn.classList.toggle('active', parseInt(btn.dataset.value, 10) === progressoAtual);
  });
  document.getElementById('progress-overlay').classList.add('open');
  document.getElementById('progress-sheet').classList.add('open');
}

function closeSheet() {
  _activeTarefaId = null;
  document.getElementById('progress-overlay').classList.remove('open');
  document.getElementById('progress-sheet').classList.remove('open');
}

function salvarProgresso(tarefaId, novoProgresso) {
  const tarefas = Store.getTarefas();
  const idx = tarefas.findIndex(t => t.id === tarefaId);
  if (idx === -1) return;
  tarefas[idx].progresso = novoProgresso;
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

function renderPlanejamento(tarefas, objetivos) {
  const listEl  = document.getElementById('planejamento-list');
  const emptyEl = document.getElementById('planejamento-empty');
  if (!tarefas.length) {
    listEl.style.display  = 'none';
    emptyEl.style.display = 'block';
    return;
  }
  emptyEl.style.display = 'none';
  // Separate concluded tasks from remaining
  const concluidas = tarefas.filter(t => t.progresso === 100);
  const restantes = tarefas.filter(t => t.progresso < 100);

  let html = '';
  if (concluidas.length) {
    html += '<div class="subsection"><h6 class="section-title">Concluídas</h6>';
    html += concluidas.map(t => taskItemHTML(t, findObjetivo(objetivos, t.objetivoId))).join('');
    html += '</div>';
  }
  html += '<div class="subsection"><h6 class="section-title">Planejamento de Hoje</h6>';
  html += restantes.map(t => taskItemHTML(t, findObjetivo(objetivos, t.objetivoId))).join('');
  html += '</div>';

  listEl.innerHTML = html;
  const displayed = concluidas.concat(restantes);
  bindTaskClicks(listEl, displayed);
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
  const section = document.getElementById('section-atrasadas');
  if (!atrasadas.length) { section.style.display = 'none'; return; }
  section.style.display = 'block';
  const el = document.getElementById('atrasadas-list');
  el.innerHTML = atrasadas.map(t => taskItemHTML(t, findObjetivo(objetivos, t.objetivoId))).join('');
  bindTaskClicks(el, atrasadas);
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
        <span class="status-badge">${escHTML(statusLabel)}</span>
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
