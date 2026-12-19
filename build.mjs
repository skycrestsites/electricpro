// Builds the static site from _src/ — no dependencies.
//   node build.mjs
// Edit the header/footer once in _src/partials, page bodies in _src/pages,
// then rebuild. Everything deployable is written to dist/:
// dist/index.html, dist/<slug>/index.html (so URLs match the original site:
// /about, /contact, /interior-painting, ...), dist/assets, sitemap.xml, robots.txt.
//
// Photo galleries are generated from the image folders, so adding a photo is
// just dropping a file in:
//   {{gallery:interior:Label}} -> every assets/images/interior/gallery-*.webp (slideshow)
//   {{portfolio}}              -> every assets/images/portfolio/work-NNN.webp (grid + lightbox)
//
// SEO: titles, descriptions, Open Graph images and structured data (JSON-LD)
// for every page are set in the `pages` array and `schemaFor()` below.

import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const DIR = dirname(fileURLToPath(import.meta.url));
const SRC = join(DIR, "_src");
const OUT = join(DIR, "dist");
const IMG = join(DIR, "assets", "images");

/* ------------------------------------------------------------------ */
/* Business details — used in metadata and structured data            */
/* ------------------------------------------------------------------ */
const SITE = "https://www.elite-propainting.com";
const BRAND = "Elite Pro Painting & Repairs";
const LEGAL_NAME = "Elite Pro Painting & Repairs LLC";
const PHONE = "+1-941-909-4995";
const EMAIL = "elitepropaintingllc@gmail.com";
const FACEBOOK = "https://www.facebook.com/profile.php?id=100069504433429";
const AREA = "Parrish, Bradenton & Sarasota, FL";
const CITIES = [
  { name: "Parrish", county: "Manatee County", wiki: "https://en.wikipedia.org/wiki/Parrish,_Florida" },
  { name: "Bradenton", county: "Manatee County", wiki: "https://en.wikipedia.org/wiki/Bradenton,_Florida" },
  { name: "Sarasota", county: "Sarasota County", wiki: "https://en.wikipedia.org/wiki/Sarasota,_Florida" },
];

const SERVICES = {
  "interior-painting": {
    name: "Interior Painting",
    serviceType: "Interior house painting",
    description:
      "Interior painting with full surface inspection, patching and texture matching, crisp cut-in lines and premium Sherwin-Williams paints, in a clean and organized workspace.",
  },
  "exterior-painting": {
    name: "Exterior Painting",
    serviceType: "Exterior house painting",
    description:
      "Exterior painting built for Florida weather: thorough inspection, crack repair, sanding, power washing, caulking and top-tier Sherwin-Williams exterior paints.",
  },
  "wood-staining": {
    name: "Wood Staining",
    serviceType: "Wood staining and finishing",
    description:
      "Custom stain matching and application for decks, fences, cabinetry, stairs and trim, finished with an odorless, water-based lacquer topcoat.",
  },
  "cabinet-painting": {
    name: "Cabinet Painting",
    serviceType: "Kitchen and bathroom cabinet painting",
    description:
      "Cabinet painting with premium, scuff-resistant, low-odor cabinet-grade paints such as Sherwin-Williams Emerald Urethane and Benjamin Moore Advance, backed by a two-year warranty.",
  },
};

const pages = [
  {
    slug: "home",
    out: "index.html",
    path: "/",
    title: `Painters in Parrish, Bradenton & Sarasota, FL | Elite Pro`,
    description:
      "Interior & exterior painting, cabinet painting and wood staining in Parrish, Bradenton and Sarasota, FL. Locally owned. Free quotes: (941) 909-4995.",
    image: "/assets/images/home/kitchen.webp",
  },
  {
    slug: "interior-painting",
    out: "interior-painting/index.html",
    path: "/interior-painting",
    crumb: "Interior Painting",
    title: `Interior Painting Bradenton, Sarasota & Parrish | Elite Pro`,
    description:
      "Interior painters in Parrish, Bradenton and Sarasota, FL. Careful prep, patching, crisp lines and premium Sherwin-Williams paints. Free quotes.",
    image: "/assets/images/interior/gallery-008.webp",
  },
  {
    slug: "exterior-painting",
    out: "exterior-painting/index.html",
    path: "/exterior-painting",
    crumb: "Exterior Painting",
    title: `Exterior Painting Bradenton, Sarasota & Parrish | Elite Pro`,
    description:
      "Exterior house painting built for Florida weather in Parrish, Bradenton and Sarasota. Power washing, repairs and Sherwin-Williams paints. Free quotes.",
    image: "/assets/images/exterior/house.webp",
  },
  {
    slug: "wood-staining",
    out: "wood-staining/index.html",
    path: "/wood-staining",
    crumb: "Wood Staining",
    title: `Wood Staining Bradenton, Sarasota & Parrish | Elite Pro`,
    description:
      "Wood staining for decks, fences, stairs, cabinetry and trim in Parrish, Bradenton and Sarasota, FL. Custom stain matching, glass-like finish.",
    image: "/assets/images/wood/gallery-004.webp",
  },
  {
    slug: "cabinet-painting",
    out: "cabinet-painting/index.html",
    path: "/cabinet-painting",
    crumb: "Cabinet Painting",
    title: `Cabinet Painting Bradenton, Sarasota & Parrish | Elite Pro`,
    description:
      "Cabinet painting in Parrish, Bradenton and Sarasota, FL. Premium cabinet-grade paints and a two-year warranty, without the cost of replacement.",
    image: "/assets/images/portfolio/work-011.webp",
  },
  {
    slug: "portfolio",
    out: "portfolio/index.html",
    path: "/portfolio",
    crumb: "Portfolio",
    title: `Painting Portfolio | Elite Pro Painting & Repairs`,
    description:
      "Kitchens, cabinets, interiors, exteriors and wood staining projects by Elite Pro for homeowners in Parrish, Bradenton and Sarasota, Florida.",
    image: "/assets/images/portfolio/work-004.webp",
  },
  {
    slug: "about",
    out: "about/index.html",
    path: "/about",
    crumb: "About",
    title: `About Us | Elite Pro Painting & Repairs, Florida`,
    description:
      "Locally owned painting company led by owner Andrew Minyakov, serving Parrish, Bradenton and Sarasota, FL. Perfection is our specialty and promise.",
    image: "/assets/images/about/andrew-minyakov.webp",
  },
  {
    slug: "contact",
    out: "contact/index.html",
    path: "/contact",
    crumb: "Contact",
    title: `Free Painting Quote | Contact Elite Pro Painting`,
    description:
      "Get a free, no-obligation painting quote in Parrish, Bradenton or Sarasota, FL. Call (941) 909-4995. We typically reply within 24 hours.",
    image: "/assets/images/home/kitchen.webp",
  },
  {
    slug: "privacy-policy",
    out: "privacy-policy/index.html",
    path: "/privacy-policy",
    crumb: "Privacy Policy",
    title: `Privacy Policy | ${BRAND}`,
    description:
      "How Elite Pro Painting & Repairs collects, uses and protects the personal information you share through elite-propainting.com.",
    image: "/assets/images/home/kitchen.webp",
  },
];

/* ------------------------------------------------------------------ */
/* Structured data                                                     */
/* ------------------------------------------------------------------ */
const areaServed = CITIES.map((c) => ({
  "@type": "City",
  name: `${c.name}, FL`,
  containedInPlace: { "@type": "AdministrativeArea", name: `${c.county}, Florida` },
  sameAs: c.wiki,
}));

const business = {
  "@type": ["HousePainter", "LocalBusiness"],
  "@id": `${SITE}/#business`,
  name: BRAND,
  legalName: LEGAL_NAME,
  slogan: "Perfection is our specialty.",
  description:
    "Locally owned painting company serving Parrish, Bradenton and Sarasota, Florida with interior painting, exterior painting, cabinet painting and wood staining.",
  url: `${SITE}/`,
  logo: `${SITE}/assets/images/logo.webp`,
  image: [`${SITE}/assets/images/home/kitchen.webp`, `${SITE}/assets/images/exterior/house.webp`],
  telephone: PHONE,
  email: EMAIL,
  priceRange: "$$",
  founder: { "@type": "Person", name: "Andrew Minyakov", jobTitle: "Owner & Operator" },
  address: { "@type": "PostalAddress", addressLocality: "Bradenton", addressRegion: "FL", addressCountry: "US" },
  areaServed,
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      opens: "08:00",
      closes: "17:00",
    },
  ],
  sameAs: [FACEBOOK],
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Painting services",
    itemListElement: Object.entries(SERVICES).map(([slug, s]) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: s.name, url: `${SITE}/${slug}` },
    })),
  },
};

const website = {
  "@type": "WebSite",
  "@id": `${SITE}/#website`,
  url: `${SITE}/`,
  name: BRAND,
  publisher: { "@id": `${SITE}/#business` },
};

const HOME_FAQ = [
  [
    "What services do we offer?",
    "At Elite Pro, we provide professional painting services including interior and exterior painting, cabinet painting, and wood staining. Whether you're refreshing a single room, updating your home’s exterior, or giving your cabinets a modern look, our skilled team delivers high-quality results with precision and care.",
  ],
  [
    "What areas do we serve?",
    "Based in Florida, Elite Pro proudly serves the communities of Parrish, Bradenton, and Sarasota. Whether you're a homeowner or business in need of professional painting services, our team is committed to delivering exceptional quality and reliable service across the region.",
  ],
  [
    "What sets us apart from other options?",
    "We take pride in doing things the right way—with care, precision, and a genuine commitment to our craft. From the first walkthrough to the final coat, we focus on clear communication, reliable timelines, and results that truly speak for themselves. Perfection is our specialty.",
  ],
];

function schemaFor(page) {
  const graph = [business, website];
  const pageUrl = SITE + page.path;

  graph.push({
    "@type": "WebPage",
    "@id": `${pageUrl}#webpage`,
    url: pageUrl,
    name: page.title,
    description: page.description,
    isPartOf: { "@id": `${SITE}/#website` },
    about: { "@id": `${SITE}/#business` },
    primaryImageOfPage: SITE + page.image,
  });

  if (page.crumb) {
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
        { "@type": "ListItem", position: 2, name: page.crumb, item: pageUrl },
      ],
    });
  }

  const svc = SERVICES[page.slug];
  if (svc) {
    graph.push({
      "@type": "Service",
      "@id": `${pageUrl}#service`,
      name: `${svc.name} in ${AREA}`,
      serviceType: svc.serviceType,
      description: svc.description,
      url: pageUrl,
      image: SITE + page.image,
      provider: { "@id": `${SITE}/#business` },
      areaServed,
      offers: { "@type": "Offer", description: "Free, no-obligation quote", price: "0", priceCurrency: "USD" },
    });
  }

  if (page.slug === "home") {
    graph.push({
      "@type": "FAQPage",
      mainEntity: HOME_FAQ.map(([q, a]) => ({
        "@type": "Question",
        name: q,
        acceptedAnswer: { "@type": "Answer", text: a },
      })),
    });
  }

  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }, null, 2).replace(/</g, "\\u003c");
}

/* ------------------------------------------------------------------ */
/* Templating                                                          */
/* ------------------------------------------------------------------ */
const read = (p) => readFileSync(join(SRC, p), "utf8");

function includePartials(html, depth = 0) {
  if (depth > 5) throw new Error("Partial include depth exceeded");
  const next = html.replace(/\{\{>\s*([\w-]+)\s*\}\}/g, (_, name) => read(`partials/${name}.html`));
  return next === html ? html : includePartials(next, depth + 1);
}

const escapeAttr = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

const listImages = (folder, re) =>
  readdirSync(join(IMG, folder))
    .filter((f) => re.test(f))
    .sort();

// Service-page slideshow: slides sit side by side, the current one centred.
function gallery(folder, label) {
  const files = listImages(folder, /^gallery-\d+\.webp$/);
  const slides = files
    .map(
      (f, i) =>
        `        <li class="slide${i === 0 ? " is-current" : ""}"><button type="button" class="slide-btn" data-lightbox="${folder}" data-src="/assets/images/${folder}/${f}" aria-label="Enlarge photo ${i + 1} of ${files.length}"><img src="/assets/images/${folder}/${f}" alt="${label} project by Elite Pro, photo ${i + 1}" loading="${i < 2 ? "eager" : "lazy"}" decoding="async"></button></li>`
    )
    .join("\n");
  return `<div class="slideshow" data-slideshow aria-roledescription="carousel" aria-label="${label} project photos">
      <ul class="slideshow-track">
${slides}
      </ul>
      <button type="button" class="slideshow-arrow slideshow-arrow--prev" data-dir="-1" aria-label="Previous photo"><svg viewBox="0 0 44 18" aria-hidden="true"><path d="M9.9 17.1 1.4 9l8.5-8.1M1.4 9H43"/></svg></button>
      <button type="button" class="slideshow-arrow slideshow-arrow--next" data-dir="1" aria-label="Next photo"><svg viewBox="0 0 44 18" aria-hidden="true"><path d="m34.1.9 8.5 8.1-8.5 8.1M42.6 9H1"/></svg></button>
      <p class="slideshow-count" aria-live="polite"><span data-current>1</span> / ${files.length}</p>
    </div>`;
}

function portfolio() {
  const files = listImages("portfolio", /^work-\d+\.webp$/);
  return files
    .map((f, i) => {
      const sm = f.replace(".webp", "-sm.webp");
      return `      <li><button type="button" class="work" data-lightbox="portfolio" data-src="/assets/images/portfolio/${f}" aria-label="Enlarge project photo ${i + 1} of ${files.length}"><img src="/assets/images/portfolio/${sm}" alt="Painting project by Elite Pro in Southwest Florida, photo ${i + 1}" loading="${i < 6 ? "eager" : "lazy"}" decoding="async" width="700" height="525"></button></li>`;
    })
    .join("\n");
}

// Customer reviews, hand-picked in _src/data/reviews.json (copied from the
// Thumbtack and Angi profiles; no third-party widget).
function reviews() {
  const { summary, reviews: list } = JSON.parse(read("data/reviews.json"));
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const stars = (n) => `<span class="stars" role="img" aria-label="${n} out of 5 stars">${"★".repeat(n)}</span>`;
  const month = (iso) => new Date(iso + "T12:00:00Z").toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
  const sources = summary.sources
    .map((s) => {
      const inner = `<span class="review-src review-src--${s.name.toLowerCase()}" aria-hidden="true">${s.name[0]}</span><span><strong>${s.name}</strong> ${s.rating.toFixed(1)} · ${s.count} reviews</span>`;
      return s.url
        ? `<a class="rating-source" href="${esc(s.url)}" target="_blank" rel="noopener">${inner}</a>`
        : `<span class="rating-source">${inner}</span>`;
    })
    .join("\n            ");
  const cards = list
    .map(
      (r) => `          <li class="review-card">
            ${stars(r.rating)}
            <blockquote class="review-text"><p>${esc(r.text)}</p></blockquote>
            <button type="button" class="review-more" aria-expanded="false" hidden>Read more</button>
            <footer class="review-author">
              <span class="review-avatar" aria-hidden="true">${esc(r.name[0])}</span>
              <span><strong>${esc(r.name)}</strong><small>${month(r.date)}</small></span>
              <span class="review-src review-src--${r.source}" title="Review on ${r.source === "angi" ? "Angi" : "Thumbtack"}">${r.source === "angi" ? "A" : "T"}</span>
            </footer>
          </li>`
    )
    .join("\n");
  return `<div class="reviews-head">
          <div class="reviews-title reveal">
            <p class="eyebrow eyebrow--light">Reviews</p>
            <h2>What our customers say</h2>
          </div>
          <div class="rating-summary reveal">
            <p class="rating-score">${summary.rating.toFixed(1)}</p>
            <div>
              ${stars(5)}
              <p class="rating-count">Based on ${summary.count} reviews</p>
            </div>
          </div>
          <div class="rating-sources reveal">
            ${sources}
          </div>
        </div>
        <div class="reviews-carousel" data-carousel>
          <ul class="review-track" tabindex="0" aria-label="Customer reviews">
${cards}
          </ul>
          <div class="review-nav">
            <button type="button" class="review-arrow" data-dir="-1" aria-label="Previous reviews"><svg viewBox="0 0 44 18" aria-hidden="true"><path d="M9.9 17.1 1.4 9l8.5-8.1M1.4 9H43"/></svg></button>
            <button type="button" class="review-arrow" data-dir="1" aria-label="More reviews"><svg viewBox="0 0 44 18" aria-hidden="true"><path d="m34.1.9 8.5 8.1-8.5 8.1M42.6 9H1"/></svg></button>
          </div>
        </div>`;
}

function render(page, body) {
  let html = read("layout.html").replace("{{content}}", body);
  html = includePartials(html);
  html = html
    .replace(/\{\{gallery:(\w+):([^}]+)\}\}/g, (_, folder, label) => gallery(folder, label))
    .replace("{{portfolio}}", portfolio)
    .replace("{{reviews}}", reviews)
    .replace("{{schema}}", () => schemaFor(page))
    .replaceAll("{{title}}", escapeAttr(page.title))
    .replaceAll("{{description}}", escapeAttr(page.description))
    .replaceAll("{{canonical}}", SITE + page.path)
    .replaceAll("{{og_image}}", SITE + page.image)
    .replaceAll("{{slug}}", page.slug)
    .replaceAll("{{robots}}", page.noindex ? "noindex, follow" : "index, follow, max-image-preview:large")
    .replaceAll("{{year}}", String(new Date().getFullYear()));

  // On a service page, the "other services" cards leave out the page itself
  html = html.replace(new RegExp(`\\s*<li class="service-card reveal" data-card="${page.slug}">[\\s\\S]*?</li>`), "");

  // Mark the current page in the desktop and mobile navs
  html = html.replaceAll(`data-nav="${page.slug}"`, `data-nav="${page.slug}" class="is-active" aria-current="page"`);
  // ...and the Services folder when one of its pages is open
  if (SERVICES[page.slug]) html = html.replace('class="nav-item nav-folder"', 'class="nav-item nav-folder has-active"');

  const leftover = html.match(/\{\{[^}]*\}\}/);
  if (leftover) throw new Error(`Unreplaced token ${leftover[0]} in ${page.slug}`);
  return html;
}

/* ------------------------------------------------------------------ */
/* Build                                                               */
/* ------------------------------------------------------------------ */
// Empty dist/ rather than deleting it, so a local server running inside it keeps working
mkdirSync(OUT, { recursive: true });
for (const entry of readdirSync(OUT)) rmSync(join(OUT, entry), { recursive: true, force: true });
cpSync(join(DIR, "assets"), join(OUT, "assets"), { recursive: true });

for (const page of pages) {
  const outPath = join(OUT, page.out);
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, render(page, read(`pages/${page.slug}.html`)));
  console.log(`built dist/${page.out}`);
}

writeFileSync(
  join(OUT, "404.html"),
  render(
    {
      slug: "not-found",
      path: "/404",
      title: `Page Not Found | ${BRAND}`,
      description: "This page could not be found.",
      image: "/assets/images/home/kitchen.webp",
      noindex: true,
    },
    read("pages/404.html")
  )
);

const today = new Date().toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages
  .map((p) => `  <url><loc>${SITE}${p.path}</loc><lastmod>${today}</lastmod><priority>${p.slug === "home" ? "1.0" : SERVICES[p.slug] ? "0.9" : "0.6"}</priority></url>`)
  .join("\n")}
</urlset>
`;
writeFileSync(join(OUT, "sitemap.xml"), sitemap);
writeFileSync(join(OUT, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log("built dist/404.html, dist/sitemap.xml, dist/robots.txt, copied assets/");
