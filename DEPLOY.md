# Deploy — sign.learnandfeellabs.com (free, static)

Recommended: GitHub Pages (same pattern as cyber/learnandfeellabs sites,
$0, free HTTPS). Alternative: Cloudflare Pages free (unlimited static
requests/bandwidth, 500 builds/mo, 20,000 files, 25 MiB/file — this site
is 8.8 MB / 25 files). PHP hosting is NOT needed and NOT recommended:
the static build removed every server endpoint; a PHP host would only
re-add attack surface and cost.

## Exact steps (GitHub Pages)
1. Create public repo `bhatiaparteek/text-to-sign-language-live`
   (separate from the old PHP fork — never publish that repo's Pages).
2. Upload the CONTENTS of this folder to repo root (index.html, CNAME,
   .nojekyll, avatar_files/, css/, data/, images/, js/, vendor-local/,
   cwaclientcfg.json, robots.txt, 404.html, _headers, docs).
   Do not upload SECURITY-AUDIT.md if you prefer it private — keep a copy.
3. Repo Settings → Pages → Deploy from branch `main`, folder `/ (root)`.
4. Settings → Pages → Custom domain: `sign.learnandfeellabs.com`, Save.
   (CNAME file already contains it.)
5. At the learnandfeellabs.com DNS host add:
   Type CNAME, Host `sign`, Value `bhatiaparteek.github.io`, TTL auto.
   Add the domain in GitHub BEFORE/with DNS to prevent takeover.
6. Wait for DNS check + certificate, tick Enforce HTTPS.
7. Verify: https://sign.learnandfeellabs.com/ loads avatar;
   English "Hello students learning" → hello student learn;
   Hindi example → namaste student school book read;
   /admin/ and /API/sigmlAPI.php return 404.
8. Link it from learnandfeellabs.com homepage + WhatsApp/YouTube packet.

## Cloudflare Pages alternative
Workers & Pages → Create → Pages → Upload assets (this folder) or connect
the GitHub repo; Custom domains → add sign.learnandfeellabs.com; create
CNAME `sign` → `<project>.pages.dev`. `_headers` then takes effect.

## Before public announcement (gates)
- Confirm redistribution rights: SiGML lexicon, CWASA avatar assets,
  contributor code (no LICENSE in original repo).
- Deaf ISL validation of signs; keep prototype disclaimer until done.
- Decide name/branding on page (original project branding: Thapar University / DST).
