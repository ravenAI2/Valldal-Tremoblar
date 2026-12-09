// Valldal Tremøblar EB – bestillingar, automatisk svar og lager på e-post (Google Apps Script)
// Lim inn på script.google.com. Oppsett: sjå LES-MEG.md.
const BEDRIFT = 'Valldal Tremøblar EB';
const SVARADRESSE = '';
const PRODUKT = 'Standardbenk';
const EIGAR = 'ingjiiii@gmail.com';
const AUTOSVAR = 'Hei {namn}!\n\nTusen takk for at du valde Valldal Tremøblar EB! Vi har fått bestillinga di. Vi skal sjå på henne og kome tilbake til deg med pris så snart vi kan.\n\nDette sende du oss:\n{bestilling}\n\nMed venleg helsing\nValldal Tremøblar EB\nElevbedrift ved Valldal skule';
const FELT = ['Namn', 'email', 'Telefon', 'Produkt', 'Tal', 'Mål og design', 'Pris'];

function doPost(e) {
  const p = (e && e.parameter) || {};
  if (p._honey) return ok_();
  const namn = String(p.Namn || '').trim().slice(0, 100);
  const kunde = String(p.email || '').trim().slice(0, 200);
  if (!namn || kunde.indexOf('@') < 1) return ok_();
  const bestilling = FELT.map(f => (f === 'email' ? 'E-post' : f) + ': ' + String(p[f] || '-').slice(0, 2000)).join('\n');
  MailApp.sendEmail({to: EIGAR, replyTo: kunde, name: 'Nettsida til ' + BEDRIFT, subject: 'Ny bestilling: ' + (p.Produkt || '') + ', ' + (p.Tal || 1) + ' stk, frå ' + namn, body: bestilling});
  MailApp.sendEmail({to: kunde, replyTo: SVARADRESSE || EIGAR, name: BEDRIFT, subject: 'Takk for bestillinga di', body: AUTOSVAR.replace('{namn}', namn).replace('{bestilling}', bestilling)});
  return ok_();
}
function ok_() {
  return ContentService.createTextOutput('{"ok":true}').setMimeType(ContentService.MimeType.JSON);
}
function doGet() {
  const tal = PropertiesService.getScriptProperties().getProperty('tal');
  const svar = {};
  svar[PRODUKT] = tal === null ? 'På lager' : parseInt(tal, 10);
  return ContentService.createTextOutput(JSON.stringify(svar)).setMimeType(ContentService.MimeType.JSON);
}
function sjekkLager() {
  let nyast = null;
  GmailApp.search('subject:lager is:unread from:me newer_than:2d', 0, 20).forEach(t => t.getMessages().forEach(m => {
    if (!m.isUnread()) return;
    const treff = (m.getSubject() + ' ' + m.getPlainBody()).match(/lager\D{0,10}(\d{1,3})/i);
    if (treff && (!nyast || m.getDate() > nyast.dato)) nyast = {tal: parseInt(treff[1], 10), dato: m.getDate(), m: m};
    m.markRead();
  }));
  if (!nyast) return;
  PropertiesService.getScriptProperties().setProperty('tal', String(nyast.tal));
  nyast.m.reply('Lagerstatus er oppdatert: ' + nyast.tal + ' på lager.\n\n' + BEDRIFT);
}
function oppsett() {
  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('sjekkLager').timeBased().everyMinutes(5).create();
  MailApp.getRemainingDailyQuota();
  sjekkLager();
}
