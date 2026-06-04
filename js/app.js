// ─────────────────────────────────────────────────
//  app.js — inicialização e lista de lixeiras
// ─────────────────────────────────────────────────

const AppModule = (() => {

  function corPct(pct) {
    if (pct >= 80) return '#c0392b';
    if (pct >= 60) return '#b5860d';
    return '#2d6a4f';
  }

  function renderLista() {
    const el = document.getElementById('binList');
    el.innerHTML = CONFIG.lixeiras.map(lx => {
      const cor = corPct(lx.pct);
      return `
        <div class="bin-item ${lx.real ? 'active' : ''}"
             onclick="MapModule.focarLixeira(${lx.id})">
          <div class="bin-status" style="background:${cor}"></div>
          <div class="bin-info">
            <div class="bin-name">
              ${lx.nome}
              ${lx.real ? '<span style="color:#2d6a4f;font-size:10px;margin-left:4px;">real</span>' : ''}
            </div>
            <div class="bin-addr">${lx.addr}</div>
          </div>
          <div class="bin-pct" style="color:${cor}">${lx.pct}%</div>
        </div>
      `;
    }).join('');
  }

  function init() {
    // carrega lixeiras do localStorage (ou padrão)
    CONFIG.lixeiras = Storage.carregar();

    MapModule.init();
    renderLista();
    ThingSpeakModule.iniciar();
  }

  return { init, renderLista };

})();

window.addEventListener('DOMContentLoaded', () => AppModule.init());
