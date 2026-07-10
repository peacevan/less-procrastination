/**
 * store.js — Camada de dados (LocalStorage)
 * Modelo: Objetivo > Tarefa > Subtarefa
 */

const Store = (() => {
  const KEYS = {
    objetivos:     'lp_objetivos',
    tarefas:       'lp_tarefas',
    planejamentos: 'lp_planejamentos',
    execucoes:     'lp_execucoes'
  };

  function get(key) {
    try {
      return JSON.parse(localStorage.getItem(key)) || [];
    } catch {
      return [];
    }
  }

  function set(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
  }

  function hoje() {
    return new Date().toISOString().split('T')[0];
  }

  function diasAtras(n) {
    return new Date(Date.now() - n * 86400000).toISOString().split('T')[0];
  }

  /**
   * Calcula execução: Σ(peso × progresso) / Σ(peso × 100)
   * Retorna inteiro 0–100.
   */
  function calcExecucao(tarefas) {
    if (!tarefas.length) return 0;
    const num = tarefas.reduce((s, t) => s + (t.peso * t.progresso), 0);
    const den = tarefas.reduce((s, t) => s + (t.peso * 100), 0);
    return den ? Math.round((num / den) * 100) : 0;
  }

  /**
   * Popula dados de demonstração quando o localStorage está vazio.
   */
  function seed() {
    if (get(KEYS.objetivos).length > 0) return;

    const objetivos = [
      { id: 'o1', titulo: 'Conseguir novo emprego', ativo: true,  cor: '#4f46e5' },
      { id: 'o2', titulo: 'Aprender inglês',        ativo: true,  cor: '#0891b2' },
      { id: 'o3', titulo: 'Finalizar projeto',      ativo: true,  cor: '#059669' }
    ];

    const data = hoje();

    const tarefas = [
      { id: 't1', objetivoId: 'o1', titulo: 'Atualizar currículo',       prioridade: 'alta',  peso: 3, progresso: 50,  dataPlanejada: data,          dataCriacao: diasAtras(3), subtarefas: [] },
      { id: 't2', objetivoId: 'o1', titulo: 'Enviar candidaturas',       prioridade: 'alta',  peso: 5, progresso: 0,   dataPlanejada: data,          dataCriacao: diasAtras(3), subtarefas: [] },
      { id: 't3', objetivoId: 'o2', titulo: 'Praticar listening 30min',  prioridade: 'media', peso: 2, progresso: 75,  dataPlanejada: data,          dataCriacao: diasAtras(1), subtarefas: [] },
      { id: 't4', objetivoId: 'o3', titulo: 'Implementar tela home',     prioridade: 'alta',  peso: 4, progresso: 100, dataPlanejada: data,          dataCriacao: diasAtras(1), subtarefas: [] },
      { id: 't5', objetivoId: 'o1', titulo: 'Pesquisar vagas no LinkedIn', prioridade: 'media', peso: 2, progresso: 0, dataPlanejada: diasAtras(2),  dataCriacao: diasAtras(5), subtarefas: [] },
      { id: 't6', objetivoId: 'o3', titulo: 'Revisar documentação',      prioridade: 'baixa', peso: 1, progresso: 25,  dataPlanejada: diasAtras(3),  dataCriacao: diasAtras(7), subtarefas: [] }
    ];

    // Add default scheduling fields and observação
    tarefas.forEach(t => {
      const dp = t.dataPlanejada;
      if (!t.horaInicioPrevista) t.horaInicioPrevista = dp + 'T09:00:00';
      if (!t.horaFimEstimado)   t.horaFimEstimado   = dp + 'T10:00:00';
      if (t.observacao === undefined) t.observacao = '';
    });

    const planejamentos = [
      { data, tarefaIds: ['t1', 't2', 't3', 't4'] }
    ];

    // Heatmap: últimos 90 dias com valores aleatórios (seed fixo p/ consistência)
    const execucoes = [];
    const vals = [0, 0, 25, 50, 75, 100];
    for (let i = 90; i >= 1; i--) {
      const d = diasAtras(i);
      const val = vals[Math.abs(i * 7 + 13) % vals.length];
      execucoes.push({ data: d, execucao: val });
    }

    set(KEYS.objetivos,     objetivos);
    set(KEYS.tarefas,       tarefas);
    set(KEYS.planejamentos, planejamentos);
    set(KEYS.execucoes,     execucoes);
  }

  return {
    getObjetivos:     () => get(KEYS.objetivos),
    getTarefas:       () => get(KEYS.tarefas),
    getPlanejamentos: () => get(KEYS.planejamentos),
    getExecucoes:     () => get(KEYS.execucoes),

    saveObjetivos:     (d) => set(KEYS.objetivos, d),
    saveTarefas:       (d) => set(KEYS.tarefas, d),
    savePlanejamentos: (d) => set(KEYS.planejamentos, d),
    saveExecucoes:     (d) => set(KEYS.execucoes, d),

    hoje,
    diasAtras,
    calcExecucao,
    seed
  };
})();
