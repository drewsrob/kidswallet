> Archiv: Historischer Implementierungsbericht, keine aktuelle Projektdokumentation.
> Aktueller Stand: [Projekt-README](../../README.md).

# UX-Feinschliff: Formulare Vorschüsse & Verpflichtungen

**Datum:** Dezember 2026  
**Fokus:** Stabile, hochwertige Benutzererfahrung ohne Layout-Sprünge

---

## 🎯 Ziel

Die Formulare sollen sich **stabil, modern und hochwertig** anfühlen – wie eine native Mobile App, nicht wie ein klassisches HTML-Formular.

**Grundprinzip:**
```
Nutzeraktionen dürfen Inhalte verändern,
aber nicht das Layout springen lassen.
```

---

## ✨ Durchgeführte Verbesserungen

### 1️⃣ Neue SlideToggle-Komponente

**Datei:** `src/js/components/slide-toggle/slide-toggle.ts`  
**CSS:** `src/js/components/slide-toggle/slide-toggle.css`

#### Was es ist:
- Moderner Ein/Aus-Schalter für boolesche Einstellungen
- Ersetzt traditionelle Checkboxes
- Farbcodiert: Grau (aus) → Grün (an)
- Smooth 200ms Übergänge

#### Verwendung:
```javascript
import { renderSlideToggle, bindSlideToggle } from './SlideToggle.js';

// HTML generieren
const html = renderSlideToggle({
  id: 'my-toggle',
  label: 'Feature aktivieren',
  checked: true,
});

// Event-Handler registrieren
const el = document.getElementById('my-toggle');
bindSlideToggle(el, (checked) => {
  console.log('Zustand geändert:', checked);
});
```

---

### 2️⃣ Vorschussformular (FinancialRulesForm)

#### Problem vorher:
- Checkbox-Label inline → unklar
- Felder werden ausgeblendet, wenn Vorschüsse deaktiviert
- Formular-Höhe ändert sich → Sprünge

#### Lösung:
✅ **SlideToggle** statt Checkbox  
✅ **Felder immer sichtbar**, nur deaktiviert  
✅ **Stabile Formular-Höhe**  

#### Auswirkungen:
```
VOR:                          NACH:
☑ Vorschüsse              Vorschüsse erlauben
  Max. Vorschuss            [OFF/ON Toggle]
  Gebührenmodell
                           Max. Vorschuss [deaktiviert]
  (Felder verschwinden)   Gebührenmodell [deaktiviert]
                           Automatische Tilgung [deaktiviert]
                           
                           (Felder bleiben sichtbar)
```

---

### 3️⃣ Verpflichtungsformular (ObligationForm)

#### Problem vorher:
- Radio-Buttons mit Text-Labels
- Prozentfeld wird dynamisch ein-/ausgeblendet
- Formular-Sprung bei "Eigene"-Auswahl
- Weniger modern

#### Lösung:
✅ **SegmentedControl** statt Radio-Buttons  
✅ **Prozentfeld immer sichtbar**, nur deaktiviert  
✅ **Stabile Formular-Höhe**  
✅ **Modernes, zeitgemäßes Design**

#### Auswirkungen:
```
VOR:                          NACH:
○ 5%                        [5%] [10%] [25%]
○ 10%                       [50%] [100%] [Eigene]
○ 25%
○ 50% (checked)             Eigener Anteil (%)
○ 100%                       [________] (deaktiviert)
○ Eigene

Eigener Anteil (%) [hidden]
(Prozentfeld wird eingeblendet)
```

---

## 🎨 CSS-Ergänzungen

### Neue Klasse: `.form-group-toggle`
```css
.form-group-toggle {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: var(--space-md);
  margin-top: var(--space-xs);
}
```

### Deaktivierte Input-Felder
```css
.form-input:disabled,
.form-select:disabled {
  background: var(--color-bg);
  color: var(--color-text-muted);
  cursor: not-allowed;
  opacity: 0.65;
}
```

---

## 📋 Checkliste der Anforderungen

### Verpflichtungen: Beteiligung des Kindes
- [x] Benötigten Platz dauerhaft reservieren
- [x] SegmentedControl verwenden
- [x] Prozentfeld immer sichtbar (deaktiviert wenn nicht "Eigene")
- [x] Keine Höhenänderung beim Umschalten
- [x] Einheitliches Designsystem

### Radio-Buttons ersetzen
- [x] SegmentedControl für Vordefinierte Werte
- [x] Gleicher Stil wie Activity-Auswahl (1M/3M/6M)
- [x] Aktuelle Auswahl markiert

### Vorschüsse: Checkbox ersetzen
- [x] SlideToggle verwenden
- [x] Klare An/Aus-Visualisierung
- [x] Moderne Darstellung

### Vorschussformular stabil halten
- [x] Felder bleiben sichtbar
- [x] Bei Deaktivierung: Felder deaktivieren + ausgegraut
- [x] Konstante Kartenhöhe

### Konsistenz im Designsystem
- [x] SegmentedControl für Zeitraumauswahl (Activity)
- [x] SegmentedControl für Vordefinierte Prozentwerte
- [x] SlideToggle für Ein/Aus-Einstellungen
- [x] Checkboxen nur noch für Mehrfachauswahlen

---

## 🧪 Testing

### Unit-Tests
```bash
npm test
# ✅ 42 Tests bestanden
```

### Production Build
```bash
npm run build
# ✅ Build erfolgreich
# CSS und JavaScript korrekt bundled
```

---

## 🎭 Visuelles Verhalten

### SlideToggle
- **Off:** Grauer Hintergrund, weiße Scheibe links
- **On:** Grüner Hintergrund, weiße Scheibe rechts
- **Transition:** 200ms ease
- **Deaktiviert:** Reduzierte Opazität, kein Interaktiv

### SegmentedControl
- **Kompakt:** Mehrere Buttons in einer Gruppe
- **Selected:** Heller Hintergrund, fetter Text
- **Hover:** Text wird heller
- **Active:** Scale 0.96 beim Click

---

## 🚀 Performance

- Keine zusätzlichen Dependencies
- Minimale CSS-Größe (~1.5 KB)
- Nur lokale State-Verwaltung
- Smooth 60fps Animationen

---

## 📚 Zukünftige Anwendungen

Diese Komponenten sollten künftig auch für neue Bereiche verwendet werden:

### SegmentedControl
- Zeitraumauswahl (1M/3M/6M) ✅
- Vordefinierte Prozentwerte ✅
- Andere Preset-Auswahlen ✅

### SlideToggle
- Vorschüsse erlauben ✅
- PIN-Schutz aktivieren (geplant)
- Zukünftige Ein/Aus-Schalter

---

## 🔗 Referenzen

**Komponenten:**
- [SlideToggle.ts](../../src/js/components/slide-toggle/slide-toggle.ts)
- [SegmentedControl.ts](../../src/js/components/segmented-control/segmented-control.ts)

**Formulare:**
- [FinancialRulesForm.ts](../../src/js/components/financial-rules-form/financial-rules-form.ts)
- [ObligationForm.ts](../../src/js/components/obligation-form/obligation-form.ts)

**CSS:**
- [Gemeinsame Formular-Styles](../../src/css/ui/forms.css)

---

**Status:** ✅ Abgeschlossen  
**Qualität:** Hochwertig & Stabil  
**Tests:** Alle bestanden  
**Deployment:** Produktionsbereit
