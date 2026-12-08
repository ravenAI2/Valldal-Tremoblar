/**
 * Valldal Tremøblar EB – bestillingar, automatisk svar og lager på e-post
 * Køyrer gratis på Google-kontoen som får bestillingane.
 *
 * Gjer tre ting:
 *  1. Tek imot bestillingar frå nettsida og sender dei til e-posten dykkar.
 *  2. Sender kunden eit automatisk «Tusen takk»-svar med ein gong.
 *  3. Oppdaterer lagerstatus når de sender ein e-post til dykk sjølve med emnet «Lager 4».
 *
 * Oppsett: sjå LES-MEG.md, del «Google-skriptet».
 */

// ===== INNSTILLINGAR =====
const BEDRIFT = 'Valldal Tremøblar EB';
const SVARADRESSE = '';          // t.d. 'post@valldaltremoblar.no' – kunden svarer hit. Tom = Gmail-adressa.
const PRODUKT = 'Standardbenk';
const AUTOSVAR =
  'Hei {namn}!\n\n' +
  'Tusen takk for at du valde Valldal Tremøblar EB! Vi har fått bestillinga di. ' +
  'Vi skal sjå på henne og kome tilbake til deg med pris så snart vi kan.\n\n' +
  'Dette sende du oss:\n{bestilling}\n\n' +
  'Med venleg helsing\nValldal Tremøblar EB\nElevbedrift ved Valldal skule';
// =========================

const FELT = ['Namn', 'email', 'Telefon', 'Produkt', 'Tal', 'Mål og design', 'Pris'];

// 1 + 2: bestilling frå nettsida
function doPost(e) {
  const p = (e && e.parameter) || {};
  if (p._honey) return ok_();                                   // spam-robot
  const namn = String(p.Namn || '').trim().slice(0, 100);
  const kunde = String(p.email || '').trim().slice(0, 200);
  if (!namn || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(kunde)) return ok_();

  const linjer = FELT.map(f => (f === 'email' ? 'E-post' : f) + ': ' + String(p[f] || '-').slice(0, 2000));
  const bestilling = linjer.join('\n');
  const eigar = Session.getEffectiveUser().getEmail();

  MailApp.sendEmail({
    to: eigar,
    replyTo: kunde,
    name: 'Nettsida til ' + BEDRIFT,
    subject: 'Ny bestilling: ' + (p.Produkt || 'ukjent') + ', ' + (p.Tal || 1) + ' stk, frå ' + namn,
    body: bestilling + '\n\nTrykk «Svar» for å svare kunden direkte.'
  });

  MailApp.sendEmail({
    to: kunde,
    replyTo: SVARADRESSE || eigar,
    name: BEDRIFT,
    subject: 'Takk for bestillinga di – ' + BEDRIFT,
    body: AUTOSVAR.replace('{namn}', namn).replace('{bestilling}', bestilling)
  });
  return ok_();
}

function ok_() {
  return ContentService.createTextOutput('{"ok":true}').setMimeType(ContentService.MimeType.JSON);
}

// Nettsida hentar lagerstatus herifrå
function doGet() {
  const props = PropertiesService.getScriptProperties();
  const tal = props.getProperty('tal');
  const svar = {};
  svar[PRODUKT] = tal === null ? 'På lager' : parseInt(tal, 10);
  return ContentService.createTextOutput(JSON.stringify(svar)).setMimeType(ContentService.MimeType.JSON);
}

// 3: «Lager 4»-e-postar frå dykk sjølve. Køyrer automatisk kvart 5. minutt.
function sjekkLager() {
  const meg = Session.getEffectiveUser().getEmail().toLowerCase();
  let nyast = null;
  GmailApp.search('subject:lager is:unread from:me newer_than:2d', 0, 20).forEach(t =>
    t.getMessages().forEach(m => {
      if (!m.isUnread()) return;
      if (m.getFrom().toLowerCase().indexOf(meg) === -1) return;
      const treff = (m.getSubject() + ' ' + m.getPlainBody().split('\n')[0]).match(/lager\D{0,10}(\d{1,3})/i);
      if (treff && (!nyast || m.getDate() > nyast.dato)) nyast = { tal: parseInt(treff[1], 10), dato: m.getDate(), m: m };
      m.markRead();
    }));
  if (!nyast) return;
  PropertiesService.getScriptProperties().setProperty('tal', String(nyast.tal));
  nyast.m.reply('Lagerstatus er oppdatert: ' + nyast.tal + ' på lager. Nettsida viser det nye talet om litt.\n\n' + BEDRIFT);
}

// Køyr denne ÉIN gong etter at du har lima inn skriptet.
function oppsett() {
  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('sjekkLager').timeBased().everyMinutes(5).create();
  MailApp.getRemainingDailyQuota();   // ber om løyve til å sende e-post
  sjekkLager();
}
