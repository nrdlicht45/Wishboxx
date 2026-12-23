/**
 * Vorlagen für Impressum und Datenschutzerklärung (rein, ohne DB – testbar).
 * Beschreiben, was die App tatsächlich tut. Bei neuen Funktionen oder Dienstleistern hier nachziehen.
 */
export interface Operator {
  name: string;
  street: string;
  city: string;
  email: string;
  phone: string;
  vat: string;
  /** Server-Anbieter mit Ort, z.B. „netcup GmbH, Karlsruhe“ – Server muss in Deutschland stehen */
  host: string;
}
export interface Section {
  title: string;
  text: string;
}

export const OPERATOR_FIELDS: { key: keyof Operator; label: string; required: boolean; hint?: string }[] = [
  { key: "name", label: "Vor- und Nachname", required: true },
  { key: "street", label: "Straße und Hausnummer", required: true, hint: "Kein Postfach" },
  { key: "city", label: "PLZ und Ort", required: true },
  { key: "email", label: "E-Mail für Anfragen", required: true },
  { key: "phone", label: "Telefon (empfohlen)", required: false },
  { key: "host", label: "Server-Anbieter (Firma und Ort)", required: true, hint: "Der Server muss in Deutschland stehen" },
  { key: "vat", label: "USt-IdNr. (nur falls vorhanden)", required: false },
];

export const operatorComplete = (o: Operator) => OPERATOR_FIELDS.every((f) => !f.required || o[f.key].trim() !== "");

const address = (o: Operator) => [o.name, o.street, o.city].join("\n");

export function impressum(o: Operator): Section[] {
  return [
    { title: "Angaben gemäß § 5 DDG", text: address(o) },
    { title: "Kontakt", text: [`E-Mail: ${o.email}`, o.phone && `Telefon: ${o.phone}`].filter(Boolean).join("\n") },
    ...(o.vat ? [{ title: "Umsatzsteuer-Identifikationsnummer", text: o.vat }] : []),
    { title: "Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV", text: address(o) },
    { title: "Streitbeilegung", text: "Wir sind nicht bereit und nicht verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen." },
    { title: "Werbung und Affiliate-Links", text: "Mit * markierte Links sind Affiliate-Links. Kaufst du darüber ein, erhalten wir eine Provision. Am Preis ändert sich für dich nichts." },
  ];
}

export function datenschutz(o: Operator): Section[] {
  return [
    { title: "Wer verantwortlich ist", text: `${address(o)}\nE-Mail: ${o.email}` },
    {
      title: "Hosting",
      text: `Wishboxx läuft auf einem Server in Deutschland. Anbieter ist ${o.host}, der die Daten in unserem Auftrag verarbeitet. Beim Aufruf werden technisch notwendige Daten wie IP-Adresse, Zeitpunkt und aufgerufene Seite verarbeitet, damit die Seite ausgeliefert werden kann und sicher bleibt.\nRechtsgrundlage: Art. 6 Abs. 1 lit. f DSGVO (sicherer und zuverlässiger Betrieb).`,
    },
    {
      title: "Warteliste",
      text: "Wenn du dich einträgst, speichern wir deine E-Mail, den nächsten Anlass mit Monat, das Alter deiner Kinder und, wenn du magst, was dich am meisten nervt. Dazu kommt, über welchen Link du gekommen bist und wer dich empfohlen hat. Wir nutzen das, um dich einzuladen und Wishboxx passend weiterzuentwickeln.\nDein Eintrag gilt erst, wenn du ihn über die Bestätigungs-Mail bestätigst. Ohne Bestätigung löschen wir ihn nach 14 Tagen. Du kannst dich jederzeit über den Link in der Mail abmelden, dann löschen wir deine Angaben sofort. Sonst speichern wir sie, bis die Warteliste nicht mehr gebraucht wird.\nRechtsgrundlage: Art. 6 Abs. 1 lit. a DSGVO (Einwilligung). Du kannst sie jederzeit für die Zukunft widerrufen.",
    },
    {
      title: "Konto, Kinderprofile und Boxen",
      text: "Als Elternteil gibst du an, was du für deine Boxx brauchst: deinen Namen und deine E-Mail, Name, Alter oder Geburtsdatum, Geschlecht, Interessen und Größen deines Kindes, dazu Wünsche, Fotos, Datum und Ort der Feier und deine Gästeliste. Trage bitte nur Angaben ein, die du weitergeben darfst.\nWer den Link zu deiner Boxx hat, sieht deren Inhalt, zum Beispiel Titel, Name des Kindes, Datum, Ort und Wünsche.\nBoxen, Kinderprofile und dein ganzes Konto kannst du jederzeit selbst löschen (Familie → Konto löschen). Fotos gelöschter Wünsche entfernen wir spätestens nach zwei Tagen. In Sicherungskopien bleiben gelöschte Daten noch bis zu 14 Tage.\nRechtsgrundlage: Art. 6 Abs. 1 lit. b DSGVO (Nutzung der App).",
    },
    {
      title: "Als Gast reservieren oder zusagen",
      text: "Wir speichern den Namen, den du angibst, deine Reservierung oder Antwort, die Zahl der Kinder und deine Nachricht. Die einladende Familie sieht diese Angaben, Reservierungen je nach Einstellung erst nach dem Fest. Andere Gäste sehen deinen Namen nicht.\nGibst du freiwillig deine E-Mail an, schicken wir dir Bestätigungen und Erinnerungen vor der Feier. Die E-Mail zu deiner Zusage löschen wir nach dem Fest, jederzeit auch über den Link in der Mail. Die Angaben zu einer Reservierung bleiben gespeichert, bis du sie aufhebst oder die Familie die Boxx löscht.\nRechtsgrundlage: Art. 6 Abs. 1 lit. f DSGVO (Organisation der Feier), für die E-Mail Art. 6 Abs. 1 lit. a DSGVO (Einwilligung).",
    },
    {
      title: "Geschenkideen und Fotos mit KI",
      text: "Für Geschenkideen und zum Erkennen von Produkten auf Fotos nutzen wir Claude von Anthropic (Anthropic Ireland, Limited). Übermittelt werden Alter, Geschlecht, Interessen, No-Gos, vorhandene Dinge, Größen, Budget, die Titel der Wünsche und dein Zusatzwunsch, bei der Foto-Erkennung das Foto. Den Namen und das Geburtsdatum deines Kindes übermitteln wir nicht. Schreibe deshalb auch keine Namen in die Freitextfelder und fotografiere bitte nur Produkte, keine Personen.\nDabei können Daten in den USA verarbeitet werden. Grundlage dafür sind die Standardvertragsklauseln der EU-Kommission.\nRechtsgrundlage: Art. 6 Abs. 1 lit. b DSGVO (Nutzung der App).",
    },
    {
      title: "E-Mails",
      text: "Unsere E-Mails verschicken wir über die Brevo GmbH, Köpenicker Straße 126, 10179 Berlin. Brevo verarbeitet dafür deine E-Mail-Adresse und den Inhalt der Nachricht in unserem Auftrag.",
    },
    {
      title: "Push-Nachrichten",
      text: "Wenn du Push-Nachrichten einschaltest, speichern wir die technische Adresse deines Geräts. Zugestellt werden sie verschlüsselt über den Dienst deines Browsers, zum Beispiel von Apple, Google oder Mozilla. Du kannst sie jederzeit ausschalten.\nRechtsgrundlage: Art. 6 Abs. 1 lit. a DSGVO (Einwilligung).",
    },
    {
      title: "Cookies und Speicher im Browser",
      text: "Wir setzen nur Cookies, die für die Funktion nötig sind: für die Anmeldung, für deine Einladung und damit du als Gast deine Reservierungen und Zusagen wiederfindest und ändern kannst. Im Browser merken wir uns außerdem, ob du den Hinweis zur Installation geschlossen hast. Es gibt keine Werbe- oder Analyse-Cookies.\nWir zählen Seitenaufrufe pro Werbespruch und Klicks auf Produktlinks, aber ohne Bezug zu dir.\nRechtsgrundlage: § 25 Abs. 2 Nr. 2 TDDDG.",
    },
    {
      title: "Produktbilder und Links zu Shops",
      text: "Produktbilder werden teilweise direkt vom jeweiligen Shop geladen. Der Shop erfährt dabei deine IP-Adresse. Klickst du auf einen Produktlink, gelangst du zum Shop. Bei Affiliate-Links kann der Shop oder sein Partnernetzwerk erkennen, dass du über Wishboxx gekommen bist, und eigene Cookies setzen. Dafür gelten die Datenschutzhinweise des Shops.\nRechtsgrundlage: Art. 6 Abs. 1 lit. f DSGVO (Darstellung der Wünsche und Finanzierung der App).",
    },
    {
      title: "Teilen per WhatsApp",
      text: "Der WhatsApp-Knopf ist ein einfacher Link. Erst wenn du ihn antippst, werden Daten an WhatsApp übertragen.",
    },
    {
      title: "Deine Rechte",
      text: `Du hast das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung und Datenübertragbarkeit. Einwilligungen kannst du jederzeit widerrufen. Einer Verarbeitung aufgrund berechtigter Interessen (Art. 6 Abs. 1 lit. f DSGVO) kannst du aus Gründen, die sich aus deiner besonderen Situation ergeben, widersprechen. Schreib dafür einfach an ${o.email}.\nDu kannst dich außerdem bei einer Datenschutz-Aufsichtsbehörde beschweren, zum Beispiel in deinem Bundesland.`,
    },
  ];
}
