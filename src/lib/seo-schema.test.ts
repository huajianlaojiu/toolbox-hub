import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { FREE_FILE_BATCH, FREE_FRAME_BATCH, PRO_FILE_BATCH, PRO_FRAME_BATCH, purchaseAvailable } from "./billing.ts";
import { categoryListingItems } from "./category-listings.ts";
import { localePathIndexable } from "./locale-index.ts";
import { DIRECTORY_POST_SLUGS, postPageIndexable } from "./post-index.ts";
import { isIndexableFileTool } from "./tool-index.ts";
import { LLMS_HIGHLIGHT_SLUGS } from "./llms-txt.ts";
import { posts } from "./posts.ts";
import { getToolContent } from "./tool-content.ts";
import { tools, visibleTools } from "./tools-data.ts";
import {
  CONTACT_EMAIL,
  breadcrumbJsonLd,
  collectionPageJsonLd,
  faqPageJsonLd,
  homeEntityFacts,
  informationalPageJsonLd,
  siteFactRows,
  siteFaqItems,
  siteJsonLd,
  clipSentences,
  toolPageJsonLd,
} from "./site-meta.ts";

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
  assert.equal(howto.url, "https://toolbox-hub.io/tools/prime-checker/");
  assert.equal(howto.inLanguage, "en");
  const faq = page["@graph"].find((node) => node["@type"] === "FAQPage");
  assert.ok(faq);
  assert.equal(faq.url, howto.url);
  assert.equal(faq.inLanguage, "en");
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
  assert.doesNotMatch(language.a, /static redirects/);
  assert.doesNotMatch(language.a, /\/zh\//);
  assert.doesNotMatch(language.a, /machine-assisted/);
  assert.doesNotMatch(language.a, /other languages/i);
  const about = readFileSync(new URL("../app/(public)/about/page.tsx", import.meta.url), "utf8");
  const contact = readFileSync(new URL("../app/(public)/contact/page.tsx", import.meta.url), "utf8");
  assert.match(about, /English only/);
  assert.doesNotMatch(about, /static redirects/);
  assert.doesNotMatch(about, /Purchase is not available yet/);
  assert.doesNotMatch(about, /ad slots are empty/i);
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

test("entity pages name Toolbox Hub without ratings or a search action", () => {
  const facts = homeEntityFacts();
  assert.match(facts, /English only/);
  assert.match(facts, /front door/);
  assert.match(facts, /More tools/);
  assert.match(facts, /lamejs/);
  assert.doesNotMatch(facts, /\$\d/);
  assert.doesNotMatch(facts, /\d+ free browser tools/);
  assert.match(facts, new RegExp(CONTACT_EMAIL.replace(/\./g, "\\.")));
  assert.doesNotMatch(facts, /Purchase is not available yet/);
  assert.doesNotMatch(facts, /ad slots are empty/i);
  assert.doesNotMatch(facts, /static redirects/);
  assert.doesNotMatch(facts, /aggregateRating|sameAs|SearchAction/);
  const rows = siteFactRows();
  assert.equal(rows.find((row) => row.term === "Contact")?.detail, CONTACT_EMAIL);
  assert.equal(rows.find((row) => row.term === "Site")?.detail, "https://toolbox-hub.io/");

  const about = informationalPageJsonLd({
    path: "/about/",
    name: "About Toolbox Hub",
    description: facts,
    type: "AboutPage",
  });
  assert.equal(about["@type"], "AboutPage");
  assert.equal(about.url, "https://toolbox-hub.io/about/");
  assert.equal(about.inLanguage, "en");
  assert.equal(about.mainEntity["@id"], "https://toolbox-hub.io/#organization");
  assert.equal("sameAs" in about, false);

  const contact = informationalPageJsonLd({
    path: "/contact/",
    name: "Contact Toolbox Hub",
    description: `Write to ${CONTACT_EMAIL}.`,
    type: "ContactPage",
  });
  assert.equal(contact["@type"], "ContactPage");
  assert.equal(contact.mainEntity.email, CONTACT_EMAIL);
  assert.equal(contact.mainEntity.availableLanguage, "en");

  const home = informationalPageJsonLd({
    path: "/",
    name: "Toolbox Hub",
    description: "Toolbox Hub is a free English-language workshop.",
    type: "WebPage",
    significantLink: ["https://toolbox-hub.io/pdf/", "https://toolbox-hub.io/images/", "https://toolbox-hub.io/video/"],
  });
  assert.equal(home.url, "https://toolbox-hub.io/");
  assert.deepEqual(home.significantLink, [
    "https://toolbox-hub.io/pdf/",
    "https://toolbox-hub.io/images/",
    "https://toolbox-hub.io/video/",
  ]);
  assert.equal("potentialAction" in home, false);
});

test("front-door lists cite real pages and keep merge on the toolkit", () => {
  const pdf = categoryListingItems("pdf");
  assert.ok(pdf.some((item) => item.url === "https://toolbox-hub.io/tools/merge-pdf/"));
  assert.equal(pdf.some((item) => item.url.includes("/tools/merge-pdf")), true);
  const page = collectionPageJsonLd({
    path: "/pdf/",
    name: "PDF tools",
    description: "Toolbox Hub's PDF tools are this English page.",
    items: pdf,
  });
  assert.equal(page.mainEntity.numberOfItems, pdf.length);
  assert.equal(page.inLanguage, "en");
  assert.equal(page.isPartOf["@id"], "https://toolbox-hub.io/#website");
  assert.equal(page.mainEntity.itemListElement[0].name, pdf[0].name);
  assert.equal(page.mainEntity.itemListElement[0].item.url, pdf[0].url);
  assert.equal(page.mainEntity.itemListElement[0].item.name, pdf[0].name);
  for (const category of ["images", "video"] as const) {
    for (const item of categoryListingItems(category)) {
      assert.match(item.url, /^https:\/\/toolbox-hub\.io\/tools\/[^/]+\/$/);
      const slug = item.url.split("/").filter(Boolean).at(-1);
      assert.ok(visibleTools.some((tool) => tool.slug === slug), item.url);
    }
  }
});

test("high-interest answers match the tools", () => {
  const answer = (slug: string, question: RegExp) => {
    const item = getToolContent(slug).faq.find((entry) => question.test(entry.q));
    assert.ok(item, `${slug} ${question}`);
    return item.a;
  };
  assert.match(answer("prime-checker", /Is 2 a prime number/), /2 is prime/);
  assert.match(answer("prime-checker", /decimal/), /9\.8 is checked as 9/);
  assert.match(answer("word-counter", /calculate the number of words/), /split on runs of whitespace/);
  assert.match(answer("dice-roller", /single die/), /1 to 20/);
  assert.match(answer("dice-roller", /single die/), /d20/);
  assert.match(answer("video-merger", /uploaded/), /not sent to a Toolbox Hub server/);
  assert.match(answer("video-trimmer", /How short/), /tenth of a second/);
  assert.match(answer("area-converter", /Which units/), /Square Centimeters/);
  assert.match(getToolContent("area-converter").intro, /square centimetres/);
  const audio = JSON.stringify(getToolContent("audio-converter"));
  assert.equal(audio.includes("WebAssembly"), false);
  assert.match(audio, /lamejs/);
  assert.match(audio, /unpkg/);
  assert.match(getToolContent("teleprompter").intro, /\.txt, \.srt, or \.vtt/);
  assert.ok(getToolContent("prime-checker").howTo.length > 0);
  assert.match(getToolContent("prime-checker").intro, /97 IS prime!/);
  assert.match(answer("prime-checker", /1,000 or 1e6/), /97abc is checked as 97/);
  assert.match(getToolContent("dice-roller").intro, /Math\.floor\(Math\.random\(\) \* sides\) \+ 1/);
  assert.match(getToolContent("dice-roller").intro, /2 to 12/);
  assert.match(getToolContent("area-converter").intro, /10\.763915/);
  assert.match(getToolContent("area-converter").intro, /43560\.057264/);
  assert.match(answer("area-converter", /144 square inches/), /143\.999938/);
  assert.match(getToolContent("video-merger").intro, /merged\.mp4/);
  assert.match(getToolContent("video-merger").intro, /veryfast/);
  assert.match(getToolContent("video-trimmer").intro, /Clip length: 5\.5s/);
  assert.match(getToolContent("audio-converter").intro, /lamejs@1\.2\.1/);
  assert.match(getToolContent("audio-converter").intro, /192 kbps/);
  assert.match(getToolContent("teleprompter").intro, /pixels per second/);
  const word = getToolContent("word-counter");
  assert.match(word.intro, /text\.trim\(\)\.split\(\/\\s\+\/\)\.length/);
  const volume = getToolContent("volume-converter");
  assert.match(volume.intro, /3\.78541/);
  assert.match(volume.intro, /4\.54609/);
  assert.match(volume.intro, /4\.226757/);
  assert.match(volume.intro, /0\.264172/);
  assert.doesNotMatch(JSON.stringify(volume), /3\.785 litres/);
  assert.doesNotMatch(JSON.stringify(volume), /About 4\.23/);
  const speed = getToolContent("speed-converter").faq.find((entry) => /knot/.test(entry.q));
  assert.match(speed?.a ?? "", /1\.851998/);
  assert.match(getToolContent("length-converter").faq.find((entry) => /feet are in a metre/.test(entry.q))?.a ?? "", /3\.28084/);
  assert.match(getToolContent("weight-converter").faq.find((entry) => /stone/.test(entry.q))?.a ?? "", /14\.000004/);
  assert.doesNotMatch(getToolContent("video-converter").faq.map((entry) => entry.a).join(" "), /multiple audio tracks/);
  const schema = toolPageJsonLd({
    slug: "prime-checker",
    title: "Prime Number Checker",
    category: "Math",
    intro: getToolContent("prime-checker").intro,
    howTo: getToolContent("prime-checker").howTo,
    faq: getToolContent("prime-checker").faq,
  });
  const described = schema["@graph"].find((node) => node["@type"] === "WebApplication");
  const steps = schema["@graph"].find((node) => node["@type"] === "HowTo");
  assert.match(String(described?.description), /[.!]$/);
  assert.ok(String(described?.description).length <= 300);
  assert.match(String(described?.description), /smallest divisor/);
  assert.match(String(steps?.description), /[.!]$/);
  assert.ok(String(steps?.description).length <= 200);
  assert.doesNotMatch(String(described?.description), /\s$/);
});

test("loan, tip, discount, and morse copy match the tools", () => {
  const loan = getToolContent("loan-calculator");
  const loanText = JSON.stringify(loan);
  assert.match(loan.intro, /one line: amount, annual rate, and years/);
  assert.match(loan.intro, /principal \* r \* \(1 \+ r\)\^n \/ \(\(1 \+ r\)\^n - 1\)/);
  assert.match(loan.intro, /principal \/ n/);
  assert.match(loan.intro, /Monthly: \$1199\.10/);
  assert.match(loan.intro, /Monthly: \$1000\.00/);
  assert.doesNotMatch(loan.howTo.map((step) => step.step).join(" "), /Enter the amount borrowed/);
  assert.match(loanText, /does not compute an APR/);
  assert.match(loanText, /200,000, 5, 30 is parsed as amount 200, rate 0, and 5 years/);
  assert.doesNotMatch(loanText, /disproportionate effect/);
  assert.doesNotMatch(loanText, /after fees/);
  assert.doesNotMatch(loanText, /refinance offer/);

  const tip = getToolContent("tip-calculator");
  const tipText = JSON.stringify(tip);
  assert.match(tip.intro, /bill times the percent divided by 100/);
  assert.match(tip.intro, /\$7\.50/);
  assert.match(tip.intro, /\$57\.50/);
  assert.match(tip.intro, /\$28\.75/);
  assert.match(tip.intro, /\$58\.00/);
  assert.match(tip.intro, /\$29\.00/);
  assert.match(tip.intro, /tip line stays \$7\.50/);
  assert.match(tipText, /no tax field/i);
  assert.match(tipText, /equal shares/);
  assert.doesNotMatch(tipText, /ordered more/);

  const discount = getToolContent("discount-calculator");
  const discountText = JSON.stringify(discount);
  assert.match(discount.intro, /You save: \$40\.00/);
  assert.match(discount.intro, /Final price: \$160\.00/);
  assert.match(discountText, /0\.8 times 0\.9 is 0\.72/);
  assert.match(discountText, /80 \/ 0\.8/);
  assert.match(discountText, /does not have a reverse mode/);
  assert.match(discountText, /fixed amount/);
  assert.doesNotMatch(discountText, /20 pounds/);
  assert.doesNotMatch(discountText, /buy two|BOGO/i);

  const morse = getToolContent("morse-code");
  const morseText = JSON.stringify(morse);
  assert.match(morse.intro, /letters a to z and digits 0 to 9/);
  assert.ok(morse.intro.split(/(?<=[.!?])\s/)[0].length <= 200);
  assert.match(morseText, /\[\?\]/);
  assert.match(morseText, /\.\.\. --- \.\.\./);
  assert.match(morseText, /does not map punctuation/);
  assert.doesNotMatch(morseText, /punctuation marks/);
  assert.doesNotMatch(morseText, /handful of punctuation/);

  for (const slug of ["loan-calculator", "tip-calculator", "discount-calculator", "morse-code"]) {
    const content = getToolContent(slug);
    for (const limit of [200, 300]) {
      const clipped = clipSentences(content.intro, limit);
      assert.match(clipped, /[.!?]$/, `${slug} ${limit}`);
      assert.ok(clipped.length <= limit, `${slug} ${limit} ${clipped.length}`);
    }
    const schema = toolPageJsonLd({
      slug,
      title: slug,
      category: "Utility",
      intro: content.intro,
      howTo: content.howTo,
      faq: content.faq,
    });
    const marked = JSON.stringify(schema);
    assert.equal(marked.includes("aggregateRating"), false, slug);
    assert.equal(marked.includes("SearchAction"), false, slug);
    assert.equal(marked.includes("sameAs"), false, slug);
    const steps = schema["@graph"].find((node) => node["@type"] === "HowTo");
    assert.equal(steps.step.length, content.howTo.length, slug);
    assert.equal(steps.step[0].name, content.howTo[0].step, slug);
  }
});

test("English pages stay indexable and the sitemap lists them", () => {
  assert.equal(localePathIndexable("en", "/"), true);
  assert.equal(localePathIndexable("en", "/tools/prime-checker/"), true);
  assert.equal(localePathIndexable("zh", "/tools/prime-checker/"), false);
  assert.equal(localePathIndexable("pl", "/pdf/"), false);
  const xml = readFileSync(new URL("../../public/sitemap.xml", import.meta.url), "utf8");
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  for (const path of ["/", "/about/", "/contact/", "/pdf/", "/images/", "/video/", "/blog/", "/privacy/", "/terms/", "/disclaimer/"]) {
    assert.ok(locs.includes(`https://toolbox-hub.io${path}`), path);
  }
  assert.equal(locs.includes("https://toolbox-hub.io/pricing/"), false);
  assert.equal(locs.includes("https://toolbox-hub.io/tools/"), false);
  for (const tool of visibleTools) {
    const listed = locs.includes(`https://toolbox-hub.io/tools/${tool.slug}/`);
    assert.equal(listed, isIndexableFileTool(tool.slug), tool.slug);
  }
  for (const tool of tools.filter((entry) => entry.redirect)) {
    assert.equal(locs.includes(`https://toolbox-hub.io/tools/${tool.slug}/`), false, tool.slug);
  }
  for (const post of posts) {
    const listed = locs.includes(`https://toolbox-hub.io/blog/${post.slug}/`);
    assert.equal(listed, postPageIndexable("en", post.slug), post.slug);
  }
  for (const slug of DIRECTORY_POST_SLUGS) {
    assert.equal(locs.includes(`https://toolbox-hub.io/blog/${slug}/`), false, slug);
  }
  assert.equal(locs.length, 62);
  // Existing URLs keep their published lastmod; only the 4 new conversion tools are dated 2026-12-24.
  const lastmods = [...xml.matchAll(/<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)];
  const newTools = new Set([
    "https://toolbox-hub.io/tools/pdf-to-word/",
    "https://toolbox-hub.io/tools/pdf-to-powerpoint/",
    "https://toolbox-hub.io/tools/word-to-pdf/",
    "https://toolbox-hub.io/tools/powerpoint-to-pdf/",
  ]);
  assert.equal(lastmods.length, 62);
  for (const [, loc, lastmod] of lastmods) {
    assert.equal(lastmod, newTools.has(loc) ? "2026-12-24" : "2026-12-13", loc);
  }
  assert.ok(locs.includes("https://toolbox-hub.io/tools/pdf-to-word/"));
  assert.ok(locs.includes("https://toolbox-hub.io/tools/pdf-to-powerpoint/"));
  assert.ok(locs.includes("https://toolbox-hub.io/tools/word-to-pdf/"));
  assert.ok(locs.includes("https://toolbox-hub.io/tools/powerpoint-to-pdf/"));
  assert.equal(xml.includes("/zh/"), false);
  assert.equal(xml.includes('hreflang="zh"'), false);
  assert.equal(xml.includes("/tools/merge-pdf/"), true);
  const head = readFileSync(new URL("../components/document.tsx", import.meta.url), "utf8");
  assert.match(head, /rel="describedby" href=\{`\$\{SITE_URL\}\/llms\.txt`\}/);
  const footer = readFileSync(new URL("../components/footer.tsx", import.meta.url), "utf8");
  assert.match(footer, /href="\/llms\.txt"/);
});

test("citation copy matches the password, unicode, and converter tools", () => {
  const strength = getToolContent("password-strength");
  const score = strength.faq.find((entry) => /score calculated/.test(entry.q));
  assert.match(score?.a ?? "", /score of 6 and a score of 7 both display Excellent/);
  assert.match(score?.a ?? "", /seven labels for the eight scores 0 through 7/);
  assert.doesNotMatch(score?.a ?? "", /Seven points is Excellent/);
  assert.match(strength.howTo.map((step) => step.detail).join(" "), /score of 6 and a score of 7 are both labelled Excellent/);

  const time = visibleTools.find((tool) => tool.slug === "time-converter");
  assert.match(time?.description ?? "", /milliseconds and microseconds/);
  assert.match(time?.description ?? "", /A month is 30 days and a year is 365 days/);
  assert.doesNotMatch(time?.description ?? "", /plus milliseconds\./);

  const factorialHint = readFileSync(new URL("../components/tools/factorial-calculator.tsx", import.meta.url), "utf8");
  assert.match(factorialHint, /refused by this page/);
  assert.doesNotMatch(factorialHint, /representable range/);

  const unicode = getToolContent("unicode-converter");
  const unicodeText = JSON.stringify(unicode);
  assert.match(unicode.intro, /cafe does not make that round trip/);
  assert.match(unicode.faq[0].a, /output stays cafe/);
  assert.match(unicode.faq[0].a, /dead beef/);
  assert.doesNotMatch(unicodeText, /round trip is lossless/);
  assert.doesNotMatch(unicodeText, /Anything else is encoded/);

  const generator = getToolContent("password-generator");
  const generatorText = JSON.stringify(generator);
  assert.match(generator.howTo[2].detail, /labelled New/);
  assert.match(generator.howTo[0].detail, /Symbols are off/);
  assert.match(generator.howTo[1].detail, /8 to 64/);
  assert.doesNotMatch(generatorText, /Click Generate/);
  assert.doesNotMatch(generator.useCases.join(" "), /passphrase you can actually remember/);

  const parsed = getToolContent("url-parser").faq.find((entry) => /reject/.test(entry.q));
  assert.match(parsed?.a ?? "", /mailto:/);
  assert.match(parsed?.a ?? "", /not the only ones/);
  assert.doesNotMatch(parsed?.a ?? "", /Parsing needs http/);

  const fraction = getToolContent("decimal-fraction").faq.find((entry) => /negative/.test(entry.q));
  assert.match(fraction?.a ?? "", /-0\.5 ≈ 1\/2/);
  assert.match(fraction?.a ?? "", /unsigned/);
  assert.match(fraction?.a ?? "", /-2 = -2\/1/);

  assert.ok(LLMS_HIGHLIGHT_SLUGS.length >= 6);
  for (const slug of LLMS_HIGHLIGHT_SLUGS) {
    assert.equal(isIndexableFileTool(slug), true, slug);
  }

  const article = posts.find((post) => post.slug === "password-strength-meters-measure-the-wrong-thing");
  const articleText = JSON.stringify(article);
  assert.match(articleText, /score of 6 and a score of 7 both display Excellent/);
  assert.match(articleText, /spaces match the symbol check/);
  assert.match(articleText, /P@ssw0rdP@ssw0rd/);
  assert.doesNotMatch(articleText, /satisfies seven formatting checks/);
  assert.doesNotMatch(articleText, /passing all seven checks/);
  assert.doesNotMatch(articleText, /no uppercase, no digits, no symbols/);
});

test("citation copy matches title case, YouTube links, and date gaps", () => {
  const title = (input: string) =>
    input.replace(/\w\S*/g, (word) => word.charAt(0).toUpperCase() + word.substr(1).toLowerCase());
  assert.equal(title("éléphant"), "éLéphant");
  assert.equal(title("Álvaro"), "ÁLvaro");
  assert.equal("éléphant".toUpperCase(), "ÉLÉPHANT");

  const cases = getToolContent("text-case-converter");
  const accents = cases.faq.find((entry) => /accents/.test(entry.q));
  assert.match(accents?.a ?? "", /éLéphant/);
  assert.match(accents?.a ?? "", /ÁLvaro/);
  assert.match(accents?.a ?? "", /ÉLÉPHANT/);
  assert.doesNotMatch(accents?.a ?? "", /Latin letters with diacritics are handled by the browser/);
  assert.match(cases.faq.find((entry) => /iPhone/.test(entry.q))?.q ?? "", /come out as Iphone/);
  assert.match(cases.faq.find((entry) => /Title Case rule/.test(entry.q))?.a ?? "", /neither AP nor Chicago/);
  const caseCatalog = visibleTools.find((tool) => tool.slug === "text-case-converter");
  assert.match(caseCatalog?.description ?? "", /UPPERCASE, lowercase, and Title Case in one pass/);

  const youtube = getToolContent("youtube-thumbnail");
  const youtubeText = JSON.stringify(youtube);
  const urlFaq = youtube.faq.find((entry) => /whole URL/.test(entry.q));
  assert.match(urlFaq?.a ?? "", /watch\?v=/);
  assert.match(urlFaq?.a ?? "", /youtu\.be/);
  assert.match(urlFaq?.a ?? "", /embed/);
  assert.match(urlFaq?.a ?? "", /Shorts, Live, and a bare eleven-character video ID are not read/);
  assert.doesNotMatch(youtubeText, /pattern of a YouTube link/);
  assert.match(youtube.intro, /does not download the video or the audio/);
  const youtubeHint = readFileSync(new URL("../components/tools/youtube-thumbnail.tsx", import.meta.url), "utf8");
  assert.match(youtubeHint, /Shorts, Live, and a bare video ID are not read/);
  assert.doesNotMatch(youtubeHint, /Paste any YouTube link/);
  const extractor = /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/;
  assert.match("https://www.youtube.com/watch?v=dQw4w9WgXcQ", extractor);
  assert.match("https://youtu.be/dQw4w9WgXcQ", extractor);
  assert.match("https://www.youtube.com/embed/dQw4w9WgXcQ", extractor);
  assert.doesNotMatch("https://www.youtube.com/shorts/dQw4w9WgXcQ", extractor);
  assert.doesNotMatch("dQw4w9WgXcQ", extractor);
  const youtubeCatalog = visibleTools.find((tool) => tool.slug === "youtube-thumbnail");
  assert.match(youtubeCatalog?.description ?? "", /does not download the video/);

  const dates = getToolContent("date-difference");
  const dateText = JSON.stringify(dates);
  assert.match(dates.howTo[2].detail, /Leave it off for hotel nights/);
  assert.match(dates.howTo[2].detail, /night count, not nights plus one/);
  assert.match(dateText, /inclusive box left off/);
  assert.match(dateText, /already the night count/);
  assert.doesNotMatch(dateText, /what you want for hotel nights/);
  assert.doesNotMatch(dateText, /Counting inclusive nights/);
  assert.doesNotMatch(dateText, /such as for a stay/);
  assert.match(dates.faq.find((entry) => /include the end date/.test(entry.q))?.a ?? "", /one day, not two/);
  const dateCatalog = visibleTools.find((tool) => tool.slug === "date-difference");
  assert.match(dateCatalog?.description ?? "", /Days, weeks, and weekdays between two dates/);

  for (const slug of ["text-case-converter", "youtube-thumbnail", "date-difference"]) {
    const content = getToolContent(slug);
    const schema = toolPageJsonLd({
      slug,
      title: slug,
      category: "Utility",
      intro: content.intro,
      howTo: content.howTo,
      faq: content.faq,
    });
    const marked = JSON.stringify(schema);
    assert.equal(marked.includes("Latin letters with diacritics are handled"), false, slug);
    assert.equal(marked.includes("Paste any YouTube link"), false, slug);
    assert.equal(marked.includes("what you want for hotel nights"), false, slug);
    if (slug === "text-case-converter") assert.match(marked, /éLéphant/);
    if (slug === "youtube-thumbnail") assert.match(marked, /bare eleven-character video ID are not read/);
    if (slug === "date-difference") assert.match(marked, /not nights plus one/);
  }

  assert.equal(LLMS_HIGHLIGHT_SLUGS.includes("text-case-converter" as never), false);
  assert.equal(LLMS_HIGHLIGHT_SLUGS.includes("youtube-thumbnail" as never), false);
  assert.equal(LLMS_HIGHLIGHT_SLUGS.includes("date-difference" as never), false);
});

test("citation copy matches frame batches, archive batches, and uuid limits", () => {
  assert.equal(purchaseAvailable(), false);
  assert.equal(FREE_FRAME_BATCH, 8);
  assert.equal(PRO_FRAME_BATCH, 30);
  assert.equal(FREE_FILE_BATCH, 3);
  assert.equal(PRO_FILE_BATCH, 50);

  const frames = getToolContent("video-frame-capture");
  const frameText = JSON.stringify(frames);
  assert.match(frames.intro, /The batch field accepts 1 to 30\. A run exports up to 8 evenly spaced frames\./);
  assert.match(frames.intro, /Asking for more still exports the first 8/);
  assert.doesNotMatch(frames.intro, /without Pro/i);
  assert.doesNotMatch(frames.intro, /not available yet/);
  assert.match(frames.howTo.find((step) => step.step === "Or batch capture")?.detail ?? "", /A run exports up to 8 evenly spaced frames/);
  assert.match(frames.howTo.find((step) => step.step === "Or batch capture")?.detail ?? "", /asking for more still exports the first 8/);
  const frameLimit = frames.faq.find((entry) => entry.q === "Is there a batch limit?");
  assert.match(frameLimit?.a ?? "", /field max is 30/);
  assert.match(frameLimit?.a ?? "", /exports up to 8/);
  assert.doesNotMatch(frameLimit?.a ?? "", /without Pro/i);
  assert.doesNotMatch(frameText, /without Pro/i);
  assert.doesNotMatch(frameText, /A free run/);
  assert.doesNotMatch(frameLimit?.a ?? "", /not available yet/);
  assert.doesNotMatch(frameText, /ask for 1 to 30/);
  assert.doesNotMatch(frameText, /how many frames \(1-30\)/);
  const frameCapture = readFileSync(new URL("../components/tools/video-frame-capture.tsx", import.meta.url), "utf8");
  assert.match(frameCapture, /FREE_FRAME_BATCH/);
  assert.match(frameCapture, /PRO_FRAME_BATCH/);
  assert.match(frameCapture, /Capture the first \$\{decision\.take\} of \$\{requested\}/);

  const archive = getToolContent("archive-tool");
  const archiveText = JSON.stringify(archive);
  assert.match(archive.intro, /Create accepts up to 50 files/);
  assert.match(archive.intro, /The run packs the first 3/);
  assert.doesNotMatch(archive.intro, /Without Pro/);
  assert.doesNotMatch(archive.intro, /not available yet/);
  assert.match(archive.howTo[1].detail, /Four or more still pack only the first three/);
  assert.doesNotMatch(archive.howTo[1].detail, /free tier/);
  assert.match(archive.howTo[1].detail, /For an existing archive, drop the ZIP or TAR/);
  const packLimit = archive.faq.find((entry) => /how many files I can pack/.test(entry.q));
  assert.match(packLimit?.a ?? "", /first 3 of 5/);
  assert.doesNotMatch(packLimit?.a ?? "", /not available yet/);
  assert.match(archive.faq.find((entry) => /Which archives/.test(entry.q))?.a ?? "", /ZIP and uncompressed TAR/);
  assert.match(archive.faq.find((entry) => /just one file/.test(entry.q))?.a ?? "", /each one can be downloaded on its own/);
  assert.doesNotMatch(archive.faq.find((entry) => /Which archives/.test(entry.q))?.a ?? "", /first 3/);
  assert.match(archiveText, /7z and RAR are not supported/);
  const archiveSource = readFileSync(new URL("../components/tools/archive-tool.tsx", import.meta.url), "utf8");
  const extractFn = archiveSource.slice(archiveSource.indexOf("const doExtract"), archiveSource.indexOf("return ("));
  assert.equal(extractFn.includes("decideBatch"), false);
  assert.match(archiveSource, /Create \$\{fmt\.toUpperCase\(\)\} from the first \$\{decision\.take\} of \$\{src\.length\}/);

  const uuid = getToolContent("uuid-generator");
  const uuidText = JSON.stringify(uuid);
  assert.match(uuid.howTo[0].detail, /1 to 50/);
  assert.match(uuid.howTo[0].detail, /1, 5, 10, 25, and 50/);
  assert.match(uuid.howTo[0].detail, /Add one more stops at 50/);
  assert.match(uuid.howTo[0].detail, /crypto\.randomUUID\(\)/);
  assert.match(uuid.faq[0].a, /crypto\.randomUUID\(\)/);
  assert.match(uuid.faq[0].a, /not Math\.random/);
  assert.match(uuid.faq[0].a, /122 bits of randomness/);
  assert.doesNotMatch(uuidText, /few hundred/);
  assert.doesNotMatch(uuidText, /getRandomValues/);
  const uuidSource = readFileSync(new URL("../components/tools/uuid-generator.tsx", import.meta.url), "utf8");
  assert.match(uuidSource, /crypto\.randomUUID\(\)/);
  assert.match(uuidSource, /\[1, 5, 10, 25, 50\]/);
  assert.match(uuidSource, /uuids\.length < 50/);
  assert.doesNotMatch(uuidSource, /getRandomValues/);

  for (const slug of ["video-frame-capture", "archive-tool", "uuid-generator"] as const) {
    const content = getToolContent(slug);
    const schema = toolPageJsonLd({
      slug,
      title: slug,
      category: "Utility",
      intro: content.intro,
      howTo: content.howTo,
      faq: content.faq,
    });
    const marked = JSON.stringify(schema);
    const app = schema["@graph"].find((node) => node["@type"] === "WebApplication");
    const howto = schema["@graph"].find((node) => node["@type"] === "HowTo");
    assert.equal(marked.includes("aggregateRating"), false, slug);
    assert.equal(marked.includes("getRandomValues"), false, slug);
    assert.equal(marked.includes("few hundred"), false, slug);
    assert.equal(marked.includes("ask for 1 to 30"), false, slug);
    if (slug === "video-frame-capture") {
      assert.match(String(howto.description), /exports the first 8/);
      assert.doesNotMatch(String(app.description), /not available yet/);
      assert.match(marked, /Is there a batch limit/);
    }
    if (slug === "archive-tool") {
      assert.match(String(howto.description), /packs the first 3/);
      assert.doesNotMatch(String(app.description), /not available yet/);
      assert.match(marked, /first 3 of 5/);
      assert.match(marked, /ZIP and uncompressed TAR/);
    }
    if (slug === "uuid-generator") {
      assert.match(marked, /crypto\.randomUUID\(\)/);
      assert.match(marked, /1 to 50/);
    }
    const catalog = visibleTools.find((tool) => tool.slug === slug);
    if (slug === "video-frame-capture") assert.equal(catalog?.description, "Save still frames from a video as images");
    if (slug === "archive-tool") assert.equal(catalog?.description, "Create a ZIP or TAR, or extract the files inside");
    if (slug === "uuid-generator") assert.equal(catalog?.description, "Generate random UUID v4 identifiers");
  }

  const analytics = readFileSync(new URL("./analytics-config.ts", import.meta.url), "utf8");
  assert.match(analytics, /const CONFIGURED_ID = "";/);
  const ads = readFileSync(new URL("./ads-config.ts", import.meta.url), "utf8");
  assert.match(ads, /home: "",/);
  assert.match(ads, /tool: "",/);
});

test("every public English tool can be listed, and merge is not its own URL", () => {
  const slugs = visibleTools.map((tool) => tool.slug);
  assert.ok(slugs.includes("compress-pdf"));
  assert.ok(slugs.includes("pdf-toolkit"));
  assert.equal(slugs.includes("merge-pdf"), true);
  assert.equal(slugs.includes("json-formatter"), false);
  assert.equal(new Set(slugs).size, slugs.length);
});

test("standalone PDF pages have their own copy instead of the generic template", () => {
  const expected: Record<string, RegExp> = {
    "split-pdf": /split-pages\.zip/,
    "images-to-pdf": /first three images/,
    "pdf-to-images": /pdf-pages\.zip/,
    "pdf-to-text": /extracted\.txt/,
  };
  for (const [slug, marker] of Object.entries(expected)) {
    const content = getToolContent(slug);
    const all = JSON.stringify(content);
    assert.doesNotMatch(all, /free browser-based tool on Toolbox Hub/, slug);
    assert.doesNotMatch(all, /Enter your data|converting a batch of numbers/, slug);
    assert.match(all, marker, slug);
    assert.ok(content.howTo.length >= 3, slug);
    assert.ok(content.faq.length >= 4, slug);
    const tool = visibleTools.find((entry) => entry.slug === slug);
    assert.ok(tool, slug);
    const ld = toolPageJsonLd({
      slug,
      title: tool.title,
      category: tool.category,
      intro: content.intro,
      howTo: content.howTo,
      faq: content.faq,
    });
    assert.doesNotMatch(JSON.stringify(ld), /Enter your data|free browser-based tool/, slug);
  }
  assert.match(getToolContent("split-pdf").intro, /page order of the original/);
  assert.match(getToolContent("images-to-pdf").intro, /JPG or PNG/);
  assert.match(getToolContent("pdf-to-text").intro, /does not run OCR/);
});

test("compress PDF copy mentions ICCBased images and the page-picture fallback", () => {
  const example = getToolContent("compress-pdf").example ?? "";
  assert.match(example, /ICCBased/);
  assert.match(example, /renders each page as a JPEG picture/);
  assert.doesNotMatch(example, /has no picture to recompress, so the download is the file you opened/);
  const guide = posts.find((post) => post.slug === "shrink-a-pdf-for-email");
  assert.ok(guide);
  const text = JSON.stringify(guide);
  assert.doesNotMatch(text, /only recompresses embedded pictures/);
  assert.doesNotMatch(text, /does not flatten pages into pictures/);
});
