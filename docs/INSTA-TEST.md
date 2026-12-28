# Insta-Test ohne Server: fünf Reels und Nachrichten zum Kopieren

Ziel jedes Reels: Eltern kommentieren **BOXX** und sagen als Testfamilie zu. Dafür braucht es keine Webseite, keinen
Server und kein Geld. Die Fassung mit Warteliste für später steht in `docs/REEL-SKRIPTE.md` (Branch `claude/reels-und-flyer`).

## Erst teasern, dann auflösen

Verraten: das Problem und dass es um Kindergeburtstage geht. Noch nicht verraten: dass es eine App ist und wie sie
funktioniert. Wer BOXX kommentiert, erfährt es per Nachricht. Zu geheimnisvoll schadet: Eltern müssen sofort merken, dass sie gemeint sind.

1. **Drei Teaser** (fertig, `marketing/reels/`), alle vier bis fünf Tage einer:
   - `teaser1.mp4`: dreimal dasselbe Geschenk
   - `teaser2.mp4`: Wer kommt denn jetzt? Kein Überblick über die Gäste
   - `teaser3.mp4`: Eine Woche vorher macht es „pling“. Der Text der Nachricht bleibt unscharf
2. **Auflösung:** `marketing/reels/reel1.mp4` (fertig), etwa zwei Wochen später. Die Skripte unten sind die Auflösungs-Fassungen.

**Beschreibung Teaser 1:**
> Ein Dino ist super. Drei sind … eine Herde. 😅🦕
> Wir packen gerade etwas für Kindergeburtstage. Kommentiere **BOXX**, dann erfährst du es zuerst.

**Beschreibung Teaser 2:**
> Ben kommt. Mia vielleicht. Und von Emil hast du nichts gehört. 🤷‍♀️
> Wir packen gerade etwas, damit du vor der Feier den Überblick hast. Kommentiere **BOXX**, dann erfährst du es zuerst.

**Beschreibung Gäste-Reel** (`gaeste.mp4`, 6 Sekunden, zeigt die echte Ansicht aus der App, mit Ton; ersetzt Teaser 2):
> Ben kommt mit Mama. Mia mit Papa. Leo mit Oma. Und Emil ist leider krank. 🎂
> Vor dem Kindergeburtstag alles auf einen Blick: Daran bauen wir gerade. Kommentiere **BOXX**, dann erfährst du es zuerst.

### Pain-Reels (je 6 Sekunden, mit Ton)

Jedes spricht genau einen Schmerz an. Verglichen werden Sehdauer und BOXX-Kommentare.

**`pain-wunsch.mp4`** (Eltern: dauernd dieselbe Frage)
> „Was wünscht er sich denn?“ Oma fragt. Opa fragt. Alle fragen. 😅
> Wir bauen gerade etwas, damit ein Link reicht. Kommentiere **BOXX**, dann erfährst du es zuerst.

**`pain-alles.mp4`** (Eltern: alles hängt an mir)
> Einladungen, Zusagen, Geschenkideen, noch mal nachfragen … und alles in deinem Kopf. 😮‍💨
> Wir bauen gerade etwas, damit alles an einem Ort steht. Kommentiere **BOXX**, dann erfährst du es zuerst.

**`pain-schenken.mp4`** (Gäste: was und wie teuer?)
> Samstag Geburtstag. Und keiner weiß, was das Kind mag. 🤷
> Wir bauen gerade etwas, damit Schenken einfach wird. Kommentiere **BOXX**, dann erfährst du es zuerst.

**Beschreibung Teaser 3:**
> Noch eine Woche. Wer kommt, wer hat abgesagt, was wird geschenkt? 🎁
> Was in der Nachricht steht? Kommentiere **BOXX**, dann verraten wir es dir.

**Antwort, wenn jemand nach der Nachricht aus Teaser 3 fragt:**
> Eine Woche vor der Feier bekommst du einen kurzen Stand aufs Handy: wer zugesagt hat, wer abgesagt hat, wer noch fehlt und welche Geschenke schon vergeben sind. Willst du dich überraschen lassen, bleiben die Geschenke geheim.

Nicht versprechen, dass Wishboxx Chats mitliest: Gäste antworten über den Link, daraus entsteht der Überblick.

**Gelernt aus Teaser 1** (12 Stunden, 25 Aufrufe, im Schnitt 3 Sekunden gesehen): Höhepunkt in die erste Sekunde, höchstens 9 Sekunden, „Kommentiere BOXX“ ab der ersten Sekunde. Teaser 2 und 3 sind so umgebaut.

Alle Videos sind ohne Ton. Beim Hochladen Musik wählen, die für geschäftliche Konten freigegeben ist. Neu bauen: `node marketing/reels/bauen.js teaser1`.

| Nr. | Thema | Werbespruch | Länge |
|---|---|---|---|
| 1 | Dreimal dasselbe Geschenk | Nie wieder doppelte Geschenke. | ca. 20 s |
| 2 | „Was wünscht sie sich denn?“ | Alle Wünsche. Alle Feste. Kopf frei. | ca. 25 s |
| 3 | Die Kiste aus dem Laden, nur im Handy | Die Geburtstagskiste fürs Handy. | ca. 25 s |
| 4 | „Mama, das wünsch ich mir!“ | Alle Wünsche. Alle Feste. Kopf frei. | ca. 22 s |
| 5 | Acht Muffins oder fünfzehn? | Die Geburtstagskiste fürs Handy. | ca. 24 s |

## Gilt für alle

- **Filmen:** Handy hochkant, Tageslicht vom Fenster, Handy an einen Stapel Bücher lehnen. Jede Szene einzeln, 2 Sekunden länger als nötig.
- **Kinder:** nur Hände, Rücken oder Füße. Keine Namen, Kita-Schilder oder Adressen im Bild.
- **Geschenke:** einpacken oder neutral zeigen (Kreide, Bauklötze, Buch ohne lesbares Cover). Keine Markennamen, keine bekannten Figuren.
- **App-Bilder:** In der Demo eine eigene Boxx mit ausgedachtem Namen anlegen und die Wünsche neutral benennen, z.B. „Straßenmalkreide“, „Puzzle, 100 Teile“, „Springseil“. Die vorhandenen Beispielwünsche und die Bilder in `screenshots/` enthalten teils Markennamen, also nicht verwenden.
- **Text im Bild:** groß, in der Mitte. Oben und unten verdeckt die App sonst etwas. Untertitel einschalten.
- **Musik:** nur Titel, die für Firmenkonten freigegeben sind.
- **Kein Link nötig:** Alles läuft über Kommentar und Nachricht.
- **Ehrlich bleiben:** Immer sagen, dass Wishboxx gerade entsteht. Es gibt noch nichts zum Herunterladen.

---

## Reel 1: Dreimal dasselbe Geschenk

**Aufhänger:** Drei gleich große Päckchen, dreimal kommt dasselbe heraus.

| Zeit | Was man sieht | Gesprochen | Text im Bild |
|---|---|---|---|
| 0–2 s | Drei Päckchen nebeneinander, Hände reißen das erste auf | „Rate mal, was hier drin ist.“ | Rate mal … |
| 2–7 s | Schnelle Schnitte: Päckchen eins, zwei, drei. Immer Straßenmalkreide | „Kreide. Noch mal Kreide. Und … Kreide.“ | 1× · 2× · 3× |
| 7–12 s | Handy in der Hand, Gäste-Ansicht: ein Wunsch steht auf „Schon vergeben“ | „Bei Wishboxx sehen alle Gäste, was schon vergeben ist.“ | Schon vergeben ✓ |
| 12–16 s | Finger tippt bei einem anderen Wunsch auf „Ich schenke das“ | „Also sucht sich jeder etwas anderes aus. Und du musst nichts absprechen.“ | Nichts mehr absprechen |
| 16–20 s | Drei verschiedene Päckchen, Hand legt das Handy daneben | „Wishboxx entsteht gerade. Kommentiere BOXX, wenn du Testfamilie werden willst.“ | **Nie wieder doppelte Geschenke.** Kommentiere BOXX |

**Was du brauchst:** dreimal eine Schachtel in gleicher Größe, Geschenkpapier, einmal Kreide. Es reicht eine Packung, zwischen den Schnitten neu einpacken.

**Beschreibung:**
> Einmal Kreide ist super. Dreimal ist … viel Kreide. 😅
> Mit Wishboxx packst du die Wünsche deines Kindes in eine Boxx, und die Gäste suchen sich per Link etwas aus. Was vergeben ist, sehen alle.
> Wishboxx entsteht gerade, und wir suchen Testfamilien. Kommentiere **BOXX**, dann schreiben wir dir.

**Hashtags:** #kindergeburtstag #geschenkideenkinder #mamaalltag #lebenmitkindern #wunschliste

---

## Reel 2: „Was wünscht sie sich denn?“

**Aufhänger:** Das Handy brummt auf dem Küchentisch und hört nicht auf.

| Zeit | Was man sieht | Gesprochen | Text im Bild |
|---|---|---|---|
| 0–2 s | Handy vibriert neben der Kaffeetasse | „Noch zwei Wochen bis zum Kindergeburtstag.“ | Noch 2 Wochen bis zur Feier |
| 2–9 s | Du rührst Teig oder räumst auf, Nachrichten ploppen als Text auf | „Was wünscht sie sich? Was darf’s kosten? Wann geht’s los? Und wer kommt eigentlich?“ | „Was wünscht sie sich denn?“ · „Wie viel gibt man da so?“ · „Wann noch mal?“ |
| 9–13 s | Du legst das Handy mit dem Bildschirm nach unten, atmest aus (nur Hände oder Rücken) | „Und du sollst das alles im Kopf haben.“ | Alles in deinem Kopf |
| 13–20 s | Gäste-Ansicht: Datum, Uhrzeit, Budget, Wünsche. Dann „Wir kommen“ | „Mit Wishboxx schickst du einen Link. Da steht alles drin, und die Gäste sagen gleich zu oder ab.“ | Ein Link: Wünsche · Budget · Zusagen |
| 20–25 s | Tasse in der Hand, Handy liegt ruhig daneben | „Wishboxx entsteht gerade. Kommentiere BOXX, wenn du es mit uns testen willst.“ | **Alle Wünsche. Alle Feste. Kopf frei.** Kommentiere BOXX |

**Was du brauchst:** Küche, Tasse, Handy. Die Nachrichten als Text im Schnittprogramm einfügen, keine echten Chats abfilmen.

**Beschreibung:**
> Der Kuchen ist nicht das Anstrengende. Es sind die vielen Fragen vorher.
> Wishboxx packt Wünsche, Budget, Uhrzeit und Zusagen hinter einen einzigen Link.
> Wishboxx entsteht gerade, und wir suchen Testfamilien. Kommentiere **BOXX**, dann schreiben wir dir.

**Hashtags:** #mentalload #kindergeburtstag #mamaalltag #kindergeburtstagplanen #elternsein

---

## Reel 3: Die Kiste aus dem Laden, nur im Handy

**Aufhänger:** Eine leere Kiste knallt auf den Tisch.

| Zeit | Was man sieht | Gesprochen | Text im Bild |
|---|---|---|---|
| 0–2 s | Karton landet auf dem Tisch, darauf ein Zettel „Geburtstag“ | „Kennst du die Geburtstagskiste im Spielzeugladen?“ | Kennst du die noch? |
| 2–8 s | Kinderhände legen Dinge hinein: Buch, Springseil, Kreide | „Das Kind packt seine Wünsche rein, und die Gäste suchen sich etwas aus.“ | Kind packt ein, Gäste suchen aus |
| 8–11 s | Hand hält das Handy über die Kiste, Schnitt auf den Bildschirm | „Genau das bauen wir gerade fürs Handy.“ | Entsteht gerade fürs Handy |
| 11–20 s | Boxx in der App: Wunsch eintippen, dann ein Wunsch mit „im Laden“, dann „Teilen“ | „Du packst die Wünsche in eine Boxx und teilst den Link. Auch Wünsche aus dem Laden um die Ecke passen rein.“ | Boxx packen → Link teilen |
| 20–25 s | Deckel auf den Karton, Handy obendrauf | „Wishboxx sucht Testfamilien. Kommentiere einfach BOXX.“ | **Die Geburtstagskiste fürs Handy.** Kommentiere BOXX |

**Was du brauchst:** Karton, Zettel, drei neutrale Kleinigkeiten. Zu Hause filmen. Im Laden nur, wenn der Laden es erlaubt.

**Beschreibung:**
> Die Geburtstagskiste im Spielzeugladen ist eine richtig schöne Idee. Wir bringen sie aufs Handy.
> Wünsche einpacken, Link teilen, Gäste suchen aus. Wünsche aus deinem Lieblingsladen kannst du als „im Laden“ markieren.
> Wishboxx entsteht gerade, und wir suchen Testfamilien. Kommentiere **BOXX**, dann schreiben wir dir.

**Hashtags:** #geburtstagskiste #kindergeburtstag #spielzeugladen #geschenkideenkinder #familienleben

---

## Reel 4: „Mama, das wünsch ich mir!“

**Aufhänger:** Drei Situationen, dreimal derselbe Satz, nie ein Stift zur Hand.

| Zeit | Was man sieht | Gesprochen | Text im Bild |
|---|---|---|---|
| 0–2 s | Blick auf deine Hände voller Einkaufstaschen | „Mama, das wünsch ich mir!“ (deine Stimme, verstellt) | „Mama, das wünsch ich mir!“ |
| 2–7 s | Schnitte: Zähneputzen, Schuhe binden, Wäschekorb | „Beim Zähneputzen. Beim Schuheanziehen. Immer dann, wenn du keine Hand frei hast.“ | Dienstag, 7:42 Uhr |
| 7–11 s | Du starrst auf einen leeren Notizzettel | „Und wenn Oma fragt, was sie sich wünscht? Nichts. Alles weg.“ | „Ähm …“ |
| 11–17 s | Kinderprofil in der App, eine Idee auf den Merkzettel tippen | „Bei Wishboxx kommt der Wunsch auf den Merkzettel. Fürs nächste Fest ist er noch da.“ | Gemerkt ✓ |
| 17–22 s | Handy in die Tasche, Kinderhand greift deine Hand | „Wishboxx entsteht gerade. Willst du testen? Kommentiere BOXX.“ | **Alle Wünsche. Alle Feste. Kopf frei.** Kommentiere BOXX |

**Was du brauchst:** Alltag. Alles aus deiner Sicht filmen, dann ist niemand erkennbar.

**Beschreibung:**
> Kinder wünschen sich das ganze Jahr etwas. Nur nicht dann, wenn jemand fragt.
> Wishboxx merkt sich die Wünsche für jedes Kind: Geburtstag, Weihnachten, Ostern, Einschulung.
> Wishboxx entsteht gerade, und wir suchen Testfamilien. Kommentiere **BOXX**, dann schreiben wir dir.

**Hashtags:** #mentalload #mamaalltag #kinderwünsche #lebenmitkindern #kindergeburtstag

---

## Reel 5: Acht Muffins oder fünfzehn?

**Aufhänger:** Morgen ist die Feier, und niemand weiß, wie viele Kinder kommen.

| Zeit | Was man sieht | Gesprochen | Text im Bild |
|---|---|---|---|
| 0–2 s | Hände stellen Muffinförmchen aufs Blech und halten inne | „Back ich jetzt acht oder fünfzehn?“ | 8 oder 15? 🧁 |
| 2–8 s | Zettel mit durchgestrichenen Namen und Fragezeichen, Förmchen rein, Förmchen raus | „Ben kommt. Mia vielleicht. Und von den anderen hab ich nichts gehört.“ | Ben ✓ · Mia ? · Emil ??? |
| 8–16 s | App: „Gäste & Zusagen“ mit den farbigen Feldern, dann die Gästeliste | „Bei Wishboxx sagen die Gäste über den Link zu oder ab. Du siehst, wie viele Kinder kommen und wer noch fehlt.“ | Wer kommt? Wer fehlt noch? |
| 16–19 s | Finger tippt auf „Erinnerung per WhatsApp“ | „Und fragst mit einem Tipp nach.“ | Kurz nachfragen ✓ |
| 19–24 s | Fertige Muffins, Hand stellt den letzten dazu | „Wishboxx entsteht gerade. Kommentiere BOXX und werde Testfamilie.“ | **Die Geburtstagskiste fürs Handy.** Mit Gästeliste. Kommentiere BOXX |

**Was du brauchst:** Muffinblech, Förmchen, Zettel und Stift. Nur ausgedachte Namen aufschreiben.

**Beschreibung:**
> Das Schwierigste am Kindergeburtstag? Herausfinden, wer kommt.
> Bei Wishboxx sagen die Gäste über denselben Link zu oder ab, über den sie auch ein Geschenk aussuchen. Du siehst, wer noch fehlt, und fragst per WhatsApp nach.
> Wishboxx entsteht gerade, und wir suchen Testfamilien. Kommentiere **BOXX**, dann schreiben wir dir.

**Hashtags:** #kindergeburtstag #kindergeburtstagplanen #mamaalltag #muffins #familienleben

---

## Bitte nicht versprechen

- **„Ohne App, ohne Konto“ für alle:** gilt nur für Gäste. Eltern sichern ihre Boxx mit ihrer E-Mail, das ist ihr Konto. Immer „Gäste brauchen …“ dazusagen.
- **„Wishboxx erinnert alle Gäste“:** stimmt nicht. Automatische Erinnerungen bekommen nur Gäste, die ihre E-Mail angegeben haben.
- **„Für immer kostenlos“, Startdatum oder Nutzerzahlen:** dafür gibt es noch keine Festlegung.
- **Schon mitmachende Läden:** erst nennen, wenn einer zugesagt hat.

---

## Nachrichten zum Kopieren

Immer von Hand schicken und die Antwort abwarten, bevor die nächste kommt. **[Klammern]** ersetzen.

**1. Antwort unter dem Kommentar**
> Schön, dass du dabei sein willst! 🎁 Ich hab dir geschrieben. Schau auch bei den Nachrichtenanfragen.

**2. Erste Nachricht**
> Hallo! Danke für dein BOXX 😊 Hier die Auflösung: Wishboxx ist eine Wunschliste fürs Handy. Du sammelst die Wünsche deines Kindes, die Gäste suchen sich per Link etwas aus, und alle sehen, was schon vergeben ist. Es entsteht gerade, deshalb kannst du es noch nicht nutzen. Ich möchte es mit echten Familien bauen. Zwei kurze Fragen: In welchem Monat ist bei euch der nächste Kindergeburtstag? Und was nervt dich beim Planen am meisten?

**3. Wenn sie antworten**
> Danke dir, das hilft mir sehr! Darf ich mich hier melden, wenn du Wishboxx für den Geburtstag im [Monat] testen kannst? Du legst dann eine Boxx an, schickst sie an deine Gäste und sagst mir ehrlich, was gut war und was nicht.

**4a. Bei Ja**
> Super, ich hab dich notiert! Ob es bis [Monat] klappt, kann ich noch nicht versprechen, ich sag dir aber rechtzeitig Bescheid. Wenn du es dir anders überlegst, schreib mir einfach kurz.

**4b. Bei Nein oder „weiß nicht“**
> Alles gut, danke für deine ehrliche Antwort! Magst du mir noch sagen, was dich zögern lässt? Das hilft mir genauso.

**5. Falls keine Antwort kommt** (einmal, nach etwa drei Tagen, danach nicht mehr)
> Ich wollte nur kurz nachfragen: Hast du noch Lust, Testfamilie zu werden? Wenn nicht, ist das völlig in Ordnung.

**Wenn jemand fragt, was es kostet**
> Der Test kostet dich nichts. Wie es danach aussieht, steht noch nicht fest.

## Auswerten

Pro Video 7 Tage nach dem Posten die Zahlen in die Tabelle in `docs/STATUS.md` eintragen.

**Es zählt die letzte Spalte**, beim Teaser erst recht: BOXX kommentieren viele aus Neugier. Erst die Zusage nach der Auflösung zeigt echtes Interesse. Freunde und Familie nicht mitzählen, jede Familie nur einmal.

Die Grenzen sind Bauchwerte, keine Statistik. Vor dem Start festlegen und dann nicht mehr verschieben:

- **Ab 10 Zusagen:** Server holen und mit diesen Familien testen.
- **3 bis 9:** mit den stärksten Aufhängern neue Reels drehen.
- **Unter 3 bei mindestens 2.000 Aufrufen insgesamt:** Idee oder Botschaft überdenken, kein Geld ausgeben.
- **Weniger als 2.000 Aufrufe und weniger als 3 Zusagen:** noch kein Ergebnis, weiter posten.

## Datenschutz

- Nur Profilname, Geburtstagsmonat und Zusage notieren. Nicht nach Kindernamen oder genauem Geburtsdatum fragen.
- Die Liste löschen, sobald der Test vorbei ist, oder sofort, wenn jemand darum bittet.
- Impressum im Profil verlinken (Vorlage: `marketing/impressum/impressum-vorlage.html`; ausgefüllt nicht ins öffentliche Repo legen), bevor das erste Reel online geht.
