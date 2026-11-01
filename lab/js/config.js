// Tout ce qu'on règle à la main est ici : textes, couleurs, durées, valeurs scientifiques.

// Sources des valeurs : voir LAB-NOTES.md. Ne rien changer ici sans vérifier.
export const SCIENCE = {
  Z: 90,
  A: 232,
  mass: '232,04',
  halfLifeTh232: '14 milliards d\'années',
  halfLifeTh233: '21,8 min',
  th233Minutes: 22,
  halfLifePa233: '27,0 j',
  pa233Days: 27,
  mevPerFission: 200,
  neutronsPerFission: 2.5,
};

// Les quatre états du noyau. X masque l'élément de départ jusqu'à la révélation.
export const STAGES = {
  th232: { Z: 90, A: 232, symbol: '??', name: '???',          tint: '#FFC20E' },
  th233: { Z: 90, A: 233, symbol: '??', name: '???',          tint: '#FF7A2E' },
  pa233: { Z: 91, A: 233, symbol: 'Pa', name: 'Protactinium', tint: '#3FE0B0' },
  u233:  { Z: 92, A: 233, symbol: 'U',  name: 'Uranium',      tint: '#5AA9FF' }, // bleu Tcherenkov
};

export const COLORS = {
  background: '#05070B',
  dust: '#7E8CA6',
  hot: '#FFE9C2',
  proton: '#FFAE0A',
  neutron: '#8796B0',
  paper: '#E4E5E0',
  signal: '#FFC20E',
  electron: '#7FD4FF',
};

// Durées, en secondes
export const TIME = {
  holdToStart: 0.9,
  holdToBuild: 7.0,     // maintenir pour assembler 232 nucléons
  betaOne: 1.32,        // 22 min à × 10³
  betaTwo: 2.33,        // 27 j à × 10⁶
  fissionNeck: 0.7,
  chain: 6.0,           // de la première fission au blanc total
  silence: 1.2,
  morph: 7.5,
};

export const TEXT = {
  build: 'Maintenez pour rassembler la matière',
  buildGo: 'Ne relâchez pas',
  built: '90 protons, 142 neutrons. Demi-vie : 14 milliards d\'années. Il attend.',
  aim: 'Fertile, pas fissile : un neutron lent le transforme sans le casser. Tirez, visez, relâchez.',
  aimKeys: 'Flèches pour viser, Entrée pour tirer',
  miss: 'Manqué. Un autre neutron arrive.',
  capture: 'Capture neutronique. A passe à 233.',
  betaOne: 'Désintégration bêta. Un neutron devient proton, Z passe à 91.',
  betaTwo: 'Deuxième désintégration bêta. Z passe à 92.',
  fissile: 'Uranium 233. Celui-ci est fissile. Un dernier neutron.',
  fission: 'Fission. Environ 200 MeV libérés, 2 à 3 neutrons émis.',
  chain: 'Chaque neutron en déclenche d\'autres.',
};

// Niveaux de qualité : côté de la texture GPGPU (particules = côté²)
export const TIERS = [
  { side: 448, label: '200 704' },
  { side: 360, label: '129 600' },
  { side: 256, label: '65 536' },
  { side: 160, label: '25 600' },
];
