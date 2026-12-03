# Prompt — "Caza de clientes" (Jagu Hunt): find local businesses that need what you sell

> Build this inside the JAGU platform (repo `/home/user/marketing-platform`, Next.js 16, pg + raw SQL migrations, zod 4, ops registry, jobs queue, credits ledger, 10-language site and app). Reference product studied: picked.to. **Do not copy its name, copy, design or layout.** Match its capability and go further, in JAGU's own voice (the jaguar that goes hunting for customers) and visual system.

## 1. What it is

JAGU already creates and publishes marketing. "Caza de clientes" adds outbound: the user says what they sell (or JAGU uses the confirmed Brand DNA) and where, and JAGU returns a ranked list of local businesses that **prove, in their own published words, that they need it**. Each result has:
- the quote that proves the need, **verbatim**, with a link to where it was read and the date;
- **why now** signals (see §4);
- phone from the business profile, the owner's name only when the business itself publishes it, best time to call (from opening hours);
- a first message written for that business (short text/SMS, email, call script) in the user's content locale.

Nothing is ever sent automatically. JAGU never buys, resells or guesses data (no pattern-guessed emails).

Name in the product: **"Caza de clientes"** (es) / "Customer hunt" (en), localized in all 10 UI languages. Each kept result is a **"presa"** / "catch".

## 2. User flow (app, `/app/hunt`)

1. **Say who you want, in plain words.** For example: "fontaneros a 25 km de Valencia que atiendan urgencias ellos mismos". Defaults come from the Brand DNA (products, audience, location from time zone and site). JAGU turns the request into explicit criteria: business categories, area and radius, evidence to look for, exclusions. It shows them as editable chips and **asks before it starts**, along with the credit cost estimate.
2. **Live reading.** A job reads every business in the area: profile, website (respecting robots.txt, at most 12 pages per site, same rules as the brand scan) and reviews. Progress streams as "read 640 · kept 38".
3. **The list, best first.** Each row shows the business, its distance, the proof quote with the matching words highlighted, the why-now badges and a score. Users can filter by signal, distance and score, and sort.
4. **Open a catch.** It shows the full evidence with sources, the contact details, the first message in three formats and a call script. Actions:
   - copy the message;
   - mark contacted, won or lost;
   - add a note;
   - export CSV;
   - add to Email contacts (see §7).
5. **Saved hunts.** Saved hunts can be re-run on a schedule, for example weekly. Re-runs only charge for new catches and notify through the notifications system.

Chat: add tools so Jagu's chat can run a hunt ("find me bakeries in Lyon without online ordering"), with the same confirm-before-spend rule, and summarize the top catches.

## 3. Data sources: official APIs only, behind provider interfaces

| Need | Default (official) | Optional providers |
|---|---|---|
| Discover businesses in an area | **Google Places API (New)**: Text Search and Nearby Search with field masks | — |
| Phone, website, hours, rating, reviews | Places Details (`nationalPhoneNumber`, `websiteUri`, `regularOpeningHours`, `rating`, `userRatingCount`, `reviews`) | — |
| Website text | Our own safe fetcher (`src/server/safe-fetch.ts`): robots.txt, rate-limited, max pages and bytes | — |
| "Runs Google Ads" | — | SERP provider (SerpApi or DataForSEO): paid results for the category and city query, matched by domain |
| "Hiring" | Careers or jobs pages on their own site | Google Jobs via the SERP provider |
| Review replies ("bad review, no reply") | — (Places does not return owner replies) | SERP provider's Maps reviews endpoint, which includes owner responses |

Rules:
- Configure through env vars (`GOOGLE_PLACES_API_KEY`, `SERP_PROVIDER`, `SERPAPI_API_KEY` / `DATAFORSEO_*`).
- With no key, the feature shows a clear "needs setup" state. It must never show invented businesses; a clearly labelled demo example is fine.
- A signal whose provider is not configured is **hidden**, never approximated as if it were real. The UI says which signals are active.
- Cache Places and SERP responses per query and area for 24 h to control cost. Store only the fields we show. Keep source URL and fetch date for every piece of evidence.

## 4. "Why now" signals

Each signal stores its evidence and source.
- **Hiring**: a job post on their site or on Google Jobs.
- **Just opened**: the site says "grand opening / now open / recién inaugurado" (in the 10 languages), or the first review is from the last 90 days with few reviews. Label it with the reason.
- **Runs Google Ads**: their domain appears as an ad for the category and city search today.
- **Bad review, no reply**: a 1–2 star review in the last 30 days with no owner response (needs the review provider). Without that provider, show the weaker "recent bad review" signal, honestly named.
- **Outdated website** (JAGU extra; works without paid providers): stale copyright year, no HTTPS, no mobile viewport, no online booking or ordering when competitors have it, site down.
- **No social activity** (JAGU extra): no links to social profiles on the site.

## 5. Matching and proof

- Turn the request into criteria. With `ANTHROPIC_API_KEY`, use structured output. Without it, use a deterministic rule engine with per-locale phrase libraries for the common categories (reuse the LANG package's locale and brief tools).
- For each candidate business, find sentences on their site, profile or reviews that prove the need.
- **Anti-hallucination rule:** a catch is kept only if the quoted evidence appears verbatim (after whitespace normalization) in text we actually fetched. Store the offsets and the source. Drop anything else.
- Score each business by evidence strength, number of signals, distance and rating, and show why.

## 6. Credits and plans

- Reading and filtering are free. **1 credit per kept catch** (`CREDIT_COSTS.hunt_catch`), reserved up front for the requested maximum and released for unused catches, following the existing reserve/capture/release pattern.
- Limits: at most 200 catches per hunt, plus a per-plan concurrency limit.
- Show the cost before starting. Add the line to the pricing page and the in-app cost table in all 10 languages.

## 7. Integration with the rest of JAGU (the advantage over single-purpose tools)

- **Add to Email contacts** as source `hunt` with consent status `prospect`. Prospects are **never** enrolled in sequences or campaigns automatically, because outreach to businesses has to respect CAN-SPAM, GDPR/ePrivacy and similar rules. Show a short notice. Only contacts who opt in become marketable.
- **Calendar and autopilot**: optional reminder tasks to follow up.
- **Analytics**: catches contacted / won per hunt.
- **Activity log**: every hunt and export, with the actor.

## 8. API and MCP

- REST endpoints under `/api/v1/hunt`, using per-workspace API keys created in Settings (scoped, revocable, hashed at rest).
- An MCP server endpoint `/api/mcp` exposing `find_customers`, `list_catches` and `get_catch`, authenticated with the same keys. This lets Claude, ChatGPT and other agents use it.
- Document both in `docs/api.md`, and expose `llms.txt` describing the tools.

## 9. Public site (10 languages, JAGU voice and design)

- A new feature page `/funciones/caza-de-clientes` (localized routes), added to the nav, the footer and the site help knowledge base, which reads it automatically.
- One landing section linking to it.
- A **free sample, no account** on that page: up to 10 catches for a website or a "what you sell + city" input.
  - Rate-limit per IP and per day, use a global daily budget cap, and add a honeypot.
  - Cache the results.
  - Without a Places key, show a clearly labelled example instead.
- FAQ entries covering:
  - where the data comes from;
  - what counts as a catch;
  - whether we send messages (no);
  - emails (only if published by the business);
  - cancel and credits;
  - countries (wherever Google Places has coverage).
- All copy is original. No claims we can't back. No made-up statistics. If a third-party statistic is cited, name the source.

## 10. Quality bar

- Migrations, typed ops with roles, audit entries and jobs with retries.
- Contract tests with mocked Places and SERP HTTP for every provider path.
- Unit tests for:
  - signal detectors in several languages;
  - the verbatim-proof check;
  - scoring;
  - credit reserve and release;
  - the rate-limited public sample.
- One Playwright flow: run a hunt against a local fixture Places server, open a catch, copy the message, export CSV.
- The app UI is localized in the 10 languages, follows `docs/i18n.md` and is RTL-safe.
- Document the env vars in `.env.example` and `docs/integrations.md`.
