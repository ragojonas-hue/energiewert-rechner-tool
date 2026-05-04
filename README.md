# Energiewert-Rechner Wien

> Berechne die Wertsteigerung deiner Wiener Wohnung durch energetische Sanierung.

🔗 **Live-Demo:** [energierechner-jonasr.netlify.app](https://energierechner-jonasr.netlify.app)

## 🎯 Was ist das?

Ein Web-Tool für Eigentümer, Käufer und Investoren von Wiener Bestandsimmobilien. Es zeigt auf einen Blick, ob sich eine energetische Sanierung finanziell lohnt — basierend auf:

- Bezirk und Quadratmeterpreisen
- Aktueller Energieklasse (A bis G)
- Heizungsart, Fenstern und Dämmung
- Verfügbaren Förderungen
- Jährlicher Heizkostenersparnis

## 💡 Hintergrund

Ab 2027 greifen schrittweise neue EU-Vorgaben zur Gebäudeeffizienz. Eigentümer schlechter Energieklassen müssen mit Wertverlust und Sanierungspflicht rechnen. Dieses Tool hilft, frühzeitig zu kalkulieren, was eine Sanierung wirklich bringt.

## 🛠️ Tech Stack

- **HTML5** — Struktur
- **CSS3** — Design (responsive, mobile-first)
- **Vanilla JavaScript** — Berechnungslogik
- **Chart.js** — Vorher/Nachher-Visualisierung

Kein Framework, keine Build-Tools — bewusst schlank gehalten.

## 📁 Projektstruktur

energiewert-rechner/
├── index.html      # HTML-Struktur und Formular
├── style.css       # Design und Layout
├── script.js       # Berechnungslogik und Event-Handling
├── data.js         # Bezirksdaten, Energiefaktoren, Förderungen
└── .gitignore      # Git-Ausschlüsse

## 🚀 Lokal starten

git clone https://github.com/ragojonas-hue/energiewert-rechner-tool.git
cd energiewert-rechner-tool

Dann index.html im Browser öffnen — oder mit der Live Server Extension in VS Code.

## ⚠️ Hinweis

Dieses Tool liefert eine **erste Orientierung**, ersetzt aber keine professionelle Beratung. Konkrete Sanierungsentscheidungen sollten mit einem Energieberater und Steuerberater abgestimmt werden.

## 👤 Autor

**Jonas Ragossnig** — WU Wien
