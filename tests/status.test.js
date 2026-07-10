const assert = require('assert');
const Status = require('../js/status.js');

// Helper to build task
function task(props) {
  return Object.assign({ progresso: 0, horaInicioPrevista: null, horaFimEstimado: null }, props);
}

// Test: concluido
let t = task({ progresso: 100 });
assert.strictEqual(Status.computeStatus(t, new Date()), 'concluido');

// Test: não iniciada
t = task({ progresso: 0 });
assert.strictEqual(Status.computeStatus(t, new Date()), 'nao_iniciada');

// Test: em andamento during window
const hoje = new Date();
const inicio = new Date(hoje.getTime() - 5 * 60 * 1000); // 5 minutes ago
const fim = new Date(hoje.getTime() + 60 * 60 * 1000); // 1h from now
t = task({ progresso: 20, horaInicioPrevista: inicio.toISOString(), horaFimEstimado: fim.toISOString() });
assert.strictEqual(Status.computeStatus(t, new Date()), 'em_andamento');

// Test: atrasada after fim
const pastInicio = new Date(hoje.getTime() - 2 * 60 * 60 * 1000);
const pastFim = new Date(hoje.getTime() - 60 * 60 * 1000);
t = task({ progresso: 50, horaInicioPrevista: pastInicio.toISOString(), horaFimEstimado: pastFim.toISOString() });
assert.strictEqual(Status.computeStatus(t, new Date()), 'atrasada');

console.log('All status tests passed');
