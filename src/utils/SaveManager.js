// Persistência em localStorage: melhores pontuações, missões concluídas e preferências.
const KEY = 'skycourier_save';
const DEFAULTS = { best: { 1: 0, 2: 0 }, completed: [], sound: true, difficulty: 1 };

export default class SaveManager {
  static load() {
    try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; }
    catch { return { ...DEFAULTS }; }
  }
  static save(data) { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* modo privado */ } }
  static update(fn) { const d = SaveManager.load(); fn(d); SaveManager.save(d); return d; }
  static submit(level, score, won) {
    return SaveManager.update((d) => {
      d.best = { ...d.best, [level]: Math.max(d.best[level] || 0, score) };
      if (won && !d.completed.includes(level)) d.completed.push(level);
    });
  }
}
