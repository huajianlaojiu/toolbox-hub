import type { Post } from "./posts";

/**
 * 旧的「N 个工具」综述改写成按任务分流的英文指南。
 * 只指向已经上线的页面，并按当前代码写限制。日期保持原发布日，避免盖过文件指南。
 */
export const decisionPosts: Post[] = [
  {
    slug: "browser-tools-for-developers",
    metaTitle: "Which Developer Page to Open",
    title: "Which Developer Page to Open",
    description:
      "A JSON document, a URL, a hash, and a timestamp are different jobs. This is which Toolbox Hub page does each one, and what that page will not do.",
    date: "2026-10-20",
    updated: "2026-12-01",
    readingTime: "8 min read",
    category: "Developer Tools",
    blocks: [
      {
        p:
          "The useful question is what you are holding. A one-line API response, a query string, a checksum, and an epoch number do not belong on the same page. The tools below run in the browser. None of them is a language server, a test suite, or a place to paste a live credential you cannot rotate.",
      },
      { h: "A document: JSON, YAML, XML, or CSV" },
      {
        p:
          "Open [[data-converter|JSON Formatter]] when the thing in the box is a document. Leave both sides on JSON to pretty-print with two-space indentation. Switch the output to YAML, XML, or CSV when the shape has to change. Invalid input stops with the parser's error. CSV output uses the object keys as the header row, so two columns with the same key collide.",
      },
      {
        b:
          "An .xlsx, .xls, or CSV file is [[excel-converter|Excel Converter]], not this page. That page exports the sheet you select. It does not merge several sheets into one file.",
      },
      { h: "A URL, or a value that has to survive inside one" },
      {
        p:
          "[[url-encoder|URL Encoder]] uses encodeURIComponent. A space becomes %20, not a plus, and a slash inside the value is encoded too. Paste one component. Pasting a whole URL encodes the scheme and the path separators, and the result is no longer a URL. Decode throws on a broken percent sequence instead of returning a partial string.",
      },
      {
        p:
          "[[url-parser|URL Parser]] reads one absolute URL with the browser's URL parser: protocol, host, path, query, and fragment, after the parser has normalized the string. It needs a scheme. A host with no http:// or https:// does not parse. The longer account of %20, plus signs, and double encoding is [[blog:url-encoding-percent20-vs-plus|the URL encoding guide]].",
      },
      { h: "Base64, a hash, or a timestamp" },
      {
        l: [
          "[[base64-encoder|Base64 Encoder]] turns text into Base64 and back, including characters outside Latin-1. It is an encoding. Anyone can reverse it. The field guide is [[blog:base64-is-not-encryption|Base64 is not encryption]].",
          "[[md5-generator|Hash Generator]] shows MD5, SHA-1, SHA-256, and SHA-512 of the text you paste. An extra space or a different line ending changes the digest. This is not a checksum of a file on disk, and MD5 and SHA-1 are not what you want for a password or a signature.",
          "[[timestamp-converter|Timestamp Converter]] treats a number whose absolute value is at least 1e11 as milliseconds, and a smaller number as seconds. It prints a UTC time and the local reading from this device. It does not take microseconds. The traps are in [[blog:unix-timestamp-traps|the timestamp guide]].",
        ],
      },
      { h: "A pattern, a fragment of HTML, or an identifier" },
      {
        p:
          "[[regex-tester|Regex Tester]] runs a JavaScript regular expression against the sample you paste. A pattern that works in Python can fail here for reasons that are about the engine, which is what [[blog:regex-works-in-python-fails-in-javascript|the regex guide]] is for. Keep the sample short. A catastrophic pattern can freeze the tab, and there is no server timeout.",
      },
      {
        p:
          "[[html-preview|HTML Preview]] renders a fragment so you can see it. It is not a sanitizer. [[html-entity-encoder|HTML Entity Encoder]] encodes five characters and decodes a short list of entities. It does not make a value safe in every context. [[uuid-generator|UUID Generator]] uses crypto.randomUUID and can emit 1, 5, 10, 25, or 50 values. [[number-base-converter|Number Base Converter]] shows binary, octal, decimal, and hexadecimal for one integer.",
      },
      { h: "A repo file or a diagram" },
      {
        p:
          "[[gitignore-generator|Gitignore Generator]] concatenates templates you select. It does not inspect your repository. [[mermaid-diagram|Mermaid Diagram Editor]] draws a flowchart, sequence, or ER diagram from the text you type. It does not export a video.",
      },
      { h: "What these pages will not do" },
      {
        l: [
          "They will not run on every deploy. A check you need in CI belongs in CI.",
          "They will not hash a large file you did not paste. Hash Generator hashes the text in the box.",
          "They will not encode a query string and pretty-print JSON on the same control. Pick the page that matches the object you have.",
        ],
      },
    ],
  },
  {
    slug: "text-tools-for-writers",
    metaTitle: "Which Text Page to Open",
    title: "Which Text Page to Open",
    description:
      "A word limit, a damaged paste, and a URL slug are different jobs. This is which text page on Toolbox Hub matches the text you have, and what each count actually means.",
    date: "2026-10-20",
    updated: "2026-12-01",
    readingTime: "8 min read",
    category: "Text Tools",
    blocks: [
      {
        p:
          "Start from the limit or the mess in front of you. A client who said 800 words, a list with a trailing space on half the rows, and a headline that has to become a URL are three pages. None of them can tell you whether a sentence is clear.",
      },
      { h: "Someone asked for a word count or a character count" },
      {
        p:
          "[[word-counter|Word Counter]] trims the text, then splits on runs of whitespace. Hyphenated words stay one word. A Chinese sentence with no spaces is one word. Characters are UTF-16 code units, so one emoji can count as more than one. Reading time is the word count divided by 200, rounded up. If the limit is characters, code points, or grapheme clusters, agree on that before you quote a number. The longer explanation is [[blog:your-character-count-is-wrong|why a character count disagrees with itself]].",
      },
      {
        p:
          "[[letter-counter|Letter Counter]] counts a to z only, case-insensitive, and reports each letter as a share of every character in the box, including spaces and punctuation. It is a frequency list. It is not the character count a form uses.",
      },
      { h: "The paste is dirty" },
      {
        p:
          "Run [[text-trimmer|Text Trimmer]] first. It trims each line, collapses three or more newlines to one blank line, and trims the whole block. Spaces between words stay. Indentation at the start of a line goes, so do not use it on code whose indent matters.",
      },
      {
        p:
          "Then [[duplicate-line-remover|Duplicate Line Remover]] if you need each line once. Comparison is exact and case-sensitive. The first copy is kept. A trailing space makes two lines different, which is why trim comes first. It does not remove repeated words inside one line.",
      },
      { h: "Case, a slug, or a list" },
      {
        l: [
          "[[text-case-converter|Text Case Converter]] prints UPPERCASE, lowercase, and Title Case. Title Case capitalizes the first letter of each word and lowercases the rest, including and, of, and the. It does not produce sentence case or camelCase. iPhone becomes Iphone.",
          "[[text-to-slug|Text to Slug]] lowercases the heading, turns spaces and underscores into hyphens, and drops characters that are not ASCII letters, digits, or hyphens. An accented letter is removed, not transliterated.",
          "[[list-sorter|List Sorter]] drops blank lines and prints A to Z and Z to A. A to Z uses JavaScript's default sort, so uppercase letters come first. Z to A uses localeCompare, so the two lists are not mirrors. Numbers sort as text: 10 comes before 2.",
          "[[list-randomizer|List Randomizer]] shuffles with Math.random and drops blank lines. Fine for a running order. Not a draw you would audit for a prize.",
          "[[line-number-adder|Line Number Adder]] prefixes every line, including blank lines, with 1. 2. 3. It always starts at 1.",
        ],
      },
      { h: "A preview, a filler string, or a pattern" },
      {
        p:
          "[[markdown-preview|Markdown Preview]] is for seeing whether a table or a list renders. It does not count words, and it does not render LaTeX. [[text-repeater|Text Repeater]] takes the text, a vertical bar, and a count, as in Hello | 5. The copies are joined with spaces, and the count stops at 100. If you omit the count, it repeats three times.",
      },
      {
        p:
          "When the cleanup is a pattern rather than a whole-line rule, rehearse it in [[regex-tester|Regex Tester]] against a real sample, including a line that should not match. The tester does not edit the draft for you.",
      },
      { h: "An order that does not throw the data away" },
      {
        s: "Trim",
        p:
          "Whitespace first. Deduplicating before the trim keeps Apple and Apple with a trailing space as two rows.",
      },
      {
        s: "Case, then unique lines, then order",
        p:
          "Decide the case, run the case converter if the whole list should match, remove duplicates, then sort. Sorting does not remove duplicates.",
      },
      {
        s: "Measure last",
        p:
          "Word Counter after the trim, because the spaces you removed were part of the earlier count. Generate the slug from the headline you are actually publishing.",
      },
    ],
  },
  {
    slug: "calculators-and-converters-guide",
    metaTitle: "Which Calculator or Converter to Open",
    title: "Which Calculator or Converter to Open",
    description:
      "A discount, a date span, and a unit conversion are different jobs. This is which Toolbox Hub page does each one, including the input it actually accepts.",
    date: "2026-10-20",
    updated: "2026-12-01",
    readingTime: "9 min read",
    category: "Calculators",
    blocks: [
      {
        p:
          "These pages do one arithmetic job. They are not advice about a loan, a diet, or a contract. The useful part is knowing which box matches the number you have, and which number the page will not compute.",
      },
      { h: "Money: one percentage, a tip, or a loan payment" },
      {
        p:
          "[[discount-calculator|Discount Calculator]] takes a price and one percentage, separated by a comma, as in 200, 20. It prints the amount saved and the final price in dollars. It does not add tax, and it does not stack two discounts in one run. Twenty percent off and then ten percent off is two runs: use the first final price as the next price. Adding the percentages is the wrong model.",
      },
      {
        p:
          "[[tip-calculator|Tip Calculator]] takes a bill, a tip percentage, and how many people split it. The presets are 10, 15, 18, 20, and 25. Round up, if you tick it, ceilings the total to the next whole dollar and then divides. It does not round each person's share to the nearest dollar on its own.",
      },
      {
        p:
          "[[loan-calculator|Loan Calculator]] takes amount, annual rate, and years, separated by commas, as in 200000, 5, 30. If you omit the rate it uses 5. If you omit the years it uses 30. The monthly payment is the standard amortising formula. There is no fee, no extra payment, and no month-by-month schedule. A lender's figure can differ because of rounding or a fee added to the principal.",
      },
      { h: "Two dates, a countdown, or an age" },
      {
        p:
          "[[date-difference|Date Difference]] is the calendar page. Pick two dates. It reports total days, a years-months-days breakdown, weeks, and weekdays from Monday to Friday. Public holidays are not removed. Tick inclusive when both ends count. The order of the two dates does not matter.",
      },
      {
        p:
          "[[days-until|Days Until]] is a countdown from the clock in this device to one YYYY-MM-DD value. That date-only string is parsed as UTC midnight, not as midnight where you are, so the count can be a day off from the calendar on your wall. It uses Math.ceil of the millisecond gap. It does not count weekdays.",
      },
      {
        p:
          "[[age-calculator|Age Calculator]] takes one birth date and reports completed years, total elapsed days, and a next-birthday figure. It does not report months. The birthday estimate uses a 365-day remainder, not the next calendar anniversary, and it does not special-case 29 February. For years, months, and days between two dates, use Date Difference.",
      },
      { h: "A unit, and the button you have to press" },
      {
        p:
          "Length, weight, temperature, speed, area, volume, and time each take one number, a from unit, and a to unit, then Convert. Nothing updates as you type, and you do not get every unit on screen at once. The display keeps up to six decimal places and strips trailing zeros. Very small results can round to zero. That formatter is the subject of [[blog:unit-converter-floating-point|why a unit converter disagrees at the sixth decimal]].",
      },
      {
        l: [
          "[[length-converter|Length Converter]] uses metres, with an inch at 0.0254 metres and a mile at 1609.344. It does not convert square or cubic units.",
          "[[area-converter|Area Converter]] is the square page. An acre on this page is 4046.86 square metres. Do not square a length result and expect this page's number.",
          "[[volume-converter|Volume Converter]] includes Gallons (US) at 3.78541 litres and Gallons (UK) at 4.54609 litres. Quarts, pints, cups, and fluid ounces here are US measures. A fluid ounce is not an ounce of weight.",
          "[[weight-converter|Weight Converter]] uses 0.453592 kilograms per pound, a rounding of the exact 0.45359237 definition. The ton in the menu is the metric ton. Stone is 6.35029 kilograms.",
          "[[temperature-converter|Temperature Converter]] converts a reading, not a difference. Ten degrees Celsius as a change is 18 Fahrenheit degrees, with no 32 added. The page will still convert a negative Kelvin value. It does not warn you.",
          "[[speed-converter|Speed Converter]] runs through metres per second. Mach is fixed at 343 metres per second. It is not adjusted for altitude or temperature.",
          "[[time-converter|Time Converter]] converts a duration. A month is 30 days and a year is 365 days. That is not Date Difference.",
          "[[file-size-converter|File Size Converter]] multiplies by 1024 only. The labels say KB and MB. There is no 1000-based column.",
        ],
      },
      { h: "A random integer or a die" },
      {
        p:
          "[[random-number|Random Number Generator]] takes a minimum and a maximum, separated by a comma, and returns one whole number inside that range, inclusive, from Math.random. [[dice-roller|Dice Roller]] rolls d4, d6, d8, d10, d12, d20, or d100 and shows each die. Both are fine for a game. Neither is a source you would cite for a prize draw.",
      },
      { h: "BMI is a screening number" },
      {
        p:
          "[[bmi-calculator|BMI Calculator]] divides weight in kilograms by height in metres squared. Metric takes kilograms and centimetres. Imperial takes pounds, feet, and inches, and converts with 2.20462 and 0.0254. The bands are under 18.5, 18.5 to 24.9, 25 to 29.9, and 30 and above. It does not know muscle, age, or sex. It is not a children's chart and not a diagnosis.",
      },
    ],
  },
  {
    slug: "image-and-design-tools",
    metaTitle: "A Picture File, or a Color and a CSS Value",
    title: "A Picture File, or a Color and a CSS Value",
    description:
      "Shrinking a photo and picking a hex color are different jobs. Picture files belong in the image guide. This page routes the color and CSS tools, and says what they do not do.",
    date: "2026-10-20",
    updated: "2026-12-01",
    readingTime: "7 min read",
    category: "Design Tools",
    blocks: [
      {
        p:
          "If the thing in your hand is a file, stop here and open [[blog:which-image-file-to-send|Which Image File to Send]]. Format, pixel size, and file size are three different pages, and compressing before you resize spends effort on pixels you were going to throw away. This article is for a color or a CSS value, when there is no picture to convert.",
      },
      { h: "One hex color" },
      {
        p:
          "[[color-converter|Color Converter]] accepts #RRGGBB, from the picker or the text field. It shows that hex, rgb(r, g, b), and hsl() with hue, saturation, and lightness rounded to whole numbers. It does not accept three-digit shorthand, an rgb() string, or an eight-digit hex. It does not show HSV, an alpha channel, or a contrast ratio.",
      },
      {
        p:
          "[[contrast-checker|Contrast Checker]] is the contrast page. It measures one text color against one background with the WCAG luminance formula. A passing ratio is one criterion. It does not measure focus indicators or text sitting on a photograph. The formula, including why the displayed decimals can disagree with the pass mark, is [[blog:wcag-contrast-ratio-formula|the contrast guide]].",
      },
      {
        p:
          "[[color-palette|Color Palette]] starts from one hex and rotates the hue for complementary, analogous, triadic, split complementary, and tetradic sets, plus a tint ramp and a shade ramp. Related is not the same as readable. Run any text and background pair through Contrast Checker before you ship it.",
      },
      { h: "One CSS declaration" },
      {
        l: [
          "[[gradient-generator|Gradient Generator]] takes two colors. Linear uses the angle you set. Radial is a circle. The copy is one background declaration. It does not build a gradient with more than two stops.",
          "[[box-shadow-generator|Box Shadow Generator]] emits one shadow: offset, blur, spread, color, opacity, and an optional inset. A second shadow is something you add in the stylesheet. This page will not stack two for you.",
          "[[text-shadow-generator|Text Shadow Generator]] emits one text-shadow from offset, blur, color, and opacity. There is no spread control.",
          "[[border-radius-generator|Border Radius Generator]] sets four corners in pixels, with a link toggle. When all four match, the CSS is one value. The output is pixels, not a percentage, and it does not emit the elliptical slash syntax. A circle is 50% on a square element, which you write yourself.",
        ],
      },
      { h: "A small production file" },
      {
        p:
          "[[favicon-generator|Favicon Generator]] center-crops an image to a square and draws it at 64 by 64. It does not emit 16, 32, and 180 in one download. A wide logo loses the sides. [[image-to-base64|Image to Base64]] makes a data URI, which is about a third larger than the file. That suits a tiny icon. It is the wrong move for a photograph you are trying to email.",
      },
      {
        p:
          "[[emoji-picker|Emoji Picker]] searches by keyword and copies the character. It does not design a palette.",
      },
      { h: "What this site will not do to a picture" },
      {
        l: [
          "There is no page that removes a watermark. [[image-watermark|Watermark Image]] and [[watermark-pdf|Watermark PDF]] add a stamp. They do not reconstruct pixels that were covered.",
          "There is no page that downloads a video. [[youtube-thumbnail|YouTube Thumbnail URLs]] only builds image addresses for a video's thumbnails.",
          "GIF animation is not kept by the image tools. The image guide says what you get instead: a still of the first frame.",
        ],
      },
    ],
  },
  {
    slug: "math-tools-for-real-numbers",
    metaTitle: "Which Math Page to Open",
    title: "Which Math Page to Open",
    description:
      "Scientific notation, a fraction, a prime check, and a factorial are different jobs. This is which Toolbox Hub page does each one, and where the arithmetic stops.",
    date: "2026-10-20",
    updated: "2026-12-01",
    readingTime: "7 min read",
    category: "Math Tools",
    blocks: [
      {
        p:
          "Each of these pages answers one question about a number you can type. They are not a computer-algebra system, and they are not the right instrument for a balance that has to be exact to the cent. Money in integer cents belongs in a decimal library. A unit conversion belongs on a converter, and the sixth-decimal behavior of those pages is [[blog:unit-converter-floating-point|a separate article]].",
      },
      { h: "The number is hard to read" },
      {
        p:
          "[[scientific-notation|Scientific Notation]] parses with the browser's floating-point number, then prints toExponential with six digits after the point, plus a plain decimal form. 1.5e3 and 1500 both work. A very long integer will not survive exactly, because the value is not kept as a string of digits. This is not engineering notation. The exponent is not forced to a multiple of three.",
      },
      { h: "You need a fraction" },
      {
        p:
          "[[decimal-fraction|Decimal to Fraction]] builds a denominator from the decimal places you typed, then divides out the greatest common factor. 0.375 becomes 3/8. 0.33 becomes 33/100, not 1/3. The result is marked approximate because the value passes through a floating-point parse. A whole number is reported over 1. Repeating decimals are only as long as the digits you entered. 2.5 becomes the improper fraction 5/2, not a mixed number.",
      },
      { h: "Prime, or a factor you already suspect" },
      {
        p:
          "[[prime-checker|Prime Checker]] takes an integer of 2 or more. It tests divisors up to the square root and, if it finds one, names that divisor. It does not print the full factorization. 1 is rejected. The value is a JavaScript number, so integers past 2^53 − 1 are not exact, and a long trial division can stall the tab. It is not an instant check for a 15-digit number.",
      },
      {
        p:
          "[[gcf-calculator|GCF and LCM]] takes two or more numbers separated by commas. The greatest common factor uses the Euclidean algorithm. The least common multiple multiplies and divides in floating point, so a large set can drift off the exact integer. Decimals are not the input. If the greatest common factor is 1, the numbers share no factor greater than 1.",
      },
      { h: "A factorial" },
      {
        p:
          "[[factorial-calculator|Factorial Calculator]] multiplies with an arbitrary-precision integer and prints every digit. It accepts whole numbers from 1 through 170. Above 170 it says the value is too large. Zero is rejected, even though 0! is 1 in mathematics. A decimal is truncated with parseInt, so 2.9 is treated as 2. The cap at 170 is a limit in the page, not the point where the integer math runs out of digits.",
      },
      { h: "Roman numerals or another base" },
      {
        p:
          "[[roman-numerals|Roman Numerals]] converts between 1 and 3999 and the classical symbols, including the subtractive pairs. It does not invent a notation for zero or for numbers past 3999. [[number-base-converter|Number Base Converter]] is the page for binary, octal, decimal, and hexadecimal. Roman numerals are not a base conversion.",
      },
      { h: "What to open instead" },
      {
        l: [
          "A duration such as 90,000 milliseconds is [[time-converter|Time Converter]], and a month there is 30 days.",
          "An epoch such as 1712345678 is [[timestamp-converter|Timestamp Converter]].",
          "A percentage off a price is [[discount-calculator|Discount Calculator]], one price and one percent.",
        ],
      },
    ],
  },
  {
    slug: "everyday-utility-tools",
    metaTitle: "Which Everyday Utility to Open",
    title: "Which Everyday Utility to Open",
    description:
      "A password, a QR code, a timer, and a cipher are different jobs. This is which Toolbox Hub page does each one, and which of them are not security.",
    date: "2026-10-20",
    updated: "2026-12-01",
    readingTime: "8 min read",
    category: "Utility Tools",
    blocks: [
      {
        p:
          "These pages are the small jobs that are not a PDF, a picture, or a video. The split that matters is which of them protect something and which of them only rewrite text. Encoding is not encryption. A score is not a guarantee.",
      },
      { h: "A password you are about to store" },
      {
        p:
          "[[password-generator|Password Generator]] draws from crypto.getRandomValues. You set the length and whether to include lowercase, uppercase, digits, and symbols. The default length is 16, with symbols off until you enable them. The password is not sent anywhere. Closing the tab drops it. This site cannot email it back.",
      },
      {
        p:
          "[[password-strength|Password Strength]] scores seven yes-or-no rules: length at least 8, length at least 12, lowercase, uppercase, a digit, a symbol, and length at least 16. A familiar password can score well. The score is not an entropy estimate and not a check against a breach list. The longer argument is [[blog:password-strength-meters-measure-the-wrong-thing|why a strength meter measures the wrong thing]]. Type an example of the same shape, not a password you still use.",
      },
      { h: "A QR code" },
      {
        p:
          "[[qr-code-generator|QR Code Generator]] encodes the text you type and downloads a PNG at 128, 256, or 512 pixels. The margin is fixed. There is no control for error correction, and there is no form that builds a Wi-Fi payload for you. A long string makes a denser code. Scan the PNG at the size you will print before you print a stack of them.",
      },
      { h: "A clock or a timer" },
      {
        p:
          "[[world-clock|World Clock]] shows the current time in a fixed list: your local zone, UTC, New York, Los Angeles, Chicago, London, Paris, Berlin, São Paulo, Dubai, Tokyo, Singapore, Sydney, and Beijing. The zones come from the browser, so daylight saving is included. You cannot add a city. Look at the two clocks. Do not subtract an offset from memory.",
      },
      {
        p:
          "[[stopwatch|Stopwatch]] times an interval in this tab, with pause and laps. Closing the tab stops it. [[pomodoro-timer|Pomodoro Timer]] is only a 25-minute block and a 5-minute break. When the block hits zero it switches. The lengths are not editable. A background tab can throttle the timer.",
      },
      { h: "A number that is not a secret" },
      {
        p:
          "[[random-number|Random Number Generator]] and [[dice-roller|Dice Roller]] use Math.random. [[random-string|Random String]] does too: letters and digits, default length 12, maximum 1000. Use the password generator when the value has to be unguessable. Use these when you need a throwaway id or a die.",
      },
      { h: "Text that only looks scrambled" },
      {
        p:
          "[[rot13-encoder|ROT13]] shifts letters by 13. Running it again restores the text. Digits and punctuation stay put. There is no key. [[caesar-cipher|Caesar Cipher]] shifts by a number you choose, and only letters move. Twenty-five shifts cover the alphabet. Neither page hides anything from a person who knows the method.",
      },
      {
        p:
          "[[binary-text|Binary to Text]] and [[hex-text|Hex to Text]] convert between text and groups of digits using JavaScript code units. A character outside Latin-1 becomes one group that can be longer than eight bits, or longer than two hex digits. This is not a UTF-8 byte dump. [[unicode-converter|Unicode Converter]] is the page for \\u escapes. [[base64-encoder|Base64]] is the page for Base64, and it is still not encryption.",
      },
      { h: "A phone number or a file size" },
      {
        p:
          "[[phone-formatter|Phone Formatter]] strips non-digits. Ten digits become (123) 456-7890. Eleven digits become d (ddd) ddd-dddd, whatever the first digit is. Seven digits become a local 123-4567. Any other length is reported as international, with the digit count. It does not look up a carrier, and it does not validate that the number is assigned.",
      },
      {
        p:
          "[[file-size-converter|File Size Converter]] converts Bytes, KB, MB, GB, TB, and PB by powers of 1024. It does not show the 1000-based figure a vendor prints on a drive. If you need both conventions, do that multiplication yourself. This page will not do it for you.",
      },
    ],
  },
];
