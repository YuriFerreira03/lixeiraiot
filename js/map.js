// ─────────────────────────────────────────────────
//  map.js — mapa Leaflet com clique e drag
// ─────────────────────────────────────────────────

const MapModule = (() => {

  let map;
  const markers = {};
  let rotaLayer = null;

  function init() {
    map = L.map('map', { zoomControl: true })
      .setView(CONFIG.mapa.centro, CONFIG.mapa.zoom);

    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
      attribution: '© OpenStreetMap © Carto',
      maxZoom: 19
    }).addTo(map);

    // clique no mapa vazio → adicionar lixeira
    map.on('click', e => {
      // ignora se clicou num marker
      if (e.originalEvent._markerClick) return;
      GerenciarModule.abrirModal(e.latlng.lat, e.latlng.lng);
    });

    CONFIG.lixeiras.forEach(criarMarker);
    atualizarMeta();

    // marker da garagem
const garagemIcon = L.divIcon({
  className: '',
  html: `<div style="
    width:32px;height:32px;border-radius:8px;
    background:#1a1a18;border:3px solid white;
    box-shadow:0 2px 8px rgba(0,0,0,0.3);
    display:flex;align-items:center;justify-content:center;
    font-size:16px;
  ">🏠</div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 16]
});

L.marker([CONFIG.garagem.lat, CONFIG.garagem.lng], { icon: garagemIcon })
  .addTo(map)
  .bindPopup(`
    <div style="font-family:'DM Sans',sans-serif;">
      <div style="font-weight:600;font-size:13px;margin-bottom:4px;">🏠 ${CONFIG.garagem.nome}</div>
      <div style="font-size:11px;color:#888;">${CONFIG.garagem.addr}</div>
      <div style="font-size:11px;color:#888;margin-top:4px;">Ponto de partida da coleta</div>
    </div>
  `);

  }

  function corPct(pct) {
    if (pct >= 80) return '#c0392b';
    if (pct >= 60) return '#b5860d';
    return '#2d6a4f';
  }

  function criarMarker(lx) {
    if (markers[lx.id]) {
      markers[lx.id].remove();
      delete markers[lx.id];
    }

    const cor = corPct(lx.pct);
    const icon = L.divIcon({
      className: '',
      html: `<div style="
        width:28px;height:28px;border-radius:50%;
        background:${cor};border:3px solid white;
        box-shadow:0 2px 8px rgba(0,0,0,0.25);
        display:flex;align-items:center;justify-content:center;
        font-size:12px;
        ${lx.real ? `outline:3px solid ${cor}55;outline-offset:2px;` : ''}
      ">🗑</div>`,
      iconSize: [28, 28],
      iconAnchor: [14, 14]
    });

    const m = L.marker([lx.lat, lx.lng], {
      icon,
      draggable: !lx.real  // lixeira real não é arrastável
    }).addTo(map);

    // popup
    m.bindPopup(popupHtml(lx));

    // marca clique para não disparar addNew
    m.on('click', e => {
      e.originalEvent._markerClick = true;
    });

    // drag — atualiza coordenadas e salva
    if (!lx.real) {
      m.on('dragend', e => {
        const pos = e.target.getLatLng();
        const lxRef = CONFIG.lixeiras.find(l => l.id === lx.id);
        if (lxRef) {
          lxRef.lat = parseFloat(pos.lat.toFixed(6));
          lxRef.lng = parseFloat(pos.lng.toFixed(6));
          Storage.salvar(CONFIG.lixeiras);
          m.setPopupContent(popupHtml(lxRef));
          AppModule.renderLista();
        }
      });
    }

    markers[lx.id] = m;
  }

  function popupHtml(lx) {
    const cor = corPct(lx.pct);
    return `
      <div style="font-family:'DM Sans',sans-serif;min-width:160px;">
        <div style="font-weight:600;font-size:13px;margin-bottom:4px;">
          ${lx.nome}
          ${lx.real ? '<span style="color:#2d6a4f;font-size:10px;margin-left:4px;">● REAL</span>' : ''}
        </div>
        <div style="font-size:11px;color:#888;margin-bottom:8px;">${lx.addr}</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;font-size:12px;">
          <div>Nível: <b style="color:${cor}">${lx.pct}%</b></div>
          <div>Peso: <b>${lx.peso}g</b></div>
        </div>
        ${!lx.real ? `<div style="font-size:10px;color:#aaa;margin-top:6px;font-family:'DM Mono',monospace;">arraste para mover</div>` : ''}
      </div>
    `;
  }

  function removerMarker(id) {
    if (markers[id]) { markers[id].remove(); delete markers[id]; }
  }

  function atualizarMarker(lx) { criarMarker(lx); }

  function focarLixeira(id) {
    const lx = CONFIG.lixeiras.find(l => l.id === id);
    if (!lx || !markers[id]) return;
    map.flyTo([lx.lat, lx.lng], 17, { duration: 0.8 });
    markers[id].openPopup();
  }

  function atualizarMeta() {
    document.getElementById('mapMeta').textContent =
      CONFIG.lixeiras.length + ' lixeiras monitoradas';
  }

  // desenha polilinha real pelas ruas (geometria do OSRM)
  function desenharRotaGeometria(geojson, ordem) {
    if (rotaLayer) { map.removeLayer(rotaLayer); rotaLayer = null; }

    rotaLayer = L.geoJSON(geojson, {
      style: { color: '#1a1a18', weight: 3, opacity: 0.7, dashArray: '8,4' }
    }).addTo(map);

    map.fitBounds(rotaLayer.getBounds(), { padding: [40, 40] });

    // numera os markers na ordem de coleta
    ordem.forEach((lx, i) => {
      if (!markers[lx.id]) return;
      const cor = corPct(lx.pct);
      const icon = L.divIcon({
        className: '',
        html: `<div style="
          width:28px;height:28px;border-radius:50%;
          background:${cor};border:3px solid white;
          box-shadow:0 2px 8px rgba(0,0,0,0.25);
          display:flex;align-items:center;justify-content:center;
          font-size:11px;font-weight:700;color:white;
          font-family:'DM Mono',monospace;
        ">${i + 1}</div>`,
        iconSize: [28, 28], iconAnchor: [14, 14]
      });
      markers[lx.id].setIcon(icon);
    });
  }

  // fallback: linha reta se OSRM falhar
  function desenharRotaFallback(pontos) {
    if (rotaLayer) { map.removeLayer(rotaLayer); rotaLayer = null; }
    const coords = pontos.map(p => [p.lat, p.lng]);
    rotaLayer = L.polyline(coords, {
      color: '#1a1a18', weight: 2, dashArray: '6,4', opacity: 0.7
    }).addTo(map);
    map.fitBounds(rotaLayer.getBounds(), { padding: [40, 40] });
  }

  function limparRota() {
    if (rotaLayer) { map.removeLayer(rotaLayer); rotaLayer = null; }
    // restaura ícones
    CONFIG.lixeiras.forEach(criarMarker);
  }

  return {
    init, criarMarker, removerMarker, atualizarMarker,
    focarLixeira, atualizarMeta,
    desenharRotaGeometria, desenharRotaFallback, limparRota
  };

})();
