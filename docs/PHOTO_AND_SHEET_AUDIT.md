# BCEA Photo Consent Audit, Google Sheets `'No photos'` Formula Guide & Netlify Environment Checklist

**Prepared for:** Dr. Hassan & Mrs. Dina Negm (BC Egyptian Academy Administration)  
**Scope:** Pre-launch media sign-off (`18` campus/event photos + `4` official logos), classroom `'No photos'` Google Sheet automation, and Netlify serverless configuration.

---

## Part 1: Bundled Photo & Logo Inventory (Sign-Off Table)

> **CMS Upload Reminder (Every New Photo):** Before uploading any new classroom or event photo in `/admin/brand-library` or `/admin/cms`, staff must check the teacher/office **`No photos`** classroom list and verify explicit **`Yes`** consent for every identifiable student in the frame. If any child with **`Photo Consent = No`** appears, do not publish unedited (crop, blur, or choose another photo).

### A. Campus Photos (`web/public/assets/bcea/campus/` · 12 Files)

| # | Filename | File Size | Where Used in `web/src/` | School-Owned? | Student Consent Verified? | Decision (`Keep` / `Blur` / `Remove`) | Notes |
| :- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `arabic-tree-crafts.jpg` | 54,019 B (52.8 KB) | Gallery (`gal-07`), Media Library (`med-cam-2`), Games Thumbnail (`SEED_ARCADE_GAMES`) | `[ ] Yes / [ ] No` | `[ ] Yes / [ ] Pending` | `[ ] Keep  [ ] Blur  [ ] Remove` | |
| 2 | `classroom-crafts-1.jpg` | 19,612 B (19.2 KB) | Bundled asset only (not currently rendered in active seeds) | `[ ] Yes / [ ] No` | `[ ] Yes / [ ] Pending` | `[ ] Keep  [ ] Blur  [ ] Remove` | |
| 3 | `classroom-smiles.jpg` | 18,212 B (17.8 KB) | Bundled asset only (not currently rendered in active seeds) | `[ ] Yes / [ ] No` | `[ ] Yes / [ ] Pending` | `[ ] Keep  [ ] Blur  [ ] Remove` | |
| 4 | `eid-butterflies-class.jpg` | 90,925 B (88.8 KB) | Hero Slide 4 (`hs-4`: Surrey Weekend Classrooms), Homepage Pathway (`grd-prek`: Pre-K & Kindergarten), Gallery (`gal-05`), Media Library (`med-cam-1`), Arcade (`game-aquario`) | `[ ] Yes / [ ] No` | `[ ] Yes / [ ] Pending` | `[ ] Keep  [ ] Blur  [ ] Remove` | |
| 5 | `islamic-studies-poster.jpg` | 218,261 B (213.1 KB) | Gallery (`gal-10`), Media Library (`med-cam-5`), Arcade (`game-islamic-trivia`) | `[ ] Yes / [ ] No` | `[ ] Yes / [ ] Pending` | `[ ] Keep  [ ] Blur  [ ] Remove` | |
| 6 | `outdoor-planting-1.jpg` | 227,894 B (222.6 KB) | Gallery (`gal-11`), Media Library (`med-cam-8`) | `[ ] Yes / [ ] No` | `[ ] Yes / [ ] Pending` | `[ ] Keep  [ ] Blur  [ ] Remove` | |
| 7 | `outdoor-planting-2.jpg` | 70,436 B (68.8 KB) | Media Library (`med-cam-9`) | `[ ] Yes / [ ] No` | `[ ] Yes / [ ] Pending` | `[ ] Keep  [ ] Blur  [ ] Remove` | |
| 8 | `playground-recess.jpg` | 102,789 B (100.4 KB) | Media Library (`med-cam-10`) | `[ ] Yes / [ ] No` | `[ ] Yes / [ ] Pending` | `[ ] Keep  [ ] Blur  [ ] Remove` | |
| 9 | `ramadan-goals-class.jpg` | 215,564 B (210.5 KB) | Homepage Pathway (`grd-mid`: Grades 6-8 Middle School), Calendar (`Eid`/`Ramadan`), Gallery (`gal-06`), Media Library (`med-cam-3`), Arcade (`game-math-speed`), Event Plan (`evp-ramadan-iftar`) | `[ ] Yes / [ ] No` | `[ ] Yes / [ ] Pending` | `[ ] Keep  [ ] Blur  [ ] Remove` | |
| 10 | `student-award-certificate.jpg` | 38,164 B (37.3 KB) | Gallery (`gal-13`), Media Library (`med-cam-7`) | `[ ] Yes / [ ] No` | `[ ] Yes / [ ] Pending` | `[ ] Keep  [ ] Blur  [ ] Remove` | |
| 11 | `teacher-poem-calligraphy.jpg` | 183,004 B (178.7 KB) | Homepage Pathway (`grd-adult`: Adult Program), Gallery (`gal-08`), Media Library (`med-cam-6`) | `[ ] Yes / [ ] No` | `[ ] Yes / [ ] Pending` | `[ ] Keep  [ ] Blur  [ ] Remove` | |
| 12 | `tissue-box-crafts.jpg` | 249,917 B (244.1 KB) | Gallery (`gal-12`), Media Library (`med-cam-4`) | `[ ] Yes / [ ] No` | `[ ] Yes / [ ] Pending` | `[ ] Keep  [ ] Blur  [ ] Remove` | |

### B. Event Photos (`web/public/assets/bcea/events/` · 6 Files)

| # | Filename | File Size | Where Used in `web/src/` | School-Owned? | Student Consent Verified? | Decision (`Keep` / `Blur` / `Remove`) | Notes |
| :- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 13 | `arabic-heritage-pennants.jpg` | 94,738 B (92.5 KB) | Homepage Pathway (`grd-elem`: Grades 1-5 Elementary), Programs (`k12_arabic`), Calendar default card, Gallery (`gal-04`), Media Library (`med-evt-5`), Arcade (`game-arabic-letters`) | `[ ] Yes / [ ] No` | `[ ] Yes / [ ] Pending` | `[ ] Keep  [ ] Blur  [ ] Remove` | |
| 14 | `class-celebration.jpg` | 165,144 B (161.3 KB) | Gallery (`gal-14`), Media Library (`med-evt-6`) | `[ ] Yes / [ ] No` | `[ ] Yes / [ ] Pending` | `[ ] Keep  [ ] Blur  [ ] Remove` | |
| 15 | `community-charity-outdoors.webp` | 88,082 B (86.0 KB) | Gallery (`gal-09`), Media Library (`med-evt-4`), Event Plan (`evp-eid-bazaar`) | `[ ] Yes / [ ] No` | `[ ] Yes / [ ] Pending` | `[ ] Keep  [ ] Blur  [ ] Remove` | |
| 16 | `community-food-drive.jpg` | 152,948 B (149.4 KB) | Hero Slide 1 (`hs-1`: Youth Community Leadership), Homepage Pathway (`grd-hs1`: Grades 9-10 High School Foundations), Calendar (`bazaar`/`community`), Programs (`adult_arabic`), OpenGraph/SEO (`layout.tsx`, `seo.ts`, `seedIntegrationsSeo.ts`), Gallery (`gal-03`), Media Library (`med-evt-3`), Event Plan (`evp-open-house`) | `[ ] Yes / [ ] No` | `[ ] Yes / [ ] Pending` | `[ ] Keep  [ ] Blur  [ ] Remove` | |
| 17 | `graduation-certificate.jpg` | 105,321 B (102.9 KB) | Hero Slide 2 (`hs-2`: BC Credit Graduation), Homepage Pathway (`grd-hs2`: Grade 11 Arabic BC Ministry Credit), Calendar (`credit`/`exam`/`grad`), Programs (`bc_high_school_credit`), Gallery (`gal-01`), Media Library (`med-evt-1`), Event Plan (`evp-graduation`) | `[ ] Yes / [ ] No` | `[ ] Yes / [ ] Pending` | `[ ] Keep  [ ] Blur  [ ] Remove` | |
| 18 | `quran-competition-winners.webp` | 48,068 B (46.9 KB) | Hero Slide 3 (`hs-3`: Annual Quran Competition), Calendar (`quran`), Programs (`islamic_studies`), Gallery (`gal-02`), Media Library (`med-evt-2`), Arcade (`game-quran-stories`), Brand Deck (`BrandDeck6Slides.tsx`) | `[ ] Yes / [ ] No` | `[ ] Yes / [ ] Pending` | `[ ] Keep  [ ] Blur  [ ] Remove` | |

### C. Official BCEA Logos (`web/public/assets/bcea/logos/` · 4 Files, Do Not Alter)

| # | Filename | File Size | Usage |
| :- | :--- | :--- | :--- |
| 19 | `bcea-logo-main.png` | 43,822 B (42.8 KB) | Primary horizontal logo on light surfaces (Header, Login, Brand Studio) |
| 20 | `bcea-logo-light.png` | 44,483 B (43.4 KB) | Inverse horizontal logo on dark surfaces (Footer, Admin Topbar) |
| 21 | `bcea-crest.png` | 3,793 B (3.7 KB) | Square EA crest icon (SEO Organization schema, Brand Studio avatars) |
| 22 | `bcea-favicon.png` | 776 B (0.8 KB) | Browser tab icon |

---

## Part 2: Google Sheets `Registrations` Columns & `'No photos'` Teacher Class-List Formulas

### 1. Exact `Registrations` Tab Column Layout (`netlify/functions/register.ts`)

Every child submitted through `/register` appends one row to the `Registrations` tab (`A:Y`) with formula-injection escaping (`valueInputOption=RAW`):

| Col | Header | Col | Header |
| :--- | :--- | :--- | :--- |
| **A** | Timestamp | **N** | Parent 1 Phone |
| **B** | Application ID | **O** | Parent 2 Name |
| **C** | Child # | **P** | Parent 2 Email |
| **D** | Child Full Name | **Q** | Parent 2 Phone |
| **E** | DOB | **R** | Address |
| **F** | Program Track | **S** | City |
| **G** | Grade/Level | **T** | Postal Code |
| **H** | Proficiency | **U** | Pickup Adult 1 |
| **I** | Day School | **V** | Pickup Adult 2 |
| **J** | Medical/Allergies | **W** | Waivers Accepted |
| **K** | **Photo Consent** (`Yes` / `No`) | **X** | Newsletter Opt-In |
| **L** | Parent 1 Name | **Y** | Locale |
| **M** | Parent 1 Email | | |

### 2. Copy-Paste Formula: Master `'No photos'` Roster Tab

Create a new tab named **`No Photos List`** and paste this into cell **`A2`** (with headers `Student Name | Program Track | Grade/Level | Photo Consent | Parent 1 Name | Parent 1 Phone` in row 1):

```excel
=IFERROR(FILTER({Registrations!D2:D, Registrations!F2:F, Registrations!G2:G, Registrations!K2:K, Registrations!L2:L, Registrations!N2:N}, LOWER(TRIM(Registrations!K2:K))="no"), "No students with Photo Consent = No")
```

### 3. Copy-Paste Formula: Per-Class Teacher Roster (With Automatic `NO PHOTOS` Flag)

Create a class tab (for example **`K12 Class Roster`**), set cell **`B1`** to the program track (e.g., `k12_arabic`, `bc_high_school_credit`, `islamic_studies`, `adult_arabic`), and paste this `QUERY` or `FILTER` formula in **`A3`**:

**Option A (`QUERY` with automatic sorted student list):**

```excel
=IFERROR(QUERY(Registrations!D2:K, "SELECT D, G, H, J, K WHERE F = '" & B1 & "' ORDER BY G ASC, D ASC", 0), "No students enrolled yet")
```

Then in column **`F3`** (header: `Teacher Photo Flag`), paste this **`IF` array formula** so teachers immediately see **`NO PHOTOS`** highlighted in red next to any `No` student:

```excel
=ARRAYFORMULA(IF(A3:A="", "", IF(LOWER(TRIM(E3:E))="no", "NO PHOTOS", "OK")))
```

*(Apply Conditional Formatting on column `F3:F`: Text is exactly `NO PHOTOS` -> Red fill `#FFCDD2`, bold dark red text `#B91C1C`.)*

**Option B (Single-cell `FILTER` formula for a specific Grade/Level in `B2`):**

```excel
=IFERROR(FILTER({Registrations!D2:D, Registrations!G2:G, Registrations!J2:J, IF(LOWER(TRIM(Registrations!K2:K))="no", "NO PHOTOS", "Photo OK")}, Registrations!F2:F=B1, Registrations!G2:G=B2), "No students in this class")
```

---

## Part 3: Complete Netlify Environment Variables Checklist

Configure these in **Netlify Dashboard -> Site Configuration -> Environment Variables** (school-owned account `administration@bcegyptianacademy.org`). When unset, forms run cleanly in local preview mode without crashing.

| Environment Variable | Required For | Notes / Format |
| :--- | :--- | :--- |
| `MAILERLITE_API_KEY` | `mailerlite-campaigns.ts`, `mailerlite-subscribe.ts` | MailerLite Connect API Bearer token |
| `MAILERLITE_GROUP_ID` | `mailerlite-subscribe.ts` | Optional target MailerLite subscriber group ID |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` | `register.ts`, `tickets.ts` | Google Cloud Service Account email with Editor access to the school Sheet |
| `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY` | `register.ts`, `tickets.ts` | RSA private key PEM (`\n` escapes handled automatically) |
| `GOOGLE_SHEET_ID` | `register.ts`, `tickets.ts` | Spreadsheet ID from the Google Sheets URL |
| `GOOGLE_SHEET_TAB` | `register.ts` | Optional; defaults to `Registrations` |
| `RESEND_API_KEY` | `register.ts`, `tickets.ts` | Resend API key for dual parent + admin confirmation emails |
| `ADMIN_NOTIFICATION_EMAIL` | `register.ts`, `tickets.ts` | Defaults to `administration@bcegyptianacademy.org` |
| `FROM_EMAIL` | `register.ts`, `tickets.ts` | Verified sender address in Resend (e.g., `BCEA Admissions <admissions@bcegyptianacademy.org>`) |
| `SUPABASE_URL` | `tickets.ts` | Optional Supabase project URL (`ca-central-1` Canada Central) |
| `SUPABASE_SERVICE_ROLE_KEY` | `tickets.ts` | Optional Supabase service role key for `tickets` table persistence |
| `TICKETS_ADMIN_KEY` | `tickets.ts` | Required Bearer token protecting `GET` and `PATCH` on `/.netlify/functions/tickets` |
