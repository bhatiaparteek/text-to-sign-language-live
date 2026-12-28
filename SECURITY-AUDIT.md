# Public-exposure security audit — Text-to-Sign-Language (2026-12-28)

## Verdict
Do NOT publish the original PHP repo as-is. Publish only this static
build (`text-to-sign-language-live/`): it has no server code at all.

## Critical findings in original repo (all removed by static build)
1. `admin/` — plaintext password comparison (`admin/core/users.php`),
   hardcoded MySQL `root/root` (`admin/core/database.php`), SQL built by
   string concatenation (`admin/editengword.php`), reflected XSS via
   unescaped `$_GET` echoes in add/edit pages, `display_errors=1`.
2. `API/sigmlAPI.php` — hardcoded `root/root`, `display_errors=1`,
   unauthenticated DB-backed endpoint.
3. `avatarnew.php` — reflected XSS: `echo $_GET['gloss']` unescaped into
   textarea; debugger/examples used `innerHTML` with user text;
   Google Analytics UA-113307373-1 and deprecated google.com/jsapi loaded.
4. `engstemmer/engstem.php` — `display_errors=1`, unbounded input.
5. `hindiparser/hparse.php` (rewritten locally) — spawns Python per
   request (`proc_open`); many shared PHP hosts disable this, and it is a
   CPU/DoS surface. Hindi parser tree is 170 MB incl. research-only
   MaltParser models — must not be published.
6. `test/`, `dummy.php`, `sandboxdemo.php`, duplicate avatar pages —
   debug surface. Old jQuery 3.2.1 (known XSS CVEs).
7. No LICENSE file: code, 1,209 SiGML signs, CWASA/JASigning avatar
   assets and fonts have no documented redistribution rights. Hindi
   parser: research-only, commercial licence from LTRC IIIT Hyderabad.
   Confirm rights (Thapar/DST project records, contributors, UEA CWASA)
   before public launch; keep "research prototype" labelling until then
   and until Deaf ISL validation.

## Static build mitigations (verified)
- Zero PHP/Python/MySQL: admin, API, test, hindiparser, engstemmer and
  all `.php` files excluded. `/admin/`, `/API/sigmlAPI.php`,
  `/hindiparser/hparse.php` return 404 locally.
- Sign data precomputed to `data/signs.json` (1,208 signs; empty `_the`
  dropped). English lemmatizer and Hindi gloss/transliteration ported to
  `js/app.js`; user text never leaves the browser.
- XSS: all user-derived strings via `textContent`; `?gloss=` deep link
  assigned to textarea `.value`; payload not reflected in HTML (tested).
  Input capped at 500 chars / 60 gloss words.
- Removed Google Analytics, google jsapi, Google Fonts, maxcdn,
  hindiconvert external call, jQuery and Bootstrap JS (vanilla JS only).
- `_headers` (Cloudflare/Netlify): nosniff, Referrer-Policy,
  X-Frame-Options SAMEORIGIN, Permissions-Policy, cache rules.
  GitHub Pages ignores `_headers` (acceptable; no cookies/data).
- Size 8.8 MB, 25 files, largest file 5.4 MB — inside GitHub Pages and
  Cloudflare Pages free limits (20,000 files / 25 MiB per file).

## Residual risks
- CWASA `allcsa.js` is legacy minified code with innerHTML/eval-style
  patterns internally; it only receives SiGML from our own JSON.
- Sign accuracy unvalidated; page carries prototype disclaimer.
- Licence/rights confirmation is the launch gate, not technology.
