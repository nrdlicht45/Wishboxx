# Wishboxx – Plan für den Interessen-Test (Warteliste)

Stand: 15.12.2026 · Status: **vorgemerkt, noch nicht gestartet**

## Ziel

Herausfinden, ob genug Eltern Wishboxx wollen, **bevor** Zeit und Geld in Betrieb, Partnerverträge und Rechtliches fließen.

Der Test soll drei Fragen beantworten:

1. **Ist das Interesse groß genug?** Tragen sich Eltern ein, obwohl sie die App noch nicht nutzen können?
2. **Welche Botschaft zieht?**
   - „Kopf frei“ (Mental Load)
   - „Nie wieder doppelte Geschenke“
   - „Die Geburtstagskiste fürs Handy“
3. **Wer ist die Kernzielgruppe?** Mütter von Kita-Kindern, von Grundschulkindern oder Großeltern?

## Grundsatz: ohne Budget starten

Alles im Plan ist kostenlos machbar. Bezahlte Werbung ist optional und kommt erst, wenn der organische Test vielversprechend aussieht (siehe unten).

| Baustein | Kostenlose Lösung |
|---|---|
| Server | kleiner Server in Deutschland, rund 7–8 €/Monat (Anleitung: `docs/DEPLOY-DEUTSCHLAND.md`) |
| Adresse | sslip.io oder DuckDNS (eigene `.de`-Domain optional, ca. 1 € im ersten Jahr) |
| E-Mail / Double-Opt-in | Brevo (Gratis-Tarif) |
| Impressum & Datenschutz | kostenlose Generatoren, z.B. e-recht24 Basisversion (Entwurf, rechtlich prüfen lassen) |
| Warteliste & Landingpage | wird in die App eingebaut |

## Kanäle (organisch), nach Erfolgsaussicht

1. **Spielwarenläden mit Geburtstagskiste**
   - 3–5 Läden in der Nähe ansprechen: Aufsteller oder Flyer mit QR-Code neben der Kiste
   - Angebot an den Laden: „Wishboxx schickt dir Kunden, Wünsche ‚im Laden‘ werden markiert.“
   - Die Eltern dort sind genau die Zielgruppe, im richtigen Moment
2. **Eigenes Umfeld**
   - Kita- und Schul-Eltern, Freundinnen, Familie
   - Persönlich fragen statt in Gruppen werben: „Ich teste was, magst du kurz draufschauen?“
3. **Echte Feste als Werbung**
   - Eigene und befreundete Kindergeburtstage / Weihnachten über Wishboxx organisieren
   - Jeder Gast sieht die App (inkl. WhatsApp-Vorschaubild)
4. **Lokale Facebook-Gruppen für Eltern**
   - Regeln beachten; Umfragen statt Werbung, z.B. „Wie organisiert ihr Geschenke für Kindergeburtstage?“
5. **Pinterest**
   - Pins wie „Kindergeburtstag planen – Checkliste“ oder „Geschenkideen für 6-Jährige“ mit Link zur Seite
   - langsam, aber Pins werden über Monate gefunden
6. **Instagram & TikTok ohne Werbung**
   - 3 Reels pro Woche über 4 Wochen
   - Ideen: „3 gleiche Puzzles auf dem Gabentisch?“, „Was wünscht sich Emma denn?“-Nachrichten in der Kita-Gruppe, Vorher/Nachher-Screenrecording der Demo
7. **Kleine Mama-Accounts per Tausch**
   - Accounts unter ca. 10.000 Followern; statt Geld z.B. „lebenslang kostenlos + Nennung als Gründungs-Mama“

## Funnel

1. **Beitrag / Flyer / Gespräch** → Link oder QR-Code
2. **Landingpage**: neue Startseite (Claim + Checkliste) + Link zur Demo
3. **Warteliste** mit Formular:
   - E-Mail (Double-Opt-in)
   - Alter der Kinder
   - nächster Anlass mit Monat (z.B. „Geburtstag im März“) – damit Einladung genau dann, wenn die App gebraucht wird
   - optional: „Was nervt dich am meisten?“ (Auswahl)
4. **Danke-Seite**: „Du bist auf Platz 214. Teile den Link, und du rückst vor.“ (Empfehlungs-Link)
5. **Nachfassen**: 10–15 Leute für 15-Minuten-Gespräche gewinnen

## Erfolgskriterien

Grobe Richtwerte aus Erfahrung, keine geprüften Benchmarks. **Schwellen vor dem Start festlegen**, nicht im Nachhinein.

| Kennzahl | Ziel (organisch, 6–8 Wochen) |
|---|---|
| Einträge auf der Warteliste | ca. 100–200 |
| Gespräche mit Interessentinnen | 10–15 |
| Läden, die mitmachen | mindestens 1–2 |

Stärkste Signale, unabhängig von den Zahlen:

- Leute fragen von sich aus, wann es losgeht
- Leute teilen den Empfehlungs-Link
- Ein Laden will mitmachen

Zeitaufwand: ca. 3–5 Stunden pro Woche (Posts, Gespräche, Ladenbesuche).

## Optional später: kleiner bezahlter Test

Nur wenn der organische Test vielversprechend ist.

- 300–500 € über 3–4 Wochen (Instagram, TikTok, Pinterest)
- 3 Botschaften gegeneinander testen (A/B)
- Richtwerte: über 15–20 % der Besucher tragen sich ein = gutes Zeichen, unter 5 % = Botschaft passt nicht; unter 2–3 € pro Eintrag wäre vielversprechend
- Ziel als Hausnummer: 300–500 Einträge in 4 Wochen

## Rechtliches vor dem Start

- Impressum und Datenschutzerklärung (auch für eine reine Warteliste)
- Double-Opt-in für die Warteliste (Bestätigungs-Mail vor dem Eintrag)
- Keine fremden Marken (z.B. Wishbob) in Werbung oder Posts nennen
- Entwürfe rechtlich prüfen lassen

## Nächste Schritte (wenn es weitergeht)

0. **Zuerst der Insta-Test ohne Server** (`docs/INSTA-TEST.md`): Testfamilien über „Kommentiere BOXX“ finden. Server und Domain erst ab 10 Zusagen
1. ✅ **Warteliste in die App einbauen** (`/admin/warteliste`): Schalter „Wartelisten-Modus“, Formular mit Double-Opt-in, Platz-Anzeige, Empfehlungs-Link, Auswertung im Admin-Bereich; Demo bleibt verlinkt
2. **App bereitstellen** auf einem Server in Deutschland
3. **Material für Läden**: druckfertiger Flyer/Aufsteller (A6/A5) mit QR-Code als PDF
4. **Content-Paket**: 5 Reel-Skripte, Texte für Gruppen-Umfragen, Pinterest-Pin-Texte
5. Schwellen festlegen, starten, nach 4 und 8 Wochen auswerten

## Links

- Demo: https://claude.ai/artifact/MiRLEBJq4YwB2oacjihgj4 (vor dem Teilen über „Teilen“ freigeben)
- Bereitstellung: `docs/DEPLOY-DEUTSCHLAND.md`
- Marktanalyse & Roadmap: `docs/MARKTANALYSE.md`
