import { fileGuidePosts } from "./file-guides";

export interface Block {
  /** 二级标题 */
  h?: string;
  /** 段落，支持 [[tool-slug|Tool Title]] 内链 */
  p?: string;
  /** 列表项，同样支持内链 */
  l?: string[];
  /** 提示框 */
  b?: string;
  /** 步骤标题（有序列表的小标题） */
  s?: string;
}

export interface Post {
  slug: string;
  title: string;
  metaTitle: string;
  description: string;
  date: string;
  updated: string;
  readingTime: string;
  category: string;
  blocks: Block[];
}

/** 把 [[slug|Title]] 渲染前拆分用 */
export function parseLinks(text: string): { text: string; href?: string }[] {
  const out: { text: string; href?: string }[] = [];
  const re = /\[\[([a-z0-9-]+)\|([^\]]+)\]\]/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push({ text: text.slice(last, m.index) });
    out.push({ text: m[2], href: `/tools/${m[1]}/` });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last) });
  return out;
}

export const posts: Post[] = [
  {
    slug: "browser-tools-for-developers",
    metaTitle: "24 Free Browser Tools Every Developer Should Bookmark (2026)",
    title: "The Developer's Toolkit: 24 Free Browser Tools That Replace Paid Apps",
    description:
      "A practical guide to formatting, converting, encoding and debugging data using free browser-based developer tools — no installs, no accounts; most tools process input locally.",
    date: "2026-10-20",
    updated: "2026-10-20",
    readingTime: "12 min read",
    category: "Developer Tools",
    blocks: [
      {
        p:
          "Most of the small jobs you do a hundred times a week — reformatting an API response, decoding a token, checking a hash, indenting a slug of SQL — do not need an IDE, a paid subscription or a team licence. They need one tab open for ninety seconds.\n\nThe collection below is twenty-four browser-based utilities covering formatting, conversion, encoding, hashing and debugging. Every one of them runs entirely in your page: your data is never sent to a server, which matters more than developers usually admit, because the payload you paste is usually a customer's.",
      },
      { h: "What browser-based tools can and cannot replace" },
      {
        p:
          "Be realistic about the boundary. These tools replace one-off, low-stakes, high-frequency chores. They do not replace your language server, your debugger, your test suite or anything you need to run against a real environment repeatedly.",
      },
      {
        l: [
          "**Good fit:** reading a response once, debugging a single value, converting a file for one import, checking a format before shipping.",
          "**Bad fit:** running the same check on every deploy, transforming hundreds of files, anything that must fail loudly in CI.",
          "**Never:** anything involving credentials you cannot rotate. Paste a revoked token, not a live one.",
        ],
      },
      {
        p:
          "With that said, the reason to keep these bookmarked is throughput. A task that takes forty seconds in a browser tab never gets scheduled, never gets delegated, and never becomes a reason to open an IDE at eight in the evening.",
      },

      { h: "Formatting and converting data" },
      {
        p:
          "The most common daily job is making data readable. An API returns a single-line blob, a colleague sends a config file with tabs mangled by a chat window, or you exported a spreadsheet to JSON and it came back as one enormous line.",
      },
      {
        l: [
          "[[json-formatter|JSON Formatter]] — indent, validate and read a payload. Use it before you debug: half of all \"the API is broken\" tickets are actually malformed JSON with a trailing comma.",
          "[[json-validator|JSON Validator]] — when you need a strict pass/fail answer rather than a pretty print.",
          "[[xml-formatter|XML Formatter]] — the same job for SOAP responses, RSS feeds and Maven POMs that nobody has touched since 2014.",
          "[[json-to-yaml|JSON to YAML]] and [[json-to-csv|JSON to CSV]] — moving data between the formats real systems actually use.",
        ],
      },
      {
        p:
          "Keep the last group in mind for one specific scenario: a client hands you a spreadsheet and expects it in their API. Going CSV to JSON directly is a two-minute job rather than an afternoon of scripting.",
      },

      { h: "Encoding and escaping" },
      {
        p:
          "Encoding bugs are disproportionately annoying because the data looks fine. The value \"San José & Sons\" arrives as \"San Jos%C3%A9 %26 Sons\" and your comparison against the database fails for reasons that are invisible in the logs.",
      },
      {
        l: [
          "[[url-encoder|URL Encoder / Decoder]] — settle immediately whether a query string is double-encoded.",
          "[[base64-encoder|Base64 Encoder / Decoder]] — decode a certificate fragment, or encode a small asset to inline in CSS.",
          "[[html-entity-encoder|HTML Entity Encoder / Decoder]] — find out whether that stray \"&amp;\" in your page came from your template or your data.",
          "[[unicode-converter|Unicode Converter]] — useful when a \"broken\" character turns out to be a legitimate one rendered in the wrong encoding.",
          "[[number-base-converter|Number Base Converter]] — check a colour, a permission bitmask or a memory address without a calculator app.",
        ],
      },
      {
        b:
          "A practical habit: when a value arrives garbled, decode it one layer at a time and paste each result into a blank field. If the first decode produces readable text, the problem is one extra encode somewhere upstream. If it produces mojibake, you have an encoding problem rather than an escaping problem, and those two need different fixes.",
      },

      { h: "Identifiers, hashes and tokens" },
      {
        p:
          "This group is where developers waste the most time hunting for the right local script that they wrote once and lost.",
      },
      {
        l: [
          "[[uuid-generator|UUID Generator]] — generate v4 identifiers for seed data, fixtures or a quick database row.",
          "[[md5-generator|MD5 / SHA Hash Generator]] — verify a download or confirm that two files that should be identical actually are.",
          "[[timestamp-converter|Timestamp Converter]] — the single most-used tool in this whole list. When a log line says 1761000000, this is what tells you whether the incident happened during the deploy or before it.",
        ],
      },
      {
        p:
          "The timestamp converter earns its keep for one specific reason: an epoch number is unambiguous and useless at the same time. You know exactly when something happened and you cannot tell a colleague. Converting once usually settles a louder argument than it should.",
      },

      { h: "Comparing and debugging" },
      {
        l: [
          "[[regex-tester|Regex Tester]] — the highest-leverage item here. A regular expression that looks correct and quietly matches nothing is one of the most expensive bugs in development, because it fails silently in the one place nobody reads.",
          "[[html-preview|HTML Preview]] — iterate on a fragment of markup to check how it actually renders.",
        ],
      },
      {
        p:
          "Test your regular expressions against the input you actually expect, including the empty string, a Unicode name and a value with a newline. Most patterns break on the third case and nobody notices until production data arrives.",
      },

      { h: "A worked example: three tools, one boring incident" },
      {
        p:
          "Here is the sequence that convinced me to bookmark all of this. A customer reported that a record they submitted on Tuesday was missing from a report on Thursday.",
      },
      {
        l: [
          "**1. Convert the timestamp.** The report job logged the record's creation time as an epoch value. The [[timestamp-converter|Timestamp Converter]] showed the record was created at 11pm local, which is Tuesday — the job's timezone assumption was the problem, not the record.",
          "**2. Format the payload.** Taking the stored JSON through the [[json-formatter|JSON Formatter]] revealed the record was written with a null date field, because the client twice-called the same endpoint 200ms apart and the second write won.",
          "**3. Compare the payloads.** Both records carried the same API key and the same client timestamp, which pointed at a retry rather than two separate customers.",
        ],
      },
      {
        p:
          "Total elapsed time: four minutes. The prior attempt at this investigation, which looked for the same root cause in a logging platform, took an afternoon and produced a wrong conclusion.",
      },

      { h: "Privacy: why running locally is the actual feature" },
      {
        p:
          "Every tool in this library processes your input inside your own browser. Nothing is uploaded, which means no retention question, no processor agreement, and no uncomfortable conversation about the production payload you pasted three minutes ago.\n\nThis is the reason to prefer these tools over a hosted \"pastebin API\" or an online service that asks you to sign up. It also means they keep working on a flight, in a basement, or when the corporate VPN has decided to block yet another domain.",
      },
      {
        p:
          "One caveat worth stating plainly: an offline-capable page is only private if the page itself is the code you think it is. On a shared machine, use a private window and close it when you are done, especially if you have been decoding tokens.",
      },

      { h: "Building a workflow around them" },
      {
        p:
          "The tools are individually trivial. The value is in the habit of reaching for one immediately instead of \"getting to it later\", because later is when you write a throwaway script, or open an IDE, or decide it is not worth checking at all.",
      },
      {
        l: [
          "Bookmark the collection, not individual URLs, and put it in your browser's toolbar.",
          "When something looks wrong, check it before you form a theory. Costs fifteen seconds; kills whole classes of wrong conclusions.",
          "When you have checked the same thing twice, that is the signal to automate it — but do not automate on suspicion.",
          "Do not paste production secrets. Rotate anything you are unsure about.",
        ],
      },

      { h: "Frequently asked questions" },
      {
        p:
          "**Are these tools free?** A typical single job is free, with no account. An optional Pro plan raises batch limits, exports the job list saved in this browser, and removes ads. It does not block one-at-a-time use.\n\n**Do they work offline?** Once a page has loaded, yes — everything runs in your browser. Reloading requires a connection.\n\n**Can I use them for commercial work?** Yes. The output is yours with no attribution requirement.\n\n**Is there an API?** No, and that is deliberate — the value is the interface. Export the output and process it however you like.\n\n**Why not just install a CLI tool instead?** Install one when you need it three times. Use a browser tab for the first two.",
      },
    ],
  },

  {
    slug: "text-tools-for-writers",
    metaTitle: "17 Free Text Tools for Writers, Students and Marketers",
    title: "17 Free Text Tools for Writers, Students and Marketers",
    description:
      "Clean up copy, count words accurately, format lists and turn rough drafts into something publishable — with free browser tools that run locally in your browser.",
    date: "2026-10-20",
    updated: "2026-10-20",
    readingTime: "10 min read",
    category: "Text Tools",
    blocks: [
      {
        p:
          "Writing for work involves a surprising amount of mechanical drudgery that has nothing to do with writing: stripping stray whitespace from a pasted paragraph, checking a word limit, de-duplicating a list of names, converting something into a URL slug.\n\nThese seventeen tools are for that part of the job. They all run locally in the browser, which is not a small detail — the draft you paste is often unpublished, and the list you are sorting is often somebody's personal data.",
      },

      { h: "Measuring what you have written" },
      {
        p:
          "Word count sounds solved until a client asks for exactly 800 words and your editor says 820, or a form rejects your text at 1,995 characters with no explanation of where the newline went.",
      },
      {
        l: [
          "[[word-counter|Word Counter]] — the standard measure. Paste, read, adjust.",
          "[[letter-counter|Letter Counter]] — counts characters and letter frequency. Useful when you are debugging why one paragraph feels wrong: it is usually a repeated letter pattern, not a dream.",
        ],
      },
      {
        p:
          "A note on what \"a word\" means: different counters disagree on hyphenation, numbers and URLs. If an exact number matters, use the same counter the person checking your work uses, and agree on it in advance. This is a genuinely common source of small, pointless arguments.",
      },

      { h: "Cleaning up copy you did not write" },
      {
        p:
          "Most text you receive is slightly damaged: double spaces from a copy-paste, a stray tab, inconsistent capitalisation from someone typing in a hurry. Fixing it by hand is slow and error-prone.",
      },
      {
        l: [
          "[[text-trimmer|Text Trimmer]] — remove leading and trailing whitespace from every line at once. This fixes more \"formatting looks broken\" reports than anything else on this list.",
          "[[text-case-converter|Text Case Converter]] — switch between sentence case, title case, upper and lower across a block. Also the fastest way to undo an accidental CAPS LOCK paragraph.",
          "[[text-to-slug|Text to Slug]] — turn a headline into a clean URL slug. Paste your title, get the slug, done.",
        ],
      },
      {
        p:
          "The slug generator has one use beyond URLs: it is a fast way to make a readable filename or anchor that a human can parse at a glance, which beats `final_final_v3`.",
      },

      { h: "Working with lists" },
      {
        p:
          "Listicles, inventories, mail merges, tag cleanups, survey responses, spreadsheet columns — at some point everything becomes a list and every list needs sorting, de-duplicating or randomising.",
      },
      {
        l: [
          "[[duplicate-line-remover|Duplicate Line Remover]] — compare two lists, or clean one. The output tells you how many duplicates were removed, which is useful when you are reporting the result.",
          "[[list-sorter|List Sorter]] — the same job for structured list input.",
          "[[list-randomizer|List Randomizer]] — shuffle a draw order, a quiz sequence or a ring-fenced shortlist so nobody suspects favouritism.",
          "[[line-number-adder|Line Number Adder]] — number lines for reference in a ticket or a code review comment.",
        ],
      },
      {
        b:
          "The classic trap here is a list that looks de-duplicated but is not: `Apple`, `apple ` and `Apple.` are three different lines to a computer. Trim whitespace and strip trailing punctuation before you dedupe, or you will merge nothing and conclude the data is clean.",
      },

      { h: "Previewing and formatting" },
      {
        p:
          "Markdown has won, but not uniformly. Half your tools render it, half do not, and the half that does not is usually the one someone senior has to paste into.",
      },
      {
        l: [
          "[[markdown-preview|Markdown Preview]] — live rendering, so you can check a table or a nested list actually looks right before it reaches a client.",
          "[[text-repeater|Text Repeater]] — repeat a string N times. Useful for generating padding, test data or, occasionally, making a point in a document.",
        ],
      },
      {
        p:
          "The Markdown preview is the tool that quietly saves the most time in this whole set, because a broken table in a rendered document is far more visible — and far more embarrassing — than a broken table in raw text.",
      },

      { h: "The rest, and when to reach for them" },
      {
        l: [
          "[[random-string|Random String Generator]] — generate readable nonces, placeholder IDs or short codes. Better than inventing something by hand, because you will not accidentally reuse it.",
          "[[morse-code|Morse Code Translator]] — genuinely fun, occasionally useful for a themed project or a puzzle.",
        ],
      },
      {
        p:
          "These are lower-frequency tools, but they cost nothing to keep bookmarked and they solve the specific problem of \"I need a random-looking value right now and I do not trust myself to make one up\".",
      },

      { h: "A realistic editing pass" },
      {
        p:
          "Here is the order that works when a draft arrives from someone else and needs to go out under your name.",
      },
      {
        l: [
          "**1. Trim.** Run the whole document through the [[text-trimmer|Text Trimmer]] first. Whitespace damage hides inside paragraphs where you will never see it.",
          "**2. Clean case.** Use the [[text-case-converter|Text Case Converter]] for the headline only. Never apply case conversion to a full draft — it destroys proper nouns.",
          "**3. Measure.** Check length with the [[word-counter|Word Counter]] before writing, so you know what shape the piece is meant to be.",
          "**4. Preview.** If it contains Markdown, render it with the [[markdown-preview|Markdown Preview]].",
          "**5. Slug.** Generate the URL slug last, from the final headline, with [[text-to-slug|Text to Slug]] — changing the headline afterwards breaks the slug.",
        ],
      },
      {
        p:
          "The whole pass takes a few minutes and eliminates the category of mistake where a document is technically correct and visibly wrong.",
      },

      { h: "Writers' questions about privacy" },
      {
        p:
          "**Does my unpublished text leave my computer?** No. These tools process text in your browser and nothing is stored or transmitted.\n\n**Is there a length limit?** There is no server-side limit because there is no server call. Extremely large inputs are limited by your own device's memory.\n\n**Can I use the output commercially?** Yes, freely, with no attribution.\n\n**Do they work on a phone?** Yes. The layout adapts, and the same code runs.",
      },

      { h: "What these tools will not do for you" },
      {
        p:
          "Worth being blunt about the limits, because a tool that mechanises the wrong thing just produces a faster mistake.\n\nNone of these utilities can tell you whether a sentence is clear, whether a claim is sourced, or whether a tone is right for the audience. They count characters; they do not judge prose. A text that scores beautifully on every metric on this page can still be unreadable.\n\nNor do they edit. The moment you find yourself rewriting individual clauses by hand at scale, you have outgrown a text tool and you want either a proper editor, a find-and-replace with regex — which the [[regex-tester|Regex Tester]] is genuinely good for rehearsing — or a script. Use the browser for the mechanical layer, and keep your own judgement for everything above it.",
      },
      {
        p:
          "One more thing they will not do is fix a bad source. If your spreadsheet is full of inconsistent naming — \"Dr\", \"DR\", \"Dr.\" all in one column — a tool will sort and de-duplicate what you gave it faithfully, and you will still have three entries where there should be one. Cleaning the data is a decision, not a mechanical step. Decide the canonical form first, then apply it, then check.",
      },

      { h: "Keeping a working list usable" },
      {
        p:
          "If you maintain a list of leads, links, references or terms, it degrades quietly. The failure mode is always the same: entries that look identical are not, and one merge removes nothing.\n\nA maintenance pass that works is boring: trim whitespace, standardise capitalisation, strip trailing punctuation, then de-duplicate. In that order — trimming after de-duplicating loses entries. Doing this once a month on an active list turns a two-hour unrecoverable mess into a ten-minute chore.\n\nWhen two lists need reconciling — say, a registration list against an attendance list — sort both with the [[list-sorter|List Sorter]] first, so they line up, then compare by eye. Sorting both sides before comparing is the difference between a two-minute check and a twenty-minute hunt.",
      },

      { h: "The takeaway" },
      {
        p:
          "None of these tools is clever. That is the point: they remove the mechanical five percent of writing that is not writing, so the remaining ninety-five percent is actually about sentences. Bookmark the ones you use monthly, ignore the rest, and stop fixing whitespace by hand.",
      },
    ],
  },

  {
    slug: "calculators-and-converters-guide",
    metaTitle: "18 Free Calculators and Converters for Everyday Numbers",
    title: "18 Free Calculators and Converters for the Numbers You Actually Deal With",
    description:
      "Percentages, discounts, tips, loans, dates, BMI and unit conversions — free browser calculators that show their reasoning, with no account required.",
    date: "2026-10-20",
    updated: "2026-10-20",
    readingTime: "11 min read",
    category: "Calculators",
    blocks: [
      {
        p:
          "Everybody needs to split a bill, work out whether a discount is genuinely a discount, and convert a temperature or a file size without thinking about it. Everybody also, at least once, gets this wrong in public.\n\nThis is a collection of eighteen calculators and converters covering money, dates, health, and the unit conversions that show up in work and travel. All of them run in the browser: nothing is saved, so the numbers you type are nobody's business but yours.",
      },

      { h: "Money calculations" },
      {
        p:
          "The most common real-world math is a percentage of something. Sales tax, a tip, a discount stack, a commission, a growth rate. The formula is simple, and yet the reason people get it wrong is almost always the same: they apply a percentage to the wrong base.",
      },
      {
        l: [
          "[[discount-calculator|Discount Calculator]] — work out the final price and, more importantly, how much you saved. Useful for spotting a \"50% off\" that is really 20% after a raised list price.",
          "[[tip-calculator|Tip Calculator]] — split a bill, pick a percentage, round per person if you want to.",
          "[[loan-calculator|Loan Calculator]] — monthly payment and total interest, which is the number that actually decides whether a loan is affordable.",
        ],
      },
      {
        b:
          "On discounts: a 20% discount followed by another 20% discount is not 40% off — it is 36%. Sequential percentages compound on the reduced base. Any calculator in this list will confirm it in about two seconds, and it is the single most useful arithmetic fact in this article.",
      },
      {
        p:
          "The loan calculator deserves a specific note. The number that matters is not the monthly payment — it is the total interest paid over the life of the loan, because that is the real cost of borrowing. Two loans with identical monthly payments and different terms can differ by tens of thousands in total interest.",
      },

      { h: "Dates and countdowns" },
      {
        p:
          "Date arithmetic is where most people silently get it wrong, because human months have different lengths and the answer changes depending on whether you mean \"calendar months\" or \"30 days\".",
      },
      {
        l: [
          "[[date-difference|Date Difference Calculator]] — days (and total months, years) between two dates.",
          "[[days-until|Days Until Calculator]] — a countdown to a specific date, with the number of working days usually being what people actually want.",
          "[[age-calculator|Age Calculator]] — exact age in years and days, plus the next birthday.",
          "[[timestamp-converter|Timestamp Converter]] — a Unix timestamp into a real date, which matters if you touch logs, databases or API responses.",
        ],
      },
      {
        p:
          "The distinction that trips people up: the number of days between March 1 and April 1 is 31, but the number of *months* is one. If you are calculating a notice period or a subscription term, state which unit you mean, in writing.",
      },

      { h: "Health numbers, honestly" },
      {
        l: ["[[bmi-calculator|BMI Calculator]] — body mass index with the standard categories, and the caveats below."],
      },
      {
        p:
          "BMI is a population-level screening statistic. It says nothing about muscle mass, body composition, or any individual's health, and it is a poor proxy for fitness in athletes, in older adults, and across different ethnic groups. Use it as one data point among several, or as a way to track a change over time — not as a verdict. If you are making decisions that affect your health, the right tool is a clinician, not a browser tab.",
      },

      { h: "Unit conversion: the everyday ones" },
      {
        p:
          "Unit conversion is divided into two kinds: conversions you must get exactly right, and conversions you need roughly. These tools handle both, and the work is in remembering which is which.",
      },
      {
        l: [
          "[[length-converter|Length Converter]] — metric to imperial and back: millimetres, centimetres, metres, kilometres, inches, feet, yards, miles.",
          "[[weight-converter|Weight Converter]] — grams, kilograms, ounces, pounds, tonnes. The one to check before a recipe or a shipping label.",
          "[[temperature-converter|Temperature Converter]] — Celsius, Fahrenheit, Kelvin. Because -10°C is not 14°F, and the formula is not a multiplication.",
          "[[speed-converter|Speed Converter]] — km/h, mph, m/s, knots. Useful for a foreign speed limit or an engineering spec.",
          "[[area-converter|Area Converter]] — square metres, square feet, acres, hectares. This is the one people estimate badly when buying or renting property.",
          "[[volume-converter|Volume Converter]] — litres, millilitres, gallons, cups, cubic metres.",
          "[[time-converter|Time Converter]] — seconds, minutes, hours, days, weeks.",
        ],
      },
      {
        b:
          "Two conversion traps worth knowing: the data-storage one above (marketers sell 10^3, operating systems report 2^10), and fuel economy — a car quoted at 40 mpg (imperial) is closer to 33 mpg (US) than 40, because the imperial gallon is larger. Getting the second one wrong makes a rental car look unrealistically efficient.",
      },

      { h: "The two you will not expect to need" },
      {
        l: [
          "[[random-number|Random Number Generator]] — draws within a range, for a raffle, a bracket, or a quick A/B split. Useful precisely because it removes the suspicion that you rigged it.",
          "[[dice-roller|Dice Roller]] — any die from a coin flip to a twenty-sided die, for a board game or a tabletop session where the real die has rolled off the table for the last time.",
        ],
      },

      { h: "Using a calculator properly" },
      {
        p:
          "A calculator only helps if you know which number you are asking it about. Three habits make the difference.",
      },
      {
        l: [
          "**Round first, compute second.** If the precise number does not change your decision, use a round one. Percentages of round numbers are checkable in your head, which catches input errors.",
          "**Sanity-check the magnitude.** Before believing a result, ask whether it should be bigger or smaller than the input, and by roughly how much. Most arithmetic mistakes survive every check except this one.",
          "**Photograph the inputs, not the output.** When you re-run the calculation later, what matters is knowing what you assumed, not what you concluded.",
        ],
      },

      { h: "Questions people actually ask" },
      {
        p:
          "**Are my numbers stored anywhere?** No. The calculations happen in your browser and nothing is transmitted or retained.\n\n**Do these work on a phone?** Yes, and the calculators are built for one-handed use.\n\n**Which conversion standard do you use for data storage?** Decimal (1 KB = 1000 bytes) by default, because that is how storage is sold. Operating systems report binary, which is why a drive appears to shrink — the tool explains the difference rather than silently picking a side.\n\n**Can I embed these on my own site?** No. Bookmark them instead; the cost of that is zero and the accuracy problem is yours to own.",
      },

      { h: "Percentages: the four mistakes that matter" },
      {
        p:
          "Almost every percentage error a person makes in daily life is one of the same four mistakes. Naming them makes them avoidable.",
      },
      {
        l: [
          "**Wrong base.** \"A 10% rise then a 10% fall leaves you where you started\" is false, because both apply to different bases. Ten per cent of 100 is 10; ten per cent of 90 is 9.",
          "**Percentage of a percentage.** Stacking two discounts multiplies them (0.8 × 0.8 = 0.64, so 36% off), it does not add them.",
          "**Percent versus percentage points.** A rate going from 4% to 6% has risen by 2 percentage points, but by 50% in relative terms. Politics and medicine are full of this confusion, and it is not always accidental.",
          "**Rounding too early.** Rounding an intermediate step before applying a percentage compounds the error. Keep full precision until the final figure, and do the last step on a calculator rather than in your head.",
        ],
      },
      {
        p:
          "If you only take one habit from this whole section, take this one: before quoting a percentage to anyone, restate what it is a percentage *of*. Half the arguments you will ever have about a number are actually arguments about the denominator.",
      },

      { h: "Knowing when to stop calculating" },
      {
        p:
          "There is a point where precision stops being useful. A monthly payment to two decimal places is meaningful. A projected total cost to eight decimal places is a way of avoiding the actual decision, which is whether the loan fits inside what you can afford without stress.\n\nThe useful test is the sensitivity question: does the decision change if this input moves by 10%? If not, stop refining it and use the extra time on the variable that does move the answer — usually the term rather than the rate, or the list price rather than the discount.",
      },
      {
        p:
          "And one boundary worth stating plainly: these calculators are arithmetic, not advice. A savings target, a retirement date and a debt payoff plan are all decisions about risk, behaviour and time, and a browser tab cannot weigh any of those. It can only tell you what the numbers imply once you have decided what you are assuming. That distinction is the difference between a calculator being useful and being responsible.",
      },

      { h: "The one-line version" },
      {
        p:
          "Bookmark the money and date calculators properly, treat BMI as one signal rather than a verdict, remember that stacked percentages multiply, and check a unit conversion whenever a number is going into anything contractual. That covers almost everything.",
      },
    ],
  },

  {
    slug: "image-and-design-tools",
    metaTitle: "14 Free Image and Design Tools That Run in Your Browser",
    title: "14 Free Image and Design Tools That Run in Your Browser",
    description:
      "Compress, resize and prepare images, and generate CSS effects, palettes, contrast checks and favicons without installing Photoshop or a design suite.",
    date: "2026-10-20",
    updated: "2026-10-20",
    readingTime: "11 min read",
    category: "Design Tools",
    blocks: [
      {
        p:
          "Image work has a specific problem: the job is usually small, and the tools on offer are enormous. You need to shave 400 KB off a hero image, or get a hex value your designer mentioned, or generate a favicon nobody has made yet. That does not require a subscription.\n\nThe fourteen tools below cover preparing images, working with colour, generating CSS effects, and the small production assets that fall through the cracks. Every one runs locally, which matters more for images than for text: the photo you just compressed is often a photo you have not published yet.",
      },

      { h: "Preparing images for the web" },
      {
        p:
          "Most image problems are really weight problems. A page that feels slow is usually carrying images that are larger than their display size, in the wrong format, at a quality setting nobody ever questioned.",
      },
      {
        l: [
          "[[image-compressor|Image Compressor]] — reduce file size while keeping the image visually intact. Run it before you upload anything to a form with a size limit.",
          "[[image-resizer|Image Resizer]] — set the actual pixel dimensions you need. This is the bigger win: a 4000px image displayed at 800px is carrying five times the data it needs.",
          "[[image-to-base64|Image to Base64]] — convert a small image into a data URI for inlining in CSS, HTML or an email template.",
        ],
      },
      {
        b:
          "The order matters. Resize first, compress second. Compressing a 4000px image produces a much heavier file than resizing to 800px and then compressing at the same quality, because compressors spend their effort on pixels that were going to be thrown away anyway.",
      },
      {
        p:
          "How much should you compress? The honest answer is: until it looks wrong, then back off one step. For a photographic hero image, 70 to 80 percent quality is usually indistinguishable from the original at normal viewing size. For a logo, a screenshot or anything with flat colour and hard edges, use PNG and compress harder — these gain more and lose less.",
      },
      {
        p:
          "A practical rule of thumb: anything under 200 KB is fine for a hero image, under 80 KB for a thumbnail, and if you cannot get under 300 KB you probably have a dimension problem rather than a quality problem.",
      },

      { h: "Base64: when inlining is the right call" },
      {
        p:
          "Converting an image to a Base64 data URI removes an HTTP request, which sounds like a pure win. It usually is not. The encoded string is roughly a third larger than the binary file, it cannot be cached separately, and it bloats your CSS or HTML.\n\nInline only when the image is small — under a few kilobytes — used once, and critical. A tiny icon in a single email template is the classic case. For anything repeated across pages or larger than a few kilobytes, serve it as a file and let the browser cache it.",
      },

      { h: "Watermarks: what is honestly removable" },
      {
        l: [
        ],
      },
      {
        p:
          "Be clear about what this does. It removes or obscures the visible mark. It cannot reconstruct the underlying pixels — information that was painted over is gone, and no filter invents it back. Results range from invisible, when the mark sits over a plain background, to an obvious smear when it sits over detail.\n\nOne more thing worth saying plainly: removing somebody else's watermark and publishing the result is a copyright problem in most jurisdictions, and a licensing violation regardless of whether you would get caught. Removing marks from your own images, or from stock you have licensed, is the case this tool is for.",
      },

      { h: "Colour: converting, checking, choosing" },
      {
        p:
          "Colour is where small mistakes become very visible. A contrast ratio that fails accessibility, a hex value that is actually an HSL triple, a palette that looks coherent on your monitor and muddy on a projector.",
      },
      {
        l: [
          "[[color-converter|Color Converter]] — move between HEX, RGB and HSL. HSL is worth learning to read, because hue 210, saturation 40 percent, lightness 50 percent is far easier to adjust by hand than a hex value.",
          "[[contrast-checker|Contrast Checker]] — test text against its background against WCAG thresholds. This is the single most useful tool in this article, because it catches a real compliance problem rather than a taste problem.",
          "[[color-palette|Color Palette Generator]] — generate a coherent set when you are starting from a brand colour and need the rest of the scale.",
        ],
      },
      {
        b:
          "On contrast: WCAG AA asks for 4.5 to 1 for normal body text and 3 to 1 for large text. If you are choosing between two brand colours for a button, the accessible one is usually not the one the designer likes. Check first, then have the argument with data.",
      },
      {
        p:
          "One caveat on colour tools: they all assume your monitor is calibrated and that the person viewing your page has working eyes. Neither assumption is safe. That is a reason to prefer contrast-checked combinations over subjective ones.",
      },

      { h: "CSS effects without opening a design tool" },
      {
        p:
          "Writing a gradient or a layered shadow by hand is a genuinely unpleasant task. The syntax is fiddly, you cannot see what you are producing, and the difference between a good shadow and a bad one is a few pixels of blur.",
      },
      {
        l: [
          "[[gradient-generator|CSS Gradient Generator]] — build linear and radial gradients and copy the CSS directly.",
          "[[box-shadow-generator|Box Shadow Generator]] — layer multiple shadows, which is what separates a subtle elevation from a heavy drop.",
          "[[border-radius-generator|Border Radius Generator]] — get the asymmetric radii that make a shape look intentional.",
          "[[text-shadow-generator|Text Shadow Generator]] — useful sparingly. Most text shadows are too strong; this lets you tune the offset and blur until it disappears.",
        ],
      },
      {
        p:
          "The trick to all four is restraint. Two shadows — a tight dark one and a wide soft one — read as physical elevation. One shadow reads as a website from fifteen years ago. Generate, copy, then delete until you cannot tell it is there.",
      },

      { h: "The production assets everyone forgets" },
      {
        l: [
          "[[favicon-generator|Favicon Generator]] — produce the small icon set a site actually needs. This is on the list because favicons are the asset most likely to be missing entirely, and a missing one shows a generic browser page icon that makes a finished site look unfinished.",
          "[[emoji-picker|Emoji Picker]] — browse, search and copy emoji without hunting through an operating system picker. Genuinely useful when you are writing copy that needs one specific symbol.",
        ],
      },

      { h: "A worked example: shipping a hero section" },
      {
        p:
          "Here is the whole cluster doing one real job. A page needs a hero with a background image, a heading and a button, and none of it has been built yet.",
      },
      {
        l: [
          "**1. Reserve the space.** Give the image slot a fixed height in the layout, so the page has the right shape from the first render instead of jumping when the real image lands.",
          "**2. Resize and compress.** When the real photo arrives, run it through the [[image-resizer|Image Resizer]] at 1600px wide, then the [[image-compressor|Image Compressor]] at 75 percent. That is a file you can ship.",
          "**3. Contrast-check the text.** A heading over a photo is the classic contrast failure. Use the [[contrast-checker|Contrast Checker]] to pick either a dark overlay strength or a light text colour that passes AA.",
          "**4. Build the button.** The [[box-shadow-generator|Box Shadow Generator]] gives the elevation, and the [[color-converter|Color Converter]] gets the brand colour into the format the CSS needs.",
          "**5. Ship.** Add a favicon from the [[favicon-generator|Favicon Generator]] so the tab does not look abandoned, and the section is done.",
        ],
      },
      {
        p:
          "Five tools, no design suite, and every output is a value you can paste straight into code.",
      },

      { h: "Frequently asked questions" },
      {
        p:
          "**Are my images uploaded anywhere?** No. Compression, resizing and Base64 conversion all happen in your browser, which is the reason there is no file-size limit and no upload queue.\n\n**Will compressing an image lose quality?** Always, by definition. The question is whether it is visible. At 70 to 80 percent quality and correct dimensions, it usually is not.\n\n**Why does my resized image still look large?** Nine times out of ten you compressed before resizing, or you are saving as PNG when a photo is better as JPEG.\n\n**Can I use these for client work?** Yes, with no attribution and no commercial restriction.\n\n**Do they work on a phone?** Yes, though resizing and compressing large photos on a phone depends on your device's memory rather than a server.",
      },

      { h: "The one-line version" },
      {
        p:
          "Resize before you compress, check contrast before you argue about colour, keep shadows subtle, and never forget the favicon. That is most of what a design suite was doing for you anyway.",
      },
    ],
  },

  {
    slug: "math-tools-for-real-numbers",
    metaTitle: "6 Free Math Tools for Numbers That Will Not Behave",
    title: "6 Free Math Tools for Numbers That Will Not Behave",
    description:
      "Scientific notation, decimals to fractions, prime checking, factorials and GCF/LCM — free browser tools for the number work that is easy to get wrong.",
    date: "2026-10-20",
    updated: "2026-10-20",
    readingTime: "10 min read",
    category: "Math Tools",
    blocks: [
      {
        p:
          "The maths you actually need at a computer is not the maths you were examined on. It is: is this number in the format the system expects, is this fraction simplified, how fast does this grow, and why does the calculator and the spreadsheet disagree.\n\nThese six tools cover that territory. They run locally, which for arithmetic means one specific benefit worth naming: the number you typed is not sent anywhere, so you can check a calculation involving a salary, a balance or a customer figure without a second thought.",
      },

      { h: "Getting numbers into a form a machine accepts" },
      {
        p:
          "Computers store decimal fractions as binary fractions. 0.1 is not exactly representable in binary — the closest double-precision value is 0.1000000000000000055511151231257827. Add 0.1 + 0.2 and you get 0.30000000000000004, which prints as 0.3 by default and quietly breaks an equality check.",
      },
      {
        l: [
          "[[scientific-notation|Scientific Notation Converter]] — move between standard and scientific form, which is how most logs, spreadsheets and APIs actually store large and small numbers.",
          "[[decimal-fraction|Decimal to Fraction]] — convert a decimal into an exact fraction. This is the fix for the problem above: 0.1 + 0.2 in exact fraction arithmetic is 3/10, not an approximation.",
        ],
      },
      {
        b:
          "If you have ever seen a total that is wrong by 0.0000000000000004, this is why. In financial code the standard answer is to work in integer cents, or in a decimal library, and never in floating point. If you have ever seen a spreadsheet disagree with a script by a fraction of a penny, it is the same bug wearing a different hat.",
      },
      {
        p:
          "Scientific notation is worth being fluent in, because it is the difference between reading a log line and squinting at it. 6.022e23, 1.6e-19 and 3e8 are Avogadro's number, the elementary charge and the speed of light. If those look like noise rather than numbers, converting a few through the tool fixes it permanently.",
      },

      { h: "Primes, and why anyone cares" },
      {
        l: [
          "[[prime-checker|Prime Number Checker]] — test whether a number is prime, and see its factorisation when it is not.",
          "[[gcf-calculator|GCF LCM Calculator]] — greatest common factor and least common multiple.",
        ],
      },
      {
        p:
          "Prime numbers are not a school exercise. The security of every HTTPS connection you make depends on the fact that multiplying two large primes is easy and factoring the result back is hard. That asymmetry is the entire basis of RSA.\n\nFor everyday purposes, prime checking is mostly about fractions. Simplifying a fraction means dividing top and bottom by their greatest common factor, and you cannot find that without factoring. Which is why these two tools belong together: check the factors, then get the GCF and LCM in one step.",
      },
      {
        p:
          "The LCM half is the one people forget, and it is the one that solves scheduling problems: two events that repeat every 18 days and every 12 days coincide every 36 days. Same arithmetic, different application.",
      },

      { h: "Factorials, and the speed at which they explode" },
      {
        l: ["[[factorial-calculator|Factorial Calculator]] — n! for values where the answer is still meaningful."],
      },
      {
        p:
          "Factorials grow faster than almost anything you meet at a desk. 10! is about 3.6 million. 20! is about 2.4 quintillion — larger than the number of grains of sand on Earth by a wide margin. 52!, the number of ways to shuffle a deck of cards, is roughly 8 followed by 67 digits.\n\nThe practical consequence is that a program that enumerates all permutations is fine at 5 items, tolerable at 8, and permanently stuck at 12. If a task feels like it will never finish and you are looping over permutations, this is almost certainly why. It is also the argument against most brute-force approaches, stated as arithmetic rather than opinion.",
      },

      { h: "Roman numerals, and the odd thing about them" },
      {
        l: ["[[roman-numerals|Roman Numeral Converter]] — convert to and from Roman numerals."],
      },
      {
        p:
          "Roman numerals are worth understanding rather than just converting, because the system reveals something about positional notation. There is no zero, and no place value: XI means eleven whether it represents eleven sticks or eleven thousand. That is why arithmetic in Roman numerals is genuinely difficult, and why the system survived for centuries mostly for counting and dating rather than calculation.\n\nThe subtractive rule is the part people get wrong. IV is four, not VI; IX is nine. Clocks are a famous exception — Big Ben uses IIII rather than IV, for reasons historians still argue about. Converting rather than deriving is the right call in every case.",
      },

      { h: "A worked example: checking a fraction by hand" },
      {
        p:
          "A recipe needs 0.375 cups and a scale that reads in grams, a report quotes a ratio as 0.625, and both look like numbers somebody typed in a hurry.",
      },
      {
        l: [
          "**1. Find the exact fraction.** Run 0.375 through the [[decimal-fraction|Decimal to Fraction]] tool: 3/8. Run 0.625: 5/8. Neither needed a calculator habit you do not have.",
          "**2. Simplify the ratio.** To express 3/8 against 5/8, you need the GCF of 3 and 5. The [[gcf-calculator|GCF LCM Calculator]] gives 1, so the ratio is 3:5 and already simplest.",
          "**3. Check the factorials claim.** If someone tells you a queue of 9 orders has 362,880 arrangements, the [[factorial-calculator|Factorial Calculator]] confirms 9! is exactly that. Now you know whether the build-time estimate was plausible.",
          "**4. Normalise anything large.** A server reporting 1.5e9 nanoseconds is 1.5 seconds, per the [[scientific-notation|Scientific Notation Converter]] — which is the difference between a latency problem and a rounding artefact.",
        ],
      },

      { h: "What these tools deliberately do not do" },
      {
        p:
          "They do not show working, and they do not teach. If you need to understand why a formula is true, a calculator is the wrong instrument — it gives the answer without the reason, which is how people end up able to compute and unable to reason.\n\nThey also do not do arbitrary precision. Factorials and large factorisations will lose accuracy past the point where the answer is still useful, and a browser tab is not a computer algebra system. For anything where correctness genuinely matters — engineering, finance, cryptography — use a proper library with exact arithmetic, not a web page.",
      },

      { h: "Checking your own arithmetic" },
      {
        p:
          "The most valuable mathematical habit is not speed, it is estimation. Before believing any result, ask whether it is the right order of magnitude: bigger or smaller than the input, and by roughly how much. Most arithmetic mistakes survive every other check except this one.\n\nRounding first makes estimation free. Round 0.375 to 0.4, round 5/8 to 0.6, and the ratio is obviously about 2:3 — close enough to 3:5 to confirm the fraction you computed exactly. If the exact answer and the estimate disagree, you have found an input error rather than a rounding problem, and you found it in seconds.\n\nThis is also why a calculator is not a substitute for thinking about what you asked it. A tool will compute the wrong quantity perfectly, and the only defence is knowing what the answer should feel like.",
      },

      { h: "Frequently asked questions" },
      {
        p:
          "**Is my input sent anywhere?** No. All of these run locally in your browser.\n\n**Why does 0.1 plus 0.2 not equal 0.3?** Because neither 0.1 nor 0.2 is exactly representable in binary floating point. The sum is 0.30000000000000004, which is the closest double to 0.3.\n\n**How large a factorial can these handle?** Up to 170 before exceeding the range of a double. Past that the answer is displayed in scientific notation and then stops being meaningful.\n\n**Can I use the output in code?** Yes. For the decimal-to-fraction results in particular, use integer arithmetic on the numerator and denominator rather than converting back to a decimal.",
      },

      { h: "The one-line version" },
      {
        p:
          "Use exact fractions when money is involved, remember that factorials explode faster than you expect, and prime factorisation is both a security foundation and a fraction-simplifying trick.",
      },
    ],
  },

  {
    slug: "everyday-utility-tools",
    metaTitle: "13 Free Everyday Utilities: Passwords, QR Codes, Timers, Encoding",
    title: "13 Free Everyday Utilities: Passwords, QR Codes, Timers and Text Encoding",
    description:
      "Generate passwords, build QR codes, run timers and clocks, and decode binary, hex and cipher text — all with free browser tools that run locally, with no account required.",
    date: "2026-10-20",
    updated: "2026-10-20",
    readingTime: "11 min read",
    category: "Utility Tools",
    blocks: [
      {
        p:
          "This last group is the junk drawer. Passwords, QR codes, a stopwatch, a world clock, a coin flip, and four tools that convert text into other representations of itself. Individually trivial, collectively the stuff you need at awkward moments.\n\nThe through-line is that all thirteen run locally. For a password generator that is not a nicety — it is the entire reason the tool can be trusted at all.",
      },

      { h: "Passwords: the part that actually matters" },
      {
        l: [
          "[[password-generator|Password Generator]] — generate strong random passwords of any length and character set.",
          "[[password-strength|Password Strength Checker]] — estimate how resistant a password is to being guessed, locally.",
        ],
      },
      {
        b:
          "The single most important fact about password strength: **length beats complexity, and reuse beats both as a danger.** A 16-character password made of unrelated words is stronger and far more typeable than a 10-character mess of symbols. Meanwhile one reused password turning up in a breach takes out every account it touches at once. Generating a distinct long password per site is the entire job.",
      },
      {
        p:
          "How strength is estimated matters too. Most checkers approximate the size of the search space, which is a reasonable proxy but not the truth: `CorrectHorseBatteryStaple` scores well on entropy, while `P@ssw0rd1!` scores well on character variety and badly in practice because it appears in every cracking wordlist on earth.\n\nUse the generator for anything you care about, and if you have to remember a password, use a passphrase of four or five unrelated words. That is the specific case where memorability and strength actually overlap.",
      },

      { h: "QR codes: what to put in them" },
      {
        l: ["[[qr-code-generator|QR Code Generator]] — generate a QR code for a URL, text, Wi-Fi details or contact information."],
      },
      {
        p:
          "QR codes are one of those tools where the output quality is entirely determined by one decision: how much data you put in. A short URL encodes into a small, easily-scannable code. A paragraph of text with punctuation encodes into something dense and unreliable at small sizes.\n\nTwo practical rules. First, always test-scan the code at the size it will actually be printed before you print two hundred of them. Second, Wi-Fi and plain URL codes behave differently on different phones — if a code is going to a mixed audience, prefer a plain URL to a landing page that then links onward, because it works everywhere and you can change where it points.",
      },

      { h: "Time: timers, clocks and the trap in timezones" },
      {
        l: [
          "[[stopwatch|Online Stopwatch]] — a plain stopwatch, useful when your phone is in the other room.",
          "[[pomodoro-timer|Pomodoro Timer]] — 25-minute focus blocks with breaks, for people who find that structure works.",
          "[[world-clock|World Clock]] — current time in several cities at once.",
        ],
      },
      {
        p:
          "The world clock earns its place for one specific reason: daylight saving. Half the world's scheduling mistakes are not arithmetic errors, they are a moment where two cities were four hours apart last week and five hours apart this week, and nobody checked.\n\nBefore scheduling anything across a timezone, put both cities in the world clock and look — do not compute the offset from memory. This is also why meeting invitations should carry a timezone rather than a bare hour.",
      },
      {
        p:
          "On the Pomodoro timer: the technique works for a specific kind of task — bounded, focused, uninterrupted. It does not work for debugging, where the correct move when stuck is to walk away, not to start another 25-minute block. Use it when it helps.",
      },

      { h: "Randomness, honestly" },
      {
        p:
          "The [[random-number|Random Number Generator]] and the [[list-randomizer|List Randomizer]] cover the cases that actually come up: picking a number in a range, and putting a list into a fair order. Worth a sentence on fairness. Both use a pseudo-random generator, which for deciding who pays for lunch is indistinguishable from a real coin. For anything consequential — a draw with prizes, an allocation with money attached — you want a source you can audit, and a browser tab is not that. The value here is removing the human, who picks badly when motivated.",
      },

      { h: "The encoding junk drawer" },
      {
        p:
          "Four tools that move text between representations. None of them are encryption, and the distinction is worth stating because it is constantly confused: an encoding is reversible by anyone and has no key. Encryption requires a key.",
      },
      {
        l: [
          "[[binary-text|Binary to Text]] — convert between text and its binary representation.",
          "[[hex-text|Hex to Text]] — convert between text and hex, the representation you see most often in network tools and debuggers.",
          "[[caesar-cipher|Caesar Cipher]] — shift letters by a fixed amount, the classic classroom cipher.",
          "[[rot13-encoder|ROT13 Encoder]] — rotate letters by 13, a special case that is its own inverse.",
        ],
      },
      {
        p:
          "These are useful for exactly two things. First, understanding how text becomes bytes, which is the mental model you need whenever anything looks garbled. Second, actually debugging: when a payload shows up as hex, the [[hex-text|Hex to Text]] converter is how you find out what it says.\n\nThey are not useful for hiding anything. ROT13 has no key — the shift is public — so it hides nothing from anyone who knows what ROT13 is. The Caesar cipher has 25 possible shifts, which a human breaks in minute one.",
      },

      { h: "The two that format things" },
      {
        l: [
          "[[phone-formatter|Phone Number Formatter]] — normalise phone numbers into a consistent format.",
          "[[file-size-converter|File Size Converter]] — convert between KB, MB, GB and TB, with the decimal and binary distinction explained.",
        ],
      },
      {
        p:
          "The file size converter has one genuinely valuable output: it tells you why a drive advertises a bigger number than your computer reports. Vendors sell in powers of ten, operating systems report powers of two, and the gap is about 7 percent at every scale. That is not a fault, it is two conventions.",
      },

      { h: "A worked example: the garbled API response" },
      {
        p:
          "A webhook is failing validation and the payload in the log looks like `\\x48\\x65\\x6c\\x6c\\x6f`. This is a ninety-second diagnosis.",
      },
      {
        l: [
          "**1. Convert.** Paste `48656c6c6f` into the [[hex-text|Hex to Text]] converter — the result is `Hello`. It was never garbled, just encoded.",
          "**2. Check the shape.** Something upstream is hex-encoding the payload before signing. The signature was computed over the original text and validated against the hex, so the comparison fails.",
          "**3. Rule out the other direction.** If the log had shown readable text, the problem would have been the reverse: signing the encoded form.",
          "**4. Confirm the size claim.** If the same log reports a 1.2 MB payload, the [[file-size-converter|File Size Converter]] settles whether that is decimal or binary before anyone argues about a quota.",
        ],
      },

      { h: "Frequently asked questions" },
      {
        p:
          "**Is the password generator safe if everything runs in the browser?** Yes, and more so than a server-based one: the password is generated on your machine and never transmitted, so there is nothing to intercept, log or breach. The trade-off is that you cannot recover a password you did not save.\n\n**Can I trust the virtual coin flip?** For casual decisions, yes. For anything with money or prizes attached, use a source you can audit.\n\n**Are the ciphers secure?** No. None of them. ROT13 and Caesar ciphers have no secret key and exist to teach encoding, not to protect anything.\n\n**Do these work offline?** Once a page has loaded, yes — everything is local.\n\n**Is there a limit on text length for the converters?** Only your device's memory, since nothing is sent anywhere.",
      },

      { h: "The one-line version" },
      {
        p:
          "Long unique passwords beat short clever ones, a QR code is only as good as the data inside it, check timezone offsets rather than computing them, and encoding is not encryption.",
      },
    ],
  },
  {
    slug: "base64-is-not-encryption",
    metaTitle: "Base64 Is Not Encryption: What the Encoder Actually Does",
    title: "Base64 Is Not Encryption: A Field Guide to What the Encoder Actually Does",
    description:
      "Why Base64 is reversible by anyone, why Unicode breaks btoa(), where the 33 percent size increase comes from, and when inlining an image as a data URI is a mistake.",
    date: "2026-11-10",
    updated: "2026-11-10",
    readingTime: "11 min read",
    category: "Developer Tools",
    blocks: [
      {
        p:
          "Base64 shows up in certificate files, HTTP headers, data URIs, JSON payloads and debugging logs. It also shows up in security reviews, where somebody has used it to hide a value and is surprised to learn they have hidden nothing at all.\n\nThe confusion is understandable: encoded output looks scrambled. But scrambled is not the same as protected. This guide is about what the transformation actually does, where its edges are, and the specific failure modes you will hit in a browser — including one that only appears when your text contains a character outside Latin-1.",
      },
      { h: "What the transformation actually does" },
      {
        p:
          "Base64 takes a stream of bytes and rewrites it using 64 printable ASCII characters: A–Z, a–z, 0–9, plus two more symbols and a padding character. It works in groups of three input bytes (24 bits), splitting them into four 6-bit chunks, each of which maps to one character in that alphabet. Three bytes in, four characters out.\n\nThat four-for-three ratio is the whole explanation for the size increase. Encoded data is almost exactly one third larger than the original, before you account for line wrapping. A 300 KB image becomes roughly 400 KB of text. Nothing is compressed, deduplicated or optimised; the operation is purely representational, and it is completely reversible.",
      },
      {
        l: [
          "**No key is involved.** There is no secret, no password and no parameter that changes the output. Two people encoding the same bytes get the same string.",
          "**It is not a hash.** A hash is one-way and fixed length; Base64 preserves every input bit and can be undone by anyone. If you need to verify that two files match, use the [[md5-generator|MD5 / SHA Hash Generator]] instead.",
          "**It is not compression.** It makes data bigger, always. Its only job is to make binary data safe to carry through a channel that expects text.",
        ],
      },
      { h: "Why 'reversible by anyone' matters in practice" },
      {
        p:
          "The distinction between encoding, hashing and encryption is not academic. Encoding answers 'how do I carry these bytes through a text-only channel'. Hashing answers 'are these two things the same, without storing the thing'. Encryption answers 'who is allowed to read this'. Only the third has an access control story.\n\nA Base64 string in a URL, a cookie or a log file is plaintext with extra steps. `dXNlcjpwYXNzd29yZA==` decodes to `user:password` in any decoder, including the [[base64-encoder|Base64 Encoder / Decoder]] on this site. HTTP Basic authentication uses exactly this pattern and is safe only because TLS protects the transport, not because the header is unreadable. If you ever see Base64 described as a way to protect a secret, the correct response is to ask where the key is. There isn't one.",
      },
      {
        b:
          "A useful mental test: if you can write down the decoding steps in one sentence without mentioning a password, the value is not protected. Base64 decoding is 'split into four-character groups and map each character back to six bits'. That is the entire algorithm.",
      },
      { h: "The Unicode wall: why btoa() throws" },
      {
        p:
          "Here is the browser-specific part that catches people. The built-in `btoa()` function does not accept a JavaScript string in the general sense. It accepts a binary string in which every character code is between 0 and 255 — effectively Latin-1. Pass it 'hello' and it works. Pass it '你好' or an emoji and it throws `InvalidCharacterError: The string to be encoded contains characters outside of the Latin1 range`.\n\nThis is not a bug in `btoa`. JavaScript strings are UTF-16, so a single é, 中 or 🙂 is a code unit (or a surrogate pair) whose numeric value is far above 255. Base64 operates on bytes, and the browser is refusing to guess how you want your characters turned into bytes.",
      },
      {
        p:
          "The encoder on this site handles it with a three-step bridge: `btoa(unescape(encodeURIComponent(input)))` for encoding, and `decodeURIComponent(escape(atob(input)))` for decoding. `encodeURIComponent` first produces UTF-8 percent-encoded bytes; `unescape` turns each `%XX` into a single character whose code equals that byte; `btoa` then encodes those bytes. Decoding reverses each step. `escape` and `unescape` are deprecated legacy APIs, but they remain the shortest reliable byte-string bridge in a browser; a modern equivalent uses `TextEncoder` and builds a binary string from the resulting `Uint8Array`.",
      },
      {
        b:
          "The consequence that matters: the output is Base64 of **UTF-8 bytes**, not of some other encoding. If the receiving side decodes with a Latin-1-only decoder, non-ASCII text comes back as mojibake. When a decoded value looks garbled, this is the first thing to check — not the Base64 itself. The [[unicode-converter|Unicode Converter]] and [[hex-text|Hex to Text]] converter help you inspect what the bytes actually say.",
      },
      {
        p:
          "There is a second, quieter edge: because the encoder catches any exception and reports `Invalid Base64 string.` on decode, a whitespace-corrupted string and a genuinely wrong string produce the same message. Base64 copied out of a PDF, an email with hard line wraps, or a wrapped terminal often contains newlines or spaces. Some decoders tolerate them and some do not. Strip whitespace before decoding and check that the remaining length is a multiple of four; that resolves a large share of 'invalid' reports.",
      },
      { h: "Three characters that break URLs" },
      {
        p:
          "The standard Base64 alphabet includes `+`, `/` and `=`. All three are meaningful in URLs. `+` in a query string is commonly interpreted as a space by form decoders, `/` changes path segmentation, and `=` collides with parameter separators. A token that decoded perfectly a moment ago can arrive at your server subtly changed.",
      },
      {
        l: [
          "**URL-safe variant:** replace `+` with `-`, `/` with `_`, and usually drop the `=` padding. This is the form used by JWTs and many APIs. It is not what a standard encoder emits, so convert deliberately.",
          "**Or percent-encode it:** running the string through the [[url-encoder|URL Encoder / Decoder]] keeps the standard alphabet intact and makes the intent explicit. This is the safer choice when you do not control the receiver.",
          "**Never assume the receiver normalises:** if a value crosses a boundary you do not own, write down which variant you used. Most 'token works locally, fails in production' reports are this, not a signing problem.",
        ],
      },
      { h: "When inlining an image is a mistake" },
      {
        p:
          "A data URI such as `data:image/png;base64,...` removes an HTTP request, which sounds like a free performance win. Three costs usually outweigh it: the payload is about 33 percent larger, it cannot be cached independently of the document, and it is re-downloaded every time the HTML changes. Inlining a 2 KB icon used once in a single email template is reasonable. Inlining a 40 KB logo used across a site is a regression.",
      },
      {
        l: [
          "**Good fit:** a tiny icon under a few kilobytes, used once, on a page where an extra round trip genuinely hurts.",
          "**Bad fit:** anything repeated across pages, anything the browser should cache, anything large enough to delay HTML parsing.",
          "**Check the trade:** the [[image-to-base64|Image to Base64]] converter gives you the string; the [[file-size-converter|File Size Converter]] makes the decimal-versus-binary size difference explicit before you argue about a budget.",
        ],
      },
      { h: "A repeatable way to diagnose a mystery Base64 string" },
      {
        p:
          "When an unfamiliar encoded value turns up in a log, resist the urge to paste it into a search engine. Work through it in order — each step rules out a class of causes.",
      },
      {
        l: [
          "**1. Inspect the shape.** Strip whitespace, check the length is a multiple of four, look for trailing `=` padding, and note whether `-` or `_` appear (URL-safe variant).",
          "**2. Decode once.** Use the [[base64-encoder|Base64 Encoder / Decoder]]. If it fails, suspect whitespace or a truncated copy before suspecting the data.",
          "**3. Decide what you are looking at.** Readable UTF-8 text is one thing; arbitrary bytes are another. Feed the result to the [[hex-text|Hex to Text]] converter when the output is not printable — a PNG begins with a recognisable byte signature, and a gzip stream has one too.",
          "**4. Only then interpret.** A JWT has three dot-separated segments. A PEM block has header and footer lines. A Basic auth header decodes to `user:password`. Identifying the container first stops you from misreading the contents.",
        ],
      },
      { h: "Frequently asked questions" },
      {
        p:
          "**Is Base64 secure for storing passwords in a config file?** No. It is plaintext. Anyone with the file has the value.\n\n**Why is my encoded string longer than the file?** Because three bytes become four characters. That is expected, not a failed compression.\n\n**Why does encoding Chinese text fail in some tools?** Those tools call `btoa()` directly on a UTF-16 string. The encoder here bridges through UTF-8 first, so it handles non-ASCII input.\n\n**Can I safely put the output in a URL?** Not without either switching to the URL-safe alphabet or percent-encoding it. `+`, `/` and `=` are the problem characters.\n\n**Does decoding ever lose data?** No, if the string is intact. Base64 is a bijective mapping over bytes. What it can lose is the *interpretation* of those bytes — whether they were UTF-8, Latin-1 or a binary format — and that information never travelled with the string.",
      },
      { h: "The one-line version" },
      {
        p:
          "Base64 is a transport format for bytes, not a security control. It grows data by a third, needs a UTF-8 bridge for non-ASCII text, needs care around URLs, and always decodes back to exactly what went in — which is precisely why you should never put anything secret into it.",
      },
    ],
  },
  {
    slug: "data-format-conversion-traps",
    metaTitle: "JSON, YAML, XML, CSV: Where Conversions Quietly Lose Data",
    title: "JSON, YAML, XML and CSV: Where Format Conversions Quietly Lose Your Data",
    description:
      "A code-level look at what actually changes when data moves between JSON, YAML, XML and CSV: string coercion, nested objects, repeated XML tags, and YAML's boolean surprises.",
    date: "2026-11-10",
    updated: "2026-11-10",
    readingTime: "12 min read",
    category: "Developer Tools",
    blocks: [
      {
        p:
          "A format converter looks like a translator: same content, different spelling. That model is wrong in a specific and expensive way. JSON, YAML, XML and CSV do not describe the same kind of thing, so moving between them is not translation — it is a projection, and projections lose information.\n\nThe [[data-converter|Data Converter]] on this site supports all four in every direction. Its implementation is a useful specimen because it is small enough to read in full and honest enough to show exactly where the loss happens. What follows is a map of those seams, so you can predict the result before you paste a customer's spreadsheet into a production import.",
      },
      { h: "Four formats, four different data models" },
      {
        p:
          "Before any conversion, it helps to say what each format can natively express. The gaps between these lists are where your data goes missing.",
      },
      {
        l: [
          "**JSON:** objects, arrays, strings, numbers, booleans and null. Ordered object keys in practice, no comments, no dates as a distinct type.",
          "**YAML:** a superset in spirit — nested maps, sequences, scalars, plus implicit typing that guesses whether a scalar is a number, a boolean or a timestamp.",
          "**XML:** an ordered tree of elements with text content and attributes. It has no native concept of an array, a number or a boolean; everything is text until a schema says otherwise.",
          "**CSV:** a flat table of rows, each row a list of strings. No nesting, no types, no null distinct from empty string, no metadata about what any column means.",
        ],
      },
      {
        p:
          "Notice that CSV is the narrowest by a wide margin and YAML is the most ambitious. Converting from a narrow model into a rich one adds nothing back: a value that arrived as text cannot be reconstructed as a number with any confidence. Converting the other way has to throw structure away.",
      },
      { h: "CSV: every value becomes a string" },
      {
        p:
          "The CSV reader here builds each row with a line equivalent to `o[header || colN] = cells[i] ?? ''`. There is no type inference at all. Paste `name,age,active` followed by `Ada,42,true` and the resulting objects are `{ name: 'Ada', age: '42', active: 'true' }` — strings, every one of them. Convert that straight to JSON and you get quoted numbers and a quoted boolean. Downstream code that checks `age > 18` may still appear to work because JavaScript coerces, while code that checks `active === true` silently never matches.",
      },
      {
        l: [
          "**Empty and missing collapse.** An absent trailing cell becomes `''`, and a cell that literally contained an empty string also becomes `''`. You cannot distinguish 'not provided' from 'provided as blank' after the round trip.",
          "**Blank headers get synthetic names.** An empty column heading becomes `col0`, `col1` and so on, keyed by position. Rename a column in the source and every downstream mapping breaks.",
          "**Extra cells are dropped.** The row builder iterates over the header array, so a row with more cells than the header quietly loses the surplus.",
          "**Whitespace-only lines are discarded** before parsing, which is usually helpful and occasionally removes a meaningful blank record.",
        ],
      },
      {
        b:
          "One real boundary worth knowing: this reader splits the input on line breaks first, then parses quotes within each line. It correctly handles quoted commas, escaped double quotes (`\"\"` inside a field becomes one `\"`), and quoted delimiters — but a newline **inside** a quoted field will split the row. If your CSV has multi-line addresses or free-text descriptions, use a full RFC 4180 parser or a spreadsheet import instead, and check the row count afterwards.",
      },
      {
        p:
          "The writer has its own set of decisions. It collects the union of all keys across all rows into a `Set`, so column order follows first appearance and every row is padded to the same width. Values containing a comma, a double quote or a newline get quoted, with internal quotes doubled. Values that are `null` or `undefined` become an empty cell. And because the quoting helper calls `String(x)` on whatever it receives, a nested object serialises as the literal text `[object Object]` and an array such as `[1, 2]` becomes the string `1,2` (then gets quoted because of the comma).",
      },
      {
        l: [
          "**Flatten before you convert.** Turn nested objects into explicit scalar columns with names like `address_city`. Do not let `String()` make that decision for you.",
          "**Check the union.** If one row has a key no other row has, the output gains a column that is empty almost everywhere. That is correct behaviour and a common surprise.",
          "**Re-read the output.** A five-second look at the generated CSV catches `[object Object]` before it reaches an import job.",
        ],
      },
      { h: "XML: attributes disappear, and one child is not the same as two" },
      {
        p:
          "The XML reader here walks child elements and reads `textContent`. It never looks at attributes. `<user id='42'>Ada</user>` becomes `{ user: 'Ada' }` and the identifier is simply gone. If your XML carries ids, statuses, units or language tags as attributes — and most real XML does — a conversion that ignores them is lossy in a way that is easy to miss because the output still looks plausible.",
      },
      {
        p:
          "The second XML trap is structural. When the reader meets repeated sibling tags, the first occurrence is stored as a scalar and the second causes it to be replaced by an array; a third appends. So a document with one `<item>` produces a single object, while the same document with two `<item>` elements produces an array. Consumer code written against the one-item sample breaks on the two-item real data. This is the single most common XML-to-JSON production bug, and it is not a parser defect — XML has no array type, so every converter has to invent a rule.",
      },
      {
        l: [
          "**Attributes** are not read. Move them into child elements before converting, or use a schema-aware converter.",
          "**Mixed content** (text with elements interleaved) collapses into concatenated text; the element boundaries disappear.",
          "**The root is wrapped:** the result is keyed by the root tag name, adding one level you may not expect.",
          "**On the way out**, key names are sanitised — invalid characters become `_`, names starting with a digit get a leading `_`, and an empty name becomes `field`. `null` becomes a self-closing element and arrays become repeated sibling tags rather than a wrapping container.",
        ],
      },
      { h: "YAML: implicit typing and the Norway problem" },
      {
        p:
          "YAML readers guess types. That convenience has a famous failure mode: in YAML 1.1, the unquoted scalars `yes`, `no`, `on`, `off`, `y` and `n` are booleans. A country code list containing `NO` for Norway can be parsed as `false`. Quoted values are safe, but you rarely control the file you were handed. Dates are similarly ambiguous — an unquoted `2026-11-10` may become a Date object rather than a string — and values like `0777` or `1e3` can change type on the way in.",
      },
      {
        b:
          "If a field is a code, an identifier, a version string or a phone number, quote it in YAML. The three minutes this takes is cheaper than explaining why Norway disappeared from a report. When consuming someone else's YAML, inspect the parsed types before trusting the values, not the raw text.",
      },
      {
        p:
          "On the output side this converter calls `yaml.dump(value, { noRefs: true })`. That option deliberately expands repeated references into full copies instead of emitting anchors and aliases. The result is larger but more portable, because the reader does not need to support alias resolution. It is a good default for data that will be pasted into another tool; it is a poor default if you are round-tripping a large object graph where identity mattered.",
      },
      { h: "JSON is the strict one, and that is a feature" },
      {
        p:
          "The JSON path is a bare `JSON.parse` on input and `JSON.stringify(value, null, 2)` on output. `parse` rejects trailing commas, comments, single quotes, `NaN`, `Infinity` and `undefined`. The other three formats are all more permissive, which means YAML → JSON and XML → JSON usually succeed while JSON → YAML is the direction most likely to fail on hand-edited input. That asymmetry is worth remembering when a conversion chain suddenly breaks halfway through.\n\n`stringify` has its own quiet edits: `undefined` properties vanish, `NaN` and `Infinity` become `null`, `Date` objects become ISO strings, and functions are dropped. None of these raise an error. If a field disappears after a round trip, this is where to look first. Use the [[json-validator|JSON Validator]] when you need a strict pass or fail answer rather than a pretty print, and the [[json-formatter|JSON Formatter]] when you only need to read the shape.",
      },
      { h: "A round-trip test that actually catches the loss" },
      {
        p:
          "Comparing the converted text to the original text proves nothing — different spacing, key order and quoting will always differ. Compare the **structure** instead, and do it before the data touches anything important.",
      },
      {
        l: [
          "**1. Convert A → B → A** with the [[data-converter|Data Converter]] and diff the two A representations semantically, not as strings. Types, nulls and array-versus-scalar shape are what matter.",
          "**2. Include the awkward row.** One nested object, one empty value, one numeric-looking string, one repeated XML tag, one `yes` or `NO` scalar. A sample with only clean flat strings will pass every test and tell you nothing.",
          "**3. Count the rows and keys.** Silent row loss (extra CSV cells, whitespace-only lines) and silent column gain (the union rule) are both visible in a count.",
          "**4. Decide the types before importing.** If a column is an integer, cast it explicitly at the boundary. Do not rely on a formatter to have guessed for you.",
        ],
      },
      { h: "Choosing a format on purpose" },
      {
        l: [
          "**Config with nesting and humans editing it:** YAML, with codes quoted and a linter in CI.",
          "**APIs and storage:** JSON. Strictness is what makes it predictable across languages.",
          "**Document interchange with an existing schema or attributes:** XML, with a real parser that reads attributes.",
          "**Spreadsheets, flat exports and bulk imports:** CSV, with an explicit schema describing each column's type and null handling.",
        ],
      },
      { h: "Frequently asked questions" },
      {
        p:
          "**Why did my numbers come back as strings?** CSV has no type system. Every cell is text until you declare otherwise.\n\n**Why is there a column full of blanks?** The CSV writer emits the union of all keys across all rows, so a key present in one row appears as an empty cell in every other row.\n\n**Why did my nested object become `[object Object]`?** The quoting helper converts values with `String()`. Flatten nested structures into scalar columns first.\n\n**Is a round trip lossless?** Between JSON and YAML, usually, for simple data. Any path through CSV or XML is lossy by construction.\n\n**Does the conversion upload my file?** No. The parser and serialiser run in your browser; nothing is sent to a server. That matters most when the spreadsheet contains customer data.",
      },
      { h: "The one-line version" },
      {
        p:
          "Treat every conversion as lossy until you have proved otherwise on a deliberately awkward sample. CSV flattens and stringifies, XML drops attributes and invents arrays, YAML guesses types, and JSON quietly discards what it cannot represent. The format you choose is a data model decision, not a file extension.",
      },
    ],
  },
  {
    slug: "unix-timestamp-traps",
    metaTitle: "Unix Timestamps: Seconds, Milliseconds, Timezones and 2038",
    title: "Unix Timestamps: The Three Bugs Hiding Inside One Number",
    description:
      "How a 10-digit and a 13-digit number get confused, why the same date string produces different timestamps on different machines, and what actually happens in 2038.",
    date: "2026-11-10",
    updated: "2026-11-10",
    readingTime: "11 min read",
    category: "Developer Tools",
    blocks: [
      {
        p:
          "A Unix timestamp is a single integer with no formatting, no locale and no ambiguous month names. It looks like the safest way to represent a moment in a log line, an API response or a database column. It is also the carrier of three separate bugs that routinely survive code review, because each one produces a plausible-looking answer rather than an error.\n\nThe [[timestamp-converter|Timestamp Converter]] on this site displays UTC and local time side by side and states which unit it detected. Both of those are deliberate responses to the problems below.",
      },
      { h: "Bug one: the unit is not in the number" },
      {
        p:
          "Unix time is conventionally a count of seconds since 1970-01-01T00:00:00Z. JavaScript's `Date.now()` returns milliseconds. Both are plain integers, and both appear constantly in the same log files: a backend writes seconds, a frontend writes milliseconds, and the two get aggregated without anyone noticing. Today a seconds value has ten digits and a milliseconds value has thirteen, so the difference looks obvious — until a converter tries to infer it.",
      },
      {
        b:
          "A concrete failure, found while writing this guide: the converter here previously treated a value as milliseconds only when it exceeded `9999999999999`. A 2026 millisecond timestamp is about `1.76e12`, which is **smaller** than that threshold, so it was interpreted as seconds, multiplied by 1000 again, and rendered as a date in the year 57830 — with no error, because the resulting `Date` was technically valid. The threshold has since been changed to `1e11`, and the result now states 'Input interpreted as seconds' or 'Input interpreted as milliseconds' so a wrong guess is visible instead of silent.",
      },
      {
        l: [
          "**Choose a magnitude boundary, not a digit-count ceiling.** `1e11` separates today's ten-digit seconds from thirteen-digit milliseconds, and covers millisecond values back to 1973 and second values forward past the year 5000.",
          "**State the detected unit in the output.** Any heuristic can be wrong at the edges; a silent guess is the actual defect, not the guess itself.",
          "**Watch for other units.** Microseconds (16 digits) and nanoseconds (19 digits) are common in tracing systems and high-resolution logs. Do not extend a seconds-or-milliseconds heuristic to cover them — read the producer's contract.",
          "**Put the unit in the field name:** `created_at_ms`, not `created_at`. This single naming habit removes an entire class of incident.",
        ],
      },
      { h: "Bug two: the same date string, two different answers" },
      {
        p:
          "Converting a human date into a timestamp has the opposite problem: the input carries no timezone. A `datetime-local` form field produces something like `2026-11-10T09:30`, with no `Z` and no offset. Passing that to `new Date(...)` makes the browser parse it in its **own local timezone**. On a machine set to UTC+8 the result is 01:30 UTC; on a machine set to UTC+0 it is 09:30 UTC. Same string, same code, timestamps eight hours apart.",
      },
      {
        p:
          "This is why the converter deliberately prints both `toISOString()` (always UTC) and `toString()` (the browser's local zone). Seeing `2026-11-10 01:30:00 UTC` next to a local rendering of `09:30` makes the gap explicit rather than letting one of them look authoritative on its own. It is also why a stored timestamp should always be UTC and only be converted at the display boundary — the [[world-clock|World Clock]] exists because computing offsets from memory, especially around daylight saving, is the other half of this bug.",
      },
      {
        l: [
          "**Store UTC, display local.** Never store a local wall-clock time without an offset alongside it.",
          "**Make the offset explicit** in any string you pass across a boundary: append `Z` or `+08:00`. A bare datetime is ambiguous by definition.",
          "**Put the timezone in invitations and logs**, not just the hour. '14:00 UTC+8' survives a reader in another country; '2pm' does not.",
        ],
      },
      {
        b:
          "One precise detail that surprises people: Unix time does **not** count leap seconds. Every day is treated as exactly 86,400 seconds, so the integer is continuous while UTC occasionally inserts a second. For ordinary application logging the difference is irrelevant; for systems that need true UTC alignment, it is a real distinction between 'seconds since the epoch' and 'elapsed SI seconds'.",
      },
      { h: "Bug three: range, negatives and the 2038 line" },
      {
        p:
          "The well-known 2038 problem is an overflow in systems that store `time_t` as a signed 32-bit integer: the largest representable second is 2^31−1, reached at 2038-01-19T03:14:07Z. JavaScript is not affected — `Date` stores milliseconds in a double and covers roughly ±8.64e15 ms, or about 273,790 years either side of the epoch. But a timestamp rarely lives only in JavaScript. It crosses into a C service, a database column typed as `INT`, or an API contract with a 32-bit assumption somewhere downstream, and the failure appears at that boundary rather than in your code.",
      },
      {
        l: [
          "**Negative values are legal.** `−86400` is 1969-12-31T00:00:00Z. Validators that reject any negative number are wrong, and historical or backfilled data is where this surfaces.",
          "**Check `isNaN(date.getTime())`, not truthiness.** An invalid `Date` is still an object, so a simple existence check passes while every method returns NaN.",
          "**Zero is a real value.** 1970-01-01 is not 'unset'; sentinel values and falsy checks collide here more often than people expect.",
          "**Seconds truncate.** Converting millisecond precision to seconds loses ordering within that second. If log ordering matters, keep the milliseconds or add a sequence number.",
        ],
      },
      { h: "A four-step routine for reading a timestamp from a log" },
      {
        p:
          "When an incident hinges on when something happened, the fastest reliable path is short and boring. The point of each step is to remove one of the three ambiguities above before forming a theory.",
      },
      {
        l: [
          "**1. Establish the unit from the producer**, not the digits. If that is impossible, use magnitude as a fallback and treat the result as provisional. The [[timestamp-converter|Timestamp Converter]] now names the unit it assumed.",
          "**2. Read the UTC rendering first.** `2025-11-10 18:40:00 UTC` is unambiguous. Only afterwards look at the local rendering to compare against a colleague's screenshot.",
          "**3. Align with a known event.** Compare the UTC instant against the deploy window or the alert time. The [[date-difference|Date Difference Calculator]] is useful when the question is an interval rather than an instant.",
          "**4. Write the conclusion with its zone attached.** 'Created at 01:30 UTC on 11 Nov (09:30 UTC+8)' prevents the same argument from being had again tomorrow.",
        ],
      },
      { h: "How to store and name timestamps" },
      {
        l: [
          "**Prefer integer milliseconds in JavaScript services**, integer seconds elsewhere, and say which in the schema. Do not mix within one field.",
          "**Always UTC.** Store the zone of the *user* separately if you need it; do not bake it into the instant.",
          "**Use ISO 8601 strings at human-facing API boundaries** where readability beats compactness, and keep the `Z` on the end.",
          "**Distinguish an instant from a duration.** A duration in seconds is not a Unix timestamp, and the [[time-converter|Time Converter]] is the right instrument for it.",
        ],
      },
      { h: "Frequently asked questions" },
      {
        p:
          "**Why did a valid-looking timestamp produce a date thousands of years in the future?** It was almost certainly milliseconds interpreted as seconds (or the reverse). Check which unit the converter says it detected.\n\n**Why do two machines disagree on the same date input?** A bare datetime string is parsed in each machine's local timezone. Add an explicit offset.\n\n**Is 2038 a problem in JavaScript?** Not in `Date` itself, but the systems your value passes through may still use 32-bit time.\n\n**Can a timestamp be negative?** Yes, for moments before 1970. It is a normal value.\n\n**Does the converter need my timezone?** It reads it from the browser to show the local rendering alongside UTC. Nothing is sent anywhere; the calculation runs in the page.",
      },
      { h: "The one-line version" },
      {
        p:
          "The integer is not self-describing: it does not say what unit it counts, which timezone a human typed it in, or how wide the receiving system is. Name the unit, store UTC, display local, and make any guess visible. Everything else about timestamps is arithmetic.",
      },
    ],
  },
  {
    slug: "your-character-count-is-wrong",
    metaTitle: "Why Your Character Count Is Wrong: UTF-16, Emoji and Grapheme Clusters",
    title: "Your Character Count Is Wrong (And So Is Your Word Count)",
    description:
      "A string has at least three different lengths. A close reading of how browser-based word counters, letter counters and Unicode escapers actually compute their numbers — and which definition to use for limits, storage and billing.",
    date: "2026-11-10",
    updated: "2026-11-10",
    readingTime: "11 min read",
    category: "Developer Tools",
    blocks: [
      {
        p:
          "Ask three people how long the string `👨‍👩‍👧‍👦` is and you will get three defensible answers: one, seven, or eleven. All three are correct, depending on whether you are counting what a human sees, what Unicode calls a code point, or what JavaScript stores in memory. Most counter tools silently pick one of these and label it 'characters', which is where the trouble starts.\n\nThis is not an abstract concern. Character limits in forms, database column widths, SMS billing, social platform post limits and 'words read per minute' estimates all depend on that choice. When the number is wrong, a user gets their text truncated mid-glyph, a database rejects a value that appears to fit, or an analytics dashboard reports a reading time that nobody can reproduce.",
      },
      { h: "Three different things called a character" },
      {
        l: [
          "**Grapheme cluster** — what a reader perceives as one symbol. The family emoji above is one grapheme, even though it is built from several emoji joined by invisible zero-width joiners.",
          "**Code point** — one Unicode scalar value. The family emoji is seven code points: four people, three joiners. A flag such as 🇨🇳 is two regional indicator code points.",
          "**UTF-16 code unit** — the 16-bit slot JavaScript strings are made of. Code points above U+FFFF need a surrogate pair, two slots. The family emoji is eleven of these.",
        ],
      },
      {
        p:
          "JavaScript's `String.prototype.length` counts UTF-16 code units, not characters in any human sense. That is a language design decision dating to the mid-1990s, when Unicode fit in 16 bits, and it is not going to change because changing it would break the web. `Array.from(s).length` and `[...s].length` count code points instead, because the string iterator walks scalar values. Neither counts graphemes; for that you need `Intl.Segmenter`.",
      },
      {
        b:
          "Measured on the family emoji: `'👨‍👩‍👧‍👦'.length` is 11, `[...'👨‍👩‍👧‍👦'].length` is 7, and `Intl.Segmenter` with `granularity: 'grapheme'` reports 1. Three numbers from one symbol, all from standard browser APIs.",
      },
      { h: "What a browser word counter actually computes" },
      {
        p:
          "The [[word-counter|Word Counter]] on this site is a compact example of the whole problem. Its `count()` function is short enough to read in one sitting, and every line makes a specific assumption about what text is.",
      },
      {
        l: [
          "`text.trim().split(/\\s+/).length` — words are runs of non-whitespace separated by ASCII-ish whitespace.",
          "`text.length` — characters are UTF-16 code units.",
          "`text.replace(/\\s/g, '').length` — the same definition, with whitespace removed.",
          "`text.split(/[.!?]+/).filter(Boolean).length` — a sentence ends at a full stop, exclamation mark or question mark.",
          "`Math.ceil(words / 200)` — a person reads 200 of those words per minute.",
        ],
      },
      {
        p:
          "Run a Chinese sentence through it and you get a striking result: `今天天气很好，我们去公园吧。` reports 14 characters and **1 word**. There are no spaces between Chinese words, so the whitespace split never fires. The reading time then comes out as one minute no matter how long the paragraph is. Japanese and Thai behave the same way. The counter is not broken — it implements a definition of 'word' that only works for space-delimited scripts, and it never tells you that.",
      },
      {
        p:
          "Sentence splitting has its own edge cases. `Dr. Smith arrived at 3.14 pm. Really!` is two sentences to a human and **four** to `split(/[.!?]+/)`: the abbreviation, the decimal point and the final `pm.` each create an artificial boundary. Ellipses, initials, version numbers and quoted sentences all do this. Regular expressions that look for punctuation cannot distinguish an abbreviation from a sentence end without a dictionary or a model.",
      },
      { h: "The letter counter has a units mismatch" },
      {
        p:
          "The [[letter-counter|Letter Counter]] is even more instructive. It iterates with `for (const c of input.toLowerCase())`, which walks **code points**, and tests each against `/[a-z]/`. But it computes the percentage denominator as `input.length`, which counts **UTF-16 code units**. The numerator and denominator are in different units.",
      },
      {
        p:
          "For pure ASCII the two agree, so the bug is invisible in the common case. Feed it text containing emoji, accented characters outside the Latin-1 range, or CJK, and the reported 'share of total characters' quietly stops being a share of anything. It also ignores every letter outside `a-z` by design — `é`, `ñ`, `ü`, `ß` and all non-Latin scripts are simply not counted. The tool says so in its hint text, which is the honest way to ship a deliberately narrow definition.",
      },
      { h: "Escaping Unicode exposes the surrogate pair" },
      {
        p:
          "The [[unicode-converter|Unicode Converter]] encodes input with `input.split('').map(c => '\\\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'))`. `split('')` splits on UTF-16 code units, so a supplementary-plane character is torn into its two surrogates. A single 😀 becomes `\\ud83d\\ude00` — two escape sequences, neither of which is a valid standalone character.",
      },
      {
        p:
          "That output is not useless: it is an accurate description of how the string is stored, and it round-trips correctly if you paste it back, because the decoder reconstructs the pair. But it cannot represent a code point above U+FFFF as `\\u{1F600}` the way modern JavaScript escape syntax allows, and it will confuse anyone who expects one escape per visible symbol. If you need code-point escapes, iterate with `for...of` and use `codePointAt(0)`.",
      },
      { h: "Which definition should you actually use?" },
      {
        l: [
          "**Form `maxlength` and legacy database `VARCHAR(n)`**: UTF-16 code units, because that is what the constraint will actually count. Use `text.length`. If your database counts bytes in UTF-8 instead, use `new TextEncoder().encode(s).length` — a CJK character is three bytes, an emoji four.",
          "**User-facing character limits**: grapheme clusters, via `Intl.Segmenter`. A user who sees one family emoji will not accept being charged eleven characters.",
          "**Cursor movement, deletion and text selection**: grapheme clusters too. Deleting half a surrogate pair produces an invalid string; deleting half a ZWJ sequence mangles an emoji.",
          "**Word counts for CJK**: whitespace splitting is the wrong instrument. Segmenters with `granularity: 'word'` and a matching locale do far better, though word segmentation in Chinese remains a research problem rather than a settled rule.",
          "**Billing and rate limits**: whatever the other party specified. SMS counts GSM-7 septets or UCS-2 code units depending on the alphabet; social platforms use their own weighted-length rules. Read the spec rather than assuming `length`.",
        ],
      },
      {
        p:
          "The [[text-trimmer|Text Trimmer]] and [[line-number-adder|Line Number Adder]] are useful here in a narrow way: they let you see exactly where a transformation cut a string relative to line boundaries. They do not change the underlying counting rule, so treat their output as a view of the same UTF-16 model, not as a different definition.",
      },
      { h: "A short checklist before you ship a counter" },
      {
        l: [
          "**Name the unit in the UI.** 'Characters (UTF-16 code units)' is ugly but unambiguous; 'Characters' alone is a promise you cannot keep.",
          "**Decide what happens at a boundary.** Truncating at `n` code units can leave a dangling high surrogate. Clamp to the nearest grapheme boundary instead.",
          "**Normalise before comparing.** `é` (U+00E9) and `e` + U+0301 look identical, have different lengths, and compare unequal without NFC normalisation via `s.normalize('NFC')`.",
          "**Test with a fixed corpus**: a ZWJ emoji sequence, a flag, a combining accent in both forms, a CJK paragraph, and a right-to-left string. These five inputs catch almost every counting bug.",
        ],
      },
      { h: "Frequently asked questions" },
      {
        p:
          "**Why does the word counter say my Chinese paragraph is one word?** It splits on whitespace. CJK text does not use spaces between words, so use a word segmenter or report characters instead.\n\n**Is `Array.from(s).length` the right character count?** It counts code points, which fixes surrogate pairs but still splits combined emoji and accented characters built from a base plus a combining mark. For visible characters use `Intl.Segmenter`.\n\n**Can I just use a library?** For grapheme-aware slicing, yes — but check whether it ships its own Unicode tables and how current they are. `Intl.Segmenter` is supported in current browsers and tracks the platform's Unicode version.\n\n**Why do two tools disagree on the same text?** They are almost certainly using different definitions. Ask which unit each one counts before assuming one is broken.\n\n**Does any of this involve sending my text anywhere?** No. These counters run in the page using built-in JavaScript APIs; the calculation never leaves the browser.",
      },
      { h: "The one-line version" },
      {
        p:
          "A string does not have a length until you say what you are counting. Pick the unit that matches the constraint you are enforcing, put its name next to the number, and test with an emoji family before you believe the result.",
      },
    ],
  },
  {
    slug: "password-strength-meters-measure-the-wrong-thing",
    metaTitle: "Password Strength Meters Measure Character Classes, Not Guessing Difficulty",
    title: "Password Strength Meters Measure the Wrong Thing",
    description:
      "A line-by-line look at what a browser password scorer and a client-side password generator actually compute: why rule-based scores reward predictable patterns, what real entropy depends on, and where the random number generation is genuinely sound.",
    date: "2026-11-10",
    updated: "2026-11-10",
    readingTime: "12 min read",
    category: "Security",
    blocks: [
      {
        p:
          "Type `aaaaaaaaaaaaaaaa1!` into a typical strength meter and it lights up green. Type `correct horse battery staple` and it may score lower. The first password is one of the worst choices a person could make — a single repeated character with two predictable suffixes — while the second is four unrelated common words. The meter is not malfunctioning. It is answering a different question from the one users think they asked.\n\nRules-based meters measure **which character classes appear in a string**. Attackers measure **how many guesses it takes to find the string**. Those two quantities are only loosely related, and the gap between them is where most bad password advice lives.",
      },
      { h: "What the scorer actually counts" },
      {
        p:
          "The [[password-strength|Password Strength Checker]] on this site is about twenty lines long, which makes it unusually easy to audit. It starts at zero and adds one point for each condition that is true:",
      },
      {
        l: [
          "length ≥ 8",
          "length ≥ 12",
          "contains a lowercase `a-z` character",
          "contains an uppercase `A-Z` character",
          "contains a digit `0-9`",
          "contains anything outside `[a-zA-Z0-9]`",
          "length ≥ 16",
        ],
      },
      {
        p:
          "Seven independent checks, so the score runs from 0 to 7 and maps to a label from Very Weak through Excellent. Running a few inputs through that exact function gives results worth sitting with:",
      },
      {
        l: [
          "`aaaaaaaaaaaaaaaa1!` — 6 points, labelled Excellent. Eighteen characters, one distinct letter, an exclamation mark.",
          "`x7!Kp` — 4 points, labelled Strong. Five characters. A modern GPU cluster exhausts a five-character search space almost instantly.",
          "`correct horse battery staple` — 5 points, Very Strong. Twenty-eight characters, no uppercase, no digits, no symbols, but four genuinely independent words.",
          "`Tr0ub4dor&3` — 5 points, Very Strong. Eleven characters built from a well-known substitution pattern that password-cracking rule sets generate automatically.",
        ],
      },
      {
        p:
          "Notice that the five-character password is one point away from the twenty-eight-character one. Every rule is binary and every rule is worth the same, so a single uppercase letter buys exactly as much score as four extra words. There is no check for repetition, no check for dictionary words, no check for keyboard walks, no check for dates, and no check against breached-password corpora. A scorer built from character-class rules cannot detect any of those, because none of them change which classes are present.",
      },
      { h: "What an attacker's cost function looks like" },
      {
        p:
          "A cracker does not try every string in order. It tries the strings people actually choose: leaked password lists, dictionary words with mutation rules, appended years and symbols, keyboard patterns, site names, and phrases from the same language as the target. Only after those are exhausted does it fall back to brute force over a character set. That is why `P@ssw0rd2026!` is a terrible password despite passing all seven checks, while a randomly generated twenty-character string is a good one even if it happens to contain no symbols.",
      },
      {
        p:
          "The quantity that matters is **entropy under the attacker's model**: roughly the base-2 logarithm of the number of candidates the attacker must try before reaching yours. If a password came from a uniform random draw over a 62-character alphabet and is 16 characters long, that is about 95 bits, and no plausible attacker will search it. If it came from a human choosing a word and decorating it, the effective candidate set might be a few million — around 22 bits — regardless of how many character classes the decoration added.",
      },
      {
        b:
          "Practical reading: a meter is a UI nudge against empty or trivially short inputs, not a security estimate. Treat 'Excellent' as 'this input satisfies seven formatting checks', nothing more.",
      },
      {
        p:
          "There is one important distinction that makes short passwords less catastrophic than they sound. An **online** attack — someone guessing against a live login — is bounded by rate limits, account lockouts, CAPTCHAs and multi-factor authentication, so even a modest password can survive if the service is competent. An **offline** attack happens after a database leak: the attacker has the hash and can try billions of candidates per second with no rate limit at all. Strength meters are often used to reassure people about the first scenario, while the second is the one that actually ends in account takeover. The right defences are different in each case, and neither is a label on a form.",
      },
      { h: "What a generator has to get right instead" },
      {
        p:
          "If the fix is to stop choosing passwords yourself, the generator has to be trustworthy. The [[password-generator|Password Generator]] here uses `crypto.getRandomValues(new Uint32Array(length))` — the browser's cryptographically secure PRNG, seeded by the operating system — rather than `Math.random()`, whose output is not designed to resist prediction. That distinction matters more than any character-class rule.",
      },
      {
        p:
          "Each random 32-bit integer is mapped into the character pool with `pool[n % pool.length]`. Because 2³² is not divisible by most pool sizes, this introduces a small **modulo bias**: with a 62-character pool, 2³² mod 62 = 4, so four characters are very slightly more likely than the rest. The size of the effect is about 1.4 × 10⁻⁶ percent — far below anything an attacker could exploit, and worth stating precisely rather than either hiding or exaggerating. A rejection-sampling loop would remove it entirely; for a browser utility the current behaviour is a reasonable trade-off, and it is honest to say so.",
      },
      {
        l: [
          "**Length dominates everything else.** Each extra character multiplies the search space by the pool size. Going from 12 to 20 characters is worth far more than adding symbols to 12.",
          "**Use a password manager and a unique password per site.** Reuse is a bigger real-world risk than almost any weakness in a single generated string.",
          "**Do not paste credentials into any page you cannot audit.** These tools run locally with no network call, which is exactly why their source can be read and checked. A live production secret is still the wrong input for a browser text box.",
          "**Prefer passphrases when a human must type or remember the value.** Four or five randomly chosen uncommon words are both memorable and high-entropy, even though a rule-based meter will call them weak.",
        ],
      },
      { h: "Hashing is a separate question entirely" },
      {
        p:
          "Generating a password and storing a password are different problems. The [[md5-generator|MD5 Generator]] exists so you can verify file checksums and inspect hash behaviour; MD5 is a fast, broken general-purpose hash and must never be used for password storage. Real authentication uses a slow, salted, memory-hard password hash such as Argon2id or scrypt, with a unique salt per credential. A 'strong' password stored as an unsalted fast hash is still exposed the moment the database leaks.",
      },
      {
        p:
          "It is also worth separating encoding from protection: [[base64-encoder|Base64]] and [[caesar-cipher|Caesar / ROT13]] are reversible transformations with no secret key. They appear in security conversations because tokens are often Base64-encoded, but encoding a password changes its appearance, not its guessability.",
      },
      { h: "Frequently asked questions" },
      {
        p:
          "**Should I trust a green strength meter?** Trust it as a format check only. It does not know whether your password is in a breach corpus or built from a common pattern.\n\n**Is a 16-character generated password enough?** If it came from a CSPRNG over a reasonable alphabet, yes for essentially all ordinary accounts. Length and randomness, not symbol variety, do the work.\n\n**Does the generator's modulo bias matter?** Not at this scale — about 1.4 × 10⁻⁶ percent for a 62-character pool. It is a correctness detail, not a practical vulnerability.\n\n**Are four random words really better than `Tr0ub4dor&3`?** Under how crackers actually work, usually yes: they enumerate decorated dictionary words early, while an independently drawn word sequence has a much larger search space.\n\n**Does the password leave my browser?** No. Generation and scoring run in the page using built-in browser APIs; there is no request to a server.",
      },
      { h: "The one-line version" },
      {
        p:
          "Stop optimising for the meter. Let a cryptographically secure generator pick a long unique value, keep it in a password manager, and reserve your judgement for the parts the meter cannot see: reuse, phishing, and how the server stores it.",
      },
    ],
  },
  {
    slug: "regex-works-in-python-fails-in-javascript",
    metaTitle: "Why a Regex Works in Python and Fails in JavaScript: Flags, Engines and Backtracking",
    title: "Why Your Regex Works in Python and Fails in JavaScript",
    description:
      "The same pattern can throw, match nothing, or hang a browser tab depending on the engine. A concrete tour of JavaScript RegExp's flag rules, missing PCRE features, Unicode behaviour and backtracking risk, checked against a working browser regex tester.",
    date: "2026-11-10",
    updated: "2026-11-10",
    readingTime: "12 min read",
    category: "Developer Tools",
    blocks: [
      {
        p:
          "A pattern copied from a working Python script is pasted into a browser tool and immediately produces `TypeError: String.prototype.matchAll called with a non-global RegExp argument`. Nothing is wrong with the pattern. The failure is an API contract that only exists in JavaScript, and it is the first of several differences that make regexes one of the least portable things developers move between languages.\n\nThe [[regex-tester|Regex Tester]] on this site is small enough to make a good case study. It constructs a regex with `new RegExp(pattern, flags)`, then collects results with `[...text.matchAll(re)]`. Both of those lines carry assumptions worth unpacking.",
      },
      { h: "The global flag is not optional here" },
      {
        p:
          "`String.prototype.matchAll` requires a global regex. Pass it `''`, `'i'` or `'m'` and it throws immediately; `'g'`, `'gi'` and `'gu'` work. That is by design: `matchAll` returns an iterator over *all* matches, and the engine needs `lastIndex` to advance, which only happens for global regexes. The tool defaults the flag field to `g` for exactly this reason, and surfaces the engine's error message rather than swallowing it.",
      },
      {
        l: [
          "**Want case-insensitive matching?** Type `gi`, not `i`. The tool does not add `g` for you, because silently rewriting flags would hide what the engine is doing.",
          "**Want multiline anchors?** `gm`, not `m`.",
          "**Want Unicode property escapes?** `gu`, not `u`.",
        ],
      },
      {
        p:
          "Related but separate is the statefulness that `g` introduces elsewhere. A global regex has a mutable `lastIndex`: calling `test()` three times on `/a/g` against `'aa'` gives `true, true, false` because the cursor advanced between calls. Reusing a global regex across functions is a classic source of intermittent bugs. `matchAll` clones the regex internally, so it does not mutate the object you passed in — checking `re.lastIndex` afterwards returns 0 — but `test()` and `exec()` absolutely do.",
      },
      { h: "Syntax that simply does not exist in JavaScript" },
      {
        p:
          "JavaScript's RegExp is specified by ECMAScript, not by PCRE, and it deliberately omits several constructs that Perl, PHP, Ruby, Java and .NET users reach for. Writing them into a JS pattern produces a `SyntaxError` at construction time, not a failed match:",
      },
      {
        l: [
          "**Possessive quantifiers** such as `a++` — SyntaxError. There is no way to tell the engine 'never give this back'.",
          "**Atomic groups** such as `(?>...)` — SyntaxError. Same missing capability.",
          "**`\\K`** (reset match start) and **`\\A` / `\\z`** (absolute anchors) — not part of the language. Use `^` and `$`, with `m` where needed.",
          "**Named groups** use `(?<name>...)` and `groups.name`. Python spells it `(?P<name>...)`; .NET accepts `(?<name>...)`. Copying the Python form into JS gives a syntax error.",
          "**Lookbehind** exists, but only since ES2018. Variable-length lookbehind is allowed in JavaScript (unlike Python, which requires fixed width), while older Safari versions before 16.4 do not support lookbehind at all. A pattern that works in Node can still break in an older browser.",
        ],
      },
      { h: "Unicode needs an explicit flag" },
      {
        p:
          "`\\p{L}` is a Unicode property escape, and in JavaScript it is inert without the `u` flag. Test `\\p{L}` against `é` with no flag and it returns false — the engine reads it as a literal `p` followed by a quantifier on `{L}` in some positions, or as an identity escape depending on the pattern. Add `u` and it correctly matches the letter. Python's standard `re` module does not support `\\p{...}` at all (the third-party `regex` module does), while .NET and Java accept it natively.",
      },
      {
        p:
          "The same trap applies to `\\d`. In JavaScript it means `[0-9]` only — testing it against the Arabic-Indic digit `٣` returns false. In Python 3, `\\d` matches Unicode decimal digits by default. A validation regex that seems stricter in JS than in Python is often just using a narrower definition of 'digit'. If you mean ASCII, say `[0-9]` and remove the ambiguity.",
      },
      { h: "Anchors and dotall are the quiet portability bugs" },
      {
        p:
          "`.` does not match a newline unless you pass the `s` (dotAll) flag; Python needs `re.DOTALL` or an inline `(?s)`. More subtle is `$`. In JavaScript, `/abc$/` does **not** match `'abc\\n'` — verified directly, it returns false. Perl, Python and PCRE-flavoured engines do let `$` match immediately before a trailing newline, so a pattern designed to tolerate a final line ending will silently fail when ported. With the `m` flag, `^` and `$` bind to line boundaries in both families, but the no-flag behaviour differs.",
      },
      {
        p:
          "Line endings compound this. Files produced on Windows contain `\\r\\n`; a pattern written as `^.*$` with `m` will often leave a trailing `\\r` inside the match. Normalise line endings before testing, or make the pattern explicit about `\\r?\\n`.",
      },
      { h: "Backtracking can freeze the whole tab" },
      {
        p:
          "JavaScript's regex engine is a backtracking engine, and it runs synchronously on the main thread. A pattern with nested quantifiers such as `(a+)+$` against a long string of `a`s followed by one `b` can require exponential work. There is no timeout, no match limit and no cancellation: the tab stops painting, stops responding to clicks, and the only remedy is to wait or close it. PCRE has backtrack limits, .NET offers a match timeout, and RE2-based engines guarantee linear time by construction. ECMAScript offers none of these.",
      },
      {
        l: [
          "**Avoid nested quantifiers** over the same character class. `(a+)+`, `(a|a)*` and `(\\s*)*` are the usual offenders.",
          "**Rewrite with concrete anchors or a split.** Often `[^,]+` or a simple `String.split` does the job in linear time.",
          "**Bound the input** in any tool that lets a user supply both the pattern and the text. Short inputs make a bad pattern merely slow rather than fatal.",
          "**Run untrusted patterns in a Worker** if you are building this into an application, so the UI thread stays responsive — though the Worker itself will still spin.",
        ],
      },
      {
        p:
          "This is a real limitation of the browser-based tester, and it is worth stating plainly: it hands the pattern directly to `new RegExp` and calls `matchAll` on the text you supply. It is excellent for checking a pattern you mostly trust against a short sample. It is not a safe sandbox for hostile patterns or megabyte-sized inputs.",
      },
      { h: "A porting checklist" },
      {
        l: [
          "**Translate the flags first.** `re.I` → `i`, `re.M` → `m`, `re.S` → `s`, and add `g` if you are using `matchAll`.",
          "**Add `u`** whenever the pattern uses `\\p{...}`, `\\u{...}` or needs correct surrogate-pair handling.",
          "**Replace unsupported syntax**: atomic groups and possessive quantifiers have no direct equivalent; simplify the pattern instead.",
          "**Reconcile named groups** and check `groups` rather than numeric indices when porting from Python.",
          "**Test with a trailing newline, a CRLF pair, a non-ASCII letter and a non-ASCII digit.** Those four inputs expose most cross-engine surprises.",
        ],
      },
      {
        p:
          "For the surrounding workflow, the [[text-trimmer|Text Trimmer]] is useful for normalising whitespace before a match, and the [[duplicate-line-remover|Duplicate Line Remover]] handles the line-oriented cleanup that people often try to force into a single regex. Splitting one clever pattern into two boring steps is usually faster, more portable and easier to debug.",
      },
      { h: "Frequently asked questions" },
      {
        p:
          "**Why does the tester throw when I enter `i` as a flag?** `matchAll` requires a global regex. Use `gi` instead.\n\n**Why does `\\p{L}` not match accented letters?** It needs the `u` flag — enter `gu`.\n\n**Can JavaScript do atomic groups or possessive quantifiers?** No. Both raise `SyntaxError`. Rewrite the pattern to avoid ambiguous backtracking.\n\n**Does `$` match before a final newline in JavaScript?** No, unlike Perl and Python. Normalise the input or use `m` with explicit line handling.\n\n**Is it safe to paste a regex from an untrusted source?** Treat it like untrusted code: a catastrophic-backtracking pattern can freeze the tab. Keep the test text short, since everything runs locally in your browser with no server-side timeout.",
      },
      { h: "The one-line version" },
      {
        p:
          "A regex is not a portable string — it is a program compiled by a particular engine with particular flags. When one behaves differently, check the flag set and the feature list before you check the pattern.",
      },
    ],
  },
  {
    slug: "unit-converter-floating-point",
    metaTitle: "Why a Unit Converter Disagrees With Itself at the Sixth Decimal",
    title: "The Unit Converter That Lies at the Sixth Decimal",
    description:
      "Unit conversion looks like arithmetic until you read the formatting line. A walkthrough of parseFloat, affine temperature scales, six-decimal rounding and the inputs that quietly turn into zero — with the exact numbers each case produces.",
    date: "2026-11-10",
    updated: "2026-11-10",
    readingTime: "11 min read",
    category: "Developer Tools",
    blocks: [
      {
        p:
          "A unit converter is the kind of tool nobody expects to be interesting. Type a number, pick two units, get a number back. Yet the answer you see is the product of three separate decisions — how the input is parsed, how the conversion is composed, and how the result is rounded — and any one of them can change the last digits or, for very small values, erase the answer entirely.\n\nThe [[length-converter|Length Converter]], [[weight-converter|Weight Converter]], [[temperature-converter|Temperature Converter]] and their siblings on this site all share one small component. Reading it closely is a compact lesson in why 'just multiply by a constant' is not quite enough.",
      },
      { h: "What the shared converter actually does" },
      {
        p:
          "Each unit supplies two functions: `toBase(v)` converts into a canonical base unit, and `fromBase(v)` converts out of it. The converter parses the input with `parseFloat`, calls `units[from].toBase(v)`, then `units[to].fromBase(base)`. Finally it formats:",
      },
      {
        b:
          "`out % 1 === 0 ? out.toString() : out.toFixed(6).replace(/0+$/, '').replace(/\\.$/, '')` — an integer check, six decimal places, then two regexes that strip trailing zeros and a dangling decimal point.",
      },
      {
        p:
          "That last line is doing more work than it appears to. It is the reason `1 mile` displays as `1.609344` instead of `1.609344000`, and also the reason a value of `1e-9` metres converted to kilometres displays as **0** rather than `0.000000001`. Six decimal places is a display decision, and at sufficiently small magnitudes a display decision becomes a data-loss decision.",
      },
      { h: "parseFloat is much more permissive than a number field" },
      {
        p:
          "The input is a plain text field passed to `parseFloat`. That function reads the longest numeric prefix and ignores the rest. Feed it `12abc` and the converter computes with **12**, silently. Feed it `1,000` — a perfectly normal way to write a thousand in English — and it computes with **1**, because the comma ends the parse. A leading `+`, surrounding whitespace and exponent notation are all accepted.",
      },
      {
        p:
          "This is not a defect so much as a contract: `parseFloat` is designed for parsing CSS-like numeric prefixes, not for validating user input. When the value matters, validate before converting — use `Number(value)` with an explicit emptiness check, or a regex that rejects trailing junk and locale separators. The tool's own hint does not claim to validate; it just converts what it can read.",
      },
      { h: "Six decimals hide error as often as they reveal it" },
      {
        p:
          "Binary floating point cannot represent most decimal fractions exactly. `0.1 + 0.2` evaluates to `0.30000000000000004`, not `0.3`. Run that sum through the converter's formatting function and the output is `0.3`, because `toFixed(6)` rounds the excess away. The rounding is doing double duty: it presents a sane number of digits *and* accidentally sanitises the artefact of binary arithmetic.",
      },
      {
        p:
          "That is convenient for a quick conversion and dangerous if you treat the displayed string as an exact value. Consider the opposite end: `123456789.123456` survives `toFixed(6)` intact, so the converter will happily display fifteen significant digits — far more precision than a `double` can meaningfully guarantee, and far more than any physical measurement supports. Six *decimal places* is not six *significant figures*; for large numbers it implies precision that is not there, and for small numbers it throws away precision that was.",
      },
      {
        p:
          "Very large results take a different path. `1e21` satisfies `out % 1 === 0`, so the integer branch calls `toString()` and the display becomes `1e+21`. That is valid JavaScript number formatting, but a user expecting a unit value may not recognise it as a quantity. Exact integers above `Number.MAX_SAFE_INTEGER` (2⁵³ − 1) cannot be represented reliably at all, regardless of formatting.",
      },
      { h: "Temperature is affine, not proportional" },
      {
        p:
          "Length, weight and area conversions are pure scaling: `toBase(v) = v * k`, `fromBase(v) = v / k`. Temperature is different. The [[temperature-converter|Temperature Converter]] uses Celsius as its base and defines Fahrenheit as `toBase(v) = (v - 32) * 5/9`, `fromBase(v) = v * 9/5 + 32`, with Kelvin offset by 273.15. These are affine transforms with a translation, not ratios.",
      },
      {
        p:
          "That distinction matters the moment anyone tries to reason about *differences*. A difference of 10 °C is 18 °F, but 10 °C as an absolute reading is 50 °F. You cannot convert a temperature interval with the same formula as a temperature point. The shared `toBase`/`fromBase` structure handles point conversions correctly because each unit carries its own offset; it would be wrong to reuse those functions for a delta. Kelvin's offset also means the scale has a hard floor at absolute zero, which the converter does not enforce — a negative Kelvin input will produce a number, not a warning.",
      },
      {
        p:
          "There is also a pleasing numerical accident worth checking rather than assuming: converting 98.6 °F to Celsius through `(98.6 - 32) * 5/9` yields exactly `37` in IEEE 754 double arithmetic, and converting back gives `98.6`. Most values are not so tidy. Chains of conversions — metres to feet to inches to centimetres — accumulate small errors at every step, because each intermediate result is rounded to 53 bits before the next multiplication.",
      },
      { h: "When a browser converter is the wrong instrument" },
      {
        l: [
          "**Financial and legal quantities.** Currency conversion needs decimal arithmetic with an explicit rounding policy, not binary floats and a `toFixed`. Use a decimal library or integer minor units.",
          "**Scientific or engineering values with stated uncertainty.** Six fixed decimals discard significant digits on small values and invent them on large ones. Preserve the original measurement and its error bound.",
          "**Very small or very large magnitudes.** Below about `1e-6` in the target unit the current formatter rounds to zero; above `1e21` JavaScript switches to exponent notation. Neither is a conversion error, but both are presentation traps.",
          "**Anything that must round-trip exactly.** A → B → A is not guaranteed to return the original string. If the pipeline needs that property, use rational or decimal representations throughout.",
          "**Bulk transformation.** A browser tool is for one value at a time. Converting thousands of rows belongs in a script with an auditable unit library.",
        ],
      },
      {
        p:
          "For quick sanity checks the surrounding tools help: the [[file-size-converter|File Size Converter]] deals with the related but distinct confusion between decimal (1000-based) and binary (1024-based) units, and the [[time-converter|Time Converter]] is a reminder that durations and instants are different objects — the same conceptual boundary the [[timestamp-converter|Timestamp Converter]] article covers in more depth.",
      },
      { h: "A short checklist for anyone building one" },
      {
        l: [
          "**Validate the input explicitly.** Reject trailing characters and locale separators instead of relying on `parseFloat`.",
          "**Format with significant digits, not fixed decimals**, and let the user choose the precision.",
          "**Keep the unrounded value** internally; round only for display.",
          "**Separate point conversions from interval conversions**, and enforce physical floors such as 0 K where they exist.",
          "**State the conversion factors.** A mile is exactly 1609.344 metres by international agreement; writing the constant in the source makes the number auditable.",
        ],
      },
      { h: "Frequently asked questions" },
      {
        p:
          "**Why did my tiny value become 0?** The formatter keeps six decimal places, so anything below `0.0000005` in the target unit rounds to zero. Convert to a smaller unit first.\n\n**Why did `1,000` become 1?** `parseFloat` stops at the comma. Enter `1000` without a separator.\n\n**Is the temperature formula wrong for differences?** The formula is for absolute readings. A 10-degree *difference* in Celsius is 18 degrees Fahrenheit; use the scale factor alone, without the 32 offset.\n\n**Why does `0.1 + 0.2` not show as `0.30000000000000004`?** Six-decimal formatting rounds it away. The internal floating-point value is still the long one.\n\n**Can I rely on these numbers for money or regulated measurements?** No. Use decimal arithmetic with an explicit rounding rule, and keep the original value and its uncertainty.",
      },
      { h: "The one-line version" },
      {
        p:
          "Conversion factors are exact; the surrounding float arithmetic and six-decimal formatting are not. Know which one you are looking at before you copy the number into anything that matters.",
      },
    ],
  },
  {
    slug: "wcag-contrast-ratio-formula",
    metaTitle: "Why Pure Blue Passes WCAG AA and Pure Green Fails: The Contrast Ratio Formula",
    title: "Why Pure Blue Passes WCAG AA and Pure Green Fails",
    description:
      "Contrast ratio is not about how different two colours look. A line-by-line walkthrough of the sRGB luminance formula, why the green channel carries 71.5% of the answer, where two-decimal rounding lies, and what a checker cannot tell you.",
    date: "2026-11-10",
    updated: "2026-11-10",
    readingTime: "11 min read",
    category: "Design Tools",
    blocks: [
      {
        p:
          "Put pure blue text (`#0000ff`) on white and it scores 8.59:1. Put pure green (`#00ff00`) on the same white and it scores 1.37:1. Both are fully saturated primaries at maximum channel value; one clears the 7:1 AAA threshold for normal body text, and the other fails even the 3:1 minimum for large text and UI components.\n\nNothing here is a bug in the checker. It follows directly from three coefficients in the [[contrast-checker|Contrast Checker]] on this site, and the same arithmetic sits behind almost every accessibility audit you will ever run. If you have ever picked a colour that looked crisp but failed an audit, this is the reason.",
      },
      { h: "The formula, line by line" },
      {
        p:
          "The checker takes two hex colours and turns each into three 0–255 channel values. Then it does something that trips people up: it does **not** average those channels. It first removes the sRGB gamma curve. Every channel is divided by 255 and passed through a piecewise function:",
      },
      {
        b:
          "`s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)` — a linear segment near black, and a 2.4-power curve above it. The result is linear light intensity, not the encoded byte you typed.",
      },
      {
        p:
          "Linearising matters because screen values are not proportional to emitted light. A channel at 128 is not half as bright as one at 255; after the curve it is roughly 0.216 rather than 0.5. Averaging the raw bytes would give a completely different answer. The three linearised channels are then weighted and summed as `0.2126 * R + 0.7152 * G + 0.0722 * B` to produce relative luminance `L`.",
      },
      {
        p:
          "Finally the ratio is `(L_lighter + 0.05) / (L_darker + 0.05)`. The 0.05 offset keeps the denominator away from zero for pure black and caps the scale: white against black gives `(1 + 0.05) / (0 + 0.05) = 21`, so **21:1 is the mathematical ceiling**, not a particularly good design choice. The formula takes a max and a min rather than a foreground and a background, which means it is symmetric — swapping the two colours cannot change the score.",
      },
      { h: "Why the green channel decides almost everything" },
      {
        p:
          "Those weights come from human photopic vision: the eye is most sensitive to middle wavelengths and least to short ones. Green alone contributes 0.7152 of luminance, red 0.2126, and blue 0.0722 — about ten times less than green. That single fact explains the opening puzzle. Pure green is very bright to the formula, so it sits close to white and the ratio collapses; pure blue is nearly dark, so it sits close to black and the ratio is high.",
      },
      {
        l: [
          "`#000000` on `#ffffff` → **21.00:1** — the ceiling, AA and AAA for everything.",
          "`#0000ff` on `#ffffff` → **8.59:1** — blue passes AA and AAA for normal text despite looking vivid.",
          "`#ff0000` on `#ffffff` → **4.00:1** — red passes large text at 3:1 but misses normal text at 4.5:1.",
          "`#00ff00` on `#ffffff` → **1.37:1** — green fails every threshold in the table.",
          "`#777777` on `#ffffff` → **4.48:1** — misses AA by 0.02, the classic almost-passing grey.",
          "`#767676` on `#ffffff` → **4.54:1** — one hex step darker and it passes.",
          "`#2563eb` on `#ffffff` → **5.17:1** — a common UI blue that clears AA with modest headroom.",
        ],
      },
      {
        p:
          "The practical consequence: **saturation and contrast move in opposite directions**. Adding green to a colour raises its luminance and reduces its ratio against white; adding blue lowers luminance and raises it. Designing by eye optimises for the wrong variable. This is also why a checker reports five separate verdicts rather than one — 4.5:1 for normal AA, 7:1 for normal AAA, 3:1 for large AA, 4.5:1 for large AAA and 3:1 for UI components and graphics. The ratio does not know the font size; the *threshold* does.",
      },
      { h: "Two decimals can disagree with the verdict" },
      {
        p:
          "The checker renders its score with `r.toFixed(2)` but evaluates pass/fail against the unrounded `r`. A true ratio of 4.495 displays as **4.50:1** while `r >= 4.5` is false, so the row says Fail underneath a number that appears to meet the requirement. Near the boundary this is easy to hit: `#777777` is genuinely 4.4781:1, shown as 4.48.",
      },
      {
        b:
          "If you write automated accessibility assertions, compare the raw floating-point ratio, never a string scraped from the UI. A test built on the displayed value will pass a colour that the same tool has just marked as failing.",
      },
      { h: "Three-digit hex is not portable" },
      {
        p:
          "CSS allows shorthand hex, and the two tools on this site handle it differently. The [[contrast-checker|Contrast Checker]] expands a three-digit value by duplicating each nibble, so `#f0a` becomes `#ff00aa` and scores 3.60:1. The [[color-converter|Color Converter]] uses a regex that requires exactly three two-digit groups, so the same input produces *Invalid color format. Use #RRGGBB.* Both behaviours are defensible — one follows CSS shorthand, the other validates a strict interchange format — but they are not interchangeable. Expand to six digits before you pass a value between tools, or between a design token and a test.",
      },
      { h: "HSL is a lossy projection, not another representation" },
      {
        p:
          "The Color Converter also emits HSL, and its `rgbToHsl` rounds all three outputs: hue to whole degrees, saturation and lightness to whole percentages. `#2563eb` comes out as `hsl(221, 83%, 53%)`. With only 101 possible saturation and lightness values, converting back cannot in general reconstruct the original RGB — the rounding discards information on the way out.",
      },
      {
        l: [
          "`#808080` → `hsl(0, 0%, 50%)`. When all channels are equal, hue is mathematically undefined and the code assigns 0 (red). Saturation is 0, so the arbitrary hue is invisible — until you use it as a base for generating variants.",
          "`#ff00ff` → `hsl(300, 100%, 50%)`, which happens to round-trip cleanly. Clean examples are the exception, not the rule.",
          "Any workflow that reads HSL, adjusts lightness, and writes RGB back is doing a lossy round trip. For accessible palettes, keep the original hex as the source of truth and re-run the contrast calculation on every derived value.",
        ],
      },
      { h: "What a contrast checker cannot tell you" },
      {
        l: [
          "**Semi-transparent colours.** The formula consumes opaque RGB only. An `rgba()` foreground or an 8-digit hex with alpha must be composited over its actual background first; entering the raw channel values gives a meaningless ratio.",
          "**Colour-vision deficiency and legibility.** Luminance contrast says nothing about whether two hues are distinguishable, whether a thin font weight survives anti-aliasing, or whether a busy background texture destroys readability at the same nominal ratio.",
          "**Non-text contrast.** Icons, input borders, focus rings and chart series use the 3:1 threshold, which is why the tool lists it separately. A palette can pass all text checks and still have invisible controls.",
          "**Future perceptual models.** The WCAG 2.x sRGB formula is known to be imperfect, particularly for some dark-mode pairs, and newer proposals use different perception-based maths. Compliance today is still judged against this formula, so an audit result and a perceptual opinion can legitimately disagree.",
          "**Layout and context.** The score assumes a solid background and a single foreground. Gradients, images behind text, and overlapping translucent layers need to be sampled at their worst point, not their average.",
        ],
      },
      { h: "A workflow that uses these numbers properly" },
      {
        l: [
          "**Normalise first.** Expand shorthand to six digits in the [[color-converter|Color Converter]] and keep the hex, not the rounded HSL, as the canonical token.",
          "**Test real pairs.** Run the actual foreground/background combination through the [[contrast-checker|Contrast Checker]]. Because the formula is symmetric, order does not matter — but which shade is on which surface does.",
          "**Leave headroom.** Anything between 4.5 and about 4.8 is one rounding decision away from failing. Treat 5:1 as the working target, not 4.5:1.",
          "**Re-test variants.** Colours from the [[color-palette|Color Palette]] or [[gradient-generator|Gradient Generator]] need their own measurement; a shadow from the [[text-shadow-generator|Text Shadow Generator]] does not contribute to text contrast.",
          "**Run dark mode separately.** Inverting the palette does not preserve ratios, because the luminance curve is not symmetric around the midpoint.",
        ],
      },
      { h: "Frequently asked questions" },
      {
        p:
          "**Why does pure green fail so badly?** Because green carries 0.7152 of the luminance weight. `#00ff00` has relative luminance 0.7152, close to white's 1.0, so `(1.05) / (0.7652)` is only about 1.37. Blue carries 0.0722 and behaves almost like a dark colour.\n\n**Is 21:1 the maximum possible?** Yes, for opaque sRGB colours. The 0.05 offset in both numerator and denominator fixes the ceiling at `(1 + 0.05) / (0 + 0.05) = 21`. Pure black on pure white is the only way to reach it.\n\n**Does swapping text and background change the result?** No. The implementation takes `Math.max(L1, L2)` and `Math.min(L1, L2)`, so the ratio is symmetric. The WCAG thresholds are also applied to the ratio, not to either colour individually.\n\n**Why does the display say 4.50:1 while the row says Fail?** Display uses `toFixed(2)`; the verdict uses the unrounded value. A ratio from 4.495 to just under 4.5 rounds up on screen but still fails `r >= 4.5`.\n\n**Can I generate an accessible palette by shifting HSL lightness?** Only as a starting point. HSL output here is rounded to integers, and perceptual lightness is not the same as WCAG luminance. Generate candidates in HSL if you like, then measure the final hex values.\n\n**Does passing 4.5:1 mean my page is WCAG compliant?** It satisfies one success criterion for that text pair. Font size, weight, focus indicators, non-text contrast and semantic structure are separate requirements, and this tool measures none of them.",
      },
      { h: "The one-line version" },
      {
        p:
          "Contrast ratio is a measurement of linearised luminance weighted heavily toward green, not a measurement of how different two colours look. Trust the number, but know which decisions — gamma, weights, the 0.05 offset, and two-decimal display — put it there.",
      },
    ],
  },
  {
    slug: "url-encoding-percent20-vs-plus",
    metaTitle: "encodeURIComponent vs URLSearchParams: Why %20 and + Are Not the Same",
    title: "Your URL Encoder and Your Query String Disagree About Spaces",
    description:
      "Three JavaScript encoders give three different answers for a single space. A source-level walkthrough of encodeURIComponent, encodeURI, URLSearchParams, double encoding, UTF-8 bytes, HTML entity boundaries and what new URL() silently rewrites.",
    date: "2026-11-10",
    updated: "2026-11-10",
    readingTime: "12 min read",
    category: "Developer Tools",
    blocks: [
      {
        p:
          "Ask three standard JavaScript encoders what a space should be and you get three answers. `encodeURIComponent(' ')` returns `%20`. `new URLSearchParams({ q: 'a b' }).toString()` returns `q=a+b`. `encodeURI` also produces `%20` but leaves the rest of a URL's structure intact. And `decodeURIComponent('a+b')` returns `a+b` — the plus sign is not a space to that function at all.\n\nAll four statements are true at once, and that is the root of most query-string bugs. The [[url-encoder|URL Encoder]], [[url-parser|URL Parser]] and [[html-entity-encoder|HTML Entity Encoder]] on this site are small wrappers around exactly these APIs, so reading their source is a short tour of where escaping goes wrong.",
      },
      { h: "Three character sets, one language" },
      {
        p:
          "These are not three settings of the same algorithm. Each one protects a different set of characters, because each is designed for a different position in a URL.",
      },
      {
        l: [
          "**`encodeURIComponent`** leaves `A-Z a-z 0-9 - _ . ! ~ * ' ( )` untouched and percent-encodes everything else. It is built for a *single component value*: one path segment, one parameter value.",
          "**`encodeURI`** additionally leaves `; / ? : @ & = + $ , #` alone, because it is built for a *whole URL* and must not destroy the delimiters that make the URL parseable.",
          "**`URLSearchParams`** follows the HTML form `application/x-www-form-urlencoded` rule. A space becomes `+`, and even characters that `encodeURIComponent` deliberately preserves are escaped: `!` → `%21`, `~` → `%7E`, `'` → `%27`, `(` → `%28`, `)` → `%29`.",
        ],
      },
      {
        p:
          "That last row surprises people. A value containing `!` is valid unescaped after `encodeURIComponent`, but becomes `%21` when a form serializer handles it. Both are legal; they are simply not the same encoding. If you compare an encoded string produced by one against a string produced by the other, you will get a false mismatch.",
      },
      { h: "encodeURIComponent is not a URL encoder" },
      {
        p:
          "Despite the name, feeding an entire URL to it destroys the URL. For `https://example.com/a b?q=1&x=2#frag` it returns `https%3A%2F%2Fexample.com%2Fa%20b%3Fq%3D1%26x%3D2%23frag` — the scheme colon, every slash, the question mark, the ampersand and the fragment marker are all escaped. The result is no longer a URL; it is a *value* that could be placed inside one. `encodeURI` on the same input returns `https://example.com/a%20b?q=1&x=2#frag`, which stays a URL.",
      },
      {
        b:
          "The correct pattern is to encode each component separately and join them yourself with the delimiters, or let `URLSearchParams` build the query string for you. Never run `encodeURIComponent` over a fully assembled URL and expect it to survive.",
      },
      { h: "The %20 versus + rule, precisely" },
      {
        p:
          "The plus sign is a historical convention from HTML form submission. It means space **only in a form-encoded context**. In a path segment, `+` is a literal plus. `URL.searchParams` knows this: for `?q=a+b` and `?q=a%20b` it returns `a b` in both cases. Plain `decodeURIComponent` does not — it returns `a+b` for the first and `a b` for the second.",
      },
      {
        l: [
          "**Path segments:** use `%20`. A `+` there will arrive as a plus, not a space.",
          "**Query strings built with `URLSearchParams`:** either `+` or `%20` is accepted on read; the serializer emits `+` by default.",
          "**A literal plus sign inside a value:** it must be `%2B`. An unescaped `+` in a form-encoded query will be decoded as a space and corrupt the value — a classic bug with base64 payloads and phone numbers.",
          "**Fragment identifiers:** the part after `#` is not sent to the server at all, but it still needs percent-encoding; `encodeURIComponent` turns `#` into `%23` while `encodeURI` keeps it as a delimiter.",
        ],
      },
      { h: "Double encoding and the %2520 bug" },
      {
        p:
          "`encodeURIComponent('a b&c')` gives `a%20b%26c`. Encode that result again and you get `a%2520b%2526c`, because `%` itself is escaped to `%25`. Decoding once returns `a%20b%26c`, not the original text. Nothing reports an error — every string involved is well-formed — which is why this bug survives code review.",
      },
      {
        l: [
          "**Symptoms:** `%2520`, `%252F`, `%253D` appearing in server logs or stored links.",
          "**Usual cause:** a client encodes a value, then a middleware, redirect builder or template encodes the whole URL again. It also happens when an already-encoded URL is embedded as a parameter of another URL without treating it as an opaque value.",
          "**Rule:** encoding is not idempotent. Encode exactly once, at the boundary where the value enters the URL, and keep the plain value everywhere else.",
        ],
      },
      { h: "decodeURIComponent throws instead of returning junk" },
      {
        p:
          "Decoding is deliberately strict. A lone `%`, `%ZZ`, a truncated UTF-8 sequence like `%E4%B8`, or a trailing `%` in `abc%` all throw `URIError: URI malformed`. The URL Encoder's decode mode wraps the call in `try/catch` and displays *Invalid URL-encoded string* on failure rather than showing a half-decoded result. That is the right trade-off: silently returning partial text hides data corruption and can turn a broken escape into a security bypass downstream.",
      },
      {
        b:
          "One reason double encoding is hard to spot: `%2520` decodes cleanly to `%20` with no exception. It looks like a valid, if odd, value. Only decoding a *second* time reveals the space.",
      },
      { h: "Percent-encoding is UTF-8 bytes, not characters" },
      {
        p:
          "The `%XX` groups are bytes of the UTF-8 encoding, so the length of the output has nothing to do with how many characters you see on screen.",
      },
      {
        l: [
          "`中` → 3 bytes → `%E4%B8%AD`.",
          "`é` → 2 bytes → `%C3%A9` (and a decomposed `e` plus combining accent is a different, longer string).",
          "`😀` → 4 bytes → `%F0%9F%98%80`.",
          "The family emoji `👨‍👩‍👧‍👦` → **25 bytes** → eleven percent groups, including three zero-width joiners as `%E2%80%8D`. A single visible glyph can dominate a URL's length.",
        ],
      },
      {
        p:
          "The obsolete `escape()` function used UTF-16 code units instead: `escape('中')` returns `%u4E2D`. That syntax is not standard percent-encoding and will not be understood by servers expecting UTF-8 bytes. The [[unicode-converter|Unicode Converter]] is useful for checking what code units and code points a string actually contains before you debug an encoded value.",
      },
      { h: "HTML entities are a different escaping context" },
      {
        p:
          "It is tempting to treat HTML entity encoding as the same job done with different punctuation. It is not. The [[html-entity-encoder|HTML Entity Encoder]] here maps exactly five characters: `& → &amp;`, `< → &lt;`, `> → &gt;`, a double quote to `&quot;`, and a single quote to `&#39;`. Its decoder recognises those six forms plus `&apos;`. Everything else is left alone, which produces some sharp edges:",
      },
      {
        l: [
          "`&nbsp;`, `&copy;`, `&#169;`, `&#x27;` and `&AMP;` all pass through the decoder **unchanged** — only the six listed spellings are recognised. Case matters, and hexadecimal numeric references are not handled.",
          "`&lt;script&gt;` decodes to `<script>`. Decoding restores the original text; it is not a sanitising filter. Never decode untrusted input and then insert the result into a page.",
          "Decoding `A &copy; B` leaves it unchanged, and encoding that result gives `A &amp;copy; B`. A decode/encode round trip can therefore double-escape content that was already marked up.",
        ],
      },
      {
        p:
          "The important boundary: HTML escaping prevents tag injection **inside a text node or a quoted attribute value**. It does not neutralise a `javascript:` URL, an unquoted attribute, content placed inside a `script` element, or an `on*` event handler. Which characters need escaping depends on where the value lands, not on the value itself. If you render untrusted markup, use a context-aware templating or sanitising library rather than an encode/decode pair; the [[html-preview|HTML Preview]] and [[markdown-preview|Markdown Preview]] are for inspecting known-safe snippets, not for validating hostile input.",
      },
      { h: "What new URL() normalises before you see it" },
      {
        p:
          "The [[url-parser|URL Parser]] constructs `new URL(input)` and prints `protocol`, `hostname`, `port`, `pathname`, `search` and `hash`. The constructor does more than split a string — it normalises, so string comparison on raw URLs is unreliable.",
      },
      {
        l: [
          "`https://EXAMPLE.com:443/a/../b?q=1#top` → hostname lowercased to `example.com`, the default port `443` becomes empty, and `/a/../b` collapses to `/b`.",
          "`https://工具.com/` → hostname becomes `xn--h6qv61a.com`. Internationalised domain names are converted to punycode.",
          "`example.com/path` with no scheme → **TypeError**. The tool's hint says to include `http://` or `https://`; relative references need a base URL as the second argument.",
          "`?q=a%20b&x=1+2` is preserved verbatim in `search`. The constructor does not decode the query for you — that is what `URLSearchParams` or `searchParams.get` is for.",
        ],
      },
      {
        p:
          "This also matters for anything that embeds a URL outside the address bar: a link in a [[qr-code-generator|QR Code Generator]], a canonical tag from the [[meta-tag-generator|Meta Tag Generator]], or a `og:url` value from the [[open-graph-generator|Open Graph Generator]] should all use the fully normalised, correctly encoded absolute URL, not the string the user happened to paste.",
      },
      { h: "A practical order of operations" },
      {
        l: [
          "**Keep the plain value** as the source of truth throughout your application. Encode only at the last moment, at the exact boundary where it becomes part of a URL.",
          "**Choose the function by position:** `encodeURIComponent` for one segment or parameter value, `encodeURI` only when you must preserve a whole URL's structure, `URLSearchParams` for building a query string.",
          "**Use `%2B` for a real plus sign** in any form-encoded value, and `%20` for spaces in paths.",
          "**Decode once, and handle `URIError` explicitly** instead of assuming every input is well-formed.",
          "**Parse, do not split.** Use `new URL` and `URLSearchParams` rather than manual `split('&')` logic, which never handles `+`, repeated keys or encoded delimiters correctly.",
          "**Escape for the output context, separately.** HTML entities, URL percent-encoding and JavaScript string literals are three different grammars. One pass through one encoder cannot satisfy the other two.",
        ],
      },
      { h: "Frequently asked questions" },
      {
        p:
          "**Why did my space turn into `+`?** You used a form-encoded serializer such as `URLSearchParams`. That is correct for query strings; use `%20` if the value belongs in a path segment.\n\n**Should I use `encodeURI` or `encodeURIComponent`?** Almost always `encodeURIComponent`, applied to individual values. `encodeURI` is for the rare case where you have a complete URL string with a few unsafe characters in it and need to keep the delimiters.\n\n**Is `%2520` a browser bug?** No. It is a percent sign that was itself percent-encoded, usually because the same value was encoded twice. Decode it twice to see the space.\n\n**Can I decode an entire URL at once?** Not with `decodeURIComponent` — the delimiters and any literal percent signs make that ambiguous, and malformed sequences throw. Parse with `new URL` first, then decode the individual components you need.\n\n**Does HTML-encoding a value make it safe to insert anywhere?** No. It is safe for text nodes and quoted attributes only. URLs, script contents, unquoted attributes and event handlers each need their own handling.\n\n**Why does `new URL()` reject `example.com`?** Because it parses absolute URLs, not relative references. Pass a base as the second argument, or prepend the scheme. The URL Parser's error hint points at exactly this.",
      },
      { h: "The one-line version" },
      {
        p:
          "There is no single URL encoding in JavaScript — there is one per position in a URL, plus a separate grammar for HTML. Encode once at the right boundary with the right function, decode once with error handling, and never assume a `+` means the same thing in a path and in a query string.",
      },
    ],
  },
  ...fileGuidePosts,
];

export function getPost(slug: string): Post | undefined {
  return posts.find((p) => p.slug === slug);
}
