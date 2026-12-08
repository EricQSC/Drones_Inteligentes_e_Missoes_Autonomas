// Configuração dos 2 níveis (requisito mínimo). Posições são sorteadas em cada partida (aleatoriedade controlada).
export const LEVELS = {
  1: { name: 'Fábrica – Entrega de componentes', time: 90, cargos: 2, winds: 1, forklifts: 2, arms: 0, rogues: 0, stations: 1 },
  2: { name: 'Armazém – Ventos e tráfego', time: 110, cargos: 3, winds: 3, forklifts: 2, arms: 2, rogues: 2, stations: 2 },
};
// Multiplicador de consumo de bateria por dificuldade
export const DIFFICULTY = [
  { name: 'Fácil', drain: 0.8 },
  { name: 'Normal', drain: 1 },
  { name: 'Difícil', drain: 1.3 },
];
