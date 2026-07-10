/* objetivos.js — CRUD simples para Story 002 (Objetivos) */

window.init_objetivos = function() {
  renderObjetivosView();
};

function renderObjetivosView() {
  const container = document.getElementById('objetivos-view');
  if (!container) return;

  const objetivos = Store.getObjetivos();

  container.innerHTML = `
    <div class="mb-3">
      <div class="row g-2 align-items-end">
        <div class="col-7">
          <label class="form-label">Título</label>
          <input id="novo-objetivo-titulo" class="form-control" placeholder="Novo objetivo">
        </div>
        <div class="col-3">
          <label class="form-label">Cor</label>
          <input id="novo-objetivo-cor" type="color" class="form-control form-control-color" value="#4f46e5">
        </div>
        <div class="col-2">
          <button id="btn-add-objetivo" class="btn btn-primary w-100">Adicionar</button>
        </div>
      </div>
    </div>
    <div id="lista-objetivos"></div>
  `;

  document.getElementById('btn-add-objetivo').addEventListener('click', () => {
    const titulo = document.getElementById('novo-objetivo-titulo').value.trim();
    const cor = document.getElementById('novo-objetivo-cor').value || '#4f46e5';
    if (!titulo) return alert('Digite um título para o objetivo.');
    const objetivos = Store.getObjetivos();
    const id = 'o' + Date.now();
    objetivos.push({ id, titulo, ativo: true, cor });
    Store.saveObjetivos(objetivos);
    document.getElementById('novo-objetivo-titulo').value = '';
    renderObjetivosList();
  });

  renderObjetivosList();
}

function renderObjetivosList() {
  const listEl = document.getElementById('lista-objetivos');
  const objetivos = Store.getObjetivos();
  if (!objetivos.length) {
    listEl.innerHTML = '<div class="empty-state">Nenhum objetivo cadastrado.</div>';
    return;
  }

  listEl.innerHTML = objetivos.map(o => `
    <div class="section-card mb-2 objetivo-row" data-id="${o.id}">
      <div class="d-flex align-items-center justify-content-between">
        <div class="d-flex align-items-center gap-2">
          <div style="width:12px;height:12px;border-radius:50%;background:${o.cor}"></div>
          <div class="fw-semibold">${escHTML(o.titulo)}</div>
        </div>
        <div class="d-flex align-items-center gap-2">
          <div class="form-check form-switch">
            <input class="form-check-input objetivo-toggle" type="checkbox" ${o.ativo ? 'checked' : ''}>
          </div>
          <button class="btn btn-sm btn-outline-secondary btn-edit" title="Editar"><i class="bi bi-pencil" aria-hidden="true"></i><span class="visually-hidden">Editar</span></button>
          <button class="btn btn-sm btn-outline-danger btn-del" title="Excluir"><i class="bi bi-trash" aria-hidden="true"></i><span class="visually-hidden">Excluir</span></button>
        </div>
      </div>
    </div>
  `).join('');

  // bind events
  listEl.querySelectorAll('.objetivo-row').forEach(row => {
    const id = row.getAttribute('data-id');
    row.querySelector('.btn-del').addEventListener('click', () => {
      if (!confirm('Excluir objetivo? Essa ação removerá também as tarefas vinculadas.')) return;
      deleteObjetivo(id);
    });
    row.querySelector('.btn-edit').addEventListener('click', () => editObjetivo(id));
    row.querySelector('.objetivo-toggle').addEventListener('change', (e) => toggleAtivo(id, e.target.checked));
  });
}

function deleteObjetivo(id) {
  let objetivos = Store.getObjetivos();
  objetivos = objetivos.filter(o => o.id !== id);
  Store.saveObjetivos(objetivos);
  // optionally remove tasks linked to objetivo
  let tarefas = Store.getTarefas();
  tarefas = tarefas.filter(t => t.objetivoId !== id);
  Store.saveTarefas(tarefas);
  renderObjetivosList();
}

function editObjetivo(id) {
  const objetivos = Store.getObjetivos();
  const o = objetivos.find(x => x.id === id);
  if (!o) return;
  const novoTitulo = prompt('Título do objetivo', o.titulo);
  if (novoTitulo === null) return;
  const novaCor = prompt('Cor (hex)', o.cor) || o.cor;
  o.titulo = novoTitulo.trim() || o.titulo;
  o.cor = novaCor;
  Store.saveObjetivos(objetivos);
  renderObjetivosList();
}

function toggleAtivo(id, ativo) {
  const objetivos = Store.getObjetivos();
  const o = objetivos.find(x => x.id === id);
  if (!o) return;
  o.ativo = !!ativo;
  Store.saveObjetivos(objetivos);
  renderObjetivosList();
}
