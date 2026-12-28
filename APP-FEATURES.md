# Text to Indian Sign Language — full app

Static Text to ISL app. No server code; user text, favorites, and history stay in the browser.

- English and Hindi (Devanagari) text to ISL avatar sequence
- 12 example sentences using signs verified in `data/signs.json`
- 9 curated categories (greetings, family, school, home/food, places/travel, time/numbers, actions, feelings/describing, nature/health)
- Searchable dictionary of all 1,208 database signs, with category, A–Z, favorites, and letters/numbers filters
- Play, add-to-sentence, and favorite actions per sign
- Speed control (0.5×–2× through CWASA speed controller), replay, and stop
- Favorites and recent history in localStorage
- Responsive, keyboard-accessible tabs/controls, visible focus, aria-live sequence/current sign
- Research-prototype disclaimer: signs are being validated with Deaf ISL users; not a certified interpreter

Verified locally in Chrome and Firefox (Xvfb): English `hello student learn`, Hindi `नमस्ते, छात्र स्कूल में किताब पढ़ता है।` → namaste/student/school/book/read, dictionary search, favorite persistence, mobile layout.

## School product update (2026-12-28)
- Original project branding only: DST SEED funding Rs.17,26,560, Thapar University Patiala, contributors, full team/past team, publications.
- Speech to sign: free Web Speech API (Chrome/Edge), English en-IN + Hindi hi-IN, transcript auto-plays; fallback message elsewhere. No key/account. Note: browser vendor may process audio online.
- First screen: Speak / Type / Examples / Student lessons / Teacher mode.
- Lesson packs Class 2 Maths + Class 3 Hindi (database-verified signs), practice quiz, printable flashcards, local progress.
- Teacher/classroom mode, larger text, high contrast, PWA manifest + service worker offline cache.
- Collaboration section: Prof. Parteek Bhatia, project lead, mailto enquiry form.
- Honest limits: research prototype; Deaf ISL validation mandatory before formal adoption; not a certified interpreter.

## Sign quality pass (2026-12-28)
- 49 of 69 broken HamNoSys signs repaired (invalid `hampinchopen` token, modifier order, static-sign action) and pre-converted to gestural SiGML via CWASA pipeline; 20 remain fingerspelling fallback. Details: SIGN-QUALITY-REPORT.md.
- SCHOOL given its lowering movement (ISLRTC-based reference); teacher/question/answer/pen/paper parameter differences listed for Deaf validation, not rewritten.
- Avatar canvas aspect-ratio fixed (no stretching); 300 ms hold between signs.


## UI redesign (2026-12-28)
- Avatar fixed/sticky in right panel on desktop (always visible), compact sticky bar on mobile; left content switches by tabs: Speak / Type / Examples / Lessons / Dictionary / Teacher / About.
- Playback controls, sign sequence chips, current sign and "Now signing" live inside the avatar panel.
- Clicking examples/signs/lessons/quiz/flashcards never scrolls the page; playing example card is highlighted.
- Homepage uncluttered: compact intro + tabs; funding/university/team only in About; email address not shown on top (contact buttons are mailto; address only in lower Collaborate section).
