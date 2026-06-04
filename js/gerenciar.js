// ─────────────────────────────────────────────────
//  gerenciar.js — painel de gerenciamento de lixeiras
// ─────────────────────────────────────────────────

const GerenciarModule = (() => {

  // ── Modal: adicionar nova lixeira via clique no mapa ──

  function abrirModal(lat, lng) {
    const id = Storage.proximoId(CONFIG.lixeiras);
    document.getElementById('novaLat').value    = lat.toFixed(6);
    document.getElementById('novaLng').value    = lng.toFixed(6);
    document.getElementById('novoNome').value   = 'Lixeira ' + String(id).padStart(2, '0');
    document.getElementById('novoAddr').value   = '';
    document.getElementById('novoPct').value    = '50';
    document.getElementById('novaCoords').value = lat.toFixed(6) + ', ' + lng.toFixed(6);
    document.getElementById('modalAdicionar').classList.add('show');
  }

  function fecharModal() {
    document.getElementById('modalAdicionar').classList.remove('show');
  }

  function salvarNova() {
    const lat  = parseFloat(document.getElementById('novaLat').value);
    const lng  = parseFloat(document.getElementById('novaLng').value);
    const nome = document.getElementById('novoNome').value.trim() || 'Nova lixeira';
    const addr = document.getElementById('novoAddr').value.trim() || 'Leopoldina, MG';
    const pct  = parseInt(document.getElementById('novoPct').value) || 0;

    const nova = {
      id:    Storage.proximoId(CONFIG.lixeiras),
      nome, addr, lat, lng,
      real:  false,
      pct,
      peso:  0,
      nivel: 0
    };

    CONFIG.lixeiras.push(nova);
    Storage.salvar(CONFIG.lixeiras);
    MapModule.criarMarker(nova);
    MapModule.atualizarMeta();
    AppModule.renderLista();
    fecharModal();
  }

  // ── Drawer: gerenciar todas as lixeiras ──

  function abrir() {
    renderDrawer();
    document.getElementById('drawerOverlay').classList.add('show');
    document.getElementById('drawer').classList.add('open');
  }

  function fechar() {
    document.getElementById('drawerOverlay').classList.remove('show');
    document.getElementById('drawer').classList.remove('open');
  }

  function renderDrawer() {
    const body = document.getElementById('drawerBody');

    body.innerHTML = CONFIG.lixeiras.map(lx => `
      <div class="drawer-item" id="drawerItem_${lx.id}">
        <div class="drawer-item-header">
          <span class="drawer-item-name">${lx.nome}</span>
          ${lx.real
            ? '<span class="drawer-item-badge">● REAL</span>'
            : `<button class="btn-danger" onclick="GerenciarModule.remover(${lx.id})">Remover</button>`
          }
        </div>
        <div class="drawer-fields">
          <div class="drawer-field" style="grid-column:1/-1">
            <label>Nome</label>
            <input type="text" id="dn_${lx.id}" value="${lx.nome}" ${lx.real ? 'readonly' : ''}>
          </div>
          <div class="drawer-field" style="grid-column:1/-1">
            <label>Endereço</label>
            <input type="text" id="da_${lx.id}" value="${lx.addr}" ${lx.real ? 'readonly' : ''}>
          </div>
          <div class="drawer-field">
            <label>Latitude</label>
            <input type="number" step="0.000001" id="dlat_${lx.id}" value="${lx.lat}" ${lx.real ? 'readonly' : ''}>
          </div>
          <div class="drawer-field">
            <label>Longitude</label>
            <input type="number" step="0.000001" id="dlng_${lx.id}" value="${lx.lng}" ${lx.real ? 'readonly' : ''}>
          </div>
          ${!lx.real ? `
          <div class="drawer-field">
            <label>% cheio (simulado)</label>
            <input type="number" min="0" max="100" id="dpct_${lx.id}" value="${lx.pct}">
          </div>
          ` : `
          <div class="drawer-field">
            <label>% cheio (ThingSpeak)</label>
            <input type="text" value="${lx.pct}%" readonly>
          </div>
          `}
        </div>
        ${!lx.real ? `
        <div class="drawer-item-footer">
          <button class="btn-save" onclick="GerenciarModule.salvarEdicao(${lx.id})">Salvar</button>
        </div>
        ` : ''}
      </div>
    `).join('');
  }

  function salvarEdicao(id) {
    const lx = CONFIG.lixeiras.find(l => l.id === id);
    if (!lx || lx.real) return;

    lx.nome  = document.getElementById('dn_'   + id).value.trim() || lx.nome;
    lx.addr  = document.getElementById('da_'   + id).value.trim() || lx.addr;
    lx.lat   = parseFloat(document.getElementById('dlat_' + id).value) || lx.lat;
    lx.lng   = parseFloat(document.getElementById('dlng_' + id).value) || lx.lng;
    lx.pct   = parseInt(document.getElementById('dpct_' + id).value)   || 0;

    Storage.salvar(CONFIG.lixeiras);
    MapModule.atualizarMarker(lx);
    MapModule.atualizarMeta();
    AppModule.renderLista();

    // feedback visual
    const btn = document.querySelector(`#drawerItem_${id} .btn-save`);
    if (btn) { btn.textContent = '✓ Salvo'; setTimeout(() => btn.textContent = 'Salvar', 1500); }
  }

  function remover(id) {
    const lx = CONFIG.lixeiras.find(l => l.id === id);
    if (!lx || lx.real) return;
    if (!confirm(`Remover "${lx.nome}"?`)) return;

    CONFIG.lixeiras = CONFIG.lixeiras.filter(l => l.id !== id);
    Storage.salvar(CONFIG.lixeiras);
    MapModule.removerMarker(id);
    MapModule.atualizarMeta();
    AppModule.renderLista();
    renderDrawer();
  }

  return { abrirModal, fecharModal, salvarNova, abrir, fechar, salvarEdicao, remover };

})();
