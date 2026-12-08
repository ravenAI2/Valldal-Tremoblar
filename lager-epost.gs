/**
 * Valldal Tremøblar EB – oppdater lagerstatus på e-post
 *
 * Slik bruker du det:
 *   Send ein e-post til deg sjølv (same Gmail-konto) med emnet:
 *       Lager 4
 *   Talet er kor mange standardbenkar de har på lager. "Lager 0" = utselt.
 *   Innan om lag 5 minutt er nettsida oppdatert, og du får eit stadfestingssvar.
 *
 * Oppsett (berre éin gong): sjå LES-MEG.md, del «Lager på e-post».
 */

const PRODUKT = 'Standardbenk';

// Køyrer automatisk kvart 5. minutt og ser etter nye «Lager»-e-postar frå deg sjølv.
function sjekkLager() {
  const meg = Session.getActiveUser().getEmail();
  const traadar = GmailApp.search('subject:lager is:unread from:me newer_than:2d', 0, 20);
  let nyast = null;
  traadar.forEach(t => t.getMessages().forEach(m => {
    if (!m.isUnread()) return;
    const fra = m.getFrom().toLowerCase();
    if (meg && fra.indexOf(meg.toLowerCase()) === -1) return;
    const tekst = m.getSubject() + ' ' + m.getPlainBody().split('\n')[0];
    const treff = tekst.match(/lager\D{0,10}(\d{1,3})/i);
    if (treff && (!nyast || m.getDate() > nyast.dato)) nyast = { tal: parseInt(treff[1], 10), dato: m.getDate(), melding: m };
    m.markRead();
  }));
  if (!nyast) return;
  const p = PropertiesService.getScriptProperties();
  p.setProperty('tal', String(nyast.tal));
  p.setProperty('oppdatert', new Date().toISOString());
  nyast.melding.reply('Lagerstatus er oppdatert: ' + nyast.tal + ' ' + PRODUKT.toLowerCase() + (nyast.tal === 1 ? '' : 'ar') +
    ' på lager. Nettsida viser det nye talet om litt.\n\nValldal Tremøblar EB');
}

// Nettsida hentar lagerstatus herifrå.
function doGet() {
  const p = PropertiesService.getScriptProperties();
  const tal = p.getProperty('tal');
  const svar = {};
  svar[PRODUKT] = tal === null ? 'På lager' : parseInt(tal, 10);
  svar._oppdatert = p.getProperty('oppdatert') || '';
  return ContentService.createTextOutput(JSON.stringify(svar)).setMimeType(ContentService.MimeType.JSON);
}

// Køyr denne ÉIN gong for å starte den automatiske sjekken kvart 5. minutt.
function oppsett() {
  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('sjekkLager').timeBased().everyMinutes(5).create();
  sjekkLager();
}
