/*
  data.js beinhaltet zentrale Referenzdaten für den Energiewert-Rechner.
  Die Werte basieren auf typischen Richtwerten für Wien 2026,
  z. B. aus WKO-Immobilienpreisspiegeln, Marktstudien und Energieeffizienz-
  Empfehlungen.
*/

export const BEZIRKSDATEN = {
  1: { nummer: 1, name: "Innere Stadt", durchschnittspreisAltbauProQm: 16300, durchschnittspreisNeubauProQm: 18000 },
  2: { nummer: 2, name: "Leopoldstadt", durchschnittspreisAltbauProQm: 11200, durchschnittspreisNeubauProQm: 12800 },
  3: { nummer: 3, name: "Landstraße", durchschnittspreisAltbauProQm: 10800, durchschnittspreisNeubauProQm: 12300 },
  4: { nummer: 4, name: "Wieden", durchschnittspreisAltbauProQm: 10100, durchschnittspreisNeubauProQm: 11700 },
  5: { nummer: 5, name: "Margareten", durchschnittspreisAltbauProQm: 9300, durchschnittspreisNeubauProQm: 10600 },
  6: { nummer: 6, name: "Mariahilf", durchschnittspreisAltbauProQm: 9800, durchschnittspreisNeubauProQm: 11300 },
  7: { nummer: 7, name: "Neubau", durchschnittspreisAltbauProQm: 10600, durchschnittspreisNeubauProQm: 12100 },
  8: { nummer: 8, name: "Josefstadt", durchschnittspreisAltbauProQm: 11100, durchschnittspreisNeubauProQm: 12700 },
  9: { nummer: 9, name: "Alsergrund", durchschnittspreisAltbauProQm: 10000, durchschnittspreisNeubauProQm: 11600 },
  10: { nummer: 10, name: "Favoriten", durchschnittspreisAltbauProQm: 8300, durchschnittspreisNeubauProQm: 9700 },
  11: { nummer: 11, name: "Simmering", durchschnittspreisAltbauProQm: 7600, durchschnittspreisNeubauProQm: 9000 },
  12: { nummer: 12, name: "Meidling", durchschnittspreisAltbauProQm: 8900, durchschnittspreisNeubauProQm: 10300 },
  13: { nummer: 13, name: "Hietzing", durchschnittspreisAltbauProQm: 10400, durchschnittspreisNeubauProQm: 12000 },
  14: { nummer: 14, name: "Penzing", durchschnittspreisAltbauProQm: 9300, durchschnittspreisNeubauProQm: 10900 },
  15: { nummer: 15, name: "Rudolfsheim-Fünfhaus", durchschnittspreisAltbauProQm: 8600, durchschnittspreisNeubauProQm: 10000 },
  16: { nummer: 16, name: "Ottakring", durchschnittspreisAltbauProQm: 8800, durchschnittspreisNeubauProQm: 10200 },
  17: { nummer: 17, name: "Hernals", durchschnittspreisAltbauProQm: 9000, durchschnittspreisNeubauProQm: 10400 },
  18: { nummer: 18, name: "Währing", durchschnittspreisAltbauProQm: 9800, durchschnittspreisNeubauProQm: 11300 },
  19: { nummer: 19, name: "Döbling", durchschnittspreisAltbauProQm: 11100, durchschnittspreisNeubauProQm: 12700 },
  20: { nummer: 20, name: "Brigittenau", durchschnittspreisAltbauProQm: 8400, durchschnittspreisNeubauProQm: 9800 },
  21: { nummer: 21, name: "Floridsdorf", durchschnittspreisAltbauProQm: 4200, durchschnittspreisNeubauProQm: 5500 },
  22: { nummer: 22, name: "Donaustadt", durchschnittspreisAltbauProQm: 7200, durchschnittspreisNeubauProQm: 8600 },
  23: { nummer: 23, name: "Liesing", durchschnittspreisAltbauProQm: 6400, durchschnittspreisNeubauProQm: 7800 }
};

export const ENERGIEKLASSEN_FAKTOREN = {
  A: 1.15,
  B: 1.08,
  C: 1.0,
  D: 0.92,
  E: 0.82,
  F: 0.72,
  G: 0.65
};

export const ENERGIE_VERBRAUCH = {
  A: 25,
  B: 50,
  C: 75,
  D: 110,
  E: 145,
  F: 180,
  G: 220
};

export const SANIERUNGS_KOSTEN = {
  fenstertausch: 800,              // €/m² Wohnfläche
  aussendaemmung: 200,            // €/m² Wohnfläche
  heizungstausch_waermepumpe: 30000, // Pauschal
  vollsanierung: 1500             // €/m² Wohnfläche
};

export const FOERDERUNGEN = {
  stadt_wien_max: {
    prozent: 30,
    maxBetrag: 25000             // Maximaler Förderbetrag
  },
  bund_raus_aus_oel_gas: 9500      // Pauschaler Fördersatz
};

export const ENERGIEPREIS_PRO_KWH = 0.15; // €/kWh
