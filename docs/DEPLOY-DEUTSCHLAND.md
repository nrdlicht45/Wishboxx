# Wishboxx auf einem Server in Deutschland

Dauert etwa 30 bis 45 Minuten. Am Ende läuft Wishboxx unter deiner Domain mit HTTPS, holt sich nachts Updates,
macht täglich ein Backup und verschickt Erinnerungen.

## Schritt 1: Server bestellen

Gebraucht wird ein kleiner Linux-Server (VPS) mit:

| Was | Mindestens |
|---|---|
| Standort | **Deutschland** (bei der Bestellung auswählen) |
| Prozessor | **x86** (Intel/AMD). Kein ARM, darauf läuft das Image nicht |
| Arbeitsspeicher | 2 GB, besser 4 GB |
| Betriebssystem | **Debian 12** |
| IP-Adresse | eine eigene IPv4 |

**Empfehlung (Stand Dezember 2026): netcup VPS 500, Standort Nürnberg**, rund 7 bis 8 € im Monat. Bei Hetzner war der
günstige Einstiegsserver zuletzt oft ausverkauft und für Neukunden eingeschränkt. Preise und Laufzeit vor der Bestellung
beim Anbieter prüfen; der Monatstarif ohne lange Bindung reicht für den Test.

Danach im Kundenkonto den **Vertrag zur Auftragsverarbeitung (AVV)** abschließen. Er ist Pflicht, weil der Anbieter
personenbezogene Daten für dich speichert.

Notieren: **IP-Adresse** und **root-Passwort** des Servers.

## Schritt 2: Domain auf den Server zeigen lassen

Beim Domain-Anbieter für `wishboxx.de` einen **A-Eintrag** für `@` auf die IP-Adresse setzen. Vorhandene AAAA-Einträge löschen. Es kann bis zu einigen Stunden dauern, bis das überall gilt.

## Schritt 3: Brevo für E-Mails

1. Konto bei Brevo anlegen und dort den AVV bestätigen.
2. Unter „Absender & Domains“ `wishboxx.de` hinzufügen. Brevo zeigt DNS-Einträge (DKIM, DMARC), die du beim
   Domain-Anbieter einträgst. Ohne sie landen Mails leicht im Spam.
3. Unter „SMTP & API“ einen **SMTP-Schlüssel** erzeugen. Login und Schlüssel brauchst du in Schritt 4.

## Schritt 4: Installieren

Am PC ein Terminal öffnen (Windows: „PowerShell“) und mit dem Server verbinden, statt `IP` deine Adresse:

```bash
ssh root@IP
```

Installationsskript holen:

```bash
curl -fsSLO https://raw.githubusercontent.com/nrdlicht45/Wishboxx/claude/busy-mayer-d3z8qu/deploy/install.sh
```

Starten:

```bash
bash install.sh
```

Das Skript fragt:

- **Domain:** `wishboxx.de`
- **Admin-E-Mail:** mit ihr meldest du dich danach an
- **Claude API-Key:** für KI-Ideen und Foto-Erkennung, darf leer bleiben
- **SMTP-Server:** `smtp-relay.brevo.com`, Port `587`, dazu Login und Schlüssel aus Schritt 3
- **Absender:** `Wishboxx <hallo@wishboxx.de>`

Ist das Docker-Image auf GitHub privat, fragt es zusätzlich nach GitHub-Benutzer und Token (`read:packages`).

## Schritt 5: In der App einrichten

1. Auf `https://wishboxx.de/login` mit der Admin-E-Mail anmelden.
2. **Admin → Warteliste**: ganz unten deine Angaben und den Server-Anbieter eintragen. Impressum und Datenschutz füllen sich damit.
3. Schalter **Warteliste** einschalten.
4. Selbst einmal eintragen und prüfen, ob die Bestätigungs-Mail ankommt (auch im Spam nachsehen).

## Was automatisch passiert

| Wann | Was |
|---|---|
| täglich 03:10 | Datenbank-Backup nach `/opt/wishboxx/data/backups` (14 Tage) |
| täglich 04:20 | neueste Version holen und starten |
| täglich 08:15 | Erinnerungen verschicken, alte Daten und Fotos aufräumen |
| laufend | HTTPS-Zertifikat erneuern, Sicherheitsupdates des Systems einspielen |

Die Backups liegen auf demselben Server. Hol dir ab und zu eins auf deinen Rechner (Dateiname anpassen):

```bash
scp root@IP:/opt/wishboxx/data/backups/wishboxx-JJJJ-MM-TT.db .
```

Kopien auf deinem Rechner nach spätestens 14 Tagen löschen, sonst stimmt die Angabe in der Datenschutzerklärung nicht.

## Nützliche Befehle

Log ansehen:

```bash
cd /opt/wishboxx && docker compose logs --tail 100 app
```

Sofort aktualisieren:

```bash
cd /opt/wishboxx && docker compose pull && docker compose up -d
```

Einstellungen ändern (behält vorhandene Werte):

```bash
bash ~/install.sh
```
