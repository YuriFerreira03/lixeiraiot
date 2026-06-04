// ─────────────────────────────────────────────────
//  route.js — rota otimizada via OSRM (gratuito, sem chave)
//  Prioriza lixeiras mais cheias primeiro
// ─────────────────────────────────────────────────

const RouteModule = (() => {

  async function buscarRotaOSRM(pontos) {
    const coords = pontos.map(p => `${p.lng},${p.lat}`).join(';');
    const url = `https://router.project-osrm.org/trip/v1/driving/${coords}?roundtrip=true&source=first&geometries=geojson&overview=full`;

    const res  = await fetch(url);
    const data = await res.json();

    if (data.code !== 'Ok') throw new Error('OSRM erro: ' + data.code);

    return {
      geometry:  data.trips[0].geometry,
      waypoints: data.waypoints,
      distancia: (data.trips[0].distance / 1000).toFixed(1),
      duracao:   Math.round(data.trips[0].duration / 60)
    };
  }

  async function calcular() {
    const btn = document.querySelector('.route-btn');
    btn.disabled = true;
    btn.textContent = 'Calculando...';

    MapModule.limparRota();

    const paraColeta = CONFIG.lixeiras
      .filter(l => l.pct >= CONFIG.limiteColeta)
      .sort((a, b) => b.pct - a.pct);

    if (paraColeta.length === 0) {
      alert('Nenhuma lixeira precisa de coleta (< ' + CONFIG.limiteColeta + '% cheio).');
      btn.disabled = false;
      btn.textContent = '↗ Calcular rota de coleta';
      return;
    }

    const garagem = CONFIG.garagem;
    const pontos  = [garagem, ...paraColeta];

    try {
      const rota = await buscarRotaOSRM(pontos);

      const ordemOSRM = rota.waypoints
        .slice(1)
        .sort((a, b) => a.waypoint_index - b.waypoint_index)
        .map(wp => paraColeta[wp.waypoint_index - 1])
        .filter(Boolean);

      MapModule.desenharRotaGeometria(rota.geometry, ordemOSRM);
      renderPassos(garagem, ordemOSRM, rota.distancia, rota.duracao);

    } catch(e) {
      console.warn('OSRM falhou, usando fallback:', e);
      MapModule.desenharRotaFallback([garagem, ...paraColeta, garagem]);
      renderPassos(garagem, paraColeta, '—', '—');
    }

    btn.disabled = false;
    btn.textContent = '↗ Calcular rota de coleta';
  }

  function renderPassos(garagem, ordem, distancia, duracao) {
    const stepsEl = document.getElementById('routeSteps');
    const todos   = [garagem, ...ordem, { ...garagem, _retorno: true }];

    stepsEl.innerHTML = todos.map((p, i) => `
      <div class="route-step">
        <div class="step-num">${i + 1}</div>
        <div class="step-info">
          <div class="step-name">${p._retorno ? 'Retorno à garagem' : p.nome}</div>
          <div class="step-detail">
            ${p.addr || ''}
            ${p.pct !== undefined ? ` · <b>${p.pct}%</b> cheio` : ''}
          </div>
        </div>
      </div>
    `).join('');

    const urlMaps = 'https://www.google.com/maps/dir/' +
      [garagem, ...ordem, garagem]
        .map(p => `${p.lat},${p.lng}`)
        .join('/');

    document.getElementById('routeMeta').innerHTML =
      `${ordem.length} paradas · ${distancia}km · ~${duracao}min · ` +
      `<a href="${urlMaps}" target="_blank" style="
        color:#1a1a18;font-weight:600;text-decoration:none;
        border-bottom:1px solid #1a1a18;padding-bottom:1px;
      ">Abrir no Google Maps ↗</a>`;

    document.getElementById('routeResult').classList.add('show');
  }

  return { calcular };

})();