// status.js — lógica de status de tarefa (Node + Browser)
(function(root, factory){
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = factory();
  } else {
    root.Status = factory();
  }
})(this, function(){
  function parseDateTime(dt) {
    if (!dt) return null;
    return new Date(dt);
  }

  function computeStatus(tarefa, now = new Date()) {
    const prog = Number(tarefa.progresso || 0);
    if (prog === 100) return 'concluido';
    if (prog === 0) return 'nao_iniciada';

    const inicio = parseDateTime(tarefa.horaInicioPrevista);
    const fim    = parseDateTime(tarefa.horaFimEstimado);

    if (fim && now > fim && prog < 100) return 'atrasada';
    if (inicio && fim && now >= inicio && now <= fim && prog > 0 && prog < 100) return 'em_andamento';

    // fallback: progresso parcial então em andamento
    if (prog > 0 && prog < 100) return 'em_andamento';

    return 'nao_iniciada';
  }

  return { computeStatus };
});
