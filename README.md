# Nool & Mal — made-to-order dresses, Sri Lanka

Customers browse designs, choose a colour (each design is made in one fabric), see the starting price, get a design code (`NM-7K4Q2`) and send it on WhatsApp for a quotation. Custom requests (link or photos) get a `CR-` code. After the quote: advance payment by bank transfer with slip upload, measurement booking, status tracking, balance payment and collection or delivery. Everything works without an account.

**Stack:** Next.js 16 (App Router, TypeScript, Turbopack) · Tailwind CSS v4 · Supabase (Postgres, Auth, Storage) · Zod · React Hook Form · sharp · Vitest.

---

## Quick start (local demo mode — no Supabase needed)

```bash
npm install
cp .env.example .env.local     # optional in demo mode
npm run dev                    # http://localhost:3000
```

Without Supabase variables the app runs in **local demo mode**: data lives in `.data/db.json` (seeded automatically from `data/seed.ts`) and uploads in `.data/storage/`. Admin is at `/admin` with the password from `ADMIN_PASSWORD` (default `admin` in development only).

```bash
npm test             # unit tests: pricing engine, codes, URL encoding, WhatsApp messages
npm run typecheck
npm run seed         # wipe the local demo store (it re-seeds on the next request)
npm run build && npm start
```

## Environment variables

| Variable | Where | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | all | Canonical URL, used in links sent on WhatsApp, sitemap, OG images |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | all | Business WhatsApp number, E.164 **without** `+` (e.g. `94771234567`) |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase mode | Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase mode | Anon key — used **only** for Auth in the browser |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase mode, **server only** | All data access goes through server routes with this key |
| `ADMIN_PASSWORD` | all | Studio password for `/admin` (works with and without Supabase) |
| `ADMIN_EMAILS` | optional | Comma-separated emails that may also sign in to `/admin` through Supabase Auth |
| `GOOGLE_SITE_VERIFICATION` | after the domain is live | The code from Search Console's "HTML tag" method (only the `content` value) |
| `BING_SITE_VERIFICATION` | optional | Same, for Bing Webmaster Tools |
| `SESSION_SECRET` | all (required in production) | Signs the admin cookie and private file links (`openssl rand -hex 32`) |
| `DATA_DIR` | demo mode | Where the local store writes (default `.data`, `/tmp/...` on Vercel) |

Supabase mode switches on when `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are both set. Never commit `.env*` files.

## Supabase setup

1. Create a project at supabase.com (region: Singapore/Mumbai is closest to Sri Lanka).
2. Run the schema: **SQL editor → run every file in `supabase/migrations/` in number order**, or with the CLI:
   ```bash
   supabase link --project-ref <ref>
   supabase db push
   ```
   This creates all tables with **Row Level Security enabled on every table**, public read-only policies for the catalogue, and the storage buckets `designs` (public), `references` and `slips` (private).
3. Seed the catalogue: run `supabase/seed.sql` in the SQL editor (or `supabase db reset` locally). Regenerate it after editing `data/seed.ts` with `npm run seed:sql`.
4. **Auth:** Authentication → Providers → enable **Email** (magic link) and **Google** (add your Google OAuth client). Under URL configuration add `https://<your-domain>/auth/callback` (and `http://localhost:3000/auth/callback` for development) to the redirect allowlist.
5. Sign in at `/admin/login` with `ADMIN_PASSWORD`.

The product photos in `public/catalog/` ship with the app. Photos you upload in the admin go to the `designs` bucket.

## Deploy to Vercel

1. Push this repository to GitHub and **Import** it in Vercel (framework: Next.js, no build settings to change).
2. Add the environment variables above for Production (and Preview if wanted). Set `NEXT_PUBLIC_SITE_URL` to the final domain.
3. Deploy.

### Going live on your own domain

1. Vercel → Project → Settings → Domains → add the domain and set the DNS records it shows.
2. Set `NEXT_PUBLIC_SITE_URL` to `https://your-domain` (no slash at the end) and **redeploy**. Canonical links, the sitemap, share pictures and search data all follow it, and the old `noolandmal.vercel.app` address then forwards to the new one permanently.
3. Search Console → Add property. The **Domain** type (a DNS record) needs nothing from the app. For the **URL prefix** type choose "HTML tag", put the code in `GOOGLE_SITE_VERIFICATION` and redeploy.
4. Search Console → Sitemaps → submit `sitemap.xml`. Then use URL inspection → Request indexing for the home page, `/collection` and two or three `/dresses/…` pages.
5. Create or claim the **Google Business Profile** with exactly the same name, address and phone number as `config/site.ts`, and link it to the domain. For a local studio this matters as much as anything on the site.
6. If Supabase Auth is on, update its redirect URL.

> Without Supabase, a Vercel deployment still works as a **demo**, but data is written to `/tmp` and disappears when the function restarts. Use Supabase for anything real.

## How it fits together

```
app/(site)/dresses/  one page per occasion (words in data/landings.ts, shown with matching designs)
app/(site)/         public pages: home, collection, customiser, custom request, quote/order, track, account, content pages
app/admin/          admin panel (server actions in app/admin/actions.ts; every action re-checks the admin session)
app/api/            JSON endpoints used by the browser (save design, uploads, slip, booking, tracking, events)
lib/pricing.ts      the pure pricing + validation function used by browser AND server
lib/photos.ts       which photos to show (chosen version → chosen colour → design photos)
lib/whatsapp.ts     wa.me link + message templates (English and Sinhala)
lib/server/         data layer (Supabase or local JSON), storage, auth, orders/quotes/payments/booking logic
data/guides.ts      the guides at /guides
scripts/build-photos.mjs  makes every photo size (runs by itself before dev and build)
data/seed.ts        seed catalogue (designs, palette, fabrics, add-ons, rules, sizes, settings)
supabase/           SQL migration + generated seed
config/site.ts      business details and PLACEHOLDERS
messages/           UI strings: en (complete), si / ta (draft, falls back to English)
```

**Prices** are computed by `computePrice()` in the browser for instant feedback and again on the server when a design is saved; if the browser's total differs (stale page or tampering) the server answers `409` with the correct figure. All price rules (base prices, fabric/option/size modifiers, range %, rush rules, capacity, delivery fees) live in the database and are editable in **Admin → Catalog & prices**.

**Privacy & access:** guests are identified by an anonymous `nm_guest` cookie. Short codes are references only; private pages (`/q/…`, `/r/…`) additionally require a 128-bit key in the link, the same device, the signed-in owner, or an admin. `/track` swaps code + phone for that link. Reference photos and slips are stored privately and served through 15-minute signed URLs; uploads are decoded and re-encoded server-side (format/size validated, EXIF/GPS removed). Uploads, lookups and form posts are rate-limited.

**Adding a design:** Admin → Designs → New design. Upload photos (the first is the cover), choose fabrics and colour regions. Everything customers see is a photo you uploaded — there are no drawn previews.

**Versions (photographed variations):** in the design editor, "Versions" → Add version → name it (e.g. "With ornaments"), set the price change and upload its photos. Customers pick a version by tapping its photo; the gallery switches to that version and the price updates. **Photos by colour** works the same way for colours of the main fabric: on the design page they appear as a "Photographed in" row of photo buttons, and swatches with a photo get a pink dot. To add colour collages in bulk, put 2×2 collages in a folder, list them in `scripts/split-colour-images.mjs` and run `node scripts/split-colour-images.mjs <folder>`. Add-ons (sleeves, ornaments…) are switched off for now (`features.addons` in `config/site.ts`); when switched on, each option shows the photo set in Admin → Catalog → Add-on options (`image_url`).

## Before launch — replace the placeholders

All in `config/site.ts`, `data/seed.ts` (or later in Admin → Catalog):

- [x] WhatsApp number (+94 77 634 4267)
- [ ] Bank account details (Admin → Catalog → Settings)
- [x] Studio address and map pin (No 85, Senanayake Mawatha, Sri Jayawardenepura Kotte) — confirm opening hours
- [ ] Final garment list and real base prices; fabric and add-on prices
- [ ] Real photos for every design (and remove designs you won't offer)
- [ ] Delivery fee table and weekly order capacity
- [ ] Sinhala and Tamil translations (`messages/si.ts`, `messages/ta.ts`) — reviewed by a native speaker
- [ ] Replace the **sample testimonials** in `config/site.ts` with real customer quotes (with permission)
- [ ] Have the Terms, Privacy, FAQ, guides and occasion pages read by Roshini
- [ ] Instagram handle and email

## Speed

- **Public pages are static.** They are built ahead of time, refreshed at least hourly, and refreshed at once when something is saved in the admin. Nothing on them may read cookies or headers on the server: language, wishlist and drafts are read in the browser.
- **Photos** are resized to AVIF and WebP by `scripts/build-photos.mjs` into `public/photos/` (not in git; `lib/photo-manifest.json` is). It also trims the thin white collage line left on some originals. Show a photo with `components/ui/Photo.tsx`; photos uploaded in the admin fall back to Next's image service.
- Dialogs (quote, compare colours, match a colour) are downloaded only when opened.

## Motion

Page changes use React's `<ViewTransition>`: a design's photo grows from its card into the design page, and the collection grid rearranges when filtered. Everything else is CSS: scroll reveals (`[data-reveal]`, `[data-reveal-stagger]`, one observer in `components/motion/RevealObserver.tsx`), parallax and scroll-lit text that only run while on screen, dialogs, menu and FAQ. Going back shows the page as it was, with no fading. All of it respects the phone's reduce-motion setting, and content stays visible without JavaScript.

## Customiser

Compare photographed colours side by side · match a colour from a photo (read on the phone, never uploaded) · one colour for every part · undo and start over · share a look · size finder in cm or inches · suggested plan when a date is chosen · unfinished choices, measurements and name are remembered on the customer's own phone (`lib/device-store.ts`).

## Checks

`npm test` covers pricing, codes, phone numbers, discounts, the size finder, colour matching, the date plan, and that every occasion page and guide links to designs and photos that exist. `npm run typecheck` needs one `npm run build` first (it creates the route types).
