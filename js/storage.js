// ─────────────────────────────────────────────────
//  storage.js — salva/carrega lixeiras no localStorage
// ─────────────────────────────────────────────────

const Storage = (() => {

  const KEY = 'lixeiraiot_bins';

  function carregar() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const salvas = JSON.parse(raw);
        // garante que a lixeira real sempre existe
        const temReal = salvas.some(l => l.real);
        if (temReal) return salvas;
      }
    } catch(e) {}
    return CONFIG.lixeirasDefault.map(l => ({ ...l }));
  }

  function salvar(lixeiras) {
    try {
      localStorage.setItem(KEY, JSON.stringify(lixeiras));
    } catch(e) {
      console.warn('Storage erro:', e);
    }
  }

  function proximoId(lixeiras) {
    return Math.max(...lixeiras.map(l => l.id), 0) + 1;
  }

  return { carregar, salvar, proximoId };

})();
