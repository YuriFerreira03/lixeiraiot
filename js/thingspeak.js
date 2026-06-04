// ─────────────────────────────────────────────────
//  thingspeak.js — dados do ThingSpeak
// ─────────────────────────────────────────────────

const ThingSpeakModule = (() => {

  let chartInstance = null;

  function corClass(pct) {
    if (pct >= 80) return 'red';
    if (pct >= 60) return 'yellow';
    return 'green';
  }

  async function fetchDados() {
    try {
      const { channelId, readKey, results } = CONFIG.thingspeak;
      const url = `https://api.thingspeak.com/channels/${channelId}/feeds.json?results=${results}&api_key=${readKey}`;
      const res  = await fetch(url);
      const data = await res.json();
      const feeds = data.feeds;
      if (!feeds || feeds.length === 0) return;

      const last  = feeds[feeds.length - 1];
      const peso  = parseFloat(last.field1) || 0;
      const nivel = parseFloat(last.field2) || 0;
      const pct   = parseInt(last.field3)   || 0;
      const temp  = parseFloat(last.field4) || 0;
      const chuva = parseFloat(last.field5) || 0;

      // atualiza lixeira real
      const lx = CONFIG.lixeiras.find(l => l.real);
      if (lx) {
        lx.pct   = pct;
        lx.peso  = parseFloat(peso.toFixed(1));
        lx.nivel = parseFloat(nivel.toFixed(1));
        MapModule.atualizarMarker(lx);
        AppModule.renderLista();
      }

      // cards
      document.getElementById('cardPeso').textContent  = peso.toFixed(1) + 'g';
      document.getElementById('cardNivel').textContent = nivel.toFixed(1) + 'cm';
      document.getElementById('cardTemp').textContent  = temp.toFixed(1) + '°C';
      document.getElementById('cardChuva').textContent = chuva.toFixed(1) + 'mm';

      const pctEl = document.getElementById('cardPct');
      pctEl.textContent = pct + '%';
      pctEl.className   = 'card-value ' + corClass(pct);

      const bar = document.getElementById('levelBar');
      bar.style.width      = pct + '%';
      bar.style.background = pct >= 80 ? 'var(--red)' : pct >= 60 ? 'var(--yellow)' : 'var(--green)';

      const dt = new Date(last.created_at);
      document.getElementById('lastUpdate').textContent =
        'atualizado ' + dt.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

      // gráfico
      const labels = feeds.map(f => {
        const d = new Date(f.created_at);
        return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
      });
      const valores = feeds.map(f => parseInt(f.field3) || 0);

      if (chartInstance) {
        chartInstance.data.labels           = labels;
        chartInstance.data.datasets[0].data = valores;
        chartInstance.update();
      } else {
        const ctx = document.getElementById('chartNivel').getContext('2d');
        chartInstance = new Chart(ctx, {
          type: 'line',
          data: {
            labels,
            datasets: [{
              label: '% cheio',
              data: valores,
              borderColor: '#1a1a18',
              borderWidth: 1.5,
              pointRadius: 2,
              pointBackgroundColor: '#1a1a18',
              fill: true,
              backgroundColor: 'rgba(26,26,24,0.05)',
              tension: 0.3
            }]
          },
          options: {
            responsive: true, maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
              x: {
                ticks: { font: { family: 'DM Mono', size: 9 }, color: '#8a8880', maxTicksLimit: 5 },
                grid: { color: '#e8e6e0' }
              },
              y: {
                min: 0, max: 100,
                ticks: { font: { family: 'DM Mono', size: 9 }, color: '#8a8880', callback: v => v + '%' },
                grid: { color: '#e8e6e0' }
              }
            }
          }
        });
      }

    } catch(e) {
      console.warn('ThingSpeak erro:', e);
    }
  }

  function iniciar() {
    fetchDados();
    setInterval(fetchDados, CONFIG.thingspeak.interval);
  }

  return { iniciar };

})();
