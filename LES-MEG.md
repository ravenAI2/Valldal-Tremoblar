# Valldal Tremøblar EB – nettside

Alt er gratis bortsett frå domenet.

## Slik fungerer e-posten
- Skjemaet bruker **FormSubmit** (formsubmit.co), som er gratis og ikkje krev konto.
- Bestillingane kjem til e-postadressa som står i `OPPSETT` nedst i `index.html`.
- Kunden får **automatisk svar** med ein gong:
  > Tusen takk for at du valde Valldal Tremøblar EB! Vi har fått bestillinga di. Vi skal sjå på henne og kome tilbake til deg med pris så snart vi kan.
  > Med venleg helsing, Valldal Tremøblar EB
- Teksten endrar de i `autosvar` i `OPPSETT`.
- Trykk **Svar** på e-posten for å svare kunden direkte.

### Første gong: stadfest e-posten
1. Når sida er oppe, sender de ei prøvebestilling til dykk sjølve.
2. FormSubmit sender ein e-post til adressa dykkar med knappen **Activate Form**. Trykk på han.
3. Frå då av kjem alle bestillingane fram. Sjå i søppelpost-mappa om e-posten ikkje dukkar opp.

## Legg sida på GitHub Pages
1. Lag ein konto på **github.com**.
2. **New repository**, kall det t.d. `valldaltremoblar`, og vel **Public**.
3. **uploading an existing file**: dra inn alle filene og mappa `img`, og trykk **Commit changes**.
4. **Settings → Pages**: vel `main` og `/ (root)`, og trykk **Save**.
5. Etter eit par minutt ligg sida på `https://BRUKARNAMN.github.io/valldaltremoblar/`.

## Eige .no-domene (1 år held)
- Kjøp hos t.d. Domeneshop, Gigahost eller Webhuset. Ein vaksen over 18 år eller ei organisasjon med organisasjonsnummer må stå som eigar.
- GitHub: **Settings → Pages → Custom domain**, skriv inn domenet og trykk **Save**.
- Hos forhandlaren legg de inn DNS-oppføringane GitHub viser.
- Kryss av for **Enforce HTTPS**.
- Skru **av** automatisk fornying, sidan bedrifta skal avviklast etter eitt år.

## Oppdatere lager
Opne `lager.json` på GitHub, trykk blyanten, endre tala og trykk **Commit changes**.

## Google-skriptet (bestillingar, autosvar og lager på e-post)
Erstattar FormSubmit når det er sett opp. Gratis, køyrer på Gmail-kontoen.

Oppsett, éin gong, helst på PC eller iPad, logga inn på kontoen som skal få bestillingane:
1. Gå til **script.google.com**, trykk **Nytt prosjekt**, slett alt og lim inn heile `valldal-skript.gs`.
2. Skriv eventuelt svaradressa i `SVARADRESSE` (t.d. post@valldaltremoblar.no). Lagre.
3. Vel funksjonen **oppsett** øvst og trykk **Køyr**. Gi løyve (Avansert → Gå til prosjektet).
4. **Implementer → Ny implementering → Nettapp**. *Køyr som*: **Meg**. *Kven har tilgang*: **Alle**. Trykk **Implementer**.
5. Kopier lenkja som sluttar på `/exec`, og lim ho inn i `skriptUrl:""` i `index.html` (eller send ho til Claude).

Lager: send ein e-post **til deg sjølv** med emnet `Lager 3`. Innan 5 minutt får du svar, og nettsida viser 3. `Lager 0` = utselt.
Grense: Google lèt ein gratis Gmail-konto sende om lag 100 e-postar i døgnet, det vil seie rundt 50 bestillingar.
