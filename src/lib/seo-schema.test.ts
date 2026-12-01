import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { visibleTools } from "./tools-data.ts";
import { CONTACT_EMAIL, breadcrumbJsonLd, faqPageJsonLd, siteFaqItems, siteJsonLd, toolPageJsonLd } from "./site-meta.ts";

test("website schema does not advertise a search URL", () => {
  const schema = siteJsonLd("en");
  assert.equal(schema["@context"], "https://schema.org");
  const website = schema["@graph"].find((node) => node["@type"] === "WebSite");
  const organization = schema["@graph"].find((node) => node["@type"] === "Organization");
  assert.ok(website);
  assert.ok(organization);
  assert.equal(website.url, "https://toolbox-hub.io/");
  assert.equal(website["@id"], "https://toolbox-hub.io/#website");
  assert.equal(website.inLanguage, "en");
  assert.equal(website.publisher["@id"], organization["@id"]);
  assert.equal(organization.email, CONTACT_EMAIL);
  assert.equal(organization.contactPoint.email, CONTACT_EMAIL);
  assert.equal(organization.contactPoint.url, "https://toolbox-hub.io/contact/");
  assert.equal(organization.contactPoint.availableLanguage, "en");
  assert.equal("sameAs" in organization, false);
  assert.equal("logo" in organization, false);
  assert.equal("potentialAction" in website, false);
  const marked = JSON.stringify(schema);
  assert.equal(marked.includes("SearchAction"), false);
  assert.equal(marked.includes("search_term_string"), false);
  assert.equal(marked.includes("aggregateRating"), false);
  assert.equal(marked.includes("reviewCount"), false);
  assert.equal(marked.includes("ratingValue"), false);
});

test("tool schema is a free English web app without ratings", () => {
  const page = toolPageJsonLd({
    slug: "prime-checker",
    title: "Prime Number Checker",
    category: "Math",
    intro: "Prime or not, with a divisor when it is not.",
    howTo: [{ step: "Enter a number", detail: "Type a whole number of 2 or more." }],
    faq: [{ q: "Which numbers does it accept?", a: "A whole number of 2 or more." }],
  });
  const app = page["@graph"].find((node) => node["@type"] === "WebApplication");
  const howto = page["@graph"].find((node) => node["@type"] === "HowTo");
  assert.ok(app);
  assert.ok(howto);
  assert.equal(app.url, "https://toolbox-hub.io/tools/prime-checker/");
  assert.equal(app.isAccessibleForFree, true);
  assert.equal(app.inLanguage, "en");
  assert.equal(app.applicationSubCategory, "Math");
  assert.equal(app.offers.price, "0");
  assert.equal(app.offers.priceCurrency, "USD");
  assert.equal(app.offers.availability, "https://schema.org/InStock");
  assert.equal(app.publisher["@id"], "https://toolbox-hub.io/#organization");
  assert.equal("totalTime" in howto, false);
  const marked = JSON.stringify(page);
  assert.equal(marked.includes("aggregateRating"), false);
  assert.equal(marked.includes("reviewCount"), false);
  assert.equal(marked.includes("ratingValue"), false);
  assert.equal(marked.includes("SearchAction"), false);
  assert.equal(marked.includes("vercel.app"), false);
});

test("homepage FAQ describes the English-only site", () => {
  const language = siteFaqItems().find((item) => item.q === "Which language version of the site is maintained?");
  assert.ok(language);
  assert.match(language.a, /English only/);
  assert.match(language.a, /no language switcher/);
  assert.match(language.a, /static redirects/);
  assert.doesNotMatch(language.a, /machine-assisted/);
  assert.doesNotMatch(language.a, /other languages/i);
  const about = readFileSync(new URL("../app/(public)/about/page.tsx", import.meta.url), "utf8");
  const contact = readFileSync(new URL("../app/(public)/contact/page.tsx", import.meta.url), "utf8");
  assert.match(about, /English only/);
  assert.match(about, /static redirects/);
  assert.doesNotMatch(about, /machine-assisted/);
  assert.match(about, /mailto:\$\{CONTACT_EMAIL\}/);
  assert.ok(contact.includes(`mailto:${CONTACT_EMAIL}`));
});

test("site FAQ uses Question and acceptedAnswer", () => {
  const items = siteFaqItems();
  assert.equal(items.length, 6);
  const page = faqPageJsonLd(items);
  assert.equal(page["@type"], "FAQPage");
  for (const entity of page.mainEntity) {
    assert.equal(entity["@type"], "Question");
    assert.equal(typeof entity.name, "string");
    assert.ok(entity.name.length > 0);
    assert.equal(entity.acceptedAnswer["@type"], "Answer");
    assert.equal(entity.acceptedAnswer.text.length > 0, true);
    assert.equal("question" in entity, false);
    assert.equal("answer" in entity, false);
  }
  const visible = items.map((item) => `${item.q} ${item.a}`).join("\n");
  const marked = page.mainEntity.map((entity) => `${entity.name} ${entity.acceptedAnswer.text}`).join("\n");
  assert.equal(marked, visible);
});

test("breadcrumb items all have a name and a URL", () => {
  const list = breadcrumbJsonLd([
    { name: "Home", url: "https://toolbox-hub.io/" },
    { name: "All Tools", url: "https://toolbox-hub.io/tools/" },
  ]);
  assert.equal(list.itemListElement.length, 2);
  for (const [index, item] of list.itemListElement.entries()) {
    assert.equal(item.position, index + 1);
    assert.ok(item.name);
    assert.equal(item.item.name, item.name);
    assert.equal(item.item.url, item.item["@id"]);
    assert.match(item.item.url, /^https:\/\/toolbox-hub\.io\/.*/);
  }
});

test("every public English tool can be listed, and merge is not its own URL", () => {
  const slugs = visibleTools.map((tool) => tool.slug);
  assert.ok(slugs.includes("compress-pdf"));
  assert.ok(slugs.includes("pdf-toolkit"));
  assert.equal(slugs.includes("merge-pdf"), false);
  assert.equal(slugs.includes("json-formatter"), false);
  assert.equal(new Set(slugs).size, slugs.length);
});
