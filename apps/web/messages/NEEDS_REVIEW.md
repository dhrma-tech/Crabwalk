# HI / MR strings awaiting team review

FRONTEND §10: Marathi copy is written natively and team-reviewed. Every `hi.json` / `mr.json` key below is a Claude draft and **must be reviewed before launch**. When a key is approved, remove it from this list.

Status: **all keys in `hi.json` and `mr.json` are unreviewed** (P2 draft).

Points to check first:

- `nav_crabby`: mascot name in Devanagari (क्रैबी / क्रॅबी) or keep Latin "Crabby"?
- `crowd_typical`: "आम तौर पर" / "सहसा" — reads as a crowd suffix ("शांत · सहसा")?
- `verified` / `last_verified`: Hindi uses "जाँचा गया", Marathi "पडताळलेले".
- `login_code` (mr) uses a Devanagari digit (६); `hi` uses a Latin digit (6). Pick one convention.
- P3 map keys (`map_*`, `cat_*`, `util_*`, `tide_*`, `kind_*`): drafts. Check `tide_high`/`tide_low` (ज्वार/भाटा, भरती/ओहोटी), `cat_backwater` (खाडी), `cat_cave` (लेणी vs गुहा).
- P4 keys (listing pages, admin/field/review/reports/claims, owner): drafts. Check domain terms first: `type_eatery` (भोजनालय/खानावळ), `field_lon` (देशांतर vs रेखांश), `food_malvani`, `vibe_*`.
- P5 keys (`verdict_*`, `group_*`, `dim_*`, reviews, proofs): drafts. Verdict labels are LOCKED in English (BACKEND §5); check the HI/MR equivalents carry the same tone (टाइमपास, स्थानिक प्रसिद्ध).
- P6 keys (`qr_*`, `start_*`): drafts. Check the emergency copy first (`qr_call_112`, `qr_share_location`, `qr_share_text`, `qr_emergency`) and `qr_plaque_scan` (printed on plaques — review before printing).
- P7 keys (`plan_*`, `pace_*`, `budget_*`, `reason_*`, `gvote_*`, `itin_*`, `route_*`, `event_*`, `routes_*`, `planner_*`, `me_trips`, `field_fee_inr`, `field_visit_minutes`): drafts. `reason_*` text is saved on trip stops, so review before launch.
- P8 keys (`crabby_*`, `emergency_*`, `privacy_*`, `me_prefs*`, `budget_level_*`, `moderation_ai_*`, `review_ai_*`, `similar_title`, `less_crowded_title`, `plan_merge_*`): drafts. **Emergency copy and the privacy AI section first.** Also review the emergency keyword list in `src/lib/emergency.ts` (EN/HI/MR + romanised) — it decides when the 112 card appears.
- P9 keys (`nav_*`, `turn_*`, `live_*`, `nudge_*`, `push_*`, `dwell_*`, `consent*`, `packs_*`, `offline_*`, `layer*`, `heat_*`, `tide_*`, `alert*`, `severity_*`, `trail_*`, `trending_title`, `underrated_*`, `plan_suggest_*`, `plan_offline_*`): drafts. **Turn instructions are spoken aloud while driving — check them first**, then the dwell consent text (DPDPA) and trail difficulty definitions.
- Phase-10b keys (`today_*`, `wx_*`, `search_recent`, `search_kind_*`, `itin_budget`, `meta_category`, `map_see_on_map`, `map_open_listing`, `map_in_view*`, `layers_show`, `layers_live`, `results_count`, `sort_*`, `filter_clear`, `filter_up_to`, `amenity_missing`, `filters_clear_all`, `dish_best_here`, `plan_step`, `plan_next`, `gvote_done*`, `gvote_see_plan`, `tool_banner`, `admin_waiting`, `saved_empty`, `actions_label`, `action_*`, `link_copied`, `add_trip_*`, `last_visited`, `last_checked_online`, `field_mode`, `mode_*`, `field_map_pick`, `field_photos_files`, `field_sources*`, `photo_*`): drafts. Check `today_low_tide` (भाटा / ओहोटी) and the weather words first; `meta_category` is the search-result snippet for each Discover category.
- P11 keys (`plan_outline`, `plan_overview`, `plan_itinerary`, `plan_collapse_all`, `plan_expand_all`, `plan_map`, and later `plan_*` / `trip_*` workspace keys): drafts. Marathi uses सफर for "trip", as the existing `plan_*` keys do.
- P12 keys (`drive_*`, `q_*`, `prof_*`, `vehicle_*`, `quiz_*`, `thinks_*`, `source_*`, `src_*`, `persona_*`, `crabby_me_*`, `team_*`, `spot_*`, `chat_*`, `rep_*`, `req_*`, `host_*`, `snap_*`, `reel_*`, `journal_*`, `privacy_p12_*` and the updated `privacy_ai_sent_2` / `privacy_ai_limits`): drafts. The privacy lines also need the legal review the rest of /privacy is waiting for. **Also review Crabby's persona humour in `src/lib/server/ai/persona.ts` (HI/MR lines were drafted by Claude, not translated — DECISIONS P12-3); Crabby jokes only when they read naturally to a native speaker.**
- Temp access gate keys (`gate_*`, TODO(before-deploy)): drafts; removed again when full auth returns (docs/RESTORE_AUTH.md).
- Plan workspace keys (`plan_new_trip_title`, `plan_setup*`, `plan_regenerate*`, `plan_outline_show/hide`): drafts.

## Hardening pass 2026-11 (all HI / MR below are Claude drafts)

- T0-04 guest session (safety: none; check tone): `guest_title`, `guest_ready`, `guest_failed`, `guest_failed_hint`, `guest_noscript`, `guest_continue`
- T0-05 guest vote note (trust wording: check it does not read as "your vote was rejected"): `vote_guest_note`
- T0-10 email invite (replaces `plan_invite_added`; must not say whether the address has an account): `plan_invite_sent`
- T0-11 QR plaques (printed on the plaque in EN + MR; check it reads as an instruction to the visitor): `qr_plaque_check`, `qr_admin_origin_missing`
- T0-12 trip invite confirm page: `plan_join_title`, `plan_join_button`
- T0-14 your data + terms (deletion wording is a consequence statement: check it is unambiguous; terms headings only, legal text pending M9): `data_*`, `terms_*`
- Hardening T1-05 keys (`vote_pick_group`, `verdict_most_*`, `verdict_you`, `ratings_how*`): drafts. `ratings_how_verified` and `ratings_how_moderation` state rating rules — check the wording matches the product before launch.
- Hardening T1-10 key `review_expect` ("Usually approved within a day."): draft; it states a moderation turnaround, so confirm the team can keep it.
- Hardening T1-10 key `discover_vibes` ("Stays by vibe"): draft.
- Hardening T1-10 keys `out_never_pay`, `out_continue`: drafts; `out_never_pay` is a product promise, check it first.
- Hardening T1-10 keys `outbox_queued`, `outbox_failed`: drafts.
- Hardening T2-02 keys `crabby_off_topic` (fixed reply when a message is not about Konkan travel; it is the whole answer, so check tone), `crabby_status_tools`, `crabby_status_writing`: drafts.
- Hardening T2-03 keys `crabby_dont_know` (shown when a reply fails the fact checks twice; it is the whole answer), `crabby_cites` (label of the list of places a reply names): drafts.
- Hardening T2-05 keys `crabby_helpful`, `crabby_not_helpful`, `crabby_feedback_thanks`, `crabby_send_team_ask` (asks consent to send the user's own question and answer to the team: check it reads as optional), `crabby_send_team_yes`, `crabby_send_team_no`: drafts.
- Hardening T2-08 keys `plan_travel_estimated` (label next to a straight-line drive time), `planner_ready*` (staff readiness panel on /admin/planner): drafts.
- Hardening T3-02 keys `qr_health_scans`, `qr_health_broken`, `qr_health_silent` (staff plaque health on /admin/qr): drafts.
- Hardening T3-03 keys `monsoon_mode`, `monsoon_mode_hint` (Discover toggle; the hint describes the order of the lists): drafts.
- Hardening T3-04 keys `me_stamps`, `me_stamps_empty` (Me: visited stamps): drafts.
- Hardening T3-06 key `plan_copy_trip` (button on a shared plan): draft.
- Crabby panel restyle (owner, 2026-11-21) keys `crabby_new_chat`, `crabby_on_page` (label before the current page or place name), `crabby_disclaimer` (states how Crabby answers: check it matches the product): drafts.
- Redesign phase C (2026-12-02) keys `sections_label` (detail-page jump tabs), `vote_jump` (link to the verdict form): drafts.
- Redesign phase E (2026-12-02) keys `wiz_*` (3-step trip planner: step titles, budget tiers and hints, Next, More options): drafts.
