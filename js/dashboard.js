// dashboard.js — renderiza uma visão simples de métricas

function init_dashboard() {
  Store.seed();
  const objetivos = Store.getObjetivos();
  const tarefas = Store.getTarefas();
  const hoje = Store.hoje();

  const totalObjetivos = objetivos.length;
  const totalTarefas = tarefas.length;
  const concluidas = tarefas.filter(t => (t.progresso || 0) >= 100).length;
  const planejadasHoje = tarefas.filter(t => t.dataPlanejada === hoje).length;
  const execPercent = Store.calcExecucao(tarefas);

  const el = document.getElementById('dashboard-view');
  if (!el) return;

  el.innerHTML = `
    <div class="row g-3">
      <div class="col-6">
        <div class="metric-box metric-success">
          <div class="metric-value">${execPercent}%</div>
          <div class="metric-label">Execução</div>
        </div>
      </div>
      <div class="col-6">
        <div class="metric-box metric-danger">
          <div class="metric-value">${100 - execPercent}%</div>
          <div class="metric-label">Procrastinação</div>
        </div>
      </div>
    </div>

    <div class="section-card mt-3">
      <h6 class="section-title"><i class="bi bi-list-task me-1"></i>Resumo</h6>
      <div class="row g-2">
        <div class="col-4"><strong>${totalObjetivos}</strong><div class="text-muted">Objetivos</div></div>
        <div class="col-4"><strong>${totalTarefas}</strong><div class="text-muted">Tarefas</div></div>
        <div class="col-4"><strong>${concluidas}</strong><div class="text-muted">Concluídas</div></div>
      </div>
    </div>

    <div class="section-card mt-3">
      <h6 class="section-title"><i class="bi bi-calendar-day me-1"></i>Hoje</h6>
      <div>Planejadas hoje: <strong>${planejadasHoje}</strong></div>
    </div>

    <div class="section-card mt-3">
      <h6 class="section-title"><i class="bi bi-trophy me-1"></i>Objetivos</h6>
      <div id="dash-objetivos-list"></div>
    </div>

    <div class="section-card mt-3">
      <h6 class="section-title"><i class="bi bi-clock-history me-1"></i>Últimas tarefas</h6>
      <div id="dash-recent-list"></div>
    </div>
    
    <div class="section-card mt-3">
      <h6 class="section-title"><i class="bi bi-calendar-week me-1"></i>Histórico (14 dias)</h6>
      <canvas id="dash-line" width="400" height="120"></canvas>
    </div>

    <div class="section-card mt-3">
      <h6 class="section-title"><i class="bi bi-grid-3x3-gap-fill me-1"></i>Heatmap de Execução (90 dias)</h6>
      <div id="dash-heatmap" class="heatmap" aria-hidden="false"></div>
      <div class="heatmap-legend" aria-hidden="false"><div class="box heatmap-0"></div><div class="box heatmap-25"></div><div class="box heatmap-50"></div><div class="box heatmap-75"></div><div class="box heatmap-100"></div></div>
    </div>
  `;

  renderDashObjetivos(objetivos, tarefas);
  renderDashRecent(tarefas);
  renderDashLineChart();
  renderDashHeatmap();
}

function renderDashLineChart() {
  const ctx = document.getElementById('dash-line');
  if (!ctx || typeof Chart === 'undefined') return;
  const execs = Store.getExecucoes();
  // last 14 days
  const last = execs.slice(-14);
  const labels = last.map(e => e.data.replace(/2026-07-/, '').slice(5));
  const data = last.map(e => e.execucao || 0);
  try {
    new Chart(ctx.getContext('2d'), {
      type: 'line',
      data: { labels, datasets: [{ label: 'Execução %', data, borderColor: '#10b981', backgroundColor: 'rgba(16,185,129,0.12)', tension: 0.2 }] },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { suggestedMin: 0, suggestedMax: 100 } } }
    });
  } catch (e) { /* ignore chart errors */ }
}

function renderDashHeatmap() {
  const el = document.getElementById('dash-heatmap');
  if (!el) return;
  const execs = Store.getExecucoes();
  // render last 90 days as small squares
  const last = execs.slice(-90);
  el.innerHTML = last.map(e => {
    const v = e.execucao || 0;
    const cls = v >= 100 ? 'heatmap-100' : v >= 75 ? 'heatmap-75' : v >= 50 ? 'heatmap-50' : v >=25 ? 'heatmap-25' : 'heatmap-0';
    const title = `${e.data}: ${v}%`;
    return `<div class="heatmap-day ${cls}" title="${title}" aria-label="${title}"></div>`;
  }).join('');
}

function renderDashObjetivos(objetivos, tarefas) {
  const container = document.getElementById('dash-objetivos-list');
  if (!container) return;
  if (!objetivos.length) { container.innerHTML = '<div class="empty-state">Sem objetivos cadastrados.</div>'; return; }

  container.innerHTML = objetivos.map(o => {
    const count = tarefas.filter(t => t.objetivoId === o.id).length;
    return `<div class="d-flex align-items-center mb-2"><div style="width:10px;height:10px;background:${o.cor||'#ddd'};border-radius:3px;margin-right:8px"></div><div class="flex-grow-1">${escapeHtml(o.titulo)}</div><div class="text-muted ms-2">${count}</div></div>`;
  }).join('');
}

function renderDashRecent(tarefas) {
  const container = document.getElementById('dash-recent-list');
  if (!container) return;
  const recent = tarefas.slice().sort((a,b) => (b.dataCriacao||'').localeCompare(a.dataCriacao||'')).slice(0,6);
  if (!recent.length) { container.innerHTML = '<div class="empty-state">Nenhuma tarefa ainda.</div>'; return; }
  container.innerHTML = recent.map(t => `
    <div class="task-item">
      <div class="task-info">
        <div class="task-title">${escapeHtml(t.titulo)}</div>
        <div class="task-objetivo">${t.dataPlanejada || ''}</div>
      </div>
      <div class="task-progress">
        <span class="progress-badge p-${Math.min(100, Math.max(0, Math.round(t.progresso||0)))}">${t.progresso || 0}%</span>
      </div>
    </div>
  `).join('');
}

function escapeHtml(s) {
  return String(s || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;"})[c]);
}
