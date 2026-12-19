# Elite Pro Painting & Repairs

A hand-coded static rebuild of the Squarespace site at elite-propainting.com. It keeps the same pages, URLs, copy, images, brand colours and fonts. The layout has been refined: it is cleaner, mobile-first, and adds local SEO metadata for Parrish, Bradenton and Sarasota, FL.

## Run it locally

```bash
npm run dev        # builds, then serves at http://localhost:8080
```

Or run `node build.mjs` and serve the `dist/` folder with any static server. Links are root-relative (`/about`, `/assets/...`), so open the pages through a server, not by double-clicking the files.

## Editing

| What | Where |
| --- | --- |
| Header, top bar, nav, mobile menu | `_src/partials/header.html` |
| Footer | `_src/partials/footer.html` |
| Shared sections (service cards, service area + map, quote banner, mobile call bar) | `_src/partials/*.html` |
| Page content | `_src/pages/<page>.html` |
| Page titles, meta descriptions, social images | `pages` array in `build.mjs` |
| Customer reviews on the home page (text, rating summary, profile links) | `_src/data/reviews.json` |
| Business details used in structured data (phone, cities, hours, services) | constants at the top of `build.mjs` |
| Styles and design tokens | `assets/css/styles.css` (the `:root` variables at the top) |
| Menu, slideshows, lightbox, forms, scroll reveals | `assets/js/main.js` |

After you edit anything, run `node build.mjs`. It rebuilds the deployable site into `dist/`: `index.html`, `<page>/index.html`, `404.html`, `sitemap.xml`, `robots.txt` and a copy of `assets/`. `dist/` is generated and isn't committed, so make edits in `_src/` and `assets/`, never in `dist/`.

Two build placeholders fill themselves in from the image folders:

- `{{gallery:interior:Label}}` becomes a slideshow of every `assets/images/interior/gallery-*.webp`.
- `{{reviews}}` becomes the home page reviews section, built from `_src/data/reviews.json`. The reviews are copied word for word from the Thumbtack and Angi profiles. To feature a new review, add it to that file; to update the totals, edit `summary`.
- `{{portfolio}}` becomes the portfolio grid, one tile per `assets/images/portfolio/work-NNN.webp`, with a `-sm` thumbnail.

To add photos, drop more numbered `.webp` files into those folders and rebuild.

## SEO

Every page gets:

- A unique title and meta description that name the city.
- A canonical URL.
- Open Graph and Twitter card tags.
- Geo meta tags.
- JSON-LD structured data.

The structured data includes:

- A `HousePainter` local business on every page: service area (Parrish, Bradenton and Sarasota, in Manatee and Sarasota counties), opening hours, phone, founder and an offer catalogue.
- `BreadcrumbList` on inner pages.
- `Service` on the four service pages.
- `FAQPage` on the home page.

The build also writes `sitemap.xml` and `robots.txt`.

## Before going live

1. **Connect the contact form.** Set `FORM_ENDPOINT` at the top of `assets/js/main.js` to a form backend (Formspree, Basin, Getform, or your own API). Until you do, the Send button opens the visitor's email app with the message filled in and addressed to elitepropaintingllc@gmail.com.
2. **Deploy.** Vercel is already configured: `vercel.json` sets the build command to `node build.mjs` and the output directory to `dist`, so every push to `main` redeploys. It also redirects the old Squarespace URLs `/home`, `/new-dropdown` and `/services`. On another host, use the same build command and set the publish directory to `dist`.
3. **After launch,** submit `https://www.elite-propainting.com/sitemap.xml` in Google Search Console. Keep the Google Business Profile's name, phone and service area identical to the site.

## Design reference (measured from the original)

- **Fonts:** Montserrat throughout. Headings are weight 900 and uppercase. Body text is weight 500. Buttons are 800 italic and uppercase.
- **Colours:**

  | Role | Value |
  | --- | --- |
  | Accent blue | `#0a02f4` |
  | Navy | `#000055` |
  | Coral (highlight underline, reviews band) | `#f04440` |
  | Button red | `#e60707`, with a `#b80606` 3D lip |
  | Heading red | `#f00c0c` |

- **Signature pieces kept from the original:**
  - The red-pill buttons.
  - The coral underline highlight on headings.
  - The black "Why choose us?" section.
  - The animated blue-to-coral "Why Elite Pro?" gradient, with a pause button.
  - The "CONTACT US! ✉️" marquee.
  - The coral reviews band. It is now built into the site instead of using the Elfsight widget.

## Fixed from the old site

These were template leftovers on the Squarespace site:

- The contact form's service list offered lawn-care options. It now lists the painting services.
- The privacy policy said "landscaping services" and showed the wrong phone number, (913) 313-0009.
- The meta descriptions referred to "JW Landscaping, Covington, KY".
- "…and more!" on the About page linked to `/services`, which returned a 404.
- Typos in "Why choose us?".
