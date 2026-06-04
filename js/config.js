// ─────────────────────────────────────────────────
//  config.js — configurações centrais do projeto
// ─────────────────────────────────────────────────

const CONFIG = {

  thingspeak: {
    channelId: '3401187',
    readKey:   'UU1Q7Y4NWTDZBPAT',
    results:   20,
    interval:  20000
  },

  weather: {
    apiKey: 'bce17f4529cda951afe76e4e9bca90de',
    city:   'Leopoldina,BR'
  },

  garagem: {
    id:   0,
    nome: 'CEFET-MG Leopoldina',
    addr: 'Ponto de partida',
    lat:  -21.5321327,
    lng:  -42.6334027
  },

  limiteColeta: 60,

  mapa: {
    centro: [-21.5308, -42.6453],
    zoom:   15
  },

  // lixeiras padrão — sobrescritas pelo localStorage se existir
  lixeirasDefault: [
    {
      id: 1, nome: 'Lixeira 01', real: true,
      addr: 'Praça Rui Barbosa',
      lat: -21.5308, lng: -42.6453,
      pct: 0, peso: 0, nivel: 0
    },
    {
      id: 2, nome: 'Lixeira 02', real: false,
      addr: 'Av. Presidente Vargas',
      lat: -21.5285, lng: -42.6421,
      pct: 87, peso: 3200, nivel: 26
    },
    {
      id: 3, nome: 'Lixeira 03', real: false,
      addr: 'R. Comendador Venâncio',
      lat: -21.5334, lng: -42.6478,
      pct: 43, peso: 1400, nivel: 13
    },
    {
      id: 4, nome: 'Lixeira 04', real: false,
      addr: 'Mercado Municipal',
      lat: -21.5298, lng: -42.6502,
      pct: 91, peso: 4100, nivel: 27
    },
    {
      id: 5, nome: 'Lixeira 05', real: false,
      addr: 'Terminal Rodoviário',
      lat: -21.5320, lng: -42.6390,
      pct: 62, peso: 2100, nivel: 18
    },
    {
      id: 6, nome: 'Lixeira 06', real: false,
      addr: 'Parque Municipal',
      lat: -21.5355, lng: -42.6440,
      pct: 28, peso: 900, nivel: 8
    },
    {
      id: 7, nome: 'Lixeira 07', real: false,
      addr: 'Hospital São José',
      lat: -21.5275, lng: -42.6470,
      pct: 75, peso: 2800, nivel: 22
    }
  ],

  // array ativo — carregado pelo storage.js
  lixeiras: []
};
