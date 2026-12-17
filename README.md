# kurant.ca

Bilingual landing page for **Kurant by FORGE**: product explanation, compatibility check and the pre-launch list (double opt-in, founder numbers, referrals, brand race).
French at `/`, English at `/en/`. Plain HTML, CSS and JS: no build step.

## Structure

| Path | What |
| --- | --- |
| `index.html` | French home page. Order: hero (the R8), the app live (`#demo`: the simulator, which turns between portrait and landscape), before/after, how it works, compatibility, data, the module in 3D, safety, evolution (`#evolution`: the three enclosures at one scale and the three circuits), journal, Kickstarter, sign-up (`#inscription`), grouped FAQ |
| `en/index.html` | English home page, same order (`#signup`). Keep both in step: same sections, same facts, same `data-track` names |
| `confidentialite/`, `en/privacy/` | Privacy policy (Quebec Law 25) |
| `assets/site.css` | Styles, following the FORGE brand guide. The home pages' art direction (end of the file) sets four environments (`env-graphite`, `env-mineral`, `env-slate`, `env-grey`) that redefine the colour tokens per section, so components follow without their own light/dark rules |
| `assets/compat.js` | Compatibility list used by "Vérifier mon vélo": the system list and the form. Keep in step with `ebike-profiles` |
| `assets/board.js` | The checker's system list: every system with its stage (4-step meter) and real confirmed votes from `/api/stats`, systems in progress ranked by votes. Later, not planned and other systems share a collapsed "Other systems" disclosure that opens for a selected system, including shared links. The chosen row opens with the result, its details and "M'inscrire pour voter", and stays in sync with the form |
| `assets/theme.js` | Light or dark theme: loaded in `<head>` without `defer` so there is no flash. The saved choice wins (`localStorage` key `kurant-theme`), otherwise the system setting. The header switch (`[data-theme-toggle]`) is on every page with a header; the light theme is the `[data-theme="light"]` block at the end of `site.css` |
| `assets/site.js` | Compatibility tool, the two-step waitlist form (email and consent first; bike details optional, sent as a second sign-up with the same email), and the anonymous funnel counters: any element with `data-track="name"` counts a click, once per page view, on kurant.ca and its previews only |
| `assets/journal.js` | Home page "Journal" section: reads the newest 3 entries (date, title, first paragraph) and the entry count from `journal/index.html` (`en/journal/index.html` in English). The log pages are the only source: add an entry there and the home pages follow |
| `assets/demo.js`, `assets/demo.css` | Hero demo: the app's ride screen v2 (map, gauge in 4 styles, assist ladder, chips, Ride controls sheet), Settings and Ride display, running its simulator in the browser at the app's 390×844 dp geometry. Mirrors `ebike-app` 0.9 (layout, palette, wording, safety rules); only the Simulator source is offered and the map is an illustration in the Kurant Night palette. `window.__kurantDemo` drives it to fixed states for recordings. Keep in step when the app's UI changes |
| `assets/lights.js`, `assets/media/lights/` | Status lights on the hero module: the firmware's eight pixels (sixteen LEDs in the R8: the line, the two side slits, the logo, the back emblem) driven by a line-for-line port of the firmware's `include/status_lights.h` (colours, timings, levels, parked timeout), with seven everyday situations to pick from and a tour that pauses on any choice and never runs with reduced motion. The lens masks are drawn on the hero still by `tools/stills/stills.py`, from the lens parts of the model; rerun it and paste the `BOX` table it prints into `lights.js` if the hero render changes. Keep the port in step with the firmware |
| `assets/campaign.json`, `assets/campaign.js` | Kickstarter state and link; the script shows the matching banner and buttons |
| `functions/kickstarter.js` | `kurant.ca/kickstarter` short link, redirects to the URL in `campaign.json` (Kickstarter only), else to the waitlist |
| `functions/api/waitlist.js` | Sign-up: stores it in D1 and sends the confirmation email (double opt-in) |
| `functions/api/confirm.js` | The confirmation link: founder number, contact copied to Resend, then the thank-you page |
| `functions/api/me.js`, `intent.js` | Thank-you page data, and the day-one question |
| `functions/api/unsubscribe.js` | Unsubscribe page and one-click unsubscribe (CASL, RFC 8058) |
| `functions/api/stats.js` | Public counts for the brand race (confirmed sign-ups only) |
| `functions/api/event.js` | Anonymous funnel counters: a daily total per page language, event and label. No IP, cookie or identifier. The allowed event names are listed there; add a name there before using it in a `data-track` |
| `functions/api/admin/` | `health`, `resend`, `sync`, `report`: protected by `ADMIN_TOKEN` |
| `functions/api/webhooks/resend.js` | Resend webhook: newsletter unsubscribes and spam complaints mark the sign-up unsubscribed here too. Signed with `RESEND_WEBHOOK_SECRET` |
| `functions/_lib/` | Shared code: email (Resend), email texts, helpers |
| `merci/`, `en/thanks/` | Thank-you page: founder number, personal link, referral ladder, brand race |
| `assets/race.js`, `assets/thanks.js` | Brand race (now on the thank-you page only; the home page shows the ranking in the checker, from `board.js`) and thank-you page scripts. The promises shown on the thank-you page are at the top of `thanks.js` |
| `assets/module3d.js` | "Le module, ouvert": the 3D model that opens as you scroll (three.js, loaded only near that section; falls back to the animation video) |
| `assets/model/crown.bin`, `crown.json` | The model (Crown R8), built from the CAD by `tools/export_web_parts.py` and `tools/build_crown_model.py` (see below) |
| `assets/vendor/three.module.min.js` | three.js r160 (MIT, see `three.LICENSE.txt`), self-hosted for the CSP |
| `assets/media/` | The R8 design-file animation (`crown_r8_story_680.mp4`) and its poster; `r8-render.webp` and `r8-front.webp`, stills of the R8 design files, and `evo-r6.webp`, `evo-r7.webp`, `evo-r8.webp`, the three enclosures drawn at one scale for the evolution section (see "Stills" below); `app-ride-fr.webp` / `app-ride-en.webp`, the hero demo's ride screen captured at 2×. The stock display and the controller in "Avant / Après" and "Fonctionnement" are inline SVG illustrations. Photos still needed: `docs/asset-spec.md` |
| `schema.sql` | D1 schema for a new database |
| `migrations/0002_prelaunch.sql` | Run once on the existing database to add the pre-launch list |
| `migrations/0003_events.sql` | Run once on the existing database to add the funnel counters (`events` table). Until then `/api/event` answers 503 and the page carries on |
| `assets/consent.js` | Cookie banner (Quebec Law 25) and Meta's pixel. Off until `META_PIXEL_ID` is set at the top of the file: then a banner asks first, with Refuse and Accept side by side, and the pixel loads only after Accept. The answer stays on the device (`localStorage` key `kurant-consent`); a "Témoins" / "Cookies" link in the footer reopens it. Sends `Lead` when the form is sent and `CompleteRegistration` on the thank-you page, only with consent. See "Cookie banner and Meta pixel" below |
| `prive/`, `functions/prive/_middleware.js` | Private pages, behind a password (`PLAN_PASSWORD`): `prive/plan/` is the launch calendar. Not linked, not in the sitemap, never indexed or cached. See "Private pages" below |
| `_headers` | Security headers (CSP, HSTS; the CSP allows Meta's pixel hosts, used only after consent), and no-cache on `/assets/` so browsers always check for a newer CSS, JS or `campaign.json`. The home pages also tag their CSS and JS links with `?v=DATE`: bump it on both home pages when you change those files, and keep the shared `site.css` tags in the journal, privacy, thank-you and 404 pages in step. Also bump shared script tags on any other page loading a changed file |
| `404.html`, `robots.txt`, `sitemap.xml` | Not-found page, crawler rules, sitemap with FR/EN alternates |
| `assets/og-fr.png`, `assets/og-en.png` | Share images (1200 × 630) for social posts |

## Deploy (Cloudflare Pages)

Everything below is free except the domain (about USD 9 a year for `.ca` at Cloudflare Registrar, at cost).

1. **Domain.** Cloudflare dashboard → **Domain Registration → Register Domains** → `kurant.ca`. CIRA's Canadian-presence rule applies (a Canadian resident qualifies). Registering it here puts its DNS on Cloudflare automatically.
2. **Database.** **Storage & Databases → D1 → Create database** named `kurant-waitlist`. Open its **Console**, paste `schema.sql`, run it.
3. **Pages project.** **Workers & Pages → Create → Pages → Connect to Git** → this repo, production branch `main`. Framework preset *None*, build command `exit 0`, build output directory `/`.
4. **Binding.** Pages project → **Settings → Bindings → Add → D1 database**: variable name `DB`, database `kurant-waitlist`. Then **Deployments → Retry deployment** so the binding takes effect.
5. **Custom domain.** Pages project → **Custom domains** → add `kurant.ca`, then `www.kurant.ca`.
6. **Email.** Domain → **Email → Email Routing** → enable, add the DNS records it proposes, create `bonjour@kurant.ca` forwarding to your inbox and confirm the verification email.
7. **Check.** Open `https://kurant.ca`, sign up with your own email, and confirm the row appears in the D1 console. Then switch on the pre-launch list (below).

Every pull request gets its own preview URL (`*.pages.dev`), where the form is live and `?campaign=` previews work.

To test locally on the same runtime: copy the site to a scratch folder, add a throwaway `wrangler.toml` with a `DB` D1 binding, run `wrangler d1 execute DB --local --file schema.sql`, then `wrangler pages dev .`. Don't commit that `wrangler.toml`: once one exists, it overrides the dashboard bindings.

## Kickstarter campaign

Edit only `assets/campaign.json`, then push:

| `state` | What the site shows |
| --- | --- |
| `off` | Nothing (waitlist only) |
| `prelaunch` | Banner "launching on `launch`, get notified", linking to the pre-launch page |
| `live` | Banner and a main hero button "Back Kurant on Kickstarter" |
| `funded` | Banner "late pledges open" |

- `url`: paste the link Kickstarter generates for the referral tag `kurant-site` (Promotion tab), so pledges from the site show in the creator dashboard. Only `https://*.kickstarter.com` links are used.
- `launch`: `YYYY-MM-DD`, shown in the pre-launch banner.
- `kurant.ca/kickstarter` follows the same file: use it on flyers, QR codes and social bios.
- To preview a state before switching, open any non-production URL with `?campaign=prelaunch`, `live` or `funded`.

## Cookie banner and Meta pixel

The site sets no cookies by default. To measure the sign-ups that come from Facebook and Instagram ads:

1. In Meta's **Events Manager**, create a pixel (Data sources → Connect data → Web). Copy its **Pixel ID** (digits only).
2. In the pixel's **Settings**, leave **Automatic advanced matching** off. The privacy policy says no email address or form answer is sent to Meta; that setting would send them.
3. Paste the ID into `META_PIXEL_ID` at the top of `assets/consent.js`, bump `consent.js?v=` on the pages that load it, and merge.

From then on, every visitor sees the banner once. Nothing from Meta loads until they press Accept. Events sent with consent: `PageView` on every page, `Lead` when the sign-up form is sent, `CompleteRegistration` when the thank-you page opens on a confirmed email. In Ads Manager, optimise sign-up campaigns for `CompleteRegistration` (confirmed emails only).

- To see the banner before an ID exists, open a preview URL (not kurant.ca) with `?cookies=preview`. Nothing is loaded in preview.
- If the banner text or the tools change, bump `VERSION` in `consent.js` so everyone is asked again, and update `confidentialite/` and `en/privacy/` (section `#temoins` / `#cookies`).
- Kickstarter's own Meta event (the "Notify me on launch" button) is set up on Kickstarter's side and needs nothing here.

## Private pages

`kurant.ca/prive/…` is behind a password and answers 404 until one is set.

1. Pages project → **Settings → Variables and secrets** → add `PLAN_PASSWORD`, type **Secret**, Production (and Preview if you want it on previews). Use a password manager to make one.
2. Redeploy (or merge the next PR).
3. Open `https://kurant.ca/prive/plan/`. The browser asks for a user name and password: any user name works, only the password is checked.

`prive/plan/index.html` holds the launch calendar: edit the dates and tasks there. `plan.js` colours each stage and task from today's date (Montreal time): a task with `data-done="YYYY-MM-DD"` is done; one whose `data-to` date has passed shows as late. Add a line under "Changes" when the plan moves.

## Updating compatibility

Edit `assets/compat.js`: the checker's system list and the form both read it.

- `status` drives the checker: `"ok"` only when the family's profile in `ebike-profiles` is `bench-verified`.
- `stage` drives the ranking: `dev` (in development) → `bench` (a controller on the bench) → `verified` (bench-verified, set together with `status: "ok"`) → `road` (confirmed by riders). `later` and `no` list systems for a future module or not planned.
- Per language, `look` (how to recognize the system), `tested` (hardware it was verified or is being recorded on) and `next` (next step) are optional and shown on the system's card.

Links: `kurant.ca/?systeme=ID#waitlist` (or `/en/?system=ID#waitlist`) opens the form with that system chosen, for example to share "vote for Bafang". Add `?race=demo` on a non-production URL to see the vote counts with made-up numbers.

## Pre-launch list: how it works

1. The form sends the sign-up to `/api/waitlist`. It is stored, and a confirmation email goes out.
2. The person clicks **Confirmer** → `/api/confirm`. They get the next founder number, they are copied to Resend's contact list (FR or EN segment), and they land on `/merci/` or `/en/thanks/`.
3. The thank-you page shows the founder number, asks the day-one question, and gives a personal link `kurant.ca/?r=CODE`. A friend who signs up through it and confirms counts as one referral.
4. `/api/stats` feeds the brand race on the home page and the thank-you page. It appears once 50 people have confirmed.
5. Broadcasts (newsletters, launch email) are written and sent from Resend's dashboard, to the FR and EN segments (see "Sending a newsletter"). Resend's unsubscribe link handles those unsubscribes, and the webhook `/api/webhooks/resend` copies them back to the list here.

Only confirmed, still-subscribed sign-ups count anywhere. One inbox is one person: `Jo.Doe+x@gmail.com` and `jodoe@gmail.com` share an entry, so aliases can't farm referrals. One IP can sign up 8 times an hour. An address that never confirms is deleted 30 days after its last confirmation email.

### Switch it on (once)

1. **Resend account.** Create it at resend.com with your own email.
2. **Domain.** In Resend, open **Domains → Add domain** and enter `kurant.ca`. Choose the automatic Cloudflare setup, or copy the DNS records it lists into Cloudflare DNS.
   - The records go on a `send` subdomain and a `resend._domainkey` record, so they don't touch Email Routing for `bonjour@kurant.ca`.
   - Wait for **Verified**.
   - If a record stays pending after an hour, check that it isn't proxied (DNS only, grey cloud).
3. **API key.** In Resend, open **API Keys → Create**, with permission **Full access**, then copy the key.
   - Full access is required for newsletters: it lets the site copy each confirmed sign-up into the FR or EN segment. A **Sending access** key only sends the confirmation emails, and the segments stay empty.
4. **Segments.** In Resend's contacts area (**Audience** or **Contacts**, then **Segments**), create `Kurant FR` and `Kurant EN`. Copy each segment's id.
5. **Variables.** In the Pages project, open **Settings → Variables and secrets** and add the values below under Production:

   | Name | Type | Value |
   | --- | --- | --- |
   | `RESEND_API_KEY` | Secret | the key from step 3 |
   | `MAIL_FROM` | Text | `Kurant <bonjour@kurant.ca>` |
   | `RESEND_SEGMENT_FR` | Text | id of `Kurant FR` |
   | `RESEND_SEGMENT_EN` | Text | id of `Kurant EN` |
   | `ADMIN_TOKEN` | Secret | a long random string (for example, 40 characters from a password manager) |
   | `IP_SALT` | Secret | another random string |
   | `MAIL_POSTAL` | Text | FORGE's mailing address (a PO box works). CASL requires one in every email; until it's set, emails show only "Montréal (Québec), Canada" |
   | `RESEND_WEBHOOK_SECRET` | Secret | the signing secret (`whsec_...`) of the webhook in step 10 |

   Never set `MAIL_DEV` in production: it turns sending off.
6. **Database.** In the D1 console of `kurant-waitlist`, paste `migrations/0002_prelaunch.sql` and run it **once**.
   - If it says `duplicate column name`, it has already run.
7. **Deploy.** Merge the pull request, or retry the last deployment so the variables take effect.
8. **Test.** Sign up with your own address. You should get the email within a minute, land on `/merci/` with a founder number, and see your row with `confirmed_at` set.
   - **No email?** In Resend, open **Logs**. A `403` means the domain isn't verified yet. No entry at all means `RESEND_API_KEY` or `MAIL_FROM` is missing (Pages, **Functions → Logs**, shows `mail not configured`).
9. **Older sign-ups.** People who joined before this update have founder numbers 1, 2, 3… in sign-up order, but they still need to confirm. Send them the confirmation email (step "Admin calls" below, `resend`).
10. **Webhook.** In Resend, open **Webhooks → Add endpoint**: URL `https://kurant.ca/api/webhooks/resend`, events `contact.updated` and `email.complained`. Copy its signing secret into `RESEND_WEBHOOK_SECRET` (step 5), then redeploy. From then on, someone who unsubscribes from a newsletter, or marks one as spam, is also marked unsubscribed here: they stop counting in the votes and the site never emails them again.
11. **DMARC.** In Cloudflare DNS, add a TXT record named `_dmarc` with the value `v=DMARC1; p=none; rua=mailto:bonjour@kurant.ca`. Gmail and Yahoo expect one from senders of bulk mail; `p=none` only asks for reports and blocks nothing.
12. **Check.** Run the health call below. `"ok": true` means confirmation emails and newsletters are both wired up; otherwise `problems` says what to fix.

Resend's free plan sends 100 emails a day and 3,000 a month, with up to 1,000 marketing contacts. On a busy day, confirmations past the daily cap aren't lost: the person sees "may take a few hours", and `resend` sends them the next day. For the launch month, if the list passes 1,000 contacts, take the paid Marketing plan for that month.

### Admin calls (Windows PowerShell)

Replace `TOKEN` with your `ADMIN_TOKEN`. Use `curl.exe`: plain `curl` in PowerShell is a different command.

```powershell
# Is everything wired up? Settings present, database, Resend key, sending domain, segments, sync backlog
curl.exe -H "Authorization: Bearer TOKEN" https://kurant.ca/api/admin/health

# The launch gates: confirmed, pending, day-one answers, per system, referral leaders, and the home-page funnel (last 30 days)
curl.exe -H "Authorization: Bearer TOKEN" https://kurant.ca/api/admin/report

# Send the confirmation email to sign-ups that never got one (up to 50 per call; repeat until never_emailed_left is 0)
curl.exe -X POST -H "Authorization: Bearer TOKEN" https://kurant.ca/api/admin/resend

# Same, plus ONE reminder to unconfirmed sign-ups whose last email is more than 3 days old
curl.exe -X POST -H "Authorization: Bearer TOKEN" "https://kurant.ca/api/admin/resend?remind=1"

# Copy confirmed sign-ups to Resend's segments (after setting up segments late; repeat until left is 0)
curl.exe -X POST -H "Authorization: Bearer TOKEN" https://kurant.ca/api/admin/sync
```

### Sending a newsletter

1. In Resend, open **Broadcasts → Create**. Send one broadcast per language: segment **Kurant FR** in French, **Kurant EN** in English.
2. **From:** `Kurant <bonjour@kurant.ca>`. **Reply-to:** `bonjour@kurant.ca`.
3. End every broadcast with this footer (CASL: sender, mailing address, working unsubscribe link). Replace the address with the one in `MAIL_POSTAL`:
   - FR: `FORGE · [adresse postale] · bonjour@kurant.ca` then a link **Se désabonner** pointing to `{{{RESEND_UNSUBSCRIBE_URL}}}`
   - EN: `FORGE · [mailing address] · bonjour@kurant.ca` then a link **Unsubscribe** pointing to `{{{RESEND_UNSUBSCRIBE_URL}}}`
   - Or add Resend's built-in **Unsubscribe Footer** block, which inserts the same link.
4. **Send test** to yourself first, check both languages, then **Send** or schedule.
5. Before a big send, run `health`: `confirmed_not_in_resend` should be 0 (if not, run `sync`), otherwise those people won't get the newsletter.

Only people who confirmed their address are in the segments. Unconfirmed sign-ups never get newsletters.

### Useful D1 queries

```sql
-- Day-one forecast (the launch gate is 60)
SELECT intent, COUNT(*) FROM waitlist WHERE confirmed_at IS NOT NULL AND unsubscribed_at IS NULL GROUP BY intent;
-- Export of the confirmed list
SELECT email, lang, family, voltage, province, founder_no FROM waitlist
 WHERE confirmed_at IS NOT NULL AND unsubscribed_at IS NULL ORDER BY founder_no;
-- Referrers with at least 1 confirmed friend: import this as a CSV into a "Kurant priorité" segment
-- in Resend for the launch email 30 minutes before everyone else
SELECT r.email, r.lang FROM waitlist r
 WHERE r.confirmed_at IS NOT NULL AND r.unsubscribed_at IS NULL
   AND EXISTS (SELECT 1 FROM waitlist f WHERE f.referred_by = r.ref_code AND f.confirmed_at IS NOT NULL AND f.unsubscribed_at IS NULL);
-- Who a referral leader brought in (check before giving a prize)
SELECT email, created_at, confirmed_at FROM waitlist WHERE referred_by = 'CODE' ORDER BY created_at;
```

Every email you send must include FORGE's name, a mailing address and a working unsubscribe link (CASL).

### Local test

As above (`wrangler pages dev .` with a throwaway `wrangler.toml`), plus `--binding MAIL_DEV=1 --binding ADMIN_TOKEN=test`. Nothing is emailed: the form shows the confirmation link instead. Add `?race=demo` to any non-production URL to see the brand race with made-up numbers.

## Updating the 3D model

When the enclosure design changes, export `parts.json` from the enclosure's build folder (its STEP files and
`_reference/*.stl`, as written by the enclosure project's build script), then rebuild:

```bash
pip install numpy trimesh cadquery
python3 tools/export_web_parts.py path/to/build_folder parts.json     # optional third argument: sleeve size, default 31_8
python3 tools/build_crown_model.py parts.json
```

It rewrites `assets/model/crown.bin` and `crown.json` (about 930 KB). Small hardware (pads, inserts, screws, LEDs, magnets) is left out. The printed parts come re-tessellated from their STEP files at web resolution (front shell about 5,200 triangles, back plate 2,900, collar body 2,200), which keeps the windows and edges clean; nothing is decimated. The part list, each part's kind (which sets its colour) and its travel in the opened view are at the top of `export_web_parts.py`. Bump the `module3d.js?v=` tag on both home pages after a rebuild, and check the bar position in `module3d.js` (`barGeo.translate`) if the mount moved. Keep the model a presentation of the design files: no photorealistic rendering (Kickstarter's hardware rules apply to the campaign page, and the site shows the same thing).

## Stills

`r8-render.webp` (hero), `r8-front.webp` (before/after, system diagram, "what you get"), the lens masks of
the status-light demo and the three `evo-*.webp` drawings are rendered from the same design files as the
3D viewer and in the same drawing language: matte, outlined, never photoreal (Kickstarter doesn't allow
photorealistic renderings, and the site shows what the campaign shows). The hero and front stills use
the beta unit's real colours (black ASA, white-filled name, clear lenses; `palette=real`); the evolution
drawings use the pale illustration palette, so the three generations read as drawings of the same kind.
When the enclosure changes, after rebuilding the model:

```bash
python3 -m http.server 8766 &         # from the repository root
python3 tools/stills/stills.py        # needs node with playwright, pillow, numpy
```

It writes the stills and masks into `assets/media/` and prints the `BOX` table for `assets/lights.js`.
Then set the hero image's `width`/`height` and `.hp-stage`'s `aspect-ratio` to the size it prints,
place the three `.hp-note` labels on the new still, and bump `site.css?v=` and `lights.js?v=` on both
home pages. The earlier enclosures (R6, R7) are read from `tools/stills/_models/`, which is not
committed: the two `git show` commands at the top of `stills.py` recreate it from this repository's
history. The three evolution drawings share one scale (170 mm of height for 1000 px): show them at the
same height (`.evo-row` does it from each image's `--w`). Replace the stills with photographs once the
printed enclosure exists.

The 12 s story animation (`crown_r8_story_680.mp4` and its poster) comes from the same files:

```bash
node tools/stills/animate.js /tmp/r8-frames            # 360 transparent frames + captions list
python3 tools/stills/compose.py /tmp/r8-frames Inter-Regular.ttf Inter-SemiBold.ttf
```

`compose.py` lays the frames on the studio background with the bilingual captions (edit them at its top) and
writes the MP4 and the poster into `assets/media/` (needs Pillow and ffmpeg). Bump the `?v=` on both home pages.

