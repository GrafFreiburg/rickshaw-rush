# 🛺 Rickshaw Rush – Past Perfect Edition

Ein Grammatik-Rennspiel für den Englischunterricht (Kl. 9, Unit-Thema Indien).
Die Schülerinnen und Schüler fahren eine Auto-Rikscha durch Mumbai, Delhi und den Monsun und steuern
in die Spur mit der richtigen Antwort. Läuft im Browser, optimiert für iPads (Hoch- und Querformat).

## Die drei Spielmodi

| Modus | Was wird gedrillt? | Inhalt |
|---|---|---|
| 🏙️ **WAS or WERE?** (Mumbai) | *was* / *were* im Satz, inkl. Fragen, Verneinung, *there was/were* und Stolpersteine (*everybody, the police, news, one of …*) | 50 Sätze |
| ⚡ **PARTICIPLE RUSH** (Delhi) | 3. Form häufiger Verben: *go → had gone* – Falschantworten sind typische Fehler (*went, goed, writen, brought/bought …*) | 84 Verben |
| ⛈️ **PAST PERFECT BOSS** (Monsun) | *had* + 3. Form in Sätzen aus Diyas Welt; jede richtige Antwort trifft den Monsun-Boss | 40 Sätze |

**Didaktische Mechaniken**

- **Adaptives Tempo:** Jede richtige Antwort macht schneller, jeder Fehler wieder langsamer – schwächere und stärkere SuS bekommen automatisch ihr Tempo.
- **Steigende Schwierigkeit:** Zuerst kommen leichte Aufgaben (Level 1), mit jeder richtigen Antwort mischen sich schwerere dazu.
- **Sofort-Feedback:** Bei einem Fehler wird das Spiel kurz langsam und zeigt die richtige Form mit Regel (*one person → was*, *go – went – gone*).
- **Second Chance:** Falsch beantwortete Aufgaben kommen ein paar Fragen später wieder (+50 Bonus, „FIXED IT!“).
- **Fehlerliste am Ende:** „Practise these“ zeigt alle Fehler der Runde mit richtiger Lösung.
- **Nitro:** Wer sich sicher ist, wischt nach oben und bekommt Extrapunkte – Anreiz für die Schnellen.
- **Garage:** Neue Rikschas werden durch richtige Antworten freigeschaltet (nicht durch Punkte) – lohnt sich also, viel zu üben.

**Bildungsplanbezug (BP 2016 BW, Englisch Kl. 7/8/9):** 3.2.3.8 Grammatik (4) – *past perfect* (M/E produktiv, G rezeptiv);
das Spiel arbeitet mit Auswahlantworten und passt damit auch für das G-Niveau.

## Steuerung

- Antwort oben im Kasten antippen **oder** auf die Spur tippen **oder** nach links/rechts wischen
- Nach oben wischen oder ⚡ tippen = Nitro
- 3 Leben, 10 richtige in Folge = +1 Leben; Kühe 🐄 und LKWs 🚚 kosten auch ein Leben
- Am Computer: Pfeiltasten bzw. 1/2/3, Leertaste = Nitro, P = Pause

---

## 1. Auf GitHub Pages veröffentlichen

1. Auf github.com ein neues Repository anlegen, z. B. `rickshaw-rush` (öffentlich).
2. Alle Dateien aus diesem Ordner hochladen („Add file → Upload files“).
3. **Settings → Pages → Build and deployment:** Source „Deploy from a branch“, Branch `main`, Ordner `/ (root)` → Save.
4. Nach 1–2 Minuten läuft das Spiel unter `https://DEIN-NAME.github.io/rickshaw-rush/`.

**Link für die Klasse** (mit Klassencode, damit jede Klasse ihre eigene Bestenliste hat):

```
https://DEIN-NAME.github.io/rickshaw-rush/?klasse=9b
```

Am besten als QR-Code an die Tafel/den Beamer. Tipp fürs iPad: In Safari „Teilen → Zum Home-Bildschirm“ –
dann startet das Spiel im Vollbild wie eine App.

## 2. Lehreransicht / Beamer

```
https://DEIN-NAME.github.io/rickshaw-rush/?beamer&klasse=9b
```

Zeigt live (alle 15 Sekunden aktualisiert) die Top 10 aller drei Modi und die **häufigsten Fehler der Klasse** –
ideal für die Sicherungsphase. Umschaltbar zwischen „Heute“ und „Gesamt“. Erreichbar auch über
Bestenliste → „Teacher view / Beamer“.

## 3. Online-Bestenliste einrichten (optional, ca. 10 Minuten)

Ohne Einrichtung funktioniert alles, die Bestenliste zeigt dann aber nur die Ergebnisse **des jeweiligen iPads**.
Für eine gemeinsame Klassen-Bestenliste:

1. Kostenloses Konto bei [supabase.com](https://supabase.com) anlegen → **New project**,
   Region **Central EU (Frankfurt)** wählen.
2. Links **SQL Editor** öffnen, den Inhalt von `supabase-setup.sql` einfügen und **Run** drücken.
3. **Project Settings → Data API**: die *Project URL* kopieren.
   **Project Settings → API Keys**: den *Publishable key* (`sb_publishable_…`) kopieren
   (bei älteren Projekten heißt er *anon public*).
4. Beide Werte in `js/config.js` eintragen und die Datei auf GitHub aktualisieren:

   ```js
   supabaseUrl: "https://abcdefgh.supabase.co",
   supabaseKey: "sb_publishable_...",
   ```

Der Publishable Key darf öffentlich im Code stehen – die Datenbank erlaubt damit nur *Lesen* und *Eintragen*,
nicht Ändern oder Löschen.

**Wichtig:** Kostenlose Supabase-Projekte werden nach ca. einer Woche ohne Nutzung pausiert. Vor der Stunde im
Dashboard kurz **Restore project** klicken (dauert 1–2 Minuten). Bis dahin speichert das Spiel lokal weiter.

**Moderation:** Unpassende Spielernamen im Supabase-Dashboard unter *Table Editor → scores* löschen oder per SQL
(Befehle stehen unten in `supabase-setup.sql`). Das Spiel hat zusätzlich einen einfachen Schimpfwortfilter.

## 4. Datenschutz – kurz

- Die SuS spielen mit **selbst gewählten Pseudonymen** (das Spiel weist darauf hin, keine echten Namen zu verwenden;
  ein 🎲-Button erzeugt Fantasienamen wie *SpicyTiger42*).
- Gespeichert werden nur: Pseudonym, Klassencode, Modus, Punkte, Anzahl richtig/falsch, beste Serie,
  gewählte Rikscha, IDs der falsch beantworteten Aufgaben, Zeitpunkt.
- Keine Cookies, keine Tracker, keine externen Schriften oder Bibliotheken.
- Beim Aufruf verarbeiten GitHub (Hosting) und – falls eingerichtet – Supabase (Bestenliste) technisch bedingt IP-Adressen.
  Im Zweifel kurz mit der/dem Datenschutzbeauftragten der Schule abstimmen und die Daten am Schuljahresende löschen
  (`truncate public.scores;`).

## 5. Inhalte ändern oder ergänzen

Alle Sätze und Verben stehen in **`js/data.js`** – einfache Textzeilen, z. B.:

```
"2|There {were} hundreds of kites in the sky.|there were + many things",
"go|went|gone|went|goed|1|gehen, fahren",
"1|Diya missed the bus because she ___ too long.|sleep|had slept|had sleeped|has slept",
```

Die Zahl vorne ist das Level (1 leicht – 3 knifflig). Falsch-Optionen müssen eindeutig falsch sein
(deshalb fehlen Verben mit zwei korrekten Formen wie *learnt/learned*). Es gilt britisches Englisch (*had got*).

**Nach Änderungen an Dateien:** In `index.html` die Versionsnummer hinter den CSS-/JS-Dateien erhöhen
(`?v=2` → `?v=3`). Sonst zeigen Browser und iPads eventuell noch die alte, zwischengespeicherte Version.

## Dateien

```
index.html            Spielseite
css/style.css         Aussehen
js/config.js          Einstellungen (Supabase)
js/data.js            Inhalte (Sätze, Verben)
js/game.js            Spiel-Engine (Grafik, Ablauf)
js/app.js             Menüs, Bestenliste, Lehreransicht
js/audio.js           Sound & Musik (synthetisch, keine Audiodateien)
js/board.js           Bestenliste online/lokal
supabase-setup.sql    Datenbank-Setup für die Online-Bestenliste
assets/               App-Icons
```
