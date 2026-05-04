import {
  BEZIRKSDATEN,
  ENERGIEKLASSEN_FAKTOREN,
  ENERGIE_VERBRAUCH,
  SANIERUNGS_KOSTEN,
  FOERDERUNGEN,
  ENERGIEPREIS_PRO_KWH
} from './data.js';

console.log('script.js geladen');

/*
  script.js ist die zentrale Datei für spätere JavaScript-Logik.
  Hier werden wir später Formularfelder auslesen, Berechnungen durchführen
  und das Ergebnis dynamisch in die Seite einfügen.

  Die Daten stammen aus data.js und werden über named exports eingebunden.
*/

// Globale Variable für das Balkendiagramm, um es bei jeder Berechnung zu aktualisieren
let vergleichsChart = null;

/**
 * Initialisiert die Tooltip-Funktionalität für alle Formularfelder.
 */
function initTooltips() {
  const tooltipElement = document.querySelector('#tooltip');
  const tooltipBtns = document.querySelectorAll('.tooltip-btn');

  tooltipBtns.forEach(btn => {
    btn.addEventListener('click', (event) => {
      event.preventDefault();
      const tooltipText = btn.getAttribute('data-tooltip');
      
      // Tooltip-Position berechnen (unter dem Button, mittig ausgerichtet)
      const rect = btn.getBoundingClientRect();
      tooltipElement.textContent = tooltipText;
      tooltipElement.classList.add('visible');
      
      // Position setzen: unter dem Button
      tooltipElement.style.top = (rect.bottom + 8) + 'px';
      tooltipElement.style.left = (rect.left - tooltipElement.offsetWidth / 2 + rect.width / 2) + 'px';
      
      // Sicherstellen, dass Tooltip nicht außerhalb des Viewports geht
      setTimeout(() => {
        const tooltipRect = tooltipElement.getBoundingClientRect();
        if (tooltipRect.left < 8) {
          tooltipElement.style.left = '8px';
        } else if (tooltipRect.right > window.innerWidth - 8) {
          tooltipElement.style.left = (window.innerWidth - tooltipRect.width - 8) + 'px';
        }
      }, 0);
    });
  });

  // Click außerhalb des Tooltips schließt diesen
  document.addEventListener('click', (event) => {
    const isTooltipBtn = event.target.closest('.tooltip-btn');
    const isTooltip = event.target.closest('#tooltip');
    
    if (!isTooltipBtn && !isTooltip) {
      tooltipElement.classList.remove('visible');
    }
  });

  // Tooltip bei Escape-Taste schließen
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      tooltipElement.classList.remove('visible');
    }
  });
}

/**
 * Berechnet den aktuellen und den sanierten Wert einer Wohnung.
 * @param {Object} eingaben - Alle Formularwerte als Objekt.
 * @returns {Object} Ergebnis-Objekt mit berechneten Kennzahlen.
 */
function berechneEnergiewert(eingaben) {
  // 1. Basisdaten zum gewählten Bezirk aus data.js laden.
  const bezirk = BEZIRKSDATEN[eingaben.district];
  const derzeitigeKlasse = eingaben.energyClass;
  const wohnflaeche = Number(eingaben.area);
  const baujahr = Number(eingaben.year);

  // Aktuellen Wert übernehmen, falls der Nutzer einen Marktwert eingegeben hat.
  const userMarktwert = Number(eingaben.marketValue);
  const hatEigenenMarktwert = !Number.isNaN(userMarktwert) && userMarktwert > 0;

  // Basispreis je Quadratmeter je nach Baujahr wählen.
  const basisPreisProQm = baujahr < 1945
    ? bezirk.durchschnittspreisAltbauProQm
    : bezirk.durchschnittspreisNeubauProQm;

  // Faktor der aktuellen Energieklasse aus data.js.
  const aktuellerFaktor = ENERGIEKLASSEN_FAKTOREN[derzeitigeKlasse];

  // 1. aktuellerWert berechnen oder den eingegebenen Marktwert übernehmen.
  const aktuellerWert = hatEigenenMarktwert
    ? userMarktwert
    : basisPreisProQm * wohnflaeche * aktuellerFaktor;

  // 2. Bestimme nötige Sanierungsmaßnahmen basierend auf aktuellen Zustand.
  // Fenstertausch nur wenn nicht schon Dreifachverglasung.
  const brauchtFenstertausch = eingaben.windows !== "Dreifachverglasung";
  // Außendämmung nur wenn nicht vollständig gedämmt.
  const brauchtDaemmung = eingaben.insulation !== "Vollständig";
  // Heizungstausch nur bei alten Heizungen (Gas, Öl, Stromheizung).
  const brauchtHeizungstausch = eingaben.heating === "Gas" || eingaben.heating === "Öl" || eingaben.heating === "Stromheizung";
  // Vollsanierung bei Klasse F oder G.
  const brauchtVollsanierung = derzeitigeKlasse === 'F' || derzeitigeKlasse === 'G';

  // 3. Ziel-Klasse logisch bestimmen.
  // Wenn aktuelle Klasse A oder B → keine Sanierung nötig, zielKlasse = aktuelleKlasse.
  // Sonst zielKlasse = B.
  let zielKlasse;
  if (derzeitigeKlasse === 'A' || derzeitigeKlasse === 'B') {
    zielKlasse = derzeitigeKlasse;
  } else {
    zielKlasse = 'B';
  }

  // 4. Sanierungskosten nur für nötige Maßnahmen berechnen.
  let sanierungskosten = 0;
  if (brauchtVollsanierung) {
    sanierungskosten = SANIERUNGS_KOSTEN.vollsanierung * wohnflaeche;
  } else {
    if (brauchtFenstertausch) {
      sanierungskosten += SANIERUNGS_KOSTEN.fenstertausch * wohnflaeche;
    }
    if (brauchtDaemmung) {
      sanierungskosten += SANIERUNGS_KOSTEN.aussendaemmung * wohnflaeche;
    }
    if (brauchtHeizungstausch) {
      sanierungskosten += SANIERUNGS_KOSTEN.heizungstausch_waermepumpe;
    }
  }

  // 5. Wert nach Sanierung: Wenn keine Sanierung nötig, bleibt der Wert gleich.
  const faktorZiel = ENERGIEKLASSEN_FAKTOREN[zielKlasse];
  const wertNachSanierung = aktuellerWert / aktuellerFaktor * faktorZiel;

  // 6. Wertsteigerung durch Sanierung: 0 wenn keine Sanierung.
  const wertsteigerung = wertNachSanierung - aktuellerWert;

  // 7. Förderungen berechnen.
  const foerderungStadtWien = Math.min(sanierungskosten * (FOERDERUNGEN.stadt_wien_max.prozent / 100), FOERDERUNGEN.stadt_wien_max.maxBetrag);
  const foerderungHeizung = brauchtHeizungstausch ? FOERDERUNGEN.bund_raus_aus_oel_gas : 0;
  const foerderungen = foerderungStadtWien + foerderungHeizung;

  // 8. Nettokosten nach Förderungen.
  const nettokosten = sanierungskosten - foerderungen;

  // 9. Heizkostenersparnis pro Jahr: Nur wenn saniert wird.
  let heizkostenErsparnisJahr = 0;
  if (sanierungskosten > 0) {
    const verbrauchAlt = ENERGIE_VERBRAUCH[derzeitigeKlasse];
    const verbrauchNeu = ENERGIE_VERBRAUCH[zielKlasse];
    heizkostenErsparnisJahr = (verbrauchAlt - verbrauchNeu) * wohnflaeche * ENERGIEPREIS_PRO_KWH;
  }

  // 10. Amortisation über 30 Jahre verteilen: Nur wenn Sanierungskosten > 0.
  let amortisationJahre = Infinity;
  if (sanierungskosten > 0) {
    const jährlicheWertsteigerung = wertsteigerung / 30;
    const totalJaehrlich = jährlicheWertsteigerung + heizkostenErsparnisJahr;
    if (totalJaehrlich > 0) {
      amortisationJahre = nettokosten / totalJaehrlich;
    }
  }

  // 11. Empfehlung basierend auf Sanierungskosten und Amortisationsdauer.
  let empfehlung;
  if (sanierungskosten === 0) {
    empfehlung = 'Nicht nötig';
  } else if (amortisationJahre < 10) {
    empfehlung = 'Lohnt sich klar';
  } else if (amortisationJahre < 20) {
    empfehlung = 'Lohnt sich';
  } else if (amortisationJahre < 30) {
    empfehlung = 'Grenzwertig';
  } else {
    empfehlung = 'Lohnt sich nicht';
  }

  const ergebnis = {
    aktuellerWert,
    wertNachSanierung,
    wertsteigerung,
    sanierungskosten,
    foerderungen,
    nettokosten,
    heizkostenErsparnisJahr,
    amortisationJahre,
    empfehlung,
    bezirk: bezirk.name,
    aktuelleEnergieklasse: derzeitigeKlasse,
    zielEnergieklasse: zielKlasse,
    brauchtFenstertausch,
    brauchtDaemmung,
    brauchtHeizungstausch,
    brauchtVollsanierung
  };

  console.log('Vollständiges berechnetes Ergebnis-Objekt:', ergebnis);
  return ergebnis;
}

/**
 * Formatiert einen Eurobetrag mit Tausender-Punkten und Euro-Zeichen.
 * @param {number} wert
 * @param {boolean} mitVorzeichen
 * @returns {string}
 */
function formatEuro(wert, mitVorzeichen = false) {
  const gerundet = Math.round(wert);
  const formatted = new Intl.NumberFormat('de-DE', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(Math.abs(gerundet));

  if (mitVorzeichen) {
    return (gerundet >= 0 ? '+ ' : '- ') + formatted + ' €';
  }

  return (gerundet < 0 ? '- ' : '') + formatted + ' €';
}

/**
 * Füllt die Ergebnis-Section mit den berechneten Werten.
 * @param {Object} ergebnis
 */
function zeigeErgebnis(ergebnis) {
  const ergebnisSection = document.querySelector('#ergebnis');
  if (!ergebnisSection) {
    return;
  }

  // Wertsteigerung: Plus-Zeichen nur wenn > 0
  const wertsteigerungMitVorzeichen = ergebnis.wertsteigerung > 0;
  document.querySelector('#wertsteigerung-headline').textContent = formatEuro(ergebnis.wertsteigerung, wertsteigerungMitVorzeichen);
  document.querySelector('#aktueller-wert').textContent = formatEuro(ergebnis.aktuellerWert);
  document.querySelector('#wert-nach-sanierung').textContent = formatEuro(ergebnis.wertNachSanierung);
  document.querySelector('#wertsteigerung-card').textContent = formatEuro(ergebnis.wertsteigerung, wertsteigerungMitVorzeichen);

  // Sanierungskosten: Ohne Plus-Zeichen (sind Ausgaben, keine Gewinne)
  document.querySelector('#sanierungskosten-wert').textContent = formatEuro(ergebnis.sanierungskosten, false);

  // Förderungen: Immer mit Vorzeichen (negativ)
  document.querySelector('#foerderungen-wert').textContent = formatEuro(-ergebnis.foerderungen);

  // Nettokosten: Ohne Plus-Zeichen (sind Ausgaben, keine Gewinne)
  document.querySelector('#nettokosten-wert').textContent = formatEuro(ergebnis.nettokosten, false);

  // Heizkostenersparnis: Ohne Plus-Zeichen anzeigen, ausblenden wenn 0 €
  const heizkostenElement = document.querySelector('#heizkosten-wert');
  const heizkostenRow = heizkostenElement ? heizkostenElement.closest('.detail-row') : null;
  if (heizkostenRow) {
    heizkostenRow.style.display = ergebnis.heizkostenErsparnisJahr === 0 ? 'none' : 'flex';
  }
  document.querySelector('#heizkosten-wert').textContent = formatEuro(ergebnis.heizkostenErsparnisJahr, false);

  // Amortisation: "—" wenn Infinity
  const amortisationText = ergebnis.amortisationJahre === Infinity ? '—' : `${Math.round(ergebnis.amortisationJahre)} Jahre`;
  document.querySelector('#amortisation-wert').textContent = amortisationText;

  const empfehlungsBox = document.querySelector('#empfehlungs-box');
  const empfehlungText = document.querySelector('#empfehlung-text');
  empfehlungText.textContent = ergebnis.empfehlung;

  empfehlungsBox.classList.remove('empfehlung-gruen', 'empfehlung-gelb', 'empfehlung-rot', 'empfehlung-grau');
  if (ergebnis.empfehlung === 'Lohnt sich klar') {
    empfehlungsBox.classList.add('empfehlung-gruen');
  } else if (ergebnis.empfehlung === 'Grenzwertig') {
    empfehlungsBox.classList.add('empfehlung-gelb');
  } else if (ergebnis.empfehlung === 'Nicht nötig') {
    empfehlungsBox.classList.add('empfehlung-grau');
  } else {
    empfehlungsBox.classList.add('empfehlung-rot');
  }

  // Balkendiagramm für Wertvergleich erstellen oder ausblenden
  const chartContainer = document.querySelector('#chart-container');
  if (ergebnis.aktuellerWert === ergebnis.wertNachSanierung) {
    // Wenn keine Sanierung nötig, Diagramm ausblenden
    chartContainer.style.display = 'none';
  } else {
    // Diagramm anzeigen und erstellen/aktualisieren
    chartContainer.style.display = 'block';
    // Altes Diagramm zerstören falls vorhanden
    if (vergleichsChart) {
      vergleichsChart.destroy();
    }
    // Neues Balkendiagramm erstellen
    const ctx = document.getElementById('vergleichsChart').getContext('2d');
    vergleichsChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['Aktueller Wert', 'Nach Sanierung'],
        datasets: [{
          data: [ergebnis.aktuellerWert, ergebnis.wertNachSanierung],
          backgroundColor: ['#888', '#1A5F3A'],
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        plugins: {
          title: {
            display: true,
            text: 'Wertvergleich'
          },
          legend: {
            display: false
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              callback: function(value) {
                return new Intl.NumberFormat('de-DE', {
                  minimumFractionDigits: 0,
                  maximumFractionDigits: 0
                }).format(value) + ' €';
              }
            }
          }
        },
        animation: {
          duration: 1000,
          easing: 'easeOutQuart'
        }
      }
    });
  }

  ergebnisSection.classList.add('visible');
}

/**
 * Zeigt eine freundliche Fehlermeldung unter dem Formular an.
 * @param {string} nachricht
 */
function zeigeFehlermeldung(nachricht) {
  let fehlerElement = document.querySelector('.form-error');

  if (!fehlerElement) {
    fehlerElement = document.createElement('p');
    fehlerElement.className = 'form-error';
    fehlerElement.style.color = '#8b1a0f';
    fehlerElement.style.marginTop = '1rem';
    fehlerElement.style.fontWeight = '600';
    document.querySelector('#energy-form').appendChild(fehlerElement);
  }

  fehlerElement.textContent = nachricht;
}

/**
 * Entfernt die angezeigte Fehlermeldung, falls vorhanden.
 */
function loescheFehlermeldung() {
  const fehlerElement = document.querySelector('.form-error');
  if (fehlerElement) {
    fehlerElement.remove();
  }
}

/**
 * Startet den Loading-State beim Berechnen.
 * @param {Element} button - Der Submit-Button
 */
function setzeLoadingState(button) {
  button.disabled = true;
  const originalText = button.textContent;
  button.innerHTML = '<span class="spinner"></span>Berechne...';
  
  // Nach kurzer Verzögerung den normalen Text wiederherstellen
  // (Berechnung ist sehr schnell, aber visuelles Feedback ist wichtig)
  setTimeout(() => {
    button.disabled = false;
    button.textContent = originalText;
  }, 400);
}

/**
 * Scrollt sanft zum Ergebnis-Bereich nach der Berechnung.
 */
function scrollZuErgebnis() {
  const ergebnisSection = document.querySelector('#ergebnis');
  if (ergebnisSection) {
    // Smooth Scroll mit kleinem Offset nach oben
    setTimeout(() => {
      ergebnisSection.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }, 100);
  }
}

/**
 * Initialisiert die Anwendung und verbindet das Formular mit der Berechnung.
 */
function initApp() {
  const form = document.querySelector('#energy-form');

  if (!form) {
    console.error('Formular nicht gefunden.');
    return;
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    loescheFehlermeldung();

    // Referenz zum Submit-Button für Loading-State
    const submitButton = form.querySelector('button[type="submit"]');

    // 2. Formularwerte auslesen.
    const eingaben = {
      district: form.district.value,
      area: form.area.value,
      year: form.year.value,
      energyClass: form.energyClass.value,
      heating: form.heating.value,
      windows: form.windows.value,
      insulation: form.insulation.value,
      marketValue: form.marketValue.value
    };

    // 3. Grundlegende Validierung der Pflichtfelder.
    const pflichtfelder = ['district', 'area', 'year', 'energyClass', 'heating', 'windows', 'insulation'];
    const fehlendeFelder = pflichtfelder.filter(name => !eingaben[name]);

    if (fehlendeFelder.length > 0) {
      zeigeFehlermeldung('Bitte füllen Sie alle Pflichtfelder aus, damit die Berechnung korrekt funktioniert.');
      return;
    }

    // 4. Werte ins richtige Format bringen.
    eingaben.area = Number(eingaben.area);
    eingaben.year = Number(eingaben.year);
    eingaben.marketValue = eingaben.marketValue ? Number(eingaben.marketValue) : 0;

    if (Number.isNaN(eingaben.area) || Number.isNaN(eingaben.year)) {
      zeigeFehlermeldung('Bitte geben Sie gültige Zahlen für Wohnfläche und Baujahr ein.');
      return;
    }

    // Loading-State beim Button aktivieren
    setzeLoadingState(submitButton);

    console.log('Button geklickt, Formular wird verarbeitet');

    // 5. Berechnungsfunktion aufrufen.
    const ergebnis = berechneEnergiewert(eingaben);

    // 6. Ergebnis vorerst in der Browser-Konsole prüfen.
    console.log('Ergebnis aus dem Formular:', ergebnis);

    // 7. Ergebnisse in die HTML-Oberfläche einfügen und sichtbar machen.
    zeigeErgebnis(ergebnis);

    // 8. Smooth scroll zum Ergebnis-Bereich
    scrollZuErgebnis();
  });
}

// Platzhalter für späteren Seitenstart
window.addEventListener('DOMContentLoaded', function () {
  console.log('DOM geladen, initApp wird gestartet');
  initTooltips();
  initApp();
});
