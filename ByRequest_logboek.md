# ByRequest logboek (nieuw, oude ging verloren bij containerwissel)

## 09/12 statuscheck
Site 200, cron elke minuut OK, geen fouten in logs sinds 7/12, geen server_failed sinds 13/11.
Supabase token sbp_ ingetrokken: geen DB inzage meer.
Didit: saldo $10, workflow Free KYC aanvaardt USA paspoort/DL/ID, geen geoblock. Laatste echte sessie 9/11. Testsessie 3a204ab3 aangemaakt (healthcheck), start OK.
Didit toont bedrijfsnaam "Bigger and bolder" in biometrie toestemming (US).
Probleem: signup land keuze alleen BE NL LU DE FR (src/config/compliance.ts BUYER_COUNTRIES). Payout landen zonder US.
09/12: USA toegevoegd als land bij aanmelden (BUYER_COUNTRIES), btw US 0%, vertaling NL/FR. Uitbetaling US nog niet.
10/12: dollarweergave voor accounts met land US: src/lib/money.ts (money, localizeText, ECB koers via frankfurter.dev elke 6u), CurSync cookie brq_cur, currentUser zet munt per request. Opslag en betaling blijven in euro.
