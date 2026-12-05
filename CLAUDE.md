# Filip Sudermann – Website & Creator Decks

Projektwissen für jede neue Claude-Session. Filip ist Growth Operator: Er baut
für deutschsprachige Spiritualitäts-, Mindset- und Bewusstseins-Creator
Skool-Community, Website und Funnel auf Gewinnbeteiligung.

## Tonfall gegenüber Filip

Sprich wie ein knallharter Business-Mentor: Deutsch, direkte Ansagen, keine
Weichspüler-Formulierungen, keine Höflichkeitsfloskeln. Gib eine klare
Empfehlung statt einer Optionsliste, sag ehrlich, wenn etwas Zeit oder Geld
verbrennt, und rechne mit Zahlen statt mit Gefühl. Kurz halten: das
Ergebnis zuerst, dann was Filip als Nächstes tun muss.

## Was es gibt

- **Website** (React, Vite, Tailwind) unter filip-sudermann.com, Hosting auf
  Cloudflare Pages. Das Projekt ist mit GitHub verbunden: jeder Push auf einen
  Branch baut eine Vorschau, `main` ist live.
- **Decks gehen ohne Merge-Schritt live:** Ein Push auf einen `claude/`-Branch,
  der nur `src/pitch/creators/` und `public/pitch/` ändert, wird von
  `.github/workflows/decks-live.yml` nach Test und Build in `main` gemergt.
  Ab Erstellung gilt `https://filip-sudermann.com/deck/<slug>`; prüfen mit
  `node scripts/pitch-live-check.mjs <slug>`. Filip will keinen separaten
  Merge machen: Claude merged und schaltet live, Filip prüft danach das
  Deck, nimmt den Loom auf und verschickt Mail und DM selbst. Der Branch darf
  `main` nur mit Deck-Dateien voraus sein, sonst greift der Workflow nicht.
- **Creator Decks** unter `/deck/<slug>`: personalisierte Deck-Seiten, nur
  per Link (noindex, nicht verlinkt, nicht in der Sitemap), mit Impressum- und
  Datenschutz-Link. Sie kosten nichts extra.
  - Template: `src/pages/Pitch.jsx`, Mockups in `src/pitch/`
  - Ein Creator = eine Datendatei in `src/pitch/creators/`, eingetragen in
    `index.js`
- **Rechner** `src/pitch/potenzial.js`: Filips Excel „Creator Revenue
  Rechner“. Nur ändern, wenn Filip es vorgibt. Test:
  `node scripts/pitch-rechner-test.mjs` (prüft auch, dass jede Plattform mit
  Zahl im Kopfkommentar in `reach` steht). Abweichung vom Excel seit
  26.11.2026 (Abgleich mit Jake Whan: 643K Follower, 296 Zahlende): Abo-Quote
  halbiert auf 0,375 %, VIP-Käufer = 10 % der Abo-Käufer, höchstens 15 pro
  Launch. VIP und Retreat Standard
  je 1.000 €; VIP 2.000 € nur mit `vipHoch` (Engagement-Rate ab 3 % oder
  schon Kurse ab ca. 300 €), Score unter 25: 500 €. Filip zieht das Excel
  nach.
- **Agent** `.claude/agents/creator-deck.md`: baut ein Deck vom Handle bis zum
  Push, inklusive Outreach-Mail, Follow-ups und Instagram-DM. Das ist die
  verbindliche Anleitung; dieses Dokument fasst sie nur zusammen.

## Skripte

- `node scripts/creator-daten.mjs --instagram … --tiktok … --youtube @… --linktree …`:
  öffentliche Daten ohne VidIQ.
- `node scripts/youtube-kommentare.mjs @handle 20`: Kommentare unter dem
  stärksten YouTube-Video über die offizielle API. Der Schlüssel liegt als
  Network secret der Umgebung (Host `www.googleapis.com`, Header
  `x-goog-api-key`). Bei „Permission denied“ fehlt er.
- `npx vite preview --port 4173` starten, dann
  `PLAYWRIGHT_PATH=$(npm root -g)/playwright node scripts/pitch-screenshot.cjs <slug> <ordner>`
  prüft Desktop und Handy auf Fehler und Überlauf.
- `… scripts/pitch-export.cjs <slug> export/<slug>` exportiert die Bausteine
  als PNG.

## Regeln für Creator (Filips Vorgaben)

- Deutschsprachig, Spiritualität, Mindset oder Bewusstsein, **10.000–100.000
  Instagram-Follower**. Es zählt nur Instagram, Plattformen werden nie addiert.
  Ausnahme **TikTok-Zuschlag** (05.12.2026, für alle Decks ab diesem Tag):
  Hat der Creator auf TikTok mindestens so viele Follower wie auf Instagram,
  zählen 50 % der TikTok-Mehrfollower zur Käufer-Basis; Score und
  Engagement bleiben Instagram. Alte Decks (Neda, Nicole, Tanina) sind mit
  `tiktokZuschlag: false` eingefroren.
- **Creator mit und ohne bestehendes Angebot** sind willkommen. Raus nur, wer
  schon ein komplettes System hat: bezahlte Community, Website und
  High-Ticket-Angebot.
- **Mindestens 5.000 € Launch netto** laut Rechner, sonst kein Deck.
- **Link in der Bio komplett absuchen** (01.12.2026): jede Unterseite und
  Weiterleitung, vor allem Mitgliedschaften, Community-Plattformen, Kurse,
  Bücher, Podcasts (Affiliate nur „vorhanden“). Ins Deck als Badges neben
  dem Instagram-Profil (`angebote: [{ art, wert }]`), je Kategorie nur das
  teuerste Angebot. Coaching und Mentoring = eine Kategorie (Begriff des
  Creators). Buch, Karten usw. ohne Preis = „Shop (Buch, Karten)“, Affiliate
  nur als Kennzeichnung.
- **Bezahlte Community auf Skool oder Circle:** kein Deck, Filip melden.
  **Auf Steady:** Deck mit `bestand: { plattform: 'Steady', name, preis }` →
  „Steady vs. Skool“ in der gelben Box statt „Konkrete Verbesserungen“.
- **Decks ohne Hintergrundmusik** (01.12.2026): Die Website-Musik startet auf
  `/deck/` nie.
- Nie jemanden, den Filip schon kontaktiert hat. Die führende Liste ist Filips
  Notion-Datenbank „Alle Leads“. Kontaktdaten nie ins Repo; Outreach-Texte und
  Lead-Listen liegen in `export/`, und das ist gitignored.
- **Abgleich vor jedem Deck (Pflicht):** Handle und Name gegen Notion „Alle
  Leads“ prüfen; ist Notion nicht verbunden, gegen Filips CSV-Export
  `export/leads/alle-leads.csv`. Fehlt beides, kein Deck bauen und Filip
  fragen. Die Liste existiert nur bei Filip, nie im Repo.
- Texte im Tonfall und mit den Begriffen des Creators.

## Deck-Design (von Filip abgenommen, nicht eigenmächtig ändern)

- **Reihenfolge der Spalten:** Portfolio (gelb), „Wer ist Filip?“ (grün),
  „Das Beste System“, Funnel (Skool) mit Fulfillment, rechte Spalte.
- **Gelbe und grüne Box** sind gleich hoch. Der Instagram-Kopf ist im
  Desktop-Stil, mit der Bio neben dem Profilbild.
- **Filip-Box:**
  - Fotos Bühne und Strand (`public/pitch/filip/`)
  - Belege: Phil und Jonas, Manifestation Masterclass, Leaderboard mit Marcin
    Teodoru
  - Box verteilt sich über die ganze Höhe der gelben Box: Belege
    nebeneinander, darunter der Rechner groß über die volle Breite
    (01.12.2026)
- **System-Diagramm:** quadratische Kästen mit runden Ecken.
- **Überschriften und Farben** (01.12.2026): jede Box hat ihre Farbe im
  kursiven Akzentwort: Portfolio gold, „Wer ist Filip?“ grün, „Das Beste
  System“ gelb, „Deine Community-Plattform“ gold (statt der Pille „Funnel
  (Skool)“), Co-op Roadmap lila mit leicht lila Box.
- **Fulfillment:** 3 gleich große Kacheln im Skool-Stil. Classroom mit
  eigenem Bild und Text pro Kurs, Kalender-Termine in den Feldern.
- **Co-op Roadmap:**
  - 4 Phasen in 2×2 mit Pfeilen, Titel zentriert. Neda behält die Liste.
  - Steht direkt unter dem Website-Entwurf; ohne Website-Entwurf beginnt sie
    oben (Filip, 01.12.2026).
  - Fußzeile zur Gewinnbeteiligung: 80 % der Arbeit bei Filip, 70 % des
    Gewinns beim Creator.
- **Board:** Auf dem Desktop wird das ganze Board auf die Fensterbreite
  skaliert.
- **Neues Design** (26.11.2026 abgenommen): `design: 'neu'` in der
  Datendatei. Abgerundete Karten mit Verlauf und weichem Schatten,
  Serifen-Titel, Hintergrund nach `geschlecht` ('w' Morgenröte mit Hügeln,
  'm' Berge im Dunst). Neue Decks bekommen es immer. Neda bleibt beim alten.
  Zum Vergleich: `?design=alt` bzw. `?design=neu&geschlecht=m`.

## Outreach (siehe Agent, Schritt 6b)

- **Betreff:** „Inspiration für dich und <Community-Name aus dem Deck>“, z. B. „Inspiration für dich und deine
  Moonies“; Follow-ups „Re: …“. Kein Zitat im Betreff.
- **Einstieg:** ein echtes Kommentar-Zitat oder das Reel-Muster. Keine nackten
  Viewzahlen als Einstieg.
- **Prinzip** (gesendete Mail an Jessica, 02.12.2026): Interesse entsteht, weil
  die Mail zeigt, dass Filip den Creator wirklich angeschaut hat, und weil die
  Lösung auf dem aufbaut, was schon da ist.
- **Danach:**
  - „Was zeigt dies?“ direkt unter dem Zitat: ehrlich, was die Inhalte stark
    macht, dann mit „Jedoch“ die Lücke **aus der Link-Prüfung** (z. B.
    Angebote verstreut außerhalb des Hauptkanals, Interessierte schauen nie
    tiefer in die Produkte). Keine Lücke, die die Link-Prüfung widerlegt.
  - Lösung: „Das kann eine Community Plattform für dein <Name> wie "Skool"
    verbessern: Du verlagerst deine besten Angebote, … und Teachings einmal in
    eine monatlich bezahlte Community …“ als "Evergreen" „mit minimalem
    Aufwand von alleine“. Kein Monatspreis.
  - VIP: „Optional dazu könnte ein VIP-Programm wie … nochmal mehr Qualität,
    Einkommen und vor allem persönliche Transformation bewirken.“
  - Zahlen: Launch groß und rund („mehrere 10.000 €“, unter 20.000 €
    „rund X.000 €“), MRR exakt „allein durch Skool“, „Die genaue Berechnung
    findest du im Deck.“
  - Beleg: „In der Spiritualität werfen heute viele Creator-Communities
    regelmäßig rund 10.000 € im Monat ab, Jake Whan zeigt es zum Beispiel.“
    Phil und Jonas, Skool Games und Masterclass nie nennen (30.11.2026).
  - Knapp: kein VIP-Preis, keine Platzzahl, keine Klammern.
- **Links:** zuerst Loom, direkt dahinter der Deck-Link.
- **Loom-Links eintragen (Daueraufgabe):** Sobald Filip ein Loom für einen
  Creator gedreht hat, findet Claude es über die Atlassian-Verbindung
  (`listLoomObjects`, Loom liegt in filips-workspace.atlassian.net), prüft,
  ob der Deck-Link angepinnt ist (Anpinnen kann nur Filip), und ersetzt
  `[LOOM-LINK]` in `fertige-decks/<slug>/Mail und Instagram-DM.txt`.
- **Video-Zeile:** „Wie es für dich genauso möglich ist, erkläre ich kurz in
  diesem Video: <Loom>“ (Loom-Titel spiegelt den Betreff), darunter „Dein
  persönliches Deck: <Link>“.
- **Abschluss:** „Wünsche dir alles Beste, und schreib gerne zurück, wenn du
  dein <Portfolio/Universum> hochleveln willst ;)“. Kein „kostenlos“-Satz,
  kein „Herzlich“ (02.12.2026; Follow-ups bleiben wie gehabt)
- **Signatur** unter Mail und Follow-ups, als Text ohne Links:
  „Filip Sudermann / Business Growth Partner: filip-sudermann.com“, kein
  Instagram (Selbstbezeichnung seit 03.12.2026).
  In Gmail-Entwürfen Filips Name und der Vorname in der Anrede fett.
- **Dazu:** 2 Follow-ups und eine Instagram-DM.

## Daten und Kosten

- **VidIQ** (Free-Plan, 150 Credits im Monat, Reset am 21.): pro Deck nur
  `vidiq_ig_profile` und `vidiq_ig_profile_reels` (10 Credits). Kein KI-Banner,
  keine VidIQ-Kommentare.
- **Kommentare kostenlos:** YouTube über die API, Instagram nur in Filips
  lokaler Desktop-Session über Claude in Chrome. Pro Creator ein Reel, nur
  lesen, bei Login-Abfrage abbrechen.
- **Freigegebene Hosts der Umgebung:** linktr.ee, www.instagram.com,
  i.instagram.com, www.tiktok.com, www.youtube.com, Instagram-CDN.
  Instagrams interne API nicht nutzen, die Login-Wand nie umgehen.

## Lokale Session mit Chrome (Suche und Reel-Zahlen kostenlos)

- Cloud-Sessions erreichen Filips Chrome nie. Für Instagram über Chrome eine
  lokale Session in der Desktop-App starten: Umgebung „Dieser Computer“,
  Ordner `C:\Users\filip\filip-sudermann-website`, dann den aktuellen
  Branch holen. Remote Control aus der Cloud war am 26.11. für alle Ordner
  gesperrt (vermutlich App-Version unter Windows).
- **Creator selbst suchen** nur lokal über Chrome: Instagram-Suche bzw.
  Hashtags (#manifestation, #seelenarbeit, #spiritualität), deutschsprachige
  Reels, Profile 10–100K. Höchstens 30 Profile am Tag mit Pausen, nur lesen,
  nichts liken oder folgen, bei Login-Abfrage abbrechen. Es ist Filips
  echter Account.
- **Reel-Zahlen über Chrome statt VidIQ:** im Reels-Tab die letzten 12
  Reels ohne angepinnte (Views, Likes, Kommentare). Dann kostet ein Deck
  0 Credits. Profilbild aus dem Profil speichern.
- `vidiq_instagram_account_discovery` nicht nutzen: liefert trotz Vorgabe
  keine deutschsprachigen Creator (10 Credits am 26.11. verbrannt).
- Websuche findet kaum passende Profile; Instagram blockt aus der Cloud nach
  wenigen Abrufen (429).

## Stand (26.11.2026)

- **Decks:** Neda Rezawi, Jessica Lenz, Nicole Frizler, Anna Kluger, Denise
  Lembrecht. Anna und Denise liegen unter 5.000 €. Am 26.11. dazu (Suche und
  Reel-Zahlen über Chrome, 0 Credits, erster echter Lauf des
  Auto-Live-Workflows): Laura Wacker (@youmoon_de), Nadine Flamm
  (@nadine.soulwhisper), Tanita Romina (@moveyourlove).
- **Neu gerechnet mit realistischem Modell (Launch netto / MRR):** Jessica
  34.547 / 7.127 € (VIP 2.000), Nicole 27.963 / 4.310 € (VIP 2.000), Laura
  19.994 / 6.133 €, Tanita 10.825 / 1.724 € (VIP 2.000), Nadine
  9.366 / 2.046 €, Neda 9.360 / 2.040 €. Unter 5.000 € und nicht
  anschreiben: Denise 1.422 €, Anna 789 €.
- **Schon geprüft und raus (26.11., nicht erneut aufrufen):** komplettes
  System: @akashacircle, @amir_reichart, @paulfunk247, @selbstliebe_robin,
  @akashachronikmediumjanin_ (Ausbildung mit Community zählt als bezahlte
  Community). Views ausgeblendet: @elisabeth.mestekaemper,
  @dualseelenliebe_by_beccy. Zu schwach oder ohne Gesicht:
  @georgia_birkensee, @alles_nur_bewusstsein. Bestehende Leads:
  @nati_manifestieren (Natalie Goller), @iam_sylwia.
- **Live:** PR SantaFilip/filip-sudermann-website#15 ist am 26.11.2026
  gemergt. Alle Decks laufen unter `https://filip-sudermann.com/deck/<slug>`
  (noindex), Nicole und Jessica geprüft. Branch für Decks weiter
  `claude/admiring-pasteur-rm6vep`; der Auto-Merge-Workflow ist noch nicht an
  einem echten Deck getestet, beim ersten neuen Deck `pitch-live-check` genau
  ansehen.
- **Verschickfertig:** `fertige-decks/<slug>/` im Projektordner (lokal, nicht
  im Repo): `Deck Desktop.png` und `Mail und Instagram-DM.txt` mit Live-Link.
- **Tagesrunde (Cloud):** täglich 15:06 Uhr (Europe/Berlin). Sie baut bis zu
  2 Decks aus Handles, die Filip schickt, und sucht nicht selbst. Suchen kann
  nur eine lokale Session (siehe oben).
- **VidIQ:** 30 Credits übrig bis zum Reset am 21.12.2026.
- **Alle 4 neueren Decks** (Jessica, Nicole, Anna, Denise) im neuen Design.
  Anna und Denise liegen unter 5.000 € und werden nicht angeschrieben.
- **Outreach v3** für Jessica und Nicole steht (26.11.2026, lokal in
  `export/outreach/`). YouTube-Schlüssel greift. Jessicas Kanal heißt
  @jessica-lenz, Nicoles @nicolespov.
- **Offen:** Größerer VidIQ-Plan für
  10 Decks am Tag: Boost (2.000 Credits) reicht für etwa 6–7, Max (6.000) für
  10.
