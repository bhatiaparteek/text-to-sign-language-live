# Sign quality (HamNoSys) audit and repair — 2026-12-28

**Accuracy statement:** No sign in this app is claimed accurate ISL without
validation by Deaf ISL users. This pass fixed *data and rendering defects*
(broken notation, missing movement, stretched avatar) and compared priority
school signs with standard references. Parameter differences found are listed
for Deaf validation, not silently rewritten.

## Audit findings (1,208 signs)

- 1,139 signs were gestural SiGML; **69 were raw HamNoSys (`hns_sign`)** that
  Chrome cannot convert (XSLTProcessor removed), so they fell back to
  fingerspelling.
- Root causes in the 69, found by running the real CWASA HtoG converter
  (HamLexer/Ham4Parser + h2s.xsl) in Firefox:
  - Invalid token `hampinchopen` (47 occurrences, 34 signs) — not in CWASA's
    HamNoSys map. Repaired to the standard `hampinch12open`.
  - Modifiers placed before the handshape (e.g. `hamthumbopenmod` first),
    duplicate modifiers, leading `hamreplace`, and static signs with no
    action token. Repaired by minimal reordering/dedup and adding
    `hamnomotion` where the sign is static.
- **49 of 69 repaired and pre-converted to gestural SiGML** with the real
  CWASA pipeline, including: again, ball, coin, dancing, date, eleven,
  exercise, far, five, good, important, lick, liked, new, post_office,
  repeat, stupid, yoga (full list in git-less change note below).
- **20 still do not parse** and keep the fingerspelling fallback in Chrome:
  E (Case Conflict), anothertime, antartica, build, dentist, embroidry,
  engineer, equator, interesting, jesus, left, places, rarea, rborrow,
  rrrtree, rtree, rubbing, sleep, test1, testtt123.
  Several are duplicates/test entries (E, rtree/rrrtree vs tree, test1,
  testtt123) — removal or merge needs owner approval.
- Non-manuals are sparse: only 98/1,208 signs carry `sign_nonmanual`
  (mouthing 99, head 84, gaze/eye 17, brow 3). Face/head grammar is
  therefore mostly absent; mouthing was **not** fabricated for other signs.
- 254 signs have no motion element (many are letters/static handshapes,
  which is expected; SCHOOL was an exception, see below).
- Avatar canvas was CSS-stretched (374×403 canvas forced to 460px height),
  distorting handshapes. Fixed with `aspect-ratio:374/403`.
- Added a 300 ms hold between signs so transitions/holds read clearly;
  speed control (0.5×–2×) unchanged.

## Priority school signs vs standard references

Reference: ISLRTC ISL Dictionary (10,000 terms, Deaf signers; usable for
research/teaching/technology with acknowledgement, not for resale or
profiteering — ISLRTC FAQ), via SIGNIFY's ISLRTC-verified written guides for
school signs. No video assets were copied.

| Sign | Reference (handshape/location/movement) | This app | Action |
|---|---|---|---|
| school | Both open hands up in front of face, palms toward signer, then lower | Both flat hands, shoulders, **no movement** | **Fixed:** added small downward movement + left-right symmetry. Palm orientation/location still to validate (avatar shows palms facing each other). |
| book | Palms together, open palms up like a book | Same structure | No change |
| teacher | Crossed index fingers at chest, one up, one across | Index + fist, repeated down/up, no chest location | **Validate** — parameter mismatch |
| question | Both thumb-index pinched at chest, pull apart | Index + pinch touching at chest, no movement | **Validate** |
| answer | Curved index fingertips touch at chest | Fist+thumb tips touch at shoulders, move out | **Validate** |
| pen | Pen grip, thumb on top, writing movement | Fist+thumb, posture repeat, no writing path | **Validate** |
| paper | Index to lips, then down over open palm | Two-stage flat bent hands at chest | **Validate** |
| student / learn / exam / class | No matched ISLRTC written guide found | Existing HamNoSys | **Validate** against dictionary video directly |

## Deaf validation list (priority order)

1. Teacher, question, answer, pen, paper, student, learn, exam, class,
   school (palm orientation + face location).
2. The 49 repaired signs — especially the 34 where `hampinchopen` was read
   as `hampinch12open` (good, again, new, important, coin, date, far,
   liked, repeat, stupid, yoga, etc.).
3. The 20 unparseable signs: re-transcribe from ISLRTC videos or remove
   duplicates/test entries.
4. Non-manuals: add mouthing/brow/head marking only from Deaf signer
   reference, sign by sign; question/negation marking is currently absent.

## Sources

- ISLRTC FAQ (dictionary size, Deaf signers, use conditions):
  https://islrtc.nic.in/faq/
- SIGNIFY school signs (ISLRTC-verified guides):
  https://www.usesignify.org/learn/school
- CWASA/JASigning release notes (H-SiGML to G-SiGML conversion, non-manuals):
  https://vh.cmp.uea.ac.uk/index.php?title=CWASA_Release_Notes&oldid=313

Acknowledgement: ISL Dictionary reference data courtesy Indian Sign Language
Research and Training Centre, Department of Empowerment of Persons with
Disabilities, Ministry of Social Justice and Empowerment, Govt. of India.
This app is free for schools in India, no commercial use.

## Verification

- Firefox CWASA HtoG conversion: 49/69 repaired signs convert with no parse
  errors; 20 listed above still fail.
- Chrome (headless, SwiftShader): avatar loads; `good`, `five`, `school`
  play as single signs (no fingerspelling) and finish; `hello student learn`
  sequence finishes. Screenshots:
  `text-to-sign-language-live-proof/quality-{good,five,school,sequence}.png`.
