# Crabwalk "Postcard Coast" redesign plan

Owner brief (2026-12-02): the UI still looks generic in places (Discover, planner, detail pages). Make the whole
site artistic, colourful, full of motion, romantic and joyful, world class. Planner must stop feeling like a
form. Place and stay pages must not open on a huge poster followed by a long scroll. Earlier design locks may be
dropped. This plan replaces `CRABWALK_FRONTEND.md` §2 (tokens), §7 (screen order) and §12 (motion "no parallax")
where they conflict; everything else in the specs still holds.

## 0. What stays fixed (hard rules, CLAUDE.md §2)

- ₹0, no paid services. No fake "live" data. No on-platform payments. AI firewall untouched.
- **Photos must be ones we may use.** Pinterest and Google Images are other people's work: not used. Sources
  we use: Wikimedia Commons / Flickr Creative Commons photos **of the actual place**, credited (as `static/gems/`
  already does), and the team's own photos. Decision D1 below covers free "mood" photo libraries.
- Performance budgets (§11) and WCAG 2.2 AA stay. Every animation has a reduced-motion state and pauses
  off-screen. App shell stays ≤ 210 KB gz (current budget).
- Map tiles, data, APIs, auth, Crabby logic: no change. This is a frontend redesign.

## 1. Audit: what is wrong today (screenshots 2026-12-02, 1280 px and 390 px)

| # | Where | Problem |
|---|---|---|
| A1 | Whole app | Two different products: the landing is an art-directed field journal (Gloock, paper, riso colour); the app is a generic Material look (system blue, grey cards, flat chips). The jump from `/` to `/discover` kills the mood. |
| A2 | All listings | Almost no photos. Every card and hero shows a flat placeholder (a fort outline on pink, a palm on mint) with "Photo coming soon". Place cards on Discover are flat maroon blocks with a `<>` icon. |
| A3 | Discover | Reads as a list of grey rails: tiny category tiles, filter chips with no hierarchy, equal-weight sections, no hero moment, no seasons, no story. |
| A4 | Place / stay page | Hero is 100 vw × ~60 vh poster; name and facts only after a scroll; then a long "Your verdict" form with 4 huge buttons and a textarea dominates the page. Crabby's suggestion bubbles float over content. The action bar ("Add to trip") overlaps the bottom nav on phones. |
| A5 | Planner `/plan/new` | Opens as a workspace with an empty map, a sheet with "New trip / Save / Saved / undo / redo", section pills and a "Trip setup" form below the fold. To get a plan you scroll through days, date, start point, group, budget, interests, pace. Feels like paperwork. |
| A6 | Colour | One blue action colour on cool grey. The Konkan colours (laterite, sea, mango, kokum, coconut) exist only on the landing. |
| A7 | Motion | App motion is functional only (sheet slide, fades). No page transitions, no reveal, no delight. |
| A8 | Content | Local data is test rows ("E2E Cove mwq4…", "Seed Fort 1"). The design must look good with real data **and** with missing photos. |

## 2. Art direction: "Postcard Coast"

One language for landing and app: a travel journal / postcard aesthetic, modern and clean underneath.

- **Palette** (tokens in `app.css`, light and warm-dark):
  - Ink `#1f2c3b`, paper `#fbf6ef`, sand `#f6e7cc`.
  - Sea `#1b6f75` (primary action), sea-deep `#134e57`, laterite `#b5462b` (accent, Crabby), mango `#f4b740`,
    kokum `#8e2f56`, coconut `#4a7a2c`, monsoon indigo `#3b4a8c` (rain / monsoon states).
  - Each category owns a colour (beach sea, fort laterite, temple kokum, waterfall indigo, backwater coconut,
    orchard mango…), used for its art, chip, pin and card frame.
  - Washes (10–15 %) for section backgrounds; gradients only sky-like (dawn, golden hour, monsoon).
- **Type:** Gloock (display) + Instrument Sans (text) everywhere, Tiro Devanagari Marathi for हि/म. The app's
  current fonts are dropped (still ≤ 4 WOFF2).
- **Photo treatment:** rounded "postcard" frames, a thin paper border, soft warm grade, a stamp/postmark corner
  (place name, taluka), Ken Burns drift on heroes. Credits in a caption chip.
- **No-photo state:** never grey "Photo coming soon". Each category gets a full-colour illustrated postcard
  (riso shapes, the category colour, time-of-day sky), with the place name set in the art.
- **Texture:** paper grain (exists), torn / wave / scallop edges (exist on landing) used between app sections.
- **Crabby** appears as a character in empty states, loaders and success moments (assets exist).

## 3. Motion system

- Page transitions with the View Transitions API (SvelteKit `onNavigate`): card photo morphs into the detail
  hero; tab content cross-fades. Fallback: instant.
- Scroll reveals: sections rise in (IntersectionObserver, once). Rails get scroll-snap with momentum and a
  progress pill (exists).
- Micro-interactions: chips spring, hearts burst, Add to trip sends a postcard flying to the Plan tab, verdict
  buttons stamp.
- Ambient: drifting waves, sky that follows Ratnagiri time (exists on landing → reused on Discover hero).
- Rules: 120/200/300 ms timings kept for UI feedback; ambient motion ≤ 1 layer per screen; everything off under
  `prefers-reduced-motion` and data saver (`html[data-lite]`); no motion on safety / emergency UI.

## 4. Page by page

### 4.1 Shell (top bar, nav, Crabby)
- Warm paper bar with the Crabwalk wordmark; nav items in Gloock small caps on desktop.
- Phone bottom nav: floating rounded dock (paper, ink border, print shadow), Crabby raised in laterite.
- **Detail pages hide the bottom nav** and show only the action bar, so nothing overlaps (fixes A4).
- Crabby's floating suggestion bubbles appear only on tap, never over content.

### 4.2 Discover ("Explore")
1. **Hero card:** "Good morning from the coast" with the live sky (time of day), season chips (Mango season,
   Turtle nesting) and the search bar as a big postcard field.
2. **Mood picker:** "I want…" big illustrated tiles (Sunset, Forts, Quiet beach, Temple trail, Food walk,
   Monsoon falls) that filter the page.
3. **Categories:** 11 colour postcards in a snap rail (photo or illustration, category colour frame).
4. **Hidden gems:** large coverflow (as landing), real photos.
5. **Places / Stays / Food rails:** new postcard cards (photo 4:5, stamp corner, name EN + MR, verdict pill,
   heart). Stays show price as a luggage tag.
6. **Ready-made trips:** route cards drawn as a dotted coastal line with stop postmarks.
7. **Taste Konkan:** round "thali" plates with dish art.
8. **Near me:** a mini illustrated map teaser.
Section backgrounds alternate washes with wave edges.

### 4.3 Place / stay / eatery / dish detail (fixes A4)
- **Compact hero:** 16:10, max 46 vh on phones, swipeable photo gallery with dots; name, category, taluka and
  verdict pill **on the hero** (bottom gradient), so the first screen already says what it is.
- **Quick facts strip** right under it: horizontal chips (Open now / timings, Entry ₹, Best time, Tide window,
  Monsoon status). No scroll needed for the essentials.
- **Sticky section tabs:** Overview · Tips · Reviews · Nearby (stays: Rooms & price · Amenities · Reviews ·
  Nearby). Tapping scrolls; the bar follows.
- Story / history collapsed to 4 lines with "Read more".
- **Verdict:** a compact summary (gauge + split) on the page; "Add your verdict" opens a bottom sheet (the
  current form moves there).
- Action bar: Add to trip (primary) · Save · Directions · Share, no bottom nav behind it.
- Desktop: two columns (content left, sticky fact card + map + action right).

### 4.4 Trip planner (fixes A5)
- **New flow, 3 screens, ~20 seconds:**
  1. *Where & how long* — taluka postcards (multi-select) + days slider (1–7) + start date chip.
  2. *Who & vibe* — big tiles: Solo / Couple / Family / Friends; vibe tiles (Beaches, Forts, Temples, Food,
     Nature, Hidden gems); pace as 3 icons.
  3. *Budget* — 3 tiles (Simple, Comfortable, Treat) → **Plan my trip** (Crabby builds it with an animation).
  Everything has a default; "Skip, surprise me" generates from defaults after screen 1. Advanced (start point,
  veg, standout) in a collapsed "More options".
- **Result view:** day tabs as postcards (Day 1 · Ratnagiri town), a vertical timeline with photo thumbs,
  travel time between stops, reason chips; map is a collapsible card (phone) / right pane (desktop).
- Workspace sections (lists, expenses, publish) move behind a "Trip tools" menu; collapsed by default.
- Undo/redo and save status shrink into the header.

### 4.5 Other pages
- **Stays list / Food list:** filter bar as colour chips + a "sort" pill; postcard grid (2-up phone, 3–4-up
  desktop).
- **Ready-made trips:** big route postcards with a drawn route line; detail as a story timeline.
- **Taste Konkan:** dish plates grid, dish page as a recipe-card.
- **Map:** styled basemap colours to match the palette (land sand, sea teal), category-colour pins, bottom
  sheet as a postcard.
- **Me:** passport-style profile (stamps for places visited / saved), trips as postcards.
- **Crabby page:** paper chat, Crabby avatar, colour bubbles.
- **Login / onboarding:** keep the onboarding art; login as a postcard card.

## 5. Photos

1. **Real places in the DB:** a script (`pipelines/photos/commons.ts`) asks Wikimedia Commons for files near
   each place's coordinates (geosearch, ≤ 1 km) and by name, keeps only CC0 / CC BY / CC BY-SA, and writes a
   review CSV (thumbnail URL, author, licence). The owner/team approve rows; approved photos are resized to
   WebP (srcset 480/960/1440 + LQIP) and stored with the credit. No unreviewed photo goes live.
2. **Static art** (categories, moods, talukas, Discover hero): Commons photos of real Ratnagiri places, credited
   in `static/**/CREDITS.md`, as done for `static/gems/`.
3. **Missing photos:** the illustrated postcards (§2).

## 6. Delivery phases

Each phase: build → lint, typecheck, unit, e2e for touched pages, axe + contrast → screenshots 390/1280 →
commit + push → log in `DECISIONS.md`. Deploy after phases C, E and H (or when the owner says).

| Phase | Scope | Done when |
|---|---|---|
| **A. Foundations** | New tokens (light + warm dark), fonts unified, Button / Chip / Card / Sheet / TopBar / nav dock restyle, category colours, illustrated no-photo postcards | Every page renders in the new palette; no "Photo coming soon"; axe + contrast pass |
| **B. Photos** | Commons photo script + review CSV; static art photos for categories, moods, talukas, Discover hero | Category/mood/taluka art live with credits; review CSV for DB places |
| **C. Detail pages** | Place, stay, eatery, dish: compact hero + gallery, facts strip, sticky tabs, verdict sheet, action bar without nav | First screen on a 390 px phone shows name, verdict, key facts and Add to trip |
| **D. Discover** | Hero with live sky, mood picker, postcard rails, sections with washes and edges | Discover screenshot reads as the landing's sibling |
| **E. Planner** | 3-screen flow, defaults, surprise-me, result timeline, tools menu | New trip to a generated plan in ≤ 3 screens and ≤ 10 taps |
| **F. Other pages** | Stays/Food lists, itineraries, Taste Konkan, map styling, Me, Crabby, login | All main routes restyled |
| **G. Motion** | View transitions, reveals, micro-interactions, ambient | Reduced-motion and data-saver checks pass |
| **H. QA + deploy** | Lighthouse mobile, shell budget, full e2e, HI/MR string review list, deploy | Budgets met; live smoke |

## 7. Decisions

| # | Question | Default if not answered |
|---|---|---|
| D1 | Free "mood" photo libraries (Unsplash / Pexels)? | **Owner, 2026-12-02: No.** Only real photos of named places (Commons/CC) + our illustrations. |
| D2 | Drop the locked design tokens / screen order / "no parallax" (FRONTEND §2, §7, §12)? | Yes (owner brief 2026-12-02). Owner chose: run all phases, report at the end. |
| D3 | Hide the bottom nav on detail pages (FRONTEND §5 says it is always there)? | Yes. |
| D4 | Keep warm dark mode? | Yes, redesigned with the same palette. |
