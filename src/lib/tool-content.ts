import { purchaseAvailable } from "@/lib/billing";
import { FILE_TOOL_EXAMPLES } from "@/lib/file-tool-examples";
import { toolAlternatives } from "@/lib/tool-alternatives";
import { tools } from "@/lib/tools-data";

export interface ToolAlternative {
  /** 另一页才是这个任务，或这一页做不到、也没有可索引的替代页。 */
  when: string;
  href?: string;
  label?: string;
  hash?: string;
}

export interface ToolContent {
  intro: string;
  howTo: { step: string; detail: string }[];
  faq: { q: string; a: string }[];
  tips?: string[];
  useCases?: string[];
  /** 英文页上的「换一页」。译文整篇替换时不带这个字段，避免中英混排。 */
  instead?: ToolAlternative[];
  /**
   * 一个具体例子，只挂在真正处理文件的工具上。
   * 段落用空行分开。不要写编造的体积或节省百分比。
   */
  example?: string;
  introZh?: string;
  howToZh?: { step: string; detail: string }[];
  faqZh?: { q: string; a: string }[];
  tipsZh?: string[];
  useCasesZh?: string[];
}

/**
 * 通用工具文案（英文模板）。用 {title}/{desc} 占位符代替插值，
 * 这样 80+ 个通用工具的模板只会被翻译“一次”并复用；运行时再注入
 * 对应语言的标题/描述。各语言译文由 scripts/translate-content.mjs
 * 在构建期生成到 src/i18n/content/<lang>.ts。
 */
const generic = (): ToolContent => ({
  intro: `{title} is a free browser-based tool on Toolbox Hub. {desc}. It exists to remove a small but annoying task from your workflow: instead of installing an app, writing a script, or hunting through a settings panel, you open one page and get the answer.\n\nEverything runs locally in your browser using JavaScript. Nothing you type is uploaded to a server, no account is required, and the tool keeps working on a slow or intermittent connection. That makes it equally useful for a quick one-off check and for repeated daily use.\n\nTypical uses include checking a value before sending it to a client, converting a batch of numbers for a spreadsheet, cleaning up text before pasting it into a ticket, or verifying a result produced by a script. If you keep landing on this page for the same task, bookmark it.`,
  howTo: [
    { step: "Enter your data", detail: `Paste or type the input into the {title} field above. You can edit the value before running it, so there is no need to prepare anything in advance.` },
    { step: "Run the tool", detail: "Click the action button. The result appears immediately, because all of the work happens in your browser rather than on a remote server." },
    { step: "Copy the result", detail: "Use the Copy button next to the output to place the result on your clipboard, then paste it wherever you need it." },
    { step: "Verify and reuse", detail: "Spot-check the result against your own expectations. The tool stays on this page, so you can run it again with new input as often as you need." },
  ],
  faq: [
    {
      q: `Is this {title} free to use?`,
      a: purchaseAvailable()
        ? "Yes for a typical single use. There is no account and no watermark. An optional Pro plan raises batch limits, lets you export the job list saved in this browser, and removes ads. A one-at-a-time job is not held back by the paid plan."
        : "Yes. This tool is free. There is no account, no watermark, and no paid plan.",
    },
    { q: "Is my data uploaded to a server?", a: "For most tools, no — the computation runs in your browser and your input is not sent to a server we operate. Some tools download a processing engine or language model from a third-party CDN on first use. See the privacy policy for the full list of third-party services." },
    { q: "Does it work on a phone or tablet?", a: "Yes. The layout is responsive and adapts to phones, tablets and desktops. On a small screen the controls stack vertically so the input stays readable." },
    { q: "Do I need to create an account?", a: "No. There is no registration, no email confirmation and no login. Bookmark the page instead, and it will behave like any other utility you use daily." },
    { q: "Can I use it for commercial work?", a: "Yes. The output is yours to use in client work, products and publications. There is no attribution requirement and no restriction on commercial use." },
    { q: "How accurate is the result?", a: "The tool applies a deterministic rule rather than an estimate, so repeated runs on the same input always give the same output. For anything legally or financially consequential, double-check against your own source of truth." },
  ],
  useCases: [
    "Checking a value before you send it to a client, a colleague, or an API.",
    "Cleaning up a batch of values so they paste cleanly into a spreadsheet or ticket.",
    "Verifying the output of a script so you know what you are shipping.",
    "Doing a one-off task without installing software or filling in a form.",
  ],
  tips: [
    "Bookmark the tool page so you skip the search next time you need it.",
    "Run the tool again with a different input to compare results side by side.",
    "Use the copy button rather than selecting text manually, which avoids stray whitespace.",
  ],
});

/** Per-tool content overrides. Keys are tool slugs. */
const overrides: Record<string, ToolContent> = {
  "json-formatter": {
    intro:
      "The JSON Formatter validates your JSON and pretty-prints it with consistent indentation, so you can actually read it. It highlights the exact position of a syntax error instead of only telling you that something is broken, which is what makes it useful for debugging an API response or a config file. It is also the fastest way to spot the two mistakes that account for most invalid JSON: a trailing comma and unescaped quotes inside string values.",
    howTo: [
      { step: "Paste your JSON", detail: "Drop a .json file, or paste the raw text straight from your API response or editor." },
      { step: "Validate and format", detail: "The formatter parses the document. Valid input is re-indented with 2 spaces and highlighted; invalid input shows the line and column of the error." },
      { step: "Copy the result", detail: "Copy the formatted JSON back into your editor, request body, or terminal." },
    ],
    faq: [
      { q: "Why does my JSON fail to parse?", a: "The most common causes are a trailing comma after the last item in an object or array, single quotes instead of double quotes, and unescaped double quotes inside a string value." },
      { q: "Can this formatter handle very large JSON files?", a: "Yes. Because parsing happens in your browser, files of several megabytes are handled fine, with no upload size limit imposed by a server." },
      { q: "Does it re-encode or change my values?", a: "No. Numbers, strings, booleans and null keep their original values. Only whitespace and key order are left untouched." },
      { q: "Is this a JSON minifier too?", a: "The output is already minified when you use the Minify button, which strips all optional whitespace for payloads that need to be compact." },
    ],
    tips: ["Use the Minify button before sending a payload to a rate-limited API.", "Validate generated JSON before it reaches production."],
    useCases: [
      "Validating a JSON payload before you POST it to an API.",
      "Debugging a failing response from a third-party endpoint.",
      "Cleaning up a config file before it goes into version control.",
      "Turning a one-line JSON blob into something a human can read.",
    ],
  },
  "base64-encoder": {
    intro:
      "The Base64 Encoder and Decoder converts text or binary data to and from Base64, the encoding scheme used for data URIs, HTTP Basic authentication headers, and most email attachments. Encoding is done with the browser's built-in btoa/atob primitives, which means the transformation is byte-exact and Unicode text is handled correctly instead of producing mojibake. Use it when you need to embed a small image in CSS, decode a Basic auth token, or move binary data through a channel that only accepts text.",
    howTo: [
      { step: "Paste the text or data URI", detail: "Type into the input box, or paste a string that is already Base64 encoded." },
      { step: "Choose encode or decode", detail: "Encode turns plain text into Base64. Decode turns a Base64 string back into readable text." },
      { step: "Copy the output", detail: "Copy the result and use it in your URL, header, or file." },
    ],
    faq: [
      { q: "Is Base64 encryption?", a: "No. Base64 is an encoding, not encryption. Anyone can decode it without a key, so never use it to hide passwords or secrets." },
      { q: "Why did my decoded output look like garbage?", a: "That usually means the input was encoded as UTF-8 text and then treated as binary. Decoding a UTF-8 payload requires a byte-level round trip, not a plain text decode." },
      { q: "Can I encode an image to a data URI?", a: "Yes. Encode the file and prefix the result with data:image/png;base64, to embed it directly in HTML or CSS." },
      { q: "Does encoding change the file size?", a: "Base64 always increases size by about one third, since every three bytes become four characters. Plan for that when you set size limits." },
    ],
    useCases: [
      "Encoding a small image so it can be inlined in CSS or HTML.",
      "Creating a data URI for an email template that supports only certain assets.",
      "Decoding a Basic authentication header to see what it contains.",
      "Moving binary data through a field that only accepts plain text.",
    ],
  },
  "qr-code-generator": {
    intro:
      "The QR Code Generator turns any text or URL into a scannable QR code that you can download as a PNG. The code is rendered locally in your browser and never uploaded, so you can encode private data such as a Wi-Fi password or a serial number. Pick a pixel size and a margin that suits where the code will be printed, since a code that is too small or has too little quiet zone is the most common reason a phone camera refuses to scan it.",
    howTo: [
      { step: "Enter the content", detail: "Type a URL, a message, a phone number, or any plain text." },
      { step: "Choose the size", detail: "Select 128, 256 or 512 pixels. Larger codes scan more reliably, especially when printed small." },
      { step: "Generate and download", detail: "Click Generate, then download the PNG and place it where your audience can scan it." },
    ],
    faq: [
      { q: "Why will my phone not scan the code?", a: "Usually the quiet zone is too small or the code is too dense. Keep a margin of at least four modules around the code, and do not shrink it below about 2 cm in printed size." },
      { q: "Is there a scan limit on the number of characters?", a: "A standard QR code holds up to roughly 4,296 alphanumeric characters or 2,954 numeric digits. Very long URLs may need a higher error correction level, which makes the code denser." },
      { q: "Can I create a QR code for a Wi-Fi network?", a: "Yes. Enter the text in the form wifiname:WIFI;T:WPA;S:network;P:password;; and scanners will offer to join the network." },
    ],
    useCases: [
      "Printing a QR code on a poster, packaging, or a business card.",
      "Sharing a Wi-Fi password without typing it character by character.",
      "Linking to a menu, a ticket, or a product page from a printed sign.",
      "Adding a scannable code to a conference badge or slide.",
    ],
  },
  "password-generator": {
    intro:
      "The Password Generator creates strong random passwords using your browser's cryptographic random number generator, not Math.random. You control the length, and you decide whether to include lowercase letters, uppercase letters, digits and symbols. Because generation happens locally, the password is never transmitted, logged or stored anywhere, which is exactly how a password should be handled.",
    howTo: [
      { step: "Read the password already shown", detail: "A password is on the page as soon as it loads. The length starts at 16. Lowercase, uppercase, and digits are on. Symbols are off." },
      { step: "Change the length or the classes", detail: "The slider runs from 8 to 64. Moving it, or ticking a checkbox, replaces the password immediately. Characters come from the combined pool, so a class you turned on is not guaranteed to appear in every password." },
      { step: "Draw another and store it", detail: "The button is labelled New. It draws another character string with the same settings. Copy that into a password manager. This page does not build a word passphrase." },
    ],
    faq: [
      { q: "How long should a password be?", a: "At least 12 characters for ordinary accounts, and 16 or more for email, banking and any account that protects other accounts. This page accepts 8 to 64." },
      { q: "Does this site store my generated password?", a: "No. The password is created in your browser and never leaves your device. Clearing the tab destroys it." },
      { q: "Should I use a passphrase instead?", a: "For long-term accounts you use daily, a multi-word passphrase is often better. It is far longer than a short random password and much easier to type. This page does not generate one. It draws characters from the classes you leave on." },
      { q: "Is a symbol-only password better?", a: "Not by itself. Length matters more than character variety, so a long passphrase of letters usually outperforms a short string of symbols." },
    ],
    useCases: [
      "Creating a password for a new account when your usual one is already used.",
      "Generating a separate strong password for your email account.",
      "Drawing another character string with the New button after you change the length or the classes.",
      "Rotating a password after a service reports a breach.",
    ],
  },
  "image-compressor": {
    intro:
      "Open Compress Image when a form, an email, or a page rejects the file for size and you still have the original picture. It re-encodes a JPEG, PNG, WebP, BMP, or GIF in this browser and shows the original size next to the new size before you rely on the download. Nothing is uploaded, and no account is required.\n\nJPEG and WebP have a quality control. Keeping PNG uses the browser's lossless encoder, which often saves little or nothing and can make the file larger. This is not a PNG quantizer. If a photo needs to be smaller and PNG is optional, choose JPEG or WebP yourself. That choice is on the page, and it is the only way the format changes. GIF animation is not recompressed: you get a still JPEG, WebP, or PNG of the first frame. A very large photo can be slow or run out of memory, especially on a phone.",
    howTo: [
      { step: "Choose an image", detail: "JPEG, PNG, WebP, BMP, and GIF open in the page. The original size is shown before you run anything." },
      { step: "Pick the output", detail: "Keep the original format, or choose JPEG or WebP when you want a smaller file. GIF has no keep-original option, because animation is not preserved." },
      { step: "Set quality when it applies", detail: "JPEG and WebP use the quality slider. PNG, BMP, and ICO do not, because those encodings are not quality-based here." },
      { step: "Compare and download", detail: "The page shows the original size, the new size, and whether the file got smaller. Download the result even if you only wanted to check." },
    ],
    faq: [
      { q: "Are images uploaded?", a: "No. Encoding uses the canvas in this browser." },
      { q: "How much smaller will a photo get?", a: "A high-quality JPEG often shrinks when you lower the quality. The page shows the real sizes. There is no fixed percentage." },
      { q: "Will a PNG get as small as TinyPNG?", a: "No. Keeping PNG is lossless and often barely shrinks. Choose JPEG or WebP if you need a smaller file and can give up PNG." },
      { q: "Does this change the pixel size?", a: "No. Use Resize Image for dimensions and Crop Image for a region." },
    ],
    useCases: [
      "Getting a photo under an upload limit on a form or job portal.",
      "Reducing the size of images before emailing them to a client.",
      "Speeding up a web page by shrinking its hero images.",
      "Preparing images for upload to a marketplace that rejects large files.",
    ],
  },
  "timestamp-converter": {
    intro:
      "The Timestamp Converter translates between Unix timestamps and human-readable dates in both directions. It covers seconds, milliseconds and microseconds, and it reads dates in local time, UTC or a fixed offset. This is the tool to reach for when a log line contains 1712345678 and you need to know when that actually happened, or when a database column stores a datetime and a script needs a raw epoch value.",
    howTo: [
      { step: "Paste a timestamp or a date", detail: "Enter a 10-digit epoch value, a millisecond value, or a date string such as 2024-05-01 12:30:00." },
      { step: "Pick the timezone", detail: "Switch between your local timezone and UTC. The difference matters when you are reading a server log written in UTC." },
      { step: "Copy the value", detail: "Copy the formatted date for a report, or the epoch value for your code." },
    ],
    faq: [
      { q: "Is a Unix timestamp in seconds or milliseconds?", a: "Seconds. A 10-digit value is seconds, a 13-digit value is milliseconds. The tool detects this automatically." },
      { q: "Why is my timestamp off by eight hours?", a: "You are probably comparing a UTC log entry with a local time. Check which timezone the server writes in before assuming the timestamp is wrong." },
      { q: "Does it handle the year 2038 problem?", a: "Yes. The tool handles timestamps well beyond 2038, so it will not overflow the way a 32-bit signed integer does." },
    ],
    useCases: [
      "Reading a timestamp from a server log and understanding when it happened.",
      "Converting a stored date into an epoch value for a database query.",
      "Checking whether a timestamp came from a UTC or local clock.",
      "Converting an API expiry field into a human-readable date.",
    ],
  },
  "word-counter": {
    intro:
      "The Word Counter shows seven numbers as you type: words, characters, characters without spaces, sentences, paragraphs, lines, and a reading-time estimate. Every one of them is recomputed on each keystroke from the text in the box, in your browser. There is no upload, no account, and no button to press. That makes it useful for the moment when a client says \"no more than 800 words\" and you need to know what the tool you are both looking at actually means by a word.\n\nThat last point is the reason this page exists. A word count is not a fact about a document; it is the output of a definition. This tool uses a deliberately simple one: trim the text, then split it on runs of whitespace. Concretely, the word count is text.trim().split(/\\s+/).length, or zero when the text is empty or only whitespace. Runs of spaces, tabs, newlines, carriage returns, non-breaking spaces and full-width spaces all collapse into one separator. A zero-width space is not whitespace to JavaScript, so it does not split anything. Hyphens and apostrophes do not split either: well-known, don't and e-mail are each one word. Punctuation stays attached to the word next to it.\n\nThe consequence for Chinese, Japanese and Thai text is worth stating plainly, because it is the single biggest source of disagreement between word counters. A sentence such as 今天天气很好，我们去公园吧。 has no spaces, so this tool reports 1 word and 14 characters. The same sentence with spaces inserted between phrases reports 3 words. Neither number is wrong; they answer different questions. If you are quoting a limit for CJK copy, agree on whether the unit is whitespace-delimited tokens or characters before you start, and use the character count when the limit comes from a platform that counts characters. Our character-counting guide in the blog goes into why code units, code points and grapheme clusters give three different answers for the same emoji.\n\nTwo character figures are shown side by side on purpose. Characters is text.length, which counts UTF-16 code units rather than visible symbols: a plain 😀 counts as 2, and the family emoji 👨‍👩‍👧‍👦 counts as 11 because it is four emoji joined by three zero-width joiners. Characters (no spaces) applies text.replace(/\\s/g, \"\") — it removes whitespace and nothing else, so commas, full stops, emoji and zero-width joiners all remain in the number. A string like \"Hi 😀\" is 5 characters, 4 without spaces, and 2 words. If a form field enforces a byte limit rather than a character limit, note that UTF-8 uses 3 bytes for 中 and 4 for 😀, so a character count will not predict it.\n\nSentences, paragraphs and lines each follow their own rule, and they do not have to agree. Sentences come from splitting on one or more of . ! or ?, so Dr. Smith arrived at 3.14 pm. Really! reports 7 words but 4 sentences: the period in Dr., the decimal point in 3.14, the period after pm, and the exclamation mark all create boundaries. Because the pattern uses a + quantifier, an ellipsis counts as one break, and a trailing piece of text with no final punctuation still counts as a sentence. Full-width punctuation such as 。 is not in the pattern, so a Chinese paragraph is one sentence. Paragraphs require a blank line: text.split(/\\n\\s*\\n/) means a single newline stays inside the same paragraph, while four consecutive newlines still produce just two paragraphs. Lines is a plain split on newline, which is why an empty textarea reports 1 line, not 0.\n\nReading time is Math.ceil(words / 200): a fixed 200 words per minute, rounded up. One word and 200 words both show 1 min; 201 words shows 2 min. It is a rough planning number for a single reader, not a prediction of how long a real audience will spend, and it inherits every quirk of the word definition above — a Chinese article will report a far shorter reading time than the same content translated into English. To be explicit about what this tool does not do: there is no speaking-time estimate, no unique-word count, no average word length, no keyword density and no per-language tokenizer. Those figures appear in some other counters; they are not computed here. Knowing exactly which definition produced a number is more useful than a dashboard of extra metrics.",
    howTo: [
      { step: "Paste or type your text", detail: "All seven counters update on every keystroke, with no button to press and no server round trip." },
      { step: "Pick the number that matches your limit", detail: "Use words for an editorial limit, characters for a form field, and characters without spaces when the target explicitly excludes whitespace." },
      { step: "Check the structural counts", detail: "Sentences need . ! or ?, paragraphs need a blank line, and lines need a single newline. Knowing these rules tells you why pasted text sometimes reports fewer paragraphs than you expect." },
      { step: "Sanity-check pasted content", detail: "Hidden non-breaking spaces, zero-width characters and multiple blank lines change the counts. If a number looks wrong, strip formatting by pasting as plain text and compare again." },
    ],
    faq: [
      { q: "How do I calculate the number of words?", a: "Paste or type the text. The word count is the trimmed text split on runs of whitespace, or zero when the box is empty or only whitespace. It updates on each keystroke. The text is not uploaded." },
      { q: "What exactly counts as a word here?", a: "The tool trims leading and trailing whitespace, then splits the remaining text on runs of whitespace. Runs collapse, so multiple spaces, tabs and line breaks between two words count as one separator. Hyphenated words, contractions and punctuation-attached words stay whole." },
      { q: "Why does my Chinese or Japanese text show almost no words?", a: "Because those scripts do not put spaces between words and this counter does not do morphological segmentation. 今天天气很好，我们去公园吧。 is 1 word and 14 characters. Use the character count, or insert spaces deliberately, when working with a CJK limit." },
      { q: "Does the character count include spaces?", a: "Yes. Characters is the raw string length. The separate Characters (no spaces) figure removes whitespace only — punctuation, emoji and other non-space characters are still counted." },
      { q: "Why does one emoji add 2 or even 11 characters?", a: "Characters counts UTF-16 code units, not visible glyphs. An emoji outside the basic plane uses a surrogate pair, so 😀 is 2. The family emoji 👨‍👩‍👧‍👦 is four emoji linked by three zero-width joiners, which is 11 code units." },
      { q: "Is the character count the same as the byte size?", a: "No. UTF-8 uses 1 byte for ASCII, 3 for 中 and 4 for 😀. If a database column or API enforces a byte limit, the character count is only a lower bound." },
      { q: "Why does Dr. Smith arrived at 3.14 pm. Really! report 4 sentences?", a: "Sentences are produced by splitting on runs of . ! and ?. The abbreviation Dr., the decimal point in 3.14, the period after pm and the final exclamation mark all act as boundaries. There is no abbreviation dictionary." },
      { q: "Does a sentence need a full stop at the end?", a: "No. Any remaining non-empty fragment after the last separator counts as a sentence, so a single line with no punctuation reports 1 sentence. Consecutive punctuation such as ... counts as one break." },
      { q: "Why did my pasted text lose its paragraph breaks?", a: "Paragraphs are detected by a blank line, meaning a newline, optional whitespace, then another newline. A single line break between two lines is a new line but the same paragraph. Many editors export soft-wrapped text this way." },
      { q: "Why does an empty box show 1 line?", a: "Lines is a split on newline characters, and splitting an empty string returns an array with one element. Words, characters and paragraphs correctly show 0 for an empty box." },
      { q: "How is reading time calculated?", a: "It is the word count divided by 200, rounded up. So 1 to 200 words show 1 min and 201 words show 2 min. It is a fixed pace for a single silent reader, and it scales with the whitespace-based word count." },
      { q: "Does it show speaking time, unique words or average word length?", a: "No. This tool computes only the seven counters displayed: words, characters, characters without spaces, sentences, paragraphs, lines and reading time. It does not tokenize by language, deduplicate words or estimate a spoken pace." },
      { q: "Is my text sent to a server?", a: "No. The count function runs on the string held in your browser's textarea, and the page does not submit the text anywhere. Reloading clears it." },
      { q: "Which number should I quote for a client word limit?", a: "Agree on the definition first. For English prose, words is the usual figure. For CJK copy, social posts, meta descriptions and any field with a hard character cap, quote characters or characters without spaces and say which one you used." },
    ],
    useCases: [
      "Checking whether an article meets a client word limit before handing it over.",
      "Measuring a meta description or ad headline against a hard character cap.",
      "Estimating reading time for a newsletter, help article or documentation page.",
      "Finding out why pasted text from a PDF reports one enormous paragraph.",
      "Comparing a draft against its edited version by watching words and characters move independently.",
      "Checking CJK copy by characters rather than whitespace-delimited words.",
      "Detecting hidden non-breaking spaces or stray blank lines in text copied from a spreadsheet.",
      "Sanity-checking the output of a script that generates prose or test fixtures.",
    ],
    tips: [
      "Paste as plain text when a number looks wrong: word processors export non-breaking spaces and soft line breaks that change counts invisibly.",
      "For CJK text, use the character count and say so explicitly when reporting a length.",
      "Remember that an ellipsis counts as one sentence break, while Dr. and 3.14 each create an extra one.",
      "A blank line is what creates a new paragraph; a single newline only creates a new line.",
      "Reading time rounds up at 200 words per minute, so 201 words is 2 min — do not read it as a precise duration.",
      "Characters (no spaces) still includes punctuation and emoji, which matters for tight form fields.",
      "If a platform counts UTF-8 bytes, check byte length separately; an emoji costs 4 bytes but only 1 or 2 displayed characters.",
    ],
  },
  "file-size-converter": {
    intro:
      "File Size Converter multiplies by powers of 1024. The menu is Bytes, KB, MB, GB, TB, and PB. KB means 1,024 bytes, MB means 1,024 KB, and the same step continues through PB. Type one number, pick one source unit and one target unit, then click Convert.\n\nThe labels say KB and MB, not KiB and MiB, but the arithmetic is 1024. There is no 1,000-based column, and the page does not print every unit at once. A drive maker's \"1 GB\" is often 1,000,000,000 bytes. If you choose GB and type 1 here, the result treats that 1 as 1,024 cubed. This page will not put the decimal figure beside the binary one.",
    howTo: [
      { step: "Enter one number", detail: "Type the value you have, such as 512 or 2.5." },
      { step: "Pick two units", detail: "Choose From and To. The list is Bytes, KB, MB, GB, TB, and PB, all in steps of 1024." },
      { step: "Click Convert", detail: "One result appears for that pair. Change the units and click Convert again for a different pair." },
    ],
    faq: [
      { q: "Does this page show 1000 and 1024 side by side?", a: "No. Every step is 1024. A vendor label that uses 1000 bytes per kilobyte is a different convention, and you have to apply it yourself." },
      { q: "Is 1 MB on this page 1,000,000 bytes?", a: "No. 1 MB here is 1,048,576 bytes, because MB is 1024 KB and KB is 1024 bytes." },
      { q: "Why do the labels say KB if the math is 1024?", a: "The menu uses the short names KB, MB, GB, TB, and PB. The conversion still multiplies by 1024. It does not switch to the decimal names when the number is a drive size." },
      { q: "Will it tell me why a drive looks smaller in the operating system?", a: "Not by itself. It converts one 1024-based unit into another. It does not compare a decimal label with a binary report." },
    ],
    useCases: [
      "Turning a byte count from a log into MB, using 1024.",
      "Checking a 1024-based quota against a file size reported the same way.",
      "Converting between GB and MB before you compare two binary figures.",
    ],
    tips: [
      "If the other number used 1000, do not type it in as if this page agreed.",
      "Click Convert after you change either unit. The result does not update as you type.",
    ],
  },
  "regex-tester": {
    intro:
      "The Regex Tester runs a JavaScript regular expression against your own sample text and highlights every match as you type, so you can watch a pattern succeed or fail instead of guessing. Alongside the highlights it lists each match with its start position and its capture groups, which is the part that actually tells you whether group 2 is the value you wanted or an empty string. Three mistakes cause most broken regexes, and all three are visible here: a greedy quantifier quietly swallowing more text than intended, an unescaped dot matching anything, and a missing global flag that stops the search after the first hit.",
    howTo: [
      { step: "Paste the text you want to test", detail: "Use a real sample rather than an invented one. The edge cases in your actual data are what break the pattern, so include a line that should not match too." },
      { step: "Write the pattern", detail: "Enter the expression without the surrounding slashes, for example [a-z]+ rather than /[a-z]+/. Flags are separate toggles." },
      { step: "Turn flags on or off", detail: "g finds every match instead of stopping at the first, i ignores case, m makes anchors work per line, s lets a dot span newlines, u enables full Unicode mode and y anchors matches to lastIndex." },
      { step: "Read the match table", detail: "Each result shows the matched text, its character offset and every capture group. An unexpected empty group usually means an optional quantifier matched nothing." },
      { step: "Copy the finished pattern", detail: "When the highlights look right, copy the expression and paste it into your code, remembering to carry the flags across as well." },
    ],
    faq: [
      { q: "Which regex flavour does this use?", a: "JavaScript, via the browser's own RegExp engine. Syntax is close to PCRE and Python's re module, but not identical. Named groups, lookahead, lookbehind and Unicode property escapes all work in current browsers." },
      { q: "Why does my pattern match far more text than I expected?", a: "Because quantifiers are greedy by default. Something like .* or [0-9]+ will consume as much as it can while still allowing the rest of the pattern to match. Add a question mark to make it lazy, so .*? or [0-9]+? stops at the first opportunity." },
      { q: "Why do I only get one result?", a: "The global flag is off. Without g, the engine returns the first match and stops. Toggle g to collect every match in the input." },
      { q: "Why does my anchor not work on the second line?", a: "By default the caret and dollar anchors refer to the start and end of the whole string, not each line. Enable the m flag to make them line-aware." },
      { q: "Is my test data sent anywhere?", a: "No. Matching happens in your browser with the built-in RegExp object. Nothing is uploaded, which is why you can safely paste real log lines or configuration fragments." },
      { q: "Can I use this to validate input on a form?", a: "You can develop the pattern here, but always validate again on the server. Client-side regex is a convenience for the user, never a security control, because it can be skipped entirely." },
    ],
    useCases: [
      "Debugging a log-parsing pattern against a handful of real log lines.",
      "Working out a phone or postal-code rule before wiring it into a form.",
      "Extracting order numbers or IDs from a pasted block of text.",
      "Learning how quantifiers behave by changing one character and watching the highlights move.",
    ],
    tips: [
      "Test one rule per pattern. A regex doing three jobs is unreadable and impossible to debug.",
      "Include a line that must not match and confirm it stays unhighlighted.",
      "Prefer named groups such as year, month, day over numbered ones, so the pattern still means something when you return to it next month.",
    ],
  },
  "uuid-generator": {
    intro:
      "The UUID Generator produces version 4 universally unique identifiers using the browser's cryptographically secure random number generator, in the standard 8-4-4-4-12 form, for example 3f2504e0-4f89-41d3-9a0c-0305e82c3301. A version 4 UUID carries 122 random bits, so the chance of a collision across a few billion identifiers is far below the chance of a hardware failure in the same period. The tool generates in batches, so you can fill a fixture file or a seed table in one pass instead of clicking twenty times.",
    howTo: [
      { step: "Choose how many identifiers you need", detail: "Set the quantity from 1 to 50. The menu offers 1, 5, 10, 25, and 50, and Add one more stops at 50. Each identifier is a separate crypto.randomUUID() call." },
      { step: "Pick the format", detail: "Standard lowercase with hyphens is the default. Uppercase and hyphen-free forms are also available for systems that expect them." },
      { step: "Generate", detail: "Every identifier appears at once, one per line, ready to copy as a block." },
      { step: "Copy and paste into your data", detail: "Use the copy button to avoid trailing whitespace, then paste straight into SQL, JSON or a spreadsheet column." },
    ],
    faq: [
      { q: "Are these identifiers really random?", a: "Yes. Each identifier comes from crypto.randomUUID(), which is cryptographically secure, not Math.random. A version 4 UUID from that call has 122 bits of randomness, and the version and variant bits are set as the specification requires." },
      { q: "Should I use version 4 or version 7?", a: "Version 4 if the identifier is only ever looked up by exact match. Version 7 if it is a primary key in a database, because its prefix is a timestamp, so inserts stay near the end of the index instead of scattering across it and fragmenting the B-tree." },
      { q: "Can I generate version 1, 3 or 5 here?", a: "No. Version 1 needs a MAC address and clock state, and versions 3 and 5 are deterministic hashes of a namespace and a name. Those are derived values rather than random ones, so they belong in code, not in a random generator." },
      { q: "Is a UUID safe to expose in a URL?", a: "It is unguessable, which is useful, but unguessable is not the same as authorised. Do not treat an unguessable identifier as an access control check; verify permissions separately." },
      { q: "What are the version and variant bits?", a: "The thirteenth hex digit is fixed at 4 for version 4, and the seventeenth is limited to 8, 9, a or b for the RFC 4122 variant. That is why the pattern always looks like 8-4-4-4-12 with a 4 in the third group." },
      { q: "Do I need to worry about duplicates?", a: "Not in practice. You would need to generate roughly 2.7 times ten to the eighteenth identifiers before a fifty percent chance of a single collision appears. Keep a unique constraint on the column anyway, since it costs almost nothing." },
    ],
    useCases: [
      "Filling a fixture file or a seed script with realistic identifiers.",
      "Creating request IDs for an API test suite.",
      "Generating primary keys for rows imported from a spreadsheet.",
      "Producing non-guessable filenames for uploads that are not yet behind authorisation.",
    ],
    tips: [
      "Store UUIDs in a native UUID column rather than a variable-length string type, which saves space and indexes faster.",
      "If you need sortable keys, generate version 7 in code instead of version 4 here.",
      "Never derive anything from a UUID by parsing it; the bits are random, not meaningful.",
    ],
  },
  "image-resizer": {
    intro:
      "Resize Image is the page for pixel dimensions, not for file size. Use it when a photo is 4000 pixels wide and the destination asked for something closer to 1200, or when a set of pictures should share one width. Presets are 1920, 1280, 1080, 800, and 640. You can also type both sides. Keep aspect ratio is on by default, so the other side follows the original shape. Turn it off only when you mean to stretch the picture into an exact box.\n\nA larger size does not add detail. The page says so when the output is bigger than the source. JPEG, PNG, WebP, and BMP are written back in the same format when the browser can. GIF becomes a still PNG of the first frame, and the page says the animation is not kept. The picture is not uploaded. A very large photo can be slow or run out of memory on a phone. Compress Image is the separate page if the pixels are already right and only the encoding is too heavy.",
    howTo: [
      { step: "Choose an image", detail: "The page reads the source width and height." },
      { step: "Pick a width or type both sides", detail: "1920, 1280, 1080, 800, and 640 set the width. With aspect ratio on, the height follows. Turn the lock off to stretch to an exact box." },
      { step: "Read the output line", detail: "That is the size that will be written. If it is larger than the source, the note says upscaling will not add real detail." },
      { step: "Resize and download", detail: "The result preview shows the new picture. JPEG and WebP are re-encoded at a high quality, not a heavy compression pass." },
    ],
    faq: [
      { q: "Will a bigger size look sharper?", a: "No. Upscaling only stretches the pixels you already have. The page warns you when the output is larger than the source." },
      { q: "Is the file uploaded?", a: "No. The picture is drawn on a canvas in this browser." },
      { q: "Does the format stay the same?", a: "JPEG, PNG, WebP, and BMP do, when the browser can write them. GIF is a still PNG. A format this browser cannot write comes back as PNG, and the page says so." },
      { q: "Can I crop or compress here?", a: "No. Crop Image changes the region. Compress Image changes the encoding without changing the pixel size." },
    ],
    useCases: [
      "Shrinking a 4000 pixel camera photo before attaching it to an email.",
      "Producing a 1200 pixel wide version of a screenshot for documentation.",
      "Cutting product images down to a consistent size for a store listing.",
      "Checking a custom width and height without installing an editor.",
    ],
    tips: [
      "Resize before compressing rather than after; there is no point spending quality on pixels you are about to discard.",
      "Keep the original. Every save of a lossy format loses a little more, so re-edit from the source, not from the export.",
      "Turn keep aspect ratio off only when you mean to stretch the picture.",
    ],
  },
  "image-cropper": {
    intro:
      "Crop Image throws away everything outside one rectangle. Use it for a square avatar, a 16:9 frame from a taller photo, or the empty margin of a screenshot. Presets lock the shape to 1:1, 4:5, 16:9, or 9:16. Freeform and a custom ratio leave the shape to you. Drag the box or type x, y, width, and height. The highlighted rectangle is the crop, in pixels, so the download matches the preview rather than a separate guess.\n\nJPEG, PNG, WebP, and BMP stay in the same format when the browser can write them. GIF becomes a still PNG of the first frame, and the page says so. The picture is not uploaded, and no account is required. Rotate Image turns the whole picture. This page does not.",
    howTo: [
      { step: "Choose an image", detail: "A crop box appears once the width and height are known." },
      { step: "Set the region", detail: "Drag the box or a handle, or type X, Y, width, and height. Free is any shape. 1:1, 4:5, 16:9, and 9:16 lock the shape." },
      { step: "Read the pixel line", detail: "The output line is the rectangle the download will keep." },
      { step: "Crop and download", detail: "The result preview is the cropped picture." },
    ],
    faq: [
      { q: "Does the file match the box?", a: "Yes. The box and the download use the same pixel rectangle." },
      { q: "Is the image uploaded?", a: "No. Cropping runs in this browser." },
      { q: "Can I rotate here?", a: "No. Rotate Image turns the whole picture. This page only keeps a region." },
    ],
    useCases: ["Cutting a photo to a square.", "Keeping a 16:9 frame from a taller picture.", "Removing empty space at the edge of a screenshot."],
    tips: ["Scrub the box onto the subject before you download.", "The readout under the preview is the size you will get."],
  },
  "image-rotator": {
    intro:
      "Rotate Image is for a picture that landed on its side, upside down, or mirrored. Each click turns it left or right by 90 degrees, or flips it horizontally or vertically, and you can combine a turn and a flip. The preview updates as you click, and that preview is the file you download. It does not offer 15 degrees or any other free angle, because a partial turn would add empty corners.\n\nJPEG, PNG, WebP, and BMP keep their format when the browser can write it. GIF becomes a still PNG of the first frame. One picture at a time. Nothing is uploaded, and no account is required. A 90 degree turn swaps width and height. Crop after you rotate if the subject is sideways and you also need a region.",
    howTo: [
      { step: "Choose an image", detail: "The original appears in the preview." },
      { step: "Rotate or flip", detail: "Rotate left, rotate right, flip horizontal, or flip vertical. You can combine a turn and a flip." },
      { step: "Check the output size", detail: "A 90° turn swaps width and height." },
      { step: "Download", detail: "The file matches the preview." },
    ],
    faq: [
      { q: "Can I rotate by 15 degrees?", a: "No. This page only turns in 90° steps, plus flips. A free angle would add empty corners and is not offered." },
      { q: "Is the picture uploaded?", a: "No." },
      { q: "Does GIF animation survive?", a: "No. The download is a still PNG of the first frame, and the page says so." },
    ],
    useCases: ["Turning a phone photo that landed on its side.", "Mirroring a screenshot.", "Flipping a scan that came in upside down."],
    tips: ["Rotate before you crop if the subject is sideways.", "Each download is a new encode. Keep the original if you might rotate again."],
  },
  "image-watermark": {
    intro:
      "Watermark Image is for marking a photo before you send it: a draft line, a name in the corner, or a small logo. It stamps text, another picture, or both, in this browser. You set the font, size, color, opacity, rotation, and position. An optional PNG, JPEG, or WebP stamp uses a width you choose. Text and the image stamp share one position, so they overlap when you use both. The preview is the file you download, which is the check before you rely on it.\n\nLetters use a font already on this device. A character that font cannot draw will be missing. The page does not bundle a CJK or Arabic font for watermarks. A long line is scaled down so it stays on the picture. Nothing is uploaded, and no account is required.",
    howTo: [
      { step: "Choose the picture", detail: "The preview appears as soon as the file is read." },
      { step: "Set the text", detail: "Type the words, then pick sans, serif, or mono, a color, a size, and an opacity." },
      { step: "Place it", detail: "Center, a corner, and a rotation from -180° to 180°. Add an image stamp if you want a logo." },
      { step: "Download", detail: "The download is the preview. JPEG, PNG, WebP, and BMP keep their format when they can." },
    ],
    faq: [
      { q: "Will every language render?", a: "Only if this device already has a font for those characters. The page does not bundle a CJK or Arabic font for watermarks." },
      { q: "Do the text and the logo sit in different places?", a: "No. They share the position, opacity, and rotation. If you use both, they overlap. The preview shows that before you download." },
      { q: "Is the file uploaded?", a: "No." },
    ],
    useCases: ["Marking a draft photo before you send it.", "Adding a small logo to a product picture.", "Putting a name in the corner of a screenshot."],
    tips: ["Lower the opacity if the stamp hides the subject.", "White text with the built-in outline is easier to see on a busy photo."],
  },
  "color-converter": {
    intro:
      "Color Converter turns one six-digit hex color into RGB and HSL. Type #RRGGBB, or use the picker, which writes that same form. The page shows the hex you entered, rgb(r, g, b), and hsl() with hue, saturation, and lightness rounded to whole numbers.\n\nIt does not read a three-digit shorthand such as #f0a, an rgb() string, or an eight-digit hex. It does not show HSV, an alpha channel, or a contrast ratio. Contrast Checker measures text against a background. Color Palette builds related colors from one hex value. HSL here is rounded, so converting it back will not in general rebuild the original hex.",
    howTo: [
      { step: "Enter #RRGGBB", detail: "Use the picker or type six hex digits. A leading # is optional. Anything else is reported as an invalid color." },
      { step: "Read the three values", detail: "HEX is what you typed. RGB is three integers from 0 to 255. HSL rounds hue to degrees and saturation and lightness to whole percentages." },
      { step: "Copy the form you need", detail: "Each of the three blocks has its own copy button." },
    ],
    faq: [
      { q: "Will #f0a or rgb(47, 111, 237) work?", a: "No. The parser accepts exactly three pairs of hex digits. Expand a shorthand to six digits before you paste it. An rgb() or hsl() string is not read." },
      { q: "Where is HSV, alpha, or CMYK?", a: "Not on this page. There is no alpha channel, no HSV, and no CMYK conversion." },
      { q: "Does this check contrast?", a: "No. Open Contrast Checker with the text color and the background color. A hue that looks bright can still fail." },
      { q: "Why does HSL look coarser than the hex?", a: "Hue, saturation, and lightness are rounded to integers. That rounding throws information away, so the HSL line is not a lossless copy of the hex." },
      { q: "Can I build a palette here?", a: "No. This page converts one color. Color Palette is the page that rotates the hue and builds tint and shade ramps." },
    ],
    useCases: [
      "Turning a six-digit brand hex into the rgb() syntax a stylesheet expects.",
      "Reading the rounded HSL of a color you already have as hex.",
      "Checking that a pasted value is six hex digits before it goes into another tool.",
    ],
    tips: [
      "Expand three-digit hex to six digits before you paste it.",
      "Keep the hex as the source of truth if you need the same color back later.",
      "Measure contrast on Contrast Checker, not by looking at the HSL lightness.",
    ],
  },
  "markdown-preview": {
    intro:
      "The Markdown Preview renders your Markdown as you type, in a side-by-side view, following CommonMark with the GitHub extensions most people actually use: tables, task lists, fenced code blocks, strikethrough and autolinks. It is the quickest way to check a README before committing it, because the differences between what Markdown looks like in source and what it looks like rendered are not obvious, and table syntax in particular fails silently when a single pipe or dash is wrong. The rendered HTML can also be copied out if you need it somewhere that does not process Markdown itself.",
    howTo: [
      { step: "Paste or write your Markdown", detail: "The editor accepts anything from a single paragraph to a full document with headings, lists, links and code fences." },
      { step: "Watch the rendered panel", detail: "The preview updates on every keystroke, so a broken table or an unclosed fence shows up immediately rather than after a publish step." },
      { step: "Fix the source, not the preview", detail: "The preview is read-only. When something renders wrongly, the cause is almost always a missing blank line before a list or a table header without a delimiter row." },
      { step: "Copy the HTML if you need it", detail: "Switch to the HTML view to take the generated markup, which is useful for pasting into a CMS that expects HTML rather than Markdown." },
    ],
    faq: [
      { q: "Which Markdown specification is used?", a: "CommonMark as the base, plus the GitHub Flavored Markdown extensions for tables, task lists, fenced code and strikethrough. That combination covers the README format on GitHub, GitLab and most documentation sites." },
      { q: "Why is my table not rendering?", a: "A table needs a header row followed immediately by a delimiter row of dashes, with a blank line before the block. Each row must have the same number of pipes as the header. Any one of those missing turns the whole thing into a paragraph of text with pipe characters in it." },
      { q: "Why did my list items merge into one paragraph?", a: "Markdown needs a blank line between a paragraph and a list that follows it. Without it, the list markers are treated as ordinary text." },
      { q: "Does it support LaTeX or math?", a: "No. Math rendering needs a separate library such as KaTeX or MathJax and a different syntax. A dollar-sign expression here will render as plain text." },
      { q: "Is raw HTML allowed?", a: "Yes, inline HTML passes straight through, which is what GitHub does as well. If you publish the output anywhere public, sanitise it first, because raw HTML is also how scripts get injected." },
      { q: "Where does my text go?", a: "Nowhere. Parsing and rendering happen in your browser with a JavaScript Markdown library. Nothing is saved or transmitted, so the draft is gone when you close the tab unless you copy it out." },
    ],
    useCases: [
      "Checking a README renders correctly before pushing it.",
      "Drafting release notes or a changelog with a live view of the result.",
      "Converting a Markdown document to HTML for a CMS that does not accept Markdown.",
      "Reviewing someone else's Markdown pull request and seeing what it will look like.",
    ],
    tips: [
      "Leave a blank line before and after every block element; most mystifying rendering bugs are a missing blank line.",
      "Use fenced code blocks with a language name so the code is highlighted rather than treated as plain text.",
      "Keep one sentence per line in long documents; it makes the diffs readable later.",
    ],
  },
  "age-calculator": {
    intro:
      "Age Calculator takes one birth date and reports three lines: completed years, total elapsed days, and a next-birthday estimate. Years compare the local month and day of the parsed date with today, and subtract one if the birthday has not occurred yet this year. Total days is the millisecond gap divided by 86,400,000, rounded down.\n\nThe next-birthday line is not the next calendar anniversary. It is a remainder against a fixed 365-day span, so 29 February is not a special case. The page does not report months, and there is no second date. A date-only value such as 1990-04-02 is parsed as UTC midnight, so west of UTC that instant can fall on the previous local day. For years, months, and days between two dates, use Date Difference.",
    howTo: [
      { step: "Enter one birth date", detail: "Use YYYY-MM-DD. There is no field for a second date. Today is always the other end." },
      { step: "Run it", detail: "You get completed years, total days, and a next-birthday number of days." },
      { step: "Read years separately from days", detail: "Years use the local calendar fields of the parsed instant. Days use the raw millisecond gap. They answer different questions." },
    ],
    faq: [
      { q: "Does it show months?", a: "No. The result is years, total days, and a 365-day birthday estimate. Date Difference is the page that reports years, months, and days between two dates." },
      { q: "Can I ask for age on a past or future date?", a: "No. The other date is the clock in this browser. Date Difference takes the two dates you pick." },
      { q: "How is the next birthday calculated?", a: "From a remainder against 365 days of milliseconds. It is not a lookup of the next anniversary, and a 29 February birth date is not moved to 28 February or 1 March." },
      { q: "Why can the year be a day off?", a: "YYYY-MM-DD is UTC midnight. The year count then uses your local month and day for that instant. In a time zone behind UTC, the local date can be the day before the date you typed." },
      { q: "Is this a legal or medical age?", a: "No. It is the arithmetic above. A form that wants months, or an age on a specific date, needs Date Difference or the rule that form actually uses." },
    ],
    useCases: [
      "Checking completed years from a birth date against today's date.",
      "Getting a total day count from a birth date to now.",
      "Seeing the page's 365-day estimate of days until a birthday.",
    ],
    tips: [
      "Use Date Difference when the form wants months or a date that is not today.",
      "Do not treat the next-birthday line as a calendar anniversary.",
      "If the year looks a day early, check the UTC midnight parse against your time zone.",
    ],
  },
  "loan-calculator": {
    intro:
      "The Loan Calculator reads one line: amount, annual rate, and years, separated by commas. The placeholder is 250000, 5, 30. A blank rate is 5, and a blank term is 30. A typed 0 is a real 0% rate. Each result line is prefixed with $.\n\nThe payment is principal * r * (1 + r)^n / ((1 + r)^n - 1). Here r is the annual rate divided by 100 and then by 12, and n is the years times 12. At 0%, r is 0 and that fraction divides by zero, so the payment is principal / n. Type 200000, 6, 30 and the page prints Monthly: $1199.10, Total paid: $431676.38, and Interest: $231676.38. Type 120000, 0, 10 and it prints Monthly: $1000.00, Total paid: $120000.00, and Interest: $0.00.\n\nA comma splits the three values, so write 200000 rather than 200,000. A term of 0, a negative term, or a fractional year such as 2.5 returns an error. The dollar sign is a prefix, and the arithmetic is the same in any currency. The page does not compute an APR, add a fee, apply an extra payment, print a month-by-month schedule, or find the principal from a payment. On a positive rate, one month of interest is the balance times r, so early months are mostly interest. This page prints only the three totals.",
    howTo: [
      { step: "Type amount, rate, and years in the one box", detail: "Separate them with commas, as in 200000, 6, 30. Write 200000, not 200,000. A thousands comma is read as another field." },
      { step: "Leave a value blank only when you want the default", detail: "A blank rate is 5. A blank term is 30. Type 0 for a 0% rate. 120000, 0, 10 is a 0% loan for 10 years. 200000, 6 still means 6% and 30 years." },
      { step: "Press Process", detail: "The result is three lines, Monthly, Total paid, and Interest. Each amount starts with $." },
      { step: "Read an error as a rejected term or rate", detail: "A term of 0, a fraction such as 2.5, or a negative rate does not produce a payment. The box stays one line." },
      { step: "Change one number and run it again", detail: "Compare 20 years with 30 years by editing the third number. That is the comparison this page can run. It does not add a fee or an extra payment." },
    ],
    faq: [
      { q: "What formula is used?", a: "payment = principal * r * (1 + r)^n / ((1 + r)^n - 1). r = annual rate / 100 / 12, and n = years * 12. Total paid = payment * n. Interest = total paid - principal. For 200000, 6, 30 the page prints Monthly: $1199.10, Total paid: $431676.38, and Interest: $231676.38. At 0%, r is 0, so payment = principal / n. For 120000, 0, 10 that is Monthly: $1000.00, Total paid: $120000.00, and Interest: $0.00." },
      { q: "What do I type?", a: "One box and three comma-separated values: amount, annual rate, years. A blank rate is 5 and a blank term is 30. A typed 0 is 0%, which is different from leaving the rate blank. Do not write a thousands comma. 200,000, 5, 30 is parsed as amount 200, rate 0, and 5 years, because each comma starts a new value." },
      { q: "What if the term is 0 or not a whole number of years?", a: "The page asks for a whole number of years of at least 1. A term of 0, a negative term, and 2.5 each return an error instead of a payment. Omitting the term, as in 200000, 6, still uses 30 years." },
      { q: "Does it calculate APR, fees, extra payments, or a schedule?", a: "No. The rate you type is divided by 12 and used as the monthly rate. An APR that includes fees is a different figure, and this page does not compute one. There is no fee field, no extra-payment field, and no month-by-month schedule. A shorter term is a different loan, not an overpayment on the original term." },
      { q: "Can it find the original amount from a monthly payment?", a: "No. The amount is an input. The page does not solve for principal from a payment, a rate, and a term." },
      { q: "Why is my bank's payment slightly different?", a: "The page shows the payment to the cent and multiplies the unrounded payment by the number of months for the total. A lender may round each month, accrue interest by the day, add a fee to the principal, or include insurance. Use these three lines as a planning figure and the lender's schedule as the authority." },
    ],
    useCases: [
      "Comparing 20 years and 30 years on the same amount by changing the third number.",
      "Reading the payment and total interest for a rate you type, such as 200000, 6, 30.",
      "Checking a 0% plan such as 120000, 0, 10, where the payment is the amount divided by the months.",
      "Estimating a monthly commitment before you talk to a lender. Fees and APR are outside this result.",
    ],
    tips: [
      "Type 0 for a 0% rate. Leaving the rate blank uses 5.",
      "Write the amount without a thousands comma. Commas separate the three values.",
      "The page uses the annual rate you type. It does not produce an APR, a fee, an extra payment, or a schedule.",
    ],
  },
  "text-case-converter": {
    intro:
      "The Text Case Converter rewrites text as UPPERCASE, lowercase and Title Case in one pass, so you can compare the three and pick the one a style guide actually wants. The tricky one is Title Case: every style guide capitalises it differently. This tool applies the common rule, capitalising each word and lowercasing the rest, which means it will also capitalise short words such as and, of and the. If your house style keeps those lowercase, run the result through your own list of exceptions afterwards.",
    howTo: [
      { step: "Paste your text", detail: "Whole headings, a list of names, or a paragraph all work. Line breaks are preserved in each version." },
      { step: "Convert", detail: "All three variants are produced at once rather than making you choose in advance." },
      { step: "Pick the variant you need", detail: "Copy just the block you want, or take the whole output and delete what you do not need." },
      { step: "Fix title-case exceptions", detail: "If your style keeps articles, short prepositions and conjunctions lowercase, correct those words by hand. It is usually a handful per heading." },
    ],
    faq: [
      { q: "Which Title Case rule is used?", a: "The simple rule: capitalise the first letter of every word and lowercase the rest. That matches neither AP nor Chicago exactly, because both keep short function words lowercase. Use SENTENCE CASE or correct the small words afterwards if you are publishing to a strict style guide." },
      { q: "Why did the word iPhone come out as Iphone?", a: "Because capitalisation rules operate on letters, not brands. Any word with deliberate internal capitalisation, such as iPhone, eBay or monday.com, needs restoring by hand." },
      { q: "Does it handle accents and non-Latin scripts?", a: "UPPERCASE and lowercase use the browser's Unicode case mapping, so éléphant becomes ÉLÉPHANT or éléphant. Title Case only treats ASCII word characters as the start of a word, so éléphant comes out as éLéphant and Álvaro as ÁLvaro. Scripts without case, such as Chinese, Japanese and Arabic, pass through unchanged." },
      { q: "Can I convert only part of the text?", a: "Paste only that part. The tool has no selection mode, so the input is treated as one block." },
      { q: "Is the text uploaded anywhere?", a: "No. Case conversion uses the browser's own toUpperCase and toLowerCase, so the text never leaves your device." },
    ],
    useCases: [
      "Converting a list of headings into the casing a style guide requires.",
      "Turning SHOUTING text from a legacy system into something readable.",
      "Normalising a batch of database values before importing them.",
      "Preparing alt text or labels that need consistent capitalisation.",
    ],
    tips: [
      "For SEO titles, sentence case reads better and avoids the exception list entirely.",
      "Avoid ALL CAPS for anything longer than a few words; it measurably slows reading.",
      "Convert before you insert text into a design tool, so you do not have to redo it per frame.",
    ],
  },
  "duplicate-line-remover": {
    intro:
      "The Duplicate Line Remover deletes repeated lines from a block of text, keeping the first occurrence of each line and dropping every later copy. Order is preserved, so the remaining list keeps the sequence you originally had, which matters when the list is a set of steps or a timeline. Comparison is exact: two lines that differ by a single trailing space are two different lines, so trimming whitespace first is the usual fix when the result looks wrong.",
    howTo: [
      { step: "Paste your list", detail: "One item per line. Anything separated by commas or spaces needs splitting into lines first." },
      { step: "Trim whitespace if needed", detail: "Run the text through Text Trimmer before deduplicating. A trailing space is enough to make two identical-looking lines count as different." },
      { step: "Remove duplicates", detail: "The output contains each distinct line exactly once, in the order it first appeared." },
      { step: "Compare the counts", detail: "Counting the lines before and after tells you how many duplicates there were, which is often the actual answer you wanted." },
    ],
    faq: [
      { q: "Which copy is kept?", a: "The first occurrence. Every later identical line is removed. If you need the last occurrence instead, reverse the list first, deduplicate, then reverse it back." },
      { q: "Why are two identical-looking lines still both there?", a: "Because they are not actually identical. Invisible differences such as a trailing space, a tab, or a Windows carriage return on one line only will keep them distinct. Trim first." },
      { q: "Is the comparison case-sensitive?", a: "Yes. Apple and apple are treated as two different lines. Convert the case first if you want them merged." },
      { q: "Can it remove duplicates within a single line?", a: "No. This works line by line. For repeated words inside one paragraph you need a different approach." },
      { q: "How large a list can it handle?", a: "It is bounded by the memory of your browser tab. Lists of tens of thousands of lines are fine; millions are not." },
    ],
    useCases: [
      "Cleaning a list of email addresses or IDs before a bulk import.",
      "Finding how many unique values a column actually contains.",
      "Removing repeated log lines before pasting them into a ticket.",
      "Deduplicating a list of URLs collected from several sources.",
    ],
    tips: [
      "Always trim whitespace before deduplicating, not after.",
      "Sort first if you want to see the duplicates grouped together; sort after if you want the original order preserved.",
      "Keep the original list until you have checked the line counts, because the operation cannot be undone.",
    ],
  },
  "url-encoder": {
    intro:
      "The URL Encoder converts text into percent-encoded form so it survives being put in a URL, and decodes it again when you are staring at something like %E4%BD%A0%E5%A5%BD and want to know what it says. Characters such as spaces, ampersands, question marks and non-ASCII letters all have special meaning inside a URL, so passing them through raw breaks the link or, worse, silently changes what the server receives. Encoding replaces each unsafe character with a percent sign followed by two hex digits.",
    howTo: [
      { step: "Choose a direction", detail: "Encode turns readable text into percent-encoded form; decode turns it back." },
      { step: "Paste the text", detail: "For encoding, paste the value you want to put in a query string. For decoding, paste the whole percent-encoded fragment." },
      { step: "Convert", detail: "The result appears immediately. If decoding fails, the input was not valid percent-encoded data." },
      { step: "Copy it into your URL", detail: "Encoded values go after the question mark as name=value pairs, joined with ampersands." },
    ],
    faq: [
      { q: "Why did a space become %20 instead of a plus sign?", a: "Because this uses encodeURIComponent, which follows the modern standard and produces %20. The plus sign meaning space is a form-submission convention that only applies to application/x-www-form-urlencoded bodies, not to path or query segments in general." },
      { q: "Why does decoding fail on my string?", a: "Usually because a percent sign is followed by something that is not two hex digits. That happens when a string was encoded twice, or when it was cut off mid-character. Decode one layer at a time." },
      { q: "Does it encode an entire URL at once?", a: "It encodes a component, not a whole URL. If you pass a complete URL through it, the slashes, colons and question marks will also be encoded, producing something the browser can no longer use. Encode individual parameter values instead." },
      { q: "What about UTF-8 characters such as Chinese or emoji?", a: "They are encoded as their UTF-8 bytes, so one character becomes several percent-escaped triplets. That is correct and every server that expects UTF-8 will read it back properly." },
      { q: "Is the slash encoded?", a: "Yes, encodeURIComponent encodes the slash. That is deliberate: a slash inside a parameter value must not be mistaken for a path separator." },
    ],
    useCases: [
      "Building a search or filter URL with a value containing spaces.",
      "Reading a percent-encoded string copied from an address bar or a log.",
      "Preparing a value for an API call that requires query encoding.",
      "Checking why a link with an ampersand in a parameter broke.",
    ],
    tips: [
      "Encode each parameter value separately, never the whole URL.",
      "If a value looks wrong on the server, check whether it was encoded twice.",
      "Remember the difference: %20 for URLs, plus for form bodies.",
    ],
  },
  "md5-generator": {
    intro:
      "The Hash Generator computes MD5, SHA-1, SHA-256 and SHA-512 digests of any text, in your browser, and shows all four at once so you can compare them. A hash is a fixed-length fingerprint: the same input always gives the same output, and changing one character produces a completely different digest. That makes it useful for verifying downloads and for reproducing a value a system expects. It is emphatically not encryption, because a hash cannot be reversed, and MD5 and SHA-1 are no longer considered safe against deliberate collision attacks.",
    howTo: [
      { step: "Enter the text", detail: "Paste anything from a single word to a whole document. Whitespace and capitalisation are part of the input, so an extra space changes the result." },
      { step: "Generate", detail: "All four digests are computed at once. MD5 runs locally in JavaScript; the SHA family uses the browser's own crypto.subtle implementation." },
      { step: "Compare against the published value", detail: "A checksum matches exactly or it does not. There is no partial match and no tolerance." },
      { step: "Copy the digest you need", detail: "Each row has its own copy button, so you get the right algorithm without re-reading the list." },
    ],
    faq: [
      { q: "Can a hash be reversed?", a: "No. A digest throws away information: SHA-256 compresses arbitrarily long input into 256 bits. The only way back is to guess inputs and compare, which is why hashing is not encryption and must not be used to store recoverable secrets." },
      { q: "Is MD5 safe to use?", a: "Not for security. Practical collision attacks against MD5 have existed for years, and SHA-1 collisions have been demonstrated publicly. Use MD5 only for non-adversarial checksums, legacy compatibility, or matching a value an old system already produced. For anything security related use SHA-256 or SHA-512, and for passwords use bcrypt, scrypt or Argon2 with a salt." },
      { q: "Why does my hash not match the one on the download page?", a: "Almost always because the input differs. A trailing newline, a different line ending, or a BOM at the start of the file all change the digest. Hash the exact bytes, not a retyped copy." },
      { q: "How is a file checksum different from this?", a: "This tool hashes text you paste. A file checksum hashes the raw bytes on disk. For a large file, use a command-line tool such as sha256sum rather than pasting the contents." },
      { q: "Is the text sent to a server?", a: "No. MD5 is computed in JavaScript here and the SHA family uses the browser's Web Crypto API, so the input never leaves your device. That is why you can safely hash credentials you are testing with." },
      { q: "What does the hash length mean?", a: "It is fixed per algorithm: 32 hex characters for MD5, 40 for SHA-1, 64 for SHA-256 and 128 for SHA-512. A longer digest means a larger output space, not a stronger guarantee by itself." },
    ],
    useCases: [
      "Verifying a downloaded file against a published checksum.",
      "Reproducing a hash value that an API signature requires.",
      "Checking that two copies of a string are byte-identical.",
      "Learning how a single character change alters an entire digest.",
    ],
    tips: [
      "Never use a plain hash for passwords; use a salted, slow key-derivation function.",
      "Match the algorithm to what the other system expects; a correct SHA-256 is still wrong if MD5 was requested.",
      "Watch for trailing newlines when a checksum does not match.",
    ],
  },
  "bmi-calculator": {
    intro:
      "The BMI Calculator takes a weight in kilograms and a height in metres and returns the Body Mass Index along with the standard category. BMI is weight divided by height squared, so it is a screening number rather than a diagnosis: it says nothing about muscle, bone density or fat distribution, which is why a heavily muscled person can land in the overweight band while carrying very little fat. It remains useful as a population-level indicator and as a quick personal reference, and it is the number most health forms ask for.",
    howTo: [
      { step: "Choose your units", detail: "Switch between metric, kilograms and centimetres, and imperial, pounds, feet and inches. The result is the same either way." },
      { step: "Enter weight and height", detail: "Fill in the two or three fields. The result updates as you type, so there is no calculate button to press." },
      { step: "Read the category", detail: "Under 18.5 is underweight, 18.5 to 24.9 is normal, 25 to 29.9 is overweight, and 30 or above is obese. The thresholds are shown under the result." },
      { step: "Copy the summary", detail: "The result block contains the weight and height in metric along with the BMI and its category, ready to paste into a form or a note." },
    ],
    faq: [
      { q: "What is the formula?", a: "BMI equals weight in kilograms divided by height in metres squared. At 70 kilograms and 1.75 metres that is 70 divided by 3.0625, which is 22.9." },
      { q: "Why does BMI say I am overweight when I am fit?", a: "Because BMI cannot distinguish muscle from fat. Muscle is denser than fat, so people with high lean mass, particularly athletes, regularly score in the overweight band. Waist measurement or body-fat percentage is more informative for them." },
      { q: "Is the same scale used everywhere?", a: "The formula is the same worldwide, but some countries adjust the category thresholds for their population. Several Asian countries use lower cut-offs because health risks appear at lower BMI in those populations." },
      { q: "Does it work for children?", a: "No. Children need age and sex adjusted percentiles, because body composition changes through growth. Use a paediatric growth chart instead of an adult BMI number." },
      { q: "How precise is the result?", a: "To one decimal place, which is more precision than the input usually justifies. Body weight fluctuates by a kilogram or more over a day, so treat the number as a rough indicator rather than a measurement." },
      { q: "Is my data recorded?", a: "No. The arithmetic happens in your browser and nothing is transmitted or stored." },
    ],
    useCases: [
      "Checking a figure for a health or insurance form.",
      "Converting imperial measurements into a metric BMI.",
      "Tracking a general trend over months rather than days.",
      "Sanity-checking a number produced by another app.",
    ],
    tips: [
      "Measure in the morning under consistent conditions if you are tracking a trend.",
      "Treat BMI as one signal, not a verdict; waist-to-height ratio adds useful information.",
      "For clinical decisions, speak to a professional rather than relying on a screening number.",
    ],
  },
  "world-clock": {
    intro:
      "The World Clock shows the current time in your own timezone alongside UTC, New York, London and Tokyo, computed from your device clock and rendered in the target timezone. The point of having UTC in the list is that it is the unambiguous reference: when you arrange a meeting across three cities, agreeing on a UTC time and converting from there avoids the confusion of everyone naming their own local time. Daylight saving shifts are applied automatically, because the conversion uses the browser's timezone database rather than a fixed offset.",
    howTo: [
      { step: "Open the tool", detail: "It reads your device clock and updates every second, so make sure your own system time is correct first." },
      { step: "Read the cities you need", detail: "Your local time, UTC, New York, Los Angeles, Chicago, London, Paris, Berlin, São Paulo, Dubai, Tokyo, Singapore, Sydney, and Beijing are shown at once, each with its date and UTC offset. US and European cities are listed first." },
      { step: "Show or hide cities", detail: "Click any city button to hide it, and click again to bring it back. Useful when you only care about three of them." },
      { step: "Use UTC as the reference", detail: "When agreeing a time with people in several timezones, write down the UTC value and let everyone convert from that." },
      { step: "Re-read it when planning ahead", detail: "The clock shows the current time. For a future date, work out the offset from today and check it again closer to the day, because daylight saving may have shifted in between." },
    ],
    faq: [
      { q: "How is the time calculated?", a: "From your device clock, converted using the browser's built-in timezone database. That database includes historical and scheduled daylight saving rules, so the offsets are correct for the date in question." },
      { q: "Why is the time wrong?", a: "Because your own device clock is wrong. The tool has no independent time source; if your laptop is five minutes fast, every city shown will be five minutes fast." },
      { q: "Does it handle daylight saving automatically?", a: "Yes. New York and London move between standard and daylight time on their own schedules, and the conversion reflects that. This is exactly why a fixed offset such as UTC-5 is unreliable for future dates." },
      { q: "Why is Tokyo sometimes a day ahead?", a: "Because when it is Monday evening in London it is already Tuesday morning in Tokyo. Compare the date as well as the hour when scheduling across the Pacific." },
      { q: "Can I see a city that is not listed?", a: "Not here. The listed cities cover common US, European, and Asia-Pacific reference points; anything else needs a converter that accepts an arbitrary timezone." },
    ],
    useCases: [
      "Scheduling a call across Europe, North America and Asia.",
      "Checking whether it is already the next day somewhere before sending a message.",
      "Converting a UTC timestamp from a log into your local time.",
      "Working out whether a market or office abroad is open right now.",
    ],
    tips: [
      "Always state times as UTC in writing; it removes every ambiguity.",
      "Re-check a few days before a scheduled event if it crosses a daylight saving change.",
      "Compare dates, not just hours, when the cities are far apart.",
    ],
  },
  "pomodoro-timer": {
    intro:
      "The Pomodoro Timer runs the classic 25-minute focus block followed by a 5-minute break, and switches between the two automatically when one ends. The technique works because the fixed, short interval removes the decision of when to stop: you commit to 25 minutes, and the break is a scheduled reward rather than a lapse. The timer keeps counting in the tab it runs in, so leaving the page open while you work is what makes it useful.",
    howTo: [
      { step: "Start with the work block", detail: "The timer opens at 25 minutes in work mode. Press Start when you are ready to begin." },
      { step: "Work until it ends", detail: "Do not pause for anything that is not urgent. The point of the block is that it is uninterruptible." },
      { step: "Take the break", detail: "When the work block reaches zero, the timer switches itself to a 5-minute break. Actually stand up during it." },
      { step: "Switch manually if you prefer longer blocks", detail: "The Work and Break buttons jump straight to either mode. Many people settle on 50 and 10 once 25 feels too short." },
      { step: "Reset between sessions", detail: "Reset returns the current mode to its full length without switching modes." },
    ],
    faq: [
      { q: "Why 25 and 5?", a: "Those are the numbers from the original method, and they are short enough to feel non-threatening. They are not sacred; if your work has a longer natural rhythm, 50 and 10 or 90 and 20 work just as well." },
      { q: "Does it keep running if I switch tabs?", a: "Yes, as long as the tab stays open. Browsers throttle timers in background tabs, so do not close the tab or minimise the browser for a long period and expect it to stay accurate." },
      { q: "Is there a sound at the end?", a: "No. It changes state and stops at zero, so keep the tab visible if you rely on noticing the switch." },
      { q: "Does it count completed sessions?", a: "No. It is a timer, not a tracker. If you want a record of how many blocks you did, keep a tally separately." },
      { q: "Can I pause?", a: "Yes. Pause stops the countdown, and Start resumes from where it stopped rather than restarting." },
    ],
    useCases: [
      "Breaking a task you have been avoiding into one manageable block.",
      "Forcing regular breaks during a long coding or writing session.",
      "Timeboxing email or admin so it does not consume the morning.",
      "Working with a team that all starts and stops at the same moment.",
    ],
    tips: [
      "Write down the single task for the block before you start it.",
      "Take the break even when you are in flow; that is what makes the next block possible.",
      "If 25 minutes consistently feels too short, change the length rather than abandoning the method.",
    ],
  },
  "morse-code": {
    intro:
      "The Morse Code Translator encodes letters a to z and digits 0 to 9, and it decodes dots and dashes back to those characters. A dot or a dash anywhere in the input selects decode. Anything else is encoded. A space in the text becomes a slash. Typing sos encodes to three dots, three dashes, three dots, with a space between each letter, and decoding that spaced pattern returns sos.\n\nThe table has nothing else. A comma, a question mark, an accented letter, or any other character becomes [?]. Punctuation is not encoded and not decoded. A full stop or a hyphen also contains a dot or a dash, so the whole line is decoded instead of encoded.",
    howTo: [
      { step: "Paste text or Morse", detail: "Letters and digits are encoded. If the input contains a dot or a dash, the whole input is decoded." },
      { step: "Read the separators", detail: "Encoding puts a space between letters. A space in the text becomes a slash, written with those same spaces around it. Decoding reads each space-separated group as one character, and a slash as a space." },
      { step: "Press Process", detail: "A character the table does not contain appears as [?]. The table is a to z, 0 to 9, and space. Punctuation is not in it." },
      { step: "Check the groups if decoding looks wrong", detail: "Letters need a space between them. One long run of dots and dashes is a single group. An unknown group becomes [?]." },
    ],
    faq: [
      { q: "How does it decide which way to translate?", a: "It looks for a dot or a dash. If either is present, the input is decoded. Otherwise it is encoded. A hyphen or a full stop in ordinary text therefore switches the page to decode. Remove them when you mean to encode letters." },
      { q: "Why do some characters come out as [?]", a: "Because they are outside the table. The table maps a to z, 0 to 9, and space. It does not map punctuation or accented letters. A comma, a question mark, or an accented letter becomes [?]." },
      { q: "What does the slash mean?", a: "A space between words. Encoding turns a space in the text into a slash. Decoding turns a slash back into a space. In the output the slash sits between the same spaces the page puts between letters." },
      { q: "How does SOS come out?", a: "Typing sos encodes to ... --- ... with a space between the letters, and decoding that line returns sos. The distress signal is those three groups. A run of dots and dashes with no spaces is one group, and an unknown group becomes [?]." },
      { q: "Does it handle lowercase input?", a: "Yes. Text is lowercased before encoding, and decoded letters are lowercase." },
    ],
    useCases: [
      "Encoding a short message made of letters and digits.",
      "Decoding a spaced Morse line from a puzzle.",
      "Comparing a letter with the pattern this table uses.",
      "Seeing which characters the table refuses, because they come back as [?].",
    ],
    tips: [
      "Put one space between Morse letters, and a slash where the text had a space.",
      "A hyphen or a full stop switches the page to decode. Remove them from text you want to encode.",
      "Punctuation is not in the table. It comes out as [?].",
    ],
  },
  "caesar-cipher": {
    intro:
      "The Caesar Cipher shifts every letter in a message by a fixed number of places through the alphabet, wrapping around at Z back to A. It is the oldest documented cipher and still the clearest way to understand what substitution means, because the whole system is one number. Here you supply both the text and the shift: type your message, then a vertical bar, then the shift, for example hello|3. If you omit the shift, 3 is used, which is the value Caesar himself is said to have used. Treat it as a teaching tool and a puzzle device only; it is trivially breakable.",
    howTo: [
      { step: "Paste your text", detail: "Use the text area. There is no special input format to remember." },
      { step: "Choose encode or decode", detail: "Encoding shifts letters forwards. Decoding shifts them backwards by the same amount, so you do not have to work out the reverse shift yourself." },
      { step: "Set the shift", detail: "Drag the slider from 0 to 25, or click one of the shortcut buttons for ROT1, ROT3, ROT13 and ROT25." },
      { step: "Read the result", detail: "The output appears as you change anything, along with a note telling you which shift would undo it." },
      { step: "Try every shift if you do not know it", detail: "There are only 25 meaningful shifts, so sweeping the slider until the text looks like language is the whole of breaking this cipher." },
    ],
    faq: [
      { q: "Why is 3 the default?", a: "Because a shift of 3 is the one attributed to Julius Caesar in surviving accounts. It is a convention, not a mathematical requirement; any value from 1 to 25 works." },
      { q: "How do I decrypt without knowing the shift?", a: "Try all 25 shifts and read the results. That takes seconds by hand and is why this cipher offers no real security. Frequency analysis, looking at which letters appear most often, is the systematic version of the same idea." },
      { q: "Are spaces and punctuation encrypted?", a: "No. Only letters are shifted; digits, spaces and punctuation pass through unchanged. That is one reason the result is so easy to read once you know the method." },
      { q: "Does case survive?", a: "Yes. Uppercase letters are shifted within the uppercase alphabet and lowercase within the lowercase one, so capitalisation is preserved." },
      { q: "Is this secure enough to send a real secret?", a: "No, not remotely. It has 25 possible keys and no protection against frequency analysis. It is fine for puzzles, teaching and hiding spoilers from a casual glance." },
    ],
    useCases: [
      "Explaining how substitution ciphers work to someone learning.",
      "Solving or setting a puzzle or a geocache clue.",
      "Hiding a spoiler in plain sight from someone not paying attention.",
      "Checking a manual ROT13 or ROT-n result.",
    ],
    tips: [
      "Remember that a shift of 13 is its own inverse, which is why ROT13 is used for spoilers.",
      "To reverse any shift n, apply 26 minus n.",
      "Leave spaces and punctuation in place; they are what makes the result readable as a puzzle.",
    ],
  },
  "binary-text": {
    intro:
      "The Binary to Text converter translates text into binary and binary back into text, choosing the direction from what you paste: input made only of ones, zeros and spaces is decoded, anything else is encoded. Each character becomes one byte, shown as eight binary digits, and groups are separated by spaces so you can see where one character ends and the next begins. The eight-bit form is the one that matches how text is actually stored, and it is why you will see a leading zero at the start of every ordinary letter.",
    howTo: [
      { step: "Paste text or binary", detail: "Anything containing only 1, 0 and spaces is decoded; everything else is encoded." },
      { step: "Convert", detail: "Encoded output is one eight-digit group per character, separated by spaces." },
      { step: "Decode by pasting the groups", detail: "Keep the spaces between groups. Without them the string cannot be split into bytes and the conversion will fail." },
      { step: "Check for characters outside the range", detail: "Values above 127 depend on how the text was encoded in the first place, so accented characters and emoji may not survive a round trip." },
    ],
    faq: [
      { q: "Why eight digits per character?", a: "Because one byte is eight bits, and a single byte is the unit most text encodings are built on. That is why the letter A, which is 65, is written 01000001." },
      { q: "Why does every letter start with 0?", a: "Because standard ASCII values run from 0 to 127, and 127 in binary is 01111111. The top bit stays zero, so every ASCII character has a leading 0 in its eight-bit form." },
      { q: "Does it handle UTF-8 characters?", a: "Partly. Encoding goes character by character using the Unicode code point, so characters above 255 produce groups longer than eight bits. Decoding expects byte-sized groups. For accented text and emoji the conversion may not round-trip cleanly." },
      { q: "How do I read a byte by hand?", a: "Add the place values of the positions holding a 1, from left to right: 128, 64, 32, 16, 8, 4, 2, 1. So 01000001 is 64 plus 1, which is 65, the code for A." },
      { q: "Is this the same as hexadecimal?", a: "No, but they represent the same underlying numbers. Hexadecimal is a more compact way to write the same bytes, which is why long binary strings are usually shown as hex instead." },
    ],
    useCases: [
      "Learning how characters are represented as bytes.",
      "Decoding a binary string from a puzzle or an exercise.",
      "Checking what a byte value means without opening a calculator.",
      "Demonstrating why text encodings need a defined character set.",
    ],
    tips: [
      "Keep one space between each eight-bit group when decoding.",
      "For long data, use hexadecimal; it is four times shorter and far easier to read.",
      "If a decode produces nonsense, check that no group has more than eight digits.",
    ],
  },
  "url-parser": {
    intro:
      "The URL Parser breaks a web address into its parts and labels each one: protocol, host, port, path, query string and fragment. Reading a URL as a single string is what makes query parameters so easy to get wrong, because the question mark, the ampersand and the hash each have a specific meaning and the order matters. Splitting it out shows you exactly what the server will receive and what the browser will keep to itself, which is usually the answer when a link behaves unexpectedly.",
    howTo: [
      { step: "Paste a complete URL", detail: "Include the scheme. A bare domain such as example.com is not a valid URL and will be rejected; use https://example.com." },
      { step: "Parse it", detail: "Each component appears on its own line with its name." },
      { step: "Read the query string separately", detail: "Everything after the question mark is the query. Parameters are separated by ampersands and each is a name=value pair." },
      { step: "Note what is missing from the output", detail: "An empty port or fragment simply means the URL did not specify one. The default port is implied by the scheme: 443 for https, 80 for http." },
    ],
    faq: [
      { q: "Why does it reject my URL?", a: "A missing scheme is the usual reason. A bare host such as example.com is rejected, and the message on the page tells you to include http:// or https://. The parser is new URL(), so some other schemes parse too, including ftp: and mailto:. http and https are the usual case, not the only ones that work." },
      { q: "What is the difference between the query and the fragment?", a: "The query, after the question mark, is sent to the server. The fragment, after the hash, is not: the browser keeps it locally and uses it to scroll to an element. That is why parameters placed after a hash never reach your server." },
      { q: "Why is the port empty?", a: "Because the URL did not state one. Browsers use the default for the scheme, 443 for https and 80 for http, so an empty port is normal rather than an error." },
      { q: "Does it decode percent-encoded values?", a: "No. It reports the query string exactly as it appears. Decode individual values with the URL Encoder if you need to read them." },
      { q: "Why did my ampersand disappear from a parameter value?", a: "Because an ampersand separates parameters. A literal ampersand inside a value has to be percent-encoded as %26, otherwise the parser is correct to treat it as a boundary." },
    ],
    useCases: [
      "Working out why a parameter is not reaching the server.",
      "Checking which host a shortened or redirected URL actually points at.",
      "Splitting a query string before rewriting it.",
      "Confirming a fragment was mistakenly used where a query was needed.",
    ],
    tips: [
      "Anything after the hash never reaches the server; put parameters before it.",
      "Percent-encode ampersands and equals signs that belong inside a value.",
      "Always include the scheme when testing, even though browsers hide it.",
    ],
  },
  "phone-formatter": {
    intro:
      "The Phone Number Formatter strips everything that is not a digit from a number and rewrites it in a standard display form. It recognises the three lengths that cover most North American numbers: ten digits become the familiar (123) 456-7890, eleven digits starting with a country code become 1 (234) 567-8901, and seven digits become a local 123-4567. Anything longer or shorter is reported as an international number with its raw digit count, which is the honest answer when the format is not one this tool can safely assume.",
    howTo: [
      { step: "Paste the number", detail: "Any existing formatting is fine. Parentheses, dashes, spaces, dots and a leading plus are all ignored." },
      { step: "Run it", detail: "The output depends on how many digits were found, as described below." },
      { step: "Check the digit count", detail: "If the result says International, count the digits yourself. A number that is one digit short or long is the usual cause of a formatting surprise." },
      { step: "Store numbers as digits", detail: "Formatting belongs at display time. Keeping only digits in your database avoids every dialect of separator." },
    ],
    faq: [
      { q: "Why do I get an international result instead of a formatted number?", a: "Because the digit count is not 7, 10 or 11. That usually means a missing or extra digit, or a non-North-American number. The tool reports the raw digits and their count rather than guessing at a national format." },
      { q: "Does it validate that the number exists?", a: "No. It only rewrites the shape of the number. It cannot tell whether a number is assigned, whether it is a landline or a mobile, or whether it can receive SMS. That needs a carrier lookup service." },
      { q: "What about extensions?", a: "An extension is not a digit pattern this tool recognises. Remove it before formatting and append it afterwards, usually as ext. followed by the number." },
      { q: "Why is my plus sign dropped?", a: "Because the plus is not a digit, and it is part of the international notation rather than the number itself. The tool reports the digits so you can re-add the prefix in whatever notation your system expects, such as 00 or +." },
      { q: "Should I store formatted numbers?", a: "No. Store the digits, ideally in E.164 form with the country code, and format at the point of display. That keeps search and deduplication reliable." },
    ],
    useCases: [
      "Normalising a spreadsheet column of numbers typed in several formats.",
      "Producing consistent display text from raw digits in a database.",
      "Checking how many digits a number actually has before importing.",
      "Cleaning numbers pasted out of an email signature or a document.",
    ],
    tips: [
      "Strip extensions before formatting and re-attach them afterwards.",
      "Store digits only; format for humans at the last moment.",
      "For anything outside North America, keep the E.164 form with the country code.",
    ],
  },
  "contrast-checker": {
    intro:
      "The Contrast Checker measures the contrast ratio between a text colour and a background colour using the WCAG luminance formula, and tells you which accessibility levels that pair passes. This is the check that decides whether body text is actually readable: a ratio of 4.5 to 1 is the minimum for normal text, 3 to 1 for large text and for interface boundaries, and 7 to 1 for enhanced compliance. Judging contrast by eye is unreliable, because the eye is far more sensitive to green than to blue, which is why a yellow that looks bright and a blue that looks dark can score almost identically.",
    howTo: [
      { step: "Set the text colour", detail: "Type a hex value such as 1a1a1a, or use the colour picker. Three-digit shorthand such as f0a is accepted." },
      { step: "Set the background colour", detail: "Same for the background. The preview updates as you change either one." },
      { step: "Read the ratio", detail: "The number runs from 1:1, identical colours, to 21:1, black on white. Higher means more readable." },
      { step: "Check the level you need", detail: "Normal body text needs 4.5 to 1 for AA and 7 to 1 for AAA. Headings at 18pt or 14pt bold, and UI borders, need 3 to 1." },
      { step: "Look at the preview as well as the number", detail: "A pair can pass on paper and still look poor at a small size or on a low-quality screen. If it looks hard to read, it is hard to read." },
    ],
    faq: [
      { q: "What is the contrast ratio formula?", a: "Each colour is converted to relative luminance using the standard weights, 0.2126 for red, 0.7152 for green and 0.0722 for blue, after gamma correction. The ratio is then the lighter luminance plus 0.05 divided by the darker plus 0.05. The result ranges from 1:1 to 21:1." },
      { q: "Why does my brand colour fail?", a: "Because most saturated mid-tone colours cannot reach 4.5 to 1 against white. The usual fix is to darken the colour for text use while keeping the brighter version for large fills, which is exactly what most design systems do with their primary colour." },
      { q: "Is passing the ratio enough to be accessible?", a: "It is necessary but not sufficient. Very large or very small text, thin font weights, text over images, and certain forms of colour vision deficiency all affect readability beyond the ratio. Test with real users where you can." },
      { q: "Does the direction matter, light on dark or dark on light?", a: "No. The ratio is symmetrical, so black on white and white on black both score 21:1. What differs in practice is glare and perceived weight, which is a design judgement rather than a compliance one." },
      { q: "What counts as large text?", a: "In WCAG terms, 18pt or larger, or 14pt or larger when bold. In CSS pixels that is roughly 24px, or about 18.66px when bold." },
      { q: "Where does the calculation happen?", a: "Entirely in your browser. Nothing is uploaded, so you can check colours from a brand guideline that is not public yet." },
    ],
    useCases: [
      "Checking whether body text on a coloured background meets AA.",
      "Choosing between black and white text for a button colour.",
      "Auditing an existing palette before a redesign.",
      "Documenting an accessibility decision in a ticket.",
    ],
    tips: [
      "Darken a colour for text, keep the brighter version for fills.",
      "Check the smallest size the text will actually be used at.",
      "Borders and icons need 3 to 1 too, not just text.",
    ],
  },
  "color-palette": {
    intro:
      "The Color Palette Generator takes one base colour and derives the standard harmony schemes from it: complementary, analogous, triadic, split complementary and tetradic, plus a ramp of tints towards white and shades towards black. Harmonies are computed in HSL by rotating the hue while keeping saturation and lightness, which is why the results stay related to your base instead of drifting. The ramp is the part most palettes actually need, because a working interface needs several values of the same hue for hover, active and disabled states, not just one accent colour.",
    howTo: [
      { step: "Pick a base colour", detail: "Enter a hex value such as 4ECDC4, or use the picker. Everything else is derived from this one colour." },
      { step: "Read the harmony schemes", detail: "Each scheme is a different hue rotation. Complementary is 180 degrees, triadic is 120 and 240, and so on." },
      { step: "Take the tint and shade ramp", detail: "Five tints towards white and five shades towards black give you the states and elevations you will need in a real interface." },
      { step: "Copy the values", detail: "The full list of generated hex values is in one block, ready to paste into a stylesheet or a design token file." },
      { step: "Check contrast before shipping", detail: "Run any text and background pair from the palette through the Contrast Checker. Harmonious is not the same as readable." },
    ],
    faq: [
      { q: "What is the difference between the schemes?", a: "Complementary uses the opposite hue, which gives the strongest contrast and suits a call to action. Analogous uses neighbours 30 degrees either side, which is calm and safe. Triadic spreads three hues evenly, which is lively and harder to control. Split complementary softens the complementary clash by using the two hues either side of the opposite. Tetradic uses four hues at right angles, which suits complex dashboards." },
      { q: "Why do the generated colours share the same saturation and lightness?", a: "Because rotating only the hue is what keeps them recognisably related. Varying lightness at the same time produces colours that look unrelated, which defeats the point of a palette." },
      { q: "Are tints just the colour mixed with white?", a: "Effectively yes, but computed in HSL by raising lightness while holding hue and saturation. That keeps the hue stable, whereas naive mixing in RGB drifts towards grey." },
      { q: "How many colours should a palette have?", a: "For most interfaces, two or three hues plus a neutral ramp is plenty. A scheme with five saturated hues is difficult to use consistently and usually ends up looking accidental." },
      { q: "Does it check accessibility?", a: "No, it only generates colours. Use the Contrast Checker on any pairing you intend to use for text." },
    ],
    useCases: [
      "Building a palette around a single brand colour.",
      "Producing hover, active and disabled variants from one accent.",
      "Exploring alternatives to a colour that failed a contrast check.",
      "Generating a neutral ramp for surfaces and borders.",
    ],
    tips: [
      "Pick the base colour from the brand, then only adjust lightness for states.",
      "Reserve the complementary colour for the one action you want noticed.",
      "Always run the final pairing through a contrast check before shipping.",
    ],
  },
  "gradient-generator": {
    intro:
      "The CSS Gradient Generator builds a real linear or radial gradient from two colours and an angle, shows it full size, and hands you the CSS. The angle is the part people misread: in CSS, 0deg points upwards and the direction rotates clockwise, so 90deg runs left to right and 180deg runs top to bottom. Getting that wrong is why a gradient often looks upside down the first time. Both colours can carry an eight-digit alpha value, which is how you fade a gradient out over a hero image.",
    howTo: [
      { step: "Pick the start and end colours", detail: "Use the colour picker or type a hex value. The preview and the CSS update as you change them." },
      { step: "Choose linear or radial", detail: "Linear runs across the box at a chosen angle. Radial spreads outwards from the centre as a circle." },
      { step: "Set the angle", detail: "Drag the slider from 0 to 360 degrees. Remember 0deg points up, 90deg points right, 180deg points down, 270deg points left." },
      { step: "Copy the CSS", detail: "The rule is a background declaration you can paste straight into a stylesheet, or into a background-image property if you prefer." },
    ],
    faq: [
      { q: "Which way does the angle point?", a: "Zero degrees points towards the top of the element and the angle increases clockwise. So 90deg goes to the right and 180deg goes downwards. This is counter-intuitive if you are used to maths angles measured anticlockwise from the right." },
      { q: "Why does my gradient look banded?", a: "Because two colours that are close in luminance produce visible steps on an 8-bit display, especially across a large area. Adding a subtle third stop, or using a slightly wider luminance range, usually hides it." },
      { q: "Can I use transparency?", a: "Yes. Use an eight-digit hex value such as 667eea00 for fully transparent or 667eea80 for half, and the gradient will fade over whatever sits behind it." },
      { q: "Is the gradient supported everywhere?", a: "Linear and radial gradients are supported in every current browser without a prefix. Vendor prefixes are only needed for very old versions of Safari and Android, which in practice means nothing built after about 2015." },
      { q: "Why does my gradient not show up?", a: "Because the element has no height. A gradient is painted into the element's box, so an empty div collapses to zero height and shows nothing. Set a height or add content." },
      { q: "Does it generate more than two colour stops?", a: "No, this tool handles two. For a multi-stop gradient, take the CSS it produces and add stops by hand; the syntax is simply more colour and percentage pairs separated by commas." },
    ],
    useCases: [
      "Building a hero background that fades between two brand colours.",
      "Testing which angle looks right before committing to it in code.",
      "Producing a subtle vertical gradient for a card or a button.",
      "Creating a semi-transparent overlay that darkens a photograph.",
    ],
    tips: [
      "Prefer a small luminance difference for backgrounds that carry text; it reads as texture rather than distraction.",
      "For text over a gradient, check contrast at the lightest and darkest points, not just the average.",
      "Keep gradients to two or three stops; more tends to look muddy.",
    ],
  },
  "border-radius-generator": {
    intro:
      "The Border Radius Generator sets the four corners of a box independently, with a live preview, and gives you the CSS. The order of the shorthand is the thing everyone forgets: it is top left, top right, bottom right, bottom left, going clockwise from the top left. One value applies to all four corners, two values apply to the diagonal pairs, and four values address each corner in turn. When all four match, the tool emits the single-value form, which is the one you actually want most of the time.",
    howTo: [
      { step: "Drag a corner slider", detail: "Each corner has its own slider from 0 to 150 pixels. The preview box rounds as you move it." },
      { step: "Keep the corners linked or unlink them", detail: "With Link on, moving any slider moves all four together. Turn it off to shape individual corners, which is how you make a speech-bubble tail or a leaf shape." },
      { step: "Read the CSS", detail: "If all four match you get the single-value shorthand. If they differ you get the full four-value form in clockwise order." },
      { step: "Consider a percentage instead", detail: "A radius of 50 percent on a square element gives a circle. Swap the px unit for a percentage in your stylesheet if that is what you need." },
    ],
    faq: [
      { q: "What order are the four values in?", a: "Clockwise from the top left: top left, top right, bottom right, bottom left. A useful mnemonic is that it starts where you start reading and goes around like a clock face." },
      { q: "What do two or three values mean?", a: "Two values set the diagonals: the first is top left and bottom right, the second is top right and bottom left. Three values set top left, then top right and bottom left together, then bottom right." },
      { q: "How do I make a circle?", a: "Use 50 percent on an element that is already square. Using pixels only gives a circle if the radius happens to equal half the width, which breaks the moment the element resizes." },
      { q: "Can I round corners differently horizontally and vertically?", a: "The full syntax allows an elliptical radius written as horizontal values, a slash, then vertical values. This tool emits the simpler uniform form, so add the slash version by hand if you need that shape." },
      { q: "Why is my rounded corner clipped?", a: "Because the child content is not clipped to the rounded box. Add overflow hidden to the element, or the image or background inside it will still show square corners." },
    ],
    useCases: [
      "Matching a radius to a design spec without guessing at pixel values.",
      "Rounding only the top corners of a card or a modal.",
      "Shaping a pill button, which is a radius of half the element height.",
      "Finding the radius that turns a square avatar into a circle.",
    ],
    tips: [
      "Use percentages when the element resizes, pixels when it does not.",
      "A pill button is not a fixed radius; it is half the height, so 9999px is the lazy but robust answer.",
      "Keep the radius consistent across a component set; mixing 4px, 6px and 8px looks accidental.",
    ],
  },
  "box-shadow-generator": {
    intro:
      "The Box Shadow Generator builds a shadow from offset, blur, spread, colour and opacity, with a live preview and the CSS. The two settings people confuse are blur and spread: blur softens the edge outwards and inwards from the shadow's shape, while spread grows or shrinks the shadow's own size before any blurring happens. Negative spread is what keeps a soft shadow from looking like a halo, which is why the defaults here use a small negative value.",
    howTo: [
      { step: "Set the offsets", detail: "Offset X moves the shadow right, offset Y moves it down. Negative values move it the other way." },
      { step: "Set blur and spread", detail: "Blur softens the edge. Spread expands the shadow before blurring; use a small negative spread for a shadow that sits under the element rather than around it." },
      { step: "Choose colour and opacity", detail: "Pure black at full opacity looks harsh. A low opacity, somewhere between 8 and 20 percent, reads as depth rather than dirt." },
      { step: "Tick inset if you want an inner shadow", detail: "Inset draws the shadow inside the element instead of behind it, which suits pressed states and wells." },
      { step: "Copy the CSS", detail: "The rule includes the rgba colour, so it can be pasted straight into a stylesheet." },
    ],
    faq: [
      { q: "What is the difference between blur and spread?", a: "Spread changes the size of the shadow's shape before any softening, positive to grow and negative to shrink. Blur then softens the edge by the given radius. To get a tight shadow under a card you want a small blur and a slightly negative spread." },
      { q: "Why does my shadow look grey and dirty?", a: "Because it is pure black at a high opacity. Use a low alpha, around 0.08 to 0.2, and consider tinting the shadow towards the background hue, which reads much more naturally." },
      { q: "Can I have more than one shadow?", a: "Yes. Separate several shadows with commas in the same declaration; they stack front to back, so the first is on top. Layered shadows are how soft, realistic elevation is built." },
      { q: "Does a box shadow affect layout?", a: "No. Shadows are painted outside the element's box and take up no space, so they can be clipped by a parent with overflow hidden or by a tight container." },
      { q: "Is animating a box shadow expensive?", a: "Yes, relatively. Changing blur or spread forces the browser to repaint the shadow every frame. For smooth motion, animate opacity or transform instead, or cross-fade between two pre-rendered shadows." },
    ],
    useCases: [
      "Building an elevation scale for cards, modals and menus.",
      "Making a pressed or focused state with an inset shadow.",
      "Softening a border without adding a real border.",
      "Checking what a design spec's shadow values actually look like.",
    ],
    tips: [
      "Two layered shadows look far better than one heavy one.",
      "Keep the light source consistent: if one card casts down-right, all of them should.",
      "Watch for shadows being clipped by a parent with overflow hidden.",
    ],
  },
  "text-shadow-generator": {
    intro:
      "The Text Shadow Generator sets the offset, blur, colour and opacity of a shadow behind text, with a live preview and the CSS. Unlike box-shadow it has no spread value, which catches people out: the only way to make a text shadow heavier is to stack several shadows in one declaration. It is most useful for legibility, putting a subtle dark shadow behind light text on a photograph, and it should never be the thing that makes text readable, because it disappears the moment the background changes.",
    howTo: [
      { step: "Set the offsets", detail: "Offset X moves right, offset Y moves down. A one or two pixel offset reads as depth; anything larger starts to look like a drop shadow." },
      { step: "Set the blur", detail: "Blur softens the edge. Zero gives a hard duplicate of the text, which is how outline and retro effects are made." },
      { step: "Choose colour and opacity", detail: "Dark text on light backgrounds wants a light shadow and vice versa. Keep opacity low unless you want an obvious effect." },
      { step: "Copy the CSS", detail: "The rule includes the rgba colour, ready to paste." },
      { step: "Stack shadows if you need more weight", detail: "Add a second shadow separated by a comma in your stylesheet. That is the only way to thicken a text shadow, since there is no spread." },
    ],
    faq: [
      { q: "Why is there no spread value?", a: "Because text-shadow does not support one. Its syntax is offset X, offset Y, blur and colour only. To simulate spread you stack several identical shadows with slightly different offsets." },
      { q: "Can I use it to make text readable over an image?", a: "Only as a supplement. A shadow helps at the margins but fails on busy areas, and it does not count towards the WCAG contrast ratio, which is measured against the background colour. Add a scrim or a solid panel if legibility genuinely matters." },
      { q: "How do I outline text?", a: "Stack four shadows at plus and minus one pixel in each direction with zero blur. That produces an outline effect without needing -webkit-text-stroke, which is not supported everywhere." },
      { q: "Does it slow the page down?", a: "A single static shadow costs almost nothing. Animating a text shadow, or applying a large blurred one to a lot of text, is where repaint cost appears." },
      { q: "Is it inherited by child elements?", a: "Yes. Text shadow is inherited, so setting it on a container applies it to every descendant with text, which is occasionally surprising." },
    ],
    useCases: [
      "Adding a subtle shadow so a caption reads over a photograph.",
      "Making a pressed or engraved heading effect.",
      "Producing a retro or neon text treatment.",
      "Testing how heavy a shadow needs to be before it looks cheap.",
    ],
    tips: [
      "Less is more: one or two pixels at low opacity beats a heavy blur.",
      "Never rely on a shadow alone for accessibility; fix the contrast underneath.",
      "Remember the property is inherited, so scope it to the element you mean.",
    ],
  },
  "emoji-picker": {
    intro:
      "The Emoji Picker holds a searchable set of emoji with keyword names, so you can type a word such as love, fire, coffee or warning and get the matches rather than scrolling. Clicking any emoji copies it to your clipboard, and the ones you have used stay in a recently copied row. Each emoji also carries a title, so hovering shows its official name, which is handy when you need the right word for alt text or a commit message.",
    howTo: [
      { step: "Type a keyword", detail: "Search matches the name rather than the character, so love finds hearts, weather finds sun and rain, and food finds pizza and cake." },
      { step: "Click to copy", detail: "Clicking an emoji copies it immediately and adds it to the recently copied row. No need to select the character by hand." },
      { step: "Copy the whole recent row at once", detail: "The copy button above the recent row copies them all as one string, which is useful when you are building a reaction bar." },
      { step: "Clear the search to browse", detail: "Empty the search box and the full set comes back, grouped by the order it is stored in." },
    ],
    faq: [
      { q: "How does the search work?", a: "It matches against a keyword list attached to each emoji, not against the character itself. So searching face returns every face, and searching tick returns the check mark rather than a literal tick character." },
      { q: "Does clicking copy it?", a: "Yes, to your clipboard using the browser's clipboard API. If your browser blocks clipboard access, the emoji still appears in the recent row so you can select it manually." },
      { q: "Why does an emoji look different on another device?", a: "Because each platform ships its own emoji font. Apple, Google, Microsoft and Samsung all draw them differently, and an emoji added recently may not exist on older systems at all, where it shows as an empty box." },
      { q: "Is there a search for skin tone or gender variants?", a: "No. This set uses the base characters. Skin tone modifiers and other variation sequences are separate code points that you would append yourself." },
      { q: "Can I use these commercially?", a: "The emoji characters themselves are Unicode and free to use. The specific artwork belongs to each platform's font, so do not lift a vendor's images; use the characters and let the reader's own font render them." },
      { q: "Is anything uploaded?", a: "No. The set is bundled in the page and the search runs locally, so it works offline once loaded." },
    ],
    useCases: [
      "Finding the right emoji for a commit message or a changelog entry.",
      "Building a reaction bar or a survey scale.",
      "Looking up an emoji's real name for alt text.",
      "Checking which emoji exists before designing around it.",
    ],
    tips: [
      "Search by concept rather than by appearance; the names are the searchable part.",
      "Remember that rendering differs per platform, so never rely on one vendor's artwork.",
      "Use sparingly in professional copy; one emoji carries more weight than five.",
    ],
  },
  "temperature-converter": {
    intro:
      "The Temperature Converter translates between Celsius, Fahrenheit and Kelvin, and unlike most unit conversions these three do not share a zero point, which is why you cannot simply multiply. Celsius and Fahrenheit differ by both a scale factor and an offset, and Kelvin is an absolute scale starting at absolute zero, so it has no negative values and no degree sign. The one number worth remembering is minus 40, the point at which the Celsius and Fahrenheit scales cross and give the same reading.",
    howTo: [
      { step: "Enter a value", detail: "Type any temperature, including decimals and negative numbers." },
      { step: "Choose the unit you are converting from", detail: "Celsius, Fahrenheit or Kelvin." },
      { step: "Click Convert", detail: "One result appears for the pair you picked. Change the units and click Convert again to go the other way. Nothing updates as you type." },
      { step: "Sanity check the result", detail: "Water freezes at 0 Celsius, 32 Fahrenheit and 273.15 Kelvin, and boils at 100 Celsius and 212 Fahrenheit. Those anchors catch a swapped unit instantly." },
    ],
    faq: [
      { q: "What are the formulas?", a: "Fahrenheit equals Celsius times 9/5 plus 32. Celsius equals Fahrenheit minus 32, times 5/9. Kelvin equals Celsius plus 273.15. Everything else is a combination of those three." },
      { q: "At what temperature are Celsius and Fahrenheit equal?", a: "Minus 40. Below that the Fahrenheit number is larger, above it the Celsius number is larger. It is the only point where the two scales agree." },
      { q: "Why does Kelvin have no degree symbol?", a: "Because it is an absolute scale, not a degree of something. You write 273.15 K, not 273.15 degrees Kelvin. Absolute zero, 0 K, is the theoretical point at which molecular motion stops, roughly minus 273.15 Celsius." },
      { q: "Why is my conversion slightly off from another site?", a: "Usually rounding. The conversion factor between Celsius and Fahrenheit is exact, 9/5, so any difference comes from how many decimal places were kept, not from the formula." },
      { q: "Can I convert a temperature difference rather than a reading?", a: "Not with this tool, and the distinction matters. A change of 10 Celsius is a change of 18 Fahrenheit, with no 32 added, because the offset applies to readings, not to intervals." },
    ],
    useCases: [
      "Converting an oven temperature between a US and a European recipe.",
      "Reading a weather forecast in the scale you think in.",
      "Checking a scientific figure given in Kelvin.",
      "Working out whether a fever reading is concerning.",
    ],
    tips: [
      "Remember minus 40 as the crossover; it catches most unit mistakes.",
      "Use the freezing and boiling points of water as your sanity check.",
      "Do not add 32 when converting a temperature difference, only a reading.",
    ],
  },
  "password-strength": {
    intro:
      "The Password Strength Checker scores a password out of seven using plain, explainable rules: length thresholds, and the presence of lowercase, uppercase, digits and symbols. It reports which of those you satisfied, so you can see exactly what moved the score rather than getting a bare verdict. The point of showing the criteria is that length dominates everything else: a long passphrase without symbols beats a short password that ticks every character class. The check runs entirely in your browser and nothing is transmitted.",
    howTo: [
      { step: "Type a password", detail: "Use the single-line field. The score updates when you run it." },
      { step: "Read the score and the breakdown", detail: "You get a figure out of seven plus a list showing whether lowercase, uppercase, digits and symbols are present, and how long the password is. A score of 6 and a score of 7 are both labelled Excellent. There are seven labels for the scores 0 through 7." },
      { step: "Add length before anything else", detail: "Going from 8 to 16 characters is worth more to the score than adding a symbol. A four-word passphrase is both stronger and easier to remember." },
      { step: "Do not paste a password you actually use", detail: "Type a representative example of the same shape instead. The habit of pasting real credentials into websites is worth not practising." },
    ],
    faq: [
      { q: "How is the score calculated?", a: "One point each for at least 8 characters, at least 12, lowercase, uppercase, a digit, a symbol, and at least 16 characters. The labels, from a score of 0, are Very Weak, Weak, Fair, Good, Strong, Very Strong, and Excellent. A score of 6 and a score of 7 both display Excellent, because there are seven labels for the eight scores 0 through 7. The check is deliberately simple, not a statistical estimate." },
      { q: "Is a high score the same as a strong password?", a: "No. This checks character composition, not unpredictability. Password1! scores well here and is among the first things an attacker tries. Real strength means length plus randomness, and ideally uniqueness per site." },
      { q: "What matters more, length or symbols?", a: "Length, by a wide margin. Each extra character multiplies the search space, while a symbol adds a fixed amount. Twenty characters of lowercase letters beats ten characters of mixed classes, and is easier to type." },
      { q: "Do you store or send the password?", a: "No. Everything happens in your browser tab and nothing is logged or transmitted. Even so, the sensible habit is to test a representative example rather than the real thing." },
      { q: "Why is my long passphrase marked only Fair?", a: "Because it is missing character classes. If it is long and made of genuinely uncommon words, it is stronger than the score suggests; the scoring is a rough guide, not an entropy calculation." },
      { q: "Should I also use a password manager?", a: "Yes. A manager lets every password be long, random and unique, which does more for your security than any composition rule. This tool is a teaching aid, not a substitute." },
    ],
    useCases: [
      "Checking whether a password meets a minimum policy before submitting it.",
      "Showing someone why a short complex password is weaker than a long simple one.",
      "Testing a generated passphrase before adopting it.",
      "Auditing which character classes a legacy password is missing.",
    ],
    tips: [
      "Length first, symbols second; a four-word passphrase beats P@ssw0rd.",
      "Never reuse a password across sites, however strong it is.",
      "Turn on two-factor authentication; it matters more than password complexity.",
    ],
  },
  "length-converter": {
    intro:
      "The Length Converter translates between nine units: metres, kilometres, centimetres, millimetres, miles, yards, feet, inches and nautical miles. Every metric unit is a clean power of ten, while the imperial units are defined by exact modern values: an inch is exactly 2.54 centimetres and a mile is exactly 1609.344 metres, so there is no ambiguity or rounding in the factors themselves. Nautical miles are a separate system again, fixed at 1852 metres and derived from one minute of latitude.",
    howTo: [
      { step: "Enter a value", detail: "Type any number, including decimals." },
      { step: "Choose the unit you have", detail: "Pick from the nine available units." },
      { step: "Click Convert", detail: "One result appears for the pair you picked, with up to six decimal places and trailing zeros removed. Change the units and click Convert again to go the other way." },
      { step: "Check the order of magnitude", detail: "Converting metres to feet should roughly triple the number, and feet to metres should roughly divide it by three. A result that is out by a factor of ten means the wrong unit was selected." },
    ],
    faq: [
      { q: "How many feet are in a metre?", a: "1 metre converts to 3.28084 feet. One foot is stored as 0.3048 metres, and the result keeps at most six decimal places." },
      { q: "Are these conversions exact?", a: "The imperial units have exact modern definitions in metric terms: an inch is exactly 25.4 millimetres, a yard exactly 0.9144 metres and a mile exactly 1609.344 metres. Any difference between tools is rounding in the display, not in the factor." },
      { q: "What is a nautical mile for?", a: "Navigation. It is stored as 1852 metres, which corresponds to one minute of latitude. 1 nautical mile converts to 1.150779 miles on this page." },
      { q: "Why do US survey distances differ slightly?", a: "The US survey foot is marginally longer than the international foot, by about two parts per million. It matters only in surveying and geodesy; for everyday conversion use the international foot, which is what this tool uses." },
      { q: "Can I convert area or volume with this?", a: "No. Converting square or cubic units is not the same as converting lengths: one square metre is about 10.76 square feet, not 3.28. Use the area and volume converters for those." },
    ],
    useCases: [
      "Converting a height given in feet and inches into centimetres.",
      "Working out a running distance in miles from a figure in kilometres.",
      "Checking a dimension on a drawing supplied in imperial units.",
      "Converting depth soundings or chart distances in nautical miles.",
    ],
    tips: [
      "Metres to feet is roughly times three; use that as your quick sanity check.",
      "Do not use a length conversion for area or volume; the factor is squared or cubed.",
      "Convert feet and inches into inches first, then into metric, to avoid two-step errors.",
    ],
  },
  "weight-converter": {
    intro:
      "Weight Converter converts kilograms, grams, milligrams, metric tons, pounds, ounces, and stone. Type one number, pick From and To, and click Convert. A pound on this page is 0.453592 kilograms, which is a rounding of the exact 0.45359237 definition. An ounce is 0.0283495 kilograms. Stone is 6.35029 kilograms, not a computed 14 times the pound factor. The ton in the menu is the metric ton.",
    howTo: [
      { step: "Enter a value", detail: "Type any number, including decimals." },
      { step: "Choose the unit you have", detail: "Pick from kilograms, grams, milligrams, metric tons, pounds, ounces or stone." },
      { step: "Click Convert", detail: "One result appears for the pair you picked. Change the units and click Convert again to go the other way." },
      { step: "Sanity check the result", detail: "Kilograms to pounds is roughly times 2.2, and pounds to kilograms is roughly divide by 2.2. A result in the wrong ballpark means the wrong unit was chosen." },
    ],
    faq: [
      { q: "How many pounds are in a kilogram?", a: "1 kilogram converts to 2.204624 pounds. The page stores 0.453592 kilograms per pound. The international definition is 0.45359237, which this page does not use." },
      { q: "Is a metric ton the same as a US ton?", a: "No. A metric ton, or tonne, is 1000 kilograms. A US short ton is 2000 pounds, about 907 kilograms, and a British long ton is 2240 pounds, about 1016 kilograms. This tool uses the metric ton." },
      { q: "What is a stone?", a: "The menu stores stone as 6.35029 kilograms. 1 stone converts to 14.000004 pounds, not a clean 14, because the page does not multiply the pound factor by 14. 14 pounds converts to 6.350288 kilograms." },
      { q: "Are ounces here the same as fluid ounces?", a: "No. This converts mass ounces, one sixteenth of a pound. A fluid ounce measures volume and its mass depends on what liquid you are measuring." },
      { q: "Should I use weight or mass?", a: "In everyday language weight is fine. Technically this converts mass: the same object has the same mass everywhere, while its weight changes with gravity. Scales that read in kilograms are measuring mass." },
    ],
    useCases: [
      "Converting body weight between kilograms and stone or pounds.",
      "Checking a shipping weight for a carrier limit.",
      "Converting a recipe quantity given in ounces into grams.",
      "Working out how many kilograms a pallet rated in pounds can hold.",
    ],
    tips: [
      "Kilograms to pounds is roughly times 2.2; use it as your quick check.",
      "Check which ton is meant before converting anything commercial.",
      "Mass ounces and fluid ounces are different things: do not mix them.",
    ],
  },
  "discount-calculator": {
    intro:
      "The Discount Calculator takes one price and one percentage, separated by a comma. Type 200, 20 and the page prints Original: $200.00, Discount: 20%, You save: $40.00, and Final price: $160.00. The dollar sign is a prefix. The arithmetic is the same in any currency.\n\nA second discount is a second run. Take the final price and enter it as the next price. Twenty percent off and then ten percent off leaves 72 percent of the original, which is 28 percent off, because 0.8 times 0.9 is 0.72. The page does not take a fixed amount off, and it does not turn a sale price back into the original. That reverse is a division you do yourself: 80 after 20 percent off is 80 / 0.8, which is 100.",
    howTo: [
      { step: "Enter the price and the percentage", detail: "Type the price, a comma, then the percentage. 200, 20 prints You save: $40.00 and Final price: $160.00. Both amounts are prefixed with $." },
      { step: "Read the four lines", detail: "Original, Discount, You save, and Final price. This run is one price and one percentage." },
      { step: "Run a second discount as its own input", detail: "Use the first final price as the next price. Twenty percent and then ten percent is two runs. Adding the percentages treats them as if they shared a base." },
      { step: "Reverse a sale price by hand", detail: "This page will not do it. If something costs 80 after 20 percent off, divide 80 by 0.8 yourself. The result is 100. Subtracting 20 percent from 80 gives 64." },
    ],
    faq: [
      { q: "Is 20 percent off plus 10 percent off the same as 30 percent off?", a: "It leaves 72 percent of the original price, which is 28 percent off. The first step keeps 80 percent, and the second keeps 90 percent of that, so 0.8 times 0.9 is 0.72. Run the page twice, and use the first final price as the next price. The two percentages are not added." },
      { q: "How do I find the original price from the sale price?", a: "Divide by the remaining fraction yourself. A sale price of 80 after 20 percent off is 80 / 0.8, which is 100. Subtracting 20 percent from 80 gives 64. This page does not have a reverse mode. It only accepts a price and a percentage off." },
      { q: "Does this include tax, a fixed amount off, or a buy-one offer?", a: "No. It turns one pre-tax price into a percentage off that price. It does not add tax, take a fixed amount such as 20 dollars off, or apply a buy-one-get-one offer. If tax comes after the discount, calculate the tax on the final price yourself." },
      { q: "What does a discount of 100 percent or more print?", a: "100, 100 prints Final price: $0.00. A percentage above 100 prints a negative final price, because the saved amount is larger than the price. That is the arithmetic, and it means one of the numbers was not a shop discount." },
      { q: "Why is my result a few cents different from the shop's?", a: "The page multiplies price by the percentage and divides by 100, then shows the money lines to the cent. A till may round each line, round only at the total, or round to the nearest five cents." },
    ],
    useCases: [
      "Checking 200 at 20 percent off: you save $40.00 and the final price is $160.00.",
      "Running a second percentage on the first final price. Twenty percent and then ten percent leaves 72 percent of the original.",
      "Seeing that 100, 100 prints a final price of $0.00.",
    ],
    tips: [
      "Multiply successive remaining fractions. Adding 20 and 10 treats them as one discount.",
      "A reverse from sale price to original price is a division you do yourself. This page will not do it.",
      "A fixed amount off is not an input here. The second number is a percentage.",
    ],
  },
  "random-number": {
    intro:
      "The Random Number Generator returns one whole number within a range you choose, inclusive of both ends, using the JavaScript random function behind Math.random. That makes it fine for picking a winner, rolling a virtual die or choosing a sample, and not suitable for anything where predictability would cost you money, such as a raffle with a prize or a security token. For those you want a cryptographically secure generator, which the UUID tool uses instead.",
    howTo: [
      { step: "Enter the range", detail: "Type the minimum, then a comma, then the maximum. For example 1, 100 gives a number from 1 to 100 inclusive." },
      { step: "Generate", detail: "One number is produced each time you run it." },
      { step: "Run it again for another value", detail: "There is no memory between runs, so repeats are possible and expected." },
      { step: "Use a secure source for anything that matters", detail: "For prizes, tokens or anything adversarial, do not use this. Use a cryptographically secure generator instead." },
    ],
    faq: [
      { q: "Are both ends included?", a: "Yes. A range of 1 to 100 can produce 1 and it can produce 100. That is the behaviour most people expect, and it is why 1 to 6 works as a die." },
      { q: "Is it truly random?", a: "It is pseudo-random, produced by an algorithm from a seed. The distribution is even enough for games and sampling, but the sequence is in principle reproducible, which is why it must not be used where someone could profit from predicting it." },
      { q: "Can the same number come up twice in a row?", a: "Yes. Each run is independent, so repeats are normal. If you need distinct values, generate them one at a time and discard duplicates yourself." },
      { q: "How large can the range be?", a: "Very large in principle, but the result is a JavaScript number, so keep it within a safe integer range. Anything past about nine quadrillion loses precision." },
      { q: "Can I generate several numbers at once?", a: "No, one per run. Run it repeatedly, or use a script if you need a large batch." },
    ],
    useCases: [
      "Picking a winner from a numbered list of entries.",
      "Rolling a virtual die for a game.",
      "Choosing a random sample or a random start point.",
      "Generating a throwaway value for testing.",
    ],
    tips: [
      "Remember both ends are included when you set the range.",
      "Never use this for a prize draw or a token; use a secure generator.",
      "Expect repeats; independence means duplicates happen.",
    ],
  },
  "url-extractor": {
    intro:
      "The URL Extractor pulls every http and https link out of a block of text and lists them one per line. It is the fast way to collect links from a long email, a pasted document, a changelog or a chunk of HTML without clicking through them one at a time. Extraction stops at characters that cannot legally appear in a URL, such as whitespace, quotes and angle brackets, which is what keeps the results clean on messy input.",
    howTo: [
      { step: "Paste the text", detail: "Any block of text works: an email body, a document, a log, or even raw HTML." },
      { step: "Extract", detail: "Every link is listed on its own line, in the order it appeared." },
      { step: "Copy the list", detail: "The result is plain text, one URL per line, ready to paste into a spreadsheet or a download manager." },
      { step: "Watch for trailing punctuation", detail: "A URL at the end of a sentence can pick up the full stop. Glance over the list before using it." },
    ],
    faq: [
      { q: "Why are some links missing?", a: "Because they have no scheme. The extraction looks for http:// or https://, so a bare address such as example.com or www.example.com is not matched. Add the scheme, or search for the domain separately." },
      { q: "Why does a link end with a full stop or a bracket?", a: "Because the extractor stops only at characters that are illegal in a URL, and a full stop is legal. Trailing punctuation at the end of a sentence is therefore captured. Trim it, or wrap URLs in angle brackets when you write them." },
      { q: "Does it follow redirects or check whether links work?", a: "No. It only finds the text of the links. Checking whether they resolve needs a separate request to each one." },
      { q: "Does it remove duplicates?", a: "No, every occurrence is listed. If you want the unique set, run the list through the Duplicate Line Remover." },
      { q: "Is the text uploaded?", a: "No. The search happens in your browser, so pasted emails and internal documents never leave your device." },
    ],
    useCases: [
      "Collecting all the links from a long email or briefing document.",
      "Extracting URLs from a block of HTML or a sitemap fragment.",
      "Gathering download links listed in a changelog.",
      "Checking which links appear in a page before migrating it.",
    ],
    tips: [
      "Run the result through Duplicate Line Remover if you want the unique set.",
      "Watch for a trailing full stop when a URL ends a sentence.",
      "Bare domains without http:// will not be found; add the scheme first.",
    ],
  },
  "tip-calculator": {
    intro:
      "The Tip Calculator sets the tip to the bill times the percent divided by 100. It adds that tip to the bill, then splits the total into equal shares. The page opens on a $50 bill, 15%, and 2 people: the tip is $7.50, the total is $57.50, and each person pays $28.75.\n\nTick the box labelled Round the total up to the next whole dollar and that same bill becomes a $58.00 total, so each person pays $29.00. The tip line stays $7.50, because round-up changes only the total. A total that is already a whole dollar stays as it is. There is no tax field. The dollar sign is a prefix, and the arithmetic is the same in any currency. The split cannot give one person a larger share.",
    howTo: [
      { step: "Enter the bill amount", detail: "Type the number the tip should use. Decimals are accepted, so 47.80 is fine. There is no separate tax field." },
      { step: "Set the tip percentage", detail: "Type any percentage, or use the 10, 15, 18, 20, and 25 buttons. Tip = bill * percent / 100. The result updates as you type." },
      { step: "Set how many people share the total", detail: "The page divides the final total by that count, so every share is equal. It opens on 2. A blank or 0 is treated as 1. A decimal is cut down, so 2.9 counts as 2 people." },
      { step: "Tick round-up only if you want the next whole dollar", detail: "On the opening $50 bill at 15% for 2 people, the total goes from $57.50 to $58.00 and each share from $28.75 to $29.00. The tip stays $7.50." },
    ],
    faq: [
      { q: "How do you calculate the tip?", a: "Tip = bill * percent / 100. Total = bill + tip. Each share = total / people, and every share is equal. A $50 bill at 15% for 2 people is a $7.50 tip, a $57.50 total, and $28.75 each. Those are the numbers the page opens on." },
      { q: "Is the tip calculated before or after tax?", a: "On whatever number you enter as the bill. There is no tax field. If you want to tip on the food only, enter the pre-tax subtotal rather than a receipt total that already includes tax." },
      { q: "How is the split calculated?", a: "The final total, tip included, is divided equally by the number of people. The page cannot give one person a larger share. A blank or 0 in Split between is treated as 1. A decimal is cut down to a whole number. Each share is shown to the cent, so the shares can add up to a cent more or less than the total." },
      { q: "What does round-up change?", a: "It replaces the total with the next whole dollar at or above that total, then divides. On a $50 bill at 15% for 2 people the total goes from $57.50 to $58.00 and each share from $28.75 to $29.00. The tip line stays $7.50. If the total is already a whole dollar, round-up leaves it unchanged." },
      { q: "Does it work with other currencies?", a: "The symbol on every amount is a dollar sign. The arithmetic does not depend on a currency. Enter the amount in your own currency and read the result as that currency." },
    ],
    useCases: [
      "Splitting a restaurant bill into equal shares, including the tip.",
      "Checking the opening example: $50 at 15% for 2 people is a $7.50 tip and $28.75 each.",
      "Seeing what round-up does to that bill: the total becomes $58.00 and the tip line stays $7.50.",
      "Entering a pre-tax subtotal when the tip should ignore tax. There is no tax field.",
    ],
    tips: [
      "Enter the pre-tax subtotal if the tip should use the food total. The page has no tax field.",
      "The split divides the total, including the tip, into equal shares.",
      "Round-up changes the total only. It leaves the tip line at bill times the percent.",
    ],
  },
  "days-until": {
    intro:
      "Days Until counts from the clock in this browser to one date. Type YYYY-MM-DD. A date-only string is parsed as UTC midnight, not as midnight in your time zone. The page then takes Math.ceil of that millisecond gap divided by 86,400,000.\n\nA positive result is days until, with a weeks figure beside it. Zero is reported as today. A negative result is days since, using the absolute value. It does not count weekdays, and it does not take two dates. Date Difference is the calendar page.",
    howTo: [
      { step: "Type one date", detail: "Use YYYY-MM-DD. That value is UTC midnight." },
      { step: "Run it", detail: "The other end is the current time on this device, including the time of day." },
      { step: "Read days, not weekdays", detail: "A future instant shows days until and weeks. A past instant shows days since when the ceil is not zero." },
    ],
    faq: [
      { q: "Why is this a day off from my calendar?", a: "The date is UTC midnight, and the count is rounded up from the current clock. It is not the number of local midnights between two calendar dates. Use Date Difference for that." },
      { q: "Does it count weekdays?", a: "No. Date Difference counts Monday to Friday, and it still does not remove public holidays." },
      { q: "What does a result of zero mean?", a: "Math.ceil of the gap was zero. That can be the UTC midnight you typed, or a past instant less than a day away that still ceils to zero." },
      { q: "Does a leap day change the formula?", a: "The gap is real milliseconds, so a leap day that falls inside the span is included. The page does not have a separate leap-year rule." },
    ],
    useCases: [
      "A rough countdown from now to a single YYYY-MM-DD.",
      "A rough count of days since a single past date.",
    ],
    tips: [
      "Use Date Difference when both dates are calendar dates, or when you need weekdays.",
      "Do not treat the result as a local-midnight count.",
    ],
  },
  "youtube-thumbnail": {
    intro:
      "YouTube Thumbnail URLs turns a link to one video into the image addresses for its thumbnails, including the full-resolution still when YouTube has one. It reads the eleven-character video ID from a watch URL, a youtu.be short link, or an embed link, then builds the image URLs in this browser. It does not download the video or the audio. The pictures, if you open them, come from YouTube's image host.",
    howTo: [
      { step: "Paste the YouTube link", detail: "A watch URL, a youtu.be short link or an embed URL all work. The video ID is pulled out automatically." },
      { step: "Run it", detail: "Three URLs are produced: the maximum resolution image, the high quality image and the medium quality one." },
      { step: "Open or copy a URL", detail: "Paste the address into a browser tab to view it, or right-click the opened image to save it." },
      { step: "Pick the size you need", detail: "Use maxresdefault when it exists for the sharpest image, and fall back to hqdefault if the video was uploaded at a lower resolution." },
    ],
    faq: [
      { q: "Why is maxresdefault.jpg missing or small?", a: "Not every video has a full-resolution thumbnail. Older uploads and videos below a certain resolution only have the smaller sizes, in which case hqdefault is the best available." },
      { q: "Can I download a video with this?", a: "No. This tool only gives you the thumbnail image addresses. It does not touch video or audio." },
      { q: "Do I need the whole URL?", a: "Paste a watch URL (youtube.com/watch?v=), a youtu.be short link, or an embed URL (youtube.com/embed/). Shorts, Live, and a bare eleven-character video ID are not read. If you only have the ID, paste one of those three links built from it." },
      { q: "Is anything uploaded to a server?", a: "No. The ID is extracted in your browser and the URLs are constructed locally. Nothing is fetched on your behalf." },
      { q: "Can I use the thumbnail on my own site?", a: "Thumbnails belong to the video's owner. Quoting one alongside a link or a review is normal practice, but reusing someone else's artwork as your own is not." },
    ],
    useCases: [
      "Grabbing artwork to reference when you design your own thumbnail.",
      "Pulling a still image for a blog post that embeds the video.",
      "Checking which thumbnail a competitor is using on a video.",
      "Building a link list where each entry needs a preview image.",
    ],
    tips: [
      "Prefer maxresdefault, but keep hqdefault as the fallback for older videos.",
      "Paste the plain URL rather than a playlist or channel link; only single videos have thumbnails.",
      "Credit the channel if you republish a thumbnail you did not make.",
    ],
  },
  "dice-roller": {
    intro:
      "The Dice Roller rolls one die size at a time and shows every face beside the sum. It opens on two six-sided dice, and the button reads Roll 2d6. Set the count to 1 for a single die. The count is a whole number from 1 to 20. A blank or a 0 becomes 1, a decimal count is cut to its whole-number part, and anything above 20 becomes 20. The sizes are d4, d6, d8, d10, d12, d20, and d100. A d6 is drawn with pips. Every other size shows the numeral.\n\nEach face is an integer from 1 through the number of sides, chosen with Math.floor(Math.random() * sides) + 1. Two d6 can total anywhere from 2 to 12. One d20 is one number from 1 to 20. Three d6, which the button labels 3d6, is three faces each from 1 to 6, and the total is their sum, from 3 to 18. There is no box for a formula such as 2d6+3, and two sizes cannot be rolled in one click. Add a modifier, or the second size, yourself.\n\nRecent rolls lists earlier results from this visit, newest of those first. The page keeps ten rolls in memory, including the one on screen. Changing the die type clears the faces. Clear removes the faces and the list. A reload removes both. Copy writes the notation, the faces separated by commas, and a Total line. The draws suit a game or a classroom count. They are not a cryptographic source, and the page does not chart the odds.",
    howTo: [
      { step: "Choose the die type", detail: "Pick d4, d6, d8, d10, d12, d20, or d100. Six-sided dice are drawn with pips. Picking a different size clears the faces from the last roll." },
      { step: "Set how many dice", detail: "Enter a whole number from 1 to 20. The button label is the tabletop notation, so 1 and d20 reads Roll 1d20. The page opens on Roll 2d6." },
      { step: "Roll", detail: "Each face is rolled on its own, from 1 through the number of sides. The total underneath is the sum of those faces." },
      { step: "Read the earlier rolls or copy the line", detail: "Recent rolls shows earlier results from this visit. Copy writes the notation, the faces, and the total. Clear, or a reload, drops them." },
    ],
    faq: [
      { q: "Can I roll a single die?", a: "Yes. Set the number of dice from 1 to 20. The page opens on two six-sided dice. The sizes are d4, d6, d8, d10, d12, d20, and d100. With the count at 1 and d20 selected, the button reads Roll 1d20, and the result is one integer from 1 to 20." },
      { q: "Are the rolls fair?", a: "Each face is Math.floor(Math.random() * sides) + 1, so every integer from 1 through the number of sides can appear. That is the browser's Math.random. It is fine for games and classroom counts, and not suitable for gambling or anything where money depends on unpredictability." },
      { q: "Can the same result come up twice?", a: "Yes. Every roll is independent, so repeats are expected rather than a sign of a problem. Two d6 can also share a face, and their total still runs from 2 to 12." },
      { q: "What does 3d6 mean?", a: "Three six-sided dice, which is the standard tabletop notation. The first number is how many dice, the second is how many sides each die has. The button uses that notation. The total is the sum of the three faces, from 3 to 18." },
      { q: "Why is there a maximum of 20 dice?", a: "The count field will not go past 20, so the faces stay on one screen. A blank or a 0 is treated as 1. If you need a larger pool, roll in batches and add the totals." },
      { q: "Can I roll different dice sizes at once?", a: "No. There is no box for a formula such as 2d6+3, and the page cannot roll a d20 and a d6 in one click. Roll each size separately and add the totals yourself." },
      { q: "Do the rolls stay after a reload?", a: "No. Recent rolls keeps earlier results from this visit only, up to ten rolls in memory including the one on screen. Clear removes the faces and the list. A reload removes both. Nothing is uploaded." },
    ],
    useCases: [
      "Rolling 2d6 or 1d20 for a tabletop game when the dice are in another room.",
      "Showing a class that a single d6 lands on 1 through 6 and that two d6 total 2 through 12.",
      "Generating a small whole number when a coin or a die is not to hand.",
      "Copying one result, faces and total, into notes from the session.",
    ],
    tips: [
      "Leave the recent-roll list up if you want to compare several rolls from this visit.",
      "Roll each die size separately when the pool mixes sizes, then add any modifier yourself.",
      "Repeats are normal. Each roll is independent.",
    ],
  },

  "date-difference": {
    intro:
      "The Date Difference Calculator measures the gap between two dates and reports it as days, weeks, weekdays, hours and a calendar breakdown in years, months and days. The distinction matters: 60 days is two months in day terms, but the calendar breakdown counts real months of differing length, so it can say one month and twenty-nine days instead. It is the tool to reach for when you need to know how long a contract runs, how much leave you have accrued, or how many working days are left before a deadline.",
    howTo: [
      { step: "Pick the start date", detail: "Use the date field, or type the date directly. Both dates use the YYYY-MM-DD format internally." },
      { step: "Pick the end date", detail: "Use the End date = today button when one end is the present, or the swap button to reverse the two." },
      { step: "Choose whether to include the end date", detail: "Tick the inclusive box when both calendar dates should count, such as a period of leave. Leave it off for hotel nights: check-in to check-out is the default gap, which is the night count, not nights plus one." },
      { step: "Read the breakdown", detail: "Days is the headline figure. The calendar row gives years, months and days, and the weekday count excludes Saturdays and Sundays." },
    ],
    faq: [
      { q: "Why do days and the calendar breakdown disagree?", a: "They measure different things. Days counts fixed 24-hour periods. The calendar breakdown counts real calendar months, which are 28 to 31 days long, so the two only line up by coincidence." },
      { q: "Does it include the end date?", a: "Only if you tick the inclusive box. By default the gap between two consecutive days is one day, not two." },
      { q: "Are weekends excluded from the weekday count?", a: "Yes. The weekday figure counts Monday to Friday only. Public holidays are not excluded, because they differ by country and year." },
      { q: "Which date comes first?", a: "It does not matter. The tool orders the two dates itself, and the swap button reverses them if you prefer the other order." },
      { q: "Does it handle leap years?", a: "Yes. Both dates are treated as real calendar dates, so a February in a leap year contributes 29 days." },
    ],
    useCases: [
      "Working out how many working days remain before a deadline.",
      "Checking the exact length of a contract or a notice period.",
      "Counting the nights between check-in and check-out, with the inclusive box left off.",
      "Turning an age or a tenure into years, months and days.",
    ],
    tips: [
      "Leave inclusive off for hotel nights: check-in to check-out is already the night count. Tick it when both calendar dates count, such as a period of leave.",
      "Use the weekday figure for planning work, and the day figure for elapsed time.",
      "Subtract public holidays yourself; they vary too much to be built in.",
    ],
  },
  "speed-converter": {
    intro:
      "Speed Converter converts between metres per second, kilometres per hour, miles per hour, knots, and Mach. All five go through metres per second, so a pair is one step. Type one number, pick From and To, and click Convert. Mach is fixed at 343 metres per second. It is not adjusted for altitude or temperature.",
    howTo: [
      { step: "Enter one number", detail: "Type the speed you have. There is only one value field." },
      { step: "Choose the units", detail: "Pick From and To. Kilometres per hour to miles per hour is the default." },
      { step: "Click Convert", detail: "The result keeps up to six decimal places, then strips trailing zeros. It is not an unrounded full-precision value." },
      { step: "Convert the other way", detail: "Swap the two units and click Convert again. The page does not update a second field as you type." },
    ],
    faq: [
      { q: "What is a knot?", a: "On this page a knot is 0.514444 metres per second. 1 knot converts to 1.851998 km/h. The international nautical mile is often quoted as 1.852 km/h. This page does not store that extra digit." },
      { q: "What is Mach 1?", a: "On this page Mach is fixed at 343 metres per second, so 1 Mach converts to 343 m/s. The constant does not change with temperature or altitude. The speed of sound in real air does." },
      { q: "Why is my mph to kmh figure slightly different from a road sign?", a: "Because signs are rounded. 60 mph converts to 96.56064 km/h on this page. The mile factor is 0.44704 metres per second." },
      { q: "How precise is the result?", a: "Miles per hour use 0.44704 metres per second. A knot uses 0.514444. Mach is fixed at 343 metres per second and does not change with temperature or altitude. The display then keeps at most six decimal places." },
    ],
    useCases: [
      "Reading a speed limit posted in a unit you do not use.",
      "Converting a boat or aircraft speed in knots into something comparable to a car.",
      "Checking a figure in a technical datasheet before quoting it.",
      "Comparing running or cycling speeds between metric and imperial records.",
    ],
    tips: [
      "Remember knots are nautical miles per hour, not statute miles.",
      "Mach on this page is always 343 metres per second. It does not change with temperature.",
      "Click Convert after you change the units. There is only one value field.",
    ],
  },
  "json-validator": {
    intro:
      "The JSON Validator tells you whether a document parses, and when it does not, it reports the parse error rather than a vague failure. For valid input it also reports the top-level type, the number of items or keys, and the byte size, which is more useful than a yes or no when you are checking a payload before it goes into a request. Parsing happens in your browser, so there is no upload and no size limit imposed by a server.",
    howTo: [
      { step: "Paste the JSON", detail: "Drop the document into the field straight from an editor, a log line or a network response." },
      { step: "Validate", detail: "The tool parses it. Valid input reports the type, the count and the size; invalid input reports the exact parse error." },
      { step: "Fix the reported position", detail: "The error names the first character that broke parsing, which is usually one character before the actual mistake: a missing comma, a trailing comma, or an unescaped quote." },
      { step: "Format it once it passes", detail: "Once the document is valid, run it through the JSON Formatter if you also want it re-indented for reading." },
    ],
    faq: [
      { q: "What makes JSON invalid?", a: "The usual causes are a trailing comma after the last entry, single quotes instead of double quotes, unescaped double quotes inside a string, a missing comma between entries, and comments, which JSON does not support." },
      { q: "Does it check against a schema?", a: "No. It checks syntax only. If you need to enforce that certain fields exist and have certain types, you want schema validation instead." },
      { q: "How large a file can it handle?", a: "Large ones, because parsing happens in your browser with no upload. Very large documents may still take a moment to render, but there is no server-imposed limit." },
      { q: "Is my data sent anywhere?", a: "No. The document never leaves your device, which is why it is safe to paste internal payloads and responses containing tokens." },
      { q: "Why does it say valid when my API rejects it?", a: "Because the syntax is fine but the shape is wrong. Validation confirms the document is well-formed JSON, not that it matches what the endpoint expects." },
    ],
    useCases: [
      "Checking a payload before you send it to an endpoint.",
      "Finding the exact character that broke a config file.",
      "Confirming a generated document is well-formed before it ships.",
      "Measuring the size of a payload against a rate or size limit.",
    ],
    tips: [
      "Read the error position and look one character before it; that is usually where the mistake is.",
      "Validating is not schema checking; a valid document can still have the wrong fields.",
      "Use the JSON Formatter afterwards if you also need it readable.",
    ],
  },
  "hex-text": {
    intro:
      "The Hex to Text converter turns a string of hexadecimal byte values into the characters they represent, and it detects the direction for you: input made only of hex digits and spaces is decoded, anything else is encoded. That makes it one field you can paste into either way, which is what you want when you are reading a packet capture, debugging an encoding bug or checking what a binary field actually contains. Each byte is handled separately, so the conversion is exact rather than approximate.",
    howTo: [
      { step: "Paste a value", detail: "Either hex bytes separated by spaces, such as 48 65 6c 6c 6f, or plain text you want encoded." },
      { step: "Run it", detail: "Input that is only hex digits and spaces is decoded to text. Anything else is encoded into hex." },
      { step: "Check the direction", detail: "If the output looks wrong, the input probably matched the other pattern. Remove the spaces to force encoding, or add them to force decoding." },
      { step: "Copy the result", detail: "The output is plain text, ready to paste back into your editor or terminal." },
    ],
    faq: [
      { q: "How does it decide which way to convert?", a: "It tests whether the input is made up only of hexadecimal digits and whitespace. If it is, the input is decoded. If not, it is encoded." },
      { q: "Why did my text come out as gibberish?", a: "Because the bytes are not text in the encoding you expect. Values above 127 are interpreted as Unicode code points, which only match UTF-8 output by coincidence." },
      { q: "Do I need spaces between the bytes?", a: "For decoding, yes. Spaces mark where one byte ends and the next begins. Without them the whole string is read as one number." },
      { q: "Is this the same as a hex to decimal converter?", a: "No. This converts between hex and the characters those bytes represent. Use the Number Base Converter for hex to decimal." },
      { q: "Is the data uploaded?", a: "No. The conversion happens in your browser, so packet captures and payloads stay on your device." },
    ],
    useCases: [
      "Reading the text inside a packet capture or a hex dump.",
      "Checking what a binary field in a database actually contains.",
      "Debugging a mojibake bug by looking at the raw bytes.",
      "Building a byte sequence to paste into a test fixture.",
    ],
    tips: [
      "Separate bytes with spaces when decoding; without them the value is read as one number.",
      "Values above 127 are not ASCII; expect non-text results.",
      "Use the Number Base Converter if you want hex as a number rather than as text.",
    ],
  },
  "number-base-converter": {
    intro:
      "The Number Base Converter converts a value between binary, octal, decimal and hexadecimal, and shows all four at once so you can read whichever you need. Leave the base on Auto and it reads the 0x, 0b and 0o prefixes for you, which means you can paste 0xFF straight from source code and get 255, 1111 1111 and 377 without setting anything. Values are handled as arbitrary-precision integers, so a 64-bit value converts exactly instead of losing its top bits.",
    howTo: [
      { step: "Enter a value", detail: "Type a number in any base: 255, 0xFF, 0b11111111 or 0o377. Spaces and underscores are ignored." },
      { step: "Leave the base on Auto, or force one", detail: "Auto reads the prefix and falls back to matching the digits. Pick Binary, Octal, Decimal or Hex to force an interpretation." },
      { step: "Read all four", detail: "Decimal, hexadecimal, binary and octal are shown together. Binary is grouped in fours to make it readable." },
      { step: "Copy what you need", detail: "Each row has its own copy button, and the combined result can be copied in one go." },
    ],
    faq: [
      { q: "What do the 0x, 0b and 0o prefixes mean?", a: "They mark the base: 0x for hexadecimal, 0b for binary and 0o for octal. They are the conventions used by C, JavaScript, Python and most other languages, so code can be pasted in directly." },
      { q: "Why is my binary value rejected when I force base 2?", a: "Because it contains characters other than 0 and 1. A value with spaces is fine, but a value with a 0b prefix is not, since the prefix is not a binary digit." },
      { q: "Can it handle very large numbers?", a: "Yes. Values are handled as arbitrary-precision integers, so a 64-bit or larger value converts exactly. Only whole numbers are supported." },
      { q: "Does it handle negative numbers?", a: "Yes. A leading minus is kept and shown on every base." },
      { q: "Can it convert fractional values?", a: "No. The converter works on integers only, which covers the cases that matter for bit flags, addresses and colour values." },
    ],
    useCases: [
      "Reading a hexadecimal value from source code as decimal and binary.",
      "Checking which bits are set in a flag or a mask.",
      "Converting a colour value between hex and decimal channels.",
      "Verifying a binary literal in a config file before you commit it.",
    ],
    tips: [
      "Paste 0x values straight from code; the prefix is read automatically.",
      "Binary output is grouped in fours to match how nibbles map to hex digits.",
      "Force a base when a bare number could be read two ways, such as 10.",
    ],
  },
  "roman-numerals": {
    intro:
      "The Roman Numeral Converter converts in both directions between ordinary numbers and Roman numerals, detecting which way you mean from what you type. It covers 1 to 3999, which is the range the classical system can express without extra notation, and it handles subtractive pairs such as IV and CM correctly in both directions. Use it for dates in film credits, chapter numbering, clock faces, outlines and anywhere else the old form is still expected.",
    howTo: [
      { step: "Type a value", detail: "Enter a number to convert to Roman numerals, or Roman numerals to convert back to a number." },
      { step: "Run it", detail: "Input made only of the letters M, D, C, L, X, V and I is treated as a numeral and converted to a number. Anything numeric is converted to numerals." },
      { step: "Check the range", detail: "Values must be between 1 and 3999. Outside that range the classical system has no standard form." },
      { step: "Copy the result", detail: "The result is plain text, ready to paste into a document or a design." },
    ],
    faq: [
      { q: "Why does it stop at 3999?", a: "Because the standard system has no symbol for five thousand. Larger values were written with an overline or other extended notation, which is not universally agreed on, so the tool stays within the classical range." },
      { q: "Is the input case sensitive?", a: "No. Lowercase letters are accepted and treated the same as uppercase." },
      { q: "Does it accept non-standard forms like IIII?", a: "It will convert the value, since the letters are summed or subtracted pairwise, but IIII is not the standard form of 4. IV is." },
      { q: "Why is there no Roman numeral for zero?", a: "The system has no symbol for zero. It was developed for counting and recording, not for arithmetic with a zero place value." },
      { q: "How are subtractive pairs handled?", a: "A smaller symbol before a larger one is subtracted, so IV is 4 and CM is 900. The conversion applies that rule in both directions." },
    ],
    useCases: [
      "Writing a release year in Roman numerals for a film or TV credit.",
      "Numbering front matter or appendix pages in a document.",
      "Checking a Roman numeral you have been given rather than parsing it by eye.",
      "Designing a clock face or a monument inscription.",
    ],
    tips: [
      "Use the standard subtractive forms; IIII and VIIII are readable but non-standard.",
      "Stay within 1 to 3999; anything larger needs extended notation.",
      "Lowercase input works, so you do not need to shift-case before pasting.",
    ],
  },
  "image-to-base64": {
    intro:
      "The Image to Base64 converter turns any image file into a Base64 data URI you can paste straight into HTML, CSS or JSON. The file is read with the browser's own file reader and encoded locally, so it is never uploaded, which makes it safe for logos and assets you would rather not send to a third party. The character count is shown alongside the result because Base64 inflates size by about a third, and that matters when the string ends up inline in a page.",
    howTo: [
      { step: "Choose an image", detail: "Use the upload control to pick any image file. Common formats such as PNG, JPEG, GIF and SVG are all accepted." },
      { step: "Wait for the encoding", detail: "The data URI appears in a text area once the file has been read. Larger files take a moment longer." },
      { step: "Copy the string", detail: "Use the copy button to take the whole data URI, including the data: prefix and the media type." },
      { step: "Paste it where you need it", detail: "Use it as the src of an image tag, inside a CSS url() value, or as a field in a JSON payload." },
    ],
    faq: [
      { q: "Is the image uploaded anywhere?", a: "No. The file is read and encoded in your browser, so it never leaves your device. That is the main reason to use this rather than an online converter that takes an upload." },
      { q: "Why is the string so much longer than the file?", a: "Base64 represents three bytes with four characters, so the result is about a third larger than the original file before any other overhead." },
      { q: "Should I inline images in a page?", a: "Only small ones. Inlining saves a request but blocks the file from being cached separately and makes the HTML bigger, so it suits icons and tiny logos, not photographs." },
      { q: "Can I go the other way?", a: "Not here. This tool encodes an image file to text. Decoding needs a Base64 decoder plus the original media type." },
      { q: "Is there a file size limit?", a: "There is no server limit, because nothing is uploaded. Very large images will still take time to encode and produce an unwieldy string." },
    ],
    useCases: [
      "Inlining a small logo so an email template renders without external assets.",
      "Embedding an icon in a single-file HTML document.",
      "Putting an image into a JSON payload that only accepts text.",
      "Avoiding a mixed-content warning on a page served over HTTPS.",
    ],
    tips: [
      "Keep inlined images small; the string is about a third larger than the file.",
      "Copy the whole data URI including the data: prefix, or the browser will not render it.",
      "For photographs, host the file and link to it instead of inlining it.",
    ],
  },
  "favicon-generator": {
    intro:
      "The Favicon Generator takes an image, crops it to a square from the centre and produces a 64 by 64 icon file you can drop into a site root. The crop matters more than it sounds: browsers render favicons square, so a wide logo squeezed into a square looks wrong, while a centre crop usually keeps the recognisable part. The image is processed on a canvas in your browser, so nothing is uploaded.",
    howTo: [
      { step: "Upload an image", detail: "Pick the logo or image you want to use. A square source image gives the best result because nothing is cut off." },
      { step: "Let it crop and resize", detail: "The shortest side is used as the crop square, taken from the centre, and the result is drawn at 64 by 64." },
      { step: "Compare the two previews", detail: "The original and the icon are shown side by side so you can see what the crop removed." },
      { step: "Download the icon", detail: "Save the file as favicon.ico and place it in your site root, or upload it wherever your framework expects static assets." },
    ],
    faq: [
      { q: "Why is my logo cropped?", a: "Because favicons are square. The tool takes the largest square that fits, from the centre. A square source image avoids cropping altogether." },
      { q: "What size should I upload?", a: "At least 64 by 64, and square if you can. Larger images are simply scaled down; smaller ones will look soft." },
      { q: "Do I need more than one size?", a: "For most sites one icon is enough, because browsers scale a 64 pixel icon down for tabs. If you want crisp results everywhere, generate 16, 32 and 180 pixel versions separately." },
      { q: "Where does the file go?", a: "In the site root as favicon.ico, which browsers request by convention. If your framework serves static files from a directory such as public, put it there instead." },
      { q: "Why does the tab still show the old icon?", a: "Because it is cached. Hard reload the page, or open it in a private window, and the new icon appears." },
    ],
    useCases: [
      "Generating a favicon from a logo before a site launch.",
      "Producing a quick icon for a prototype or an internal tool.",
      "Replacing a placeholder icon left over from a template.",
      "Making a square version of a wide logo for use in a tab.",
    ],
    tips: [
      "Upload a square image to avoid losing the edges of a wide logo.",
      "Give the icon a plain background if it will be shown on both light and dark tabs.",
      "Hard reload after uploading; browsers cache favicons aggressively.",
    ],
  },
  "xml-formatter": {
    intro:
      "The XML Formatter re-indents an XML document so its structure is visible, adding a line break and two spaces per level around every tag. It is the quickest way to read an XML response from a SOAP endpoint, an Android manifest or a config file that arrives as one long line. The formatter rearranges whitespace only; it does not validate the document or check it against a schema, so a malformed document will still come out indented.",
    howTo: [
      { step: "Paste the XML", detail: "Drop the document in straight from a response, a log or an editor. Whitespace between tags is discarded before formatting." },
      { step: "Format it", detail: "Each tag is placed on its own line and indented by two spaces per nesting level." },
      { step: "Read the structure", detail: "Closing tags line up with their opening tags, which is what makes a deep document readable." },
      { step: "Copy it back", detail: "The result is plain text, ready to paste into your editor or a diff tool." },
    ],
    faq: [
      { q: "Does it validate the XML?", a: "No. It only re-indents. A document with a mismatched tag will still be formatted, so run it through a validator if correctness matters." },
      { q: "Does it change my content?", a: "No. Only whitespace between tags is altered. Element names, attributes and text content are left exactly as they were." },
      { q: "What about self-closing tags and comments?", a: "Self-closing tags are placed on one line and do not increase the indent. Comments and processing instructions are treated as ordinary tokens." },
      { q: "Can it minify instead?", a: "No. This tool only expands a document. To collapse it, remove the line breaks yourself or use a dedicated minifier." },
      { q: "Is the document uploaded?", a: "No. Formatting happens in your browser, so internal config and response payloads stay on your device." },
    ],
    useCases: [
      "Reading a single-line XML response from a SOAP or legacy endpoint.",
      "Cleaning up an Android manifest or a Maven config before a review.",
      "Comparing two XML documents in a diff after re-indenting both.",
      "Checking the nesting of a document you generated.",
    ],
    tips: [
      "Format before you diff; two documents with different whitespace look different otherwise.",
      "Formatting is not validation; check the document separately if it must be correct.",
      "Attributes are left untouched, so long attribute lists stay on one line.",
    ],
  },
  "stopwatch": {
    intro:
      "The Online Stopwatch times an interval to a hundredth of a second, with start, pause, reset and lap controls. The lap button records a split without stopping the clock and shows both the cumulative time and the gap since the previous lap, which is what makes it useful for timing repeated efforts rather than one long interval. It runs in the page, so closing the tab stops it; keep the tab open while you time.",
    howTo: [
      { step: "Start", detail: "Press Start to begin. The display shows minutes, seconds and hundredths." },
      { step: "Pause when you need to", detail: "Pause freezes the display and the counter. Start resumes from where it stopped rather than resetting." },
      { step: "Record a lap", detail: "Press Lap while running to record a split. Each lap shows its cumulative time and the difference from the previous one." },
      { step: "Reset for a new run", detail: "Reset returns the clock to zero and clears the lap list." },
    ],
    faq: [
      { q: "How precise is it?", a: "It displays hundredths of a second. The underlying timer ticks every ten milliseconds, which is finer than a person can react, so the practical limit is your own reflex rather than the clock." },
      { q: "Does it keep running if I switch tabs?", a: "Yes, but browsers throttle timers in background tabs, so a background stopwatch can drift. Keep the tab in the foreground for anything you care about." },
      { q: "What is the difference between lap and split?", a: "Nothing here. Each lap shows when it was taken and how long since the previous one, which covers both readings." },
      { q: "Can it count down instead?", a: "No. This is a stopwatch, not a timer. Use the Pomodoro Timer if you want a countdown." },
      { q: "Is anything recorded or uploaded?", a: "No. The timing and the lap list live in the page only, and clearing them removes them." },
    ],
    useCases: [
      "Timing laps or intervals during a training session.",
      "Measuring how long a repeated manual task actually takes.",
      "Timing a presentation or a demo run-through.",
      "Checking page or process timings during a manual test.",
    ],
    tips: [
      "Keep the tab in the foreground; background tabs are throttled and can drift.",
      "Use Lap rather than pausing when you want a running total to continue.",
      "Reset before each new run so the lap list starts clean.",
    ],
  },
  "html-preview": {
    intro:
      "The HTML Preview renders a fragment of HTML live so you can see what it produces without saving a file and opening it. It is meant for short snippets: an email template, a component's markup, a snippet from a content management system, or anything else you want to eyeball before pasting it somewhere. Switching between edit and preview is instant, which makes it a fast loop for tweaking markup.",
    howTo: [
      { step: "Paste your markup", detail: "Type or paste an HTML fragment into the editor. A full document or just a snippet both work." },
      { step: "Switch to preview", detail: "Press Preview to render it. The markup is drawn into the page as it would appear in a browser." },
      { step: "Switch back and adjust", detail: "Press Edit to return to the markup. Changes are kept, so you can iterate." },
      { step: "Copy it out when you are happy", detail: "Select the markup in the editor and copy it into your project." },
    ],
    faq: [
      { q: "Does it support CSS and JavaScript?", a: "Style tags and inline styles render. Scripts are rendered as markup, but this is a preview of a fragment, so treat script behaviour as unreliable." },
      { q: "Why does my snippet look different from my site?", a: "Because the surrounding stylesheet is missing. A fragment inherits nothing here, so anything that relies on your site's CSS will look unstyled." },
      { q: "Can I load external images or fonts?", a: "Yes, if they are publicly reachable, though the surrounding page's own rules still will not apply." },
      { q: "Is the markup uploaded?", a: "No. Rendering happens in your browser, so unpublished templates and internal content stay on your device." },
      { q: "Does it validate the HTML?", a: "No. It renders what you give it. A browser will silently fix some mistakes, so a clean render does not prove the markup is valid." },
    ],
    useCases: [
      "Checking an email template fragment before sending a test.",
      "Previewing markup pasted out of a content management system.",
      "Sanity-checking a snippet before pasting it into a pull request.",
      "Testing whether a table or a list renders the way you expect.",
    ],
    tips: [
      "Add inline styles if your fragment depends on a stylesheet that is not here.",
      "A clean render is not proof of valid markup; browsers paper over errors.",
      "Keep the preview in mind for snippets, not for whole pages with script behaviour.",
    ],
  },
  "json-to-yaml": {
    intro:
      "The JSON to YAML converter turns a JSON document into indented YAML, which is the form most configuration tools expect. Nested objects become indented keys and arrays become dash-prefixed lists, so a JSON config can be dropped into a Kubernetes manifest, a CI pipeline or an Ansible file without rewriting it by hand. Everything is converted in your browser, so config containing credentials never leaves your machine.",
    howTo: [
      { step: "Paste the JSON", detail: "Any valid JSON document works, including nested objects and arrays." },
      { step: "Convert", detail: "Objects become indented key-value pairs and arrays become dash-prefixed list items." },
      { step: "Check the indentation", detail: "YAML is indentation-sensitive. Two spaces are used per level, which is the convention most tooling expects." },
      { step: "Copy the result", detail: "Paste it into your manifest, pipeline file or configuration." },
    ],
    faq: [
      { q: "Is the output valid YAML?", a: "For ordinary data, yes. Values that could be read as another type, such as a string that looks like a date or the word no, are emitted unquoted, so quote those yourself if your parser is strict." },
      { q: "Does it preserve key order?", a: "Yes. Keys are emitted in the order they appear in the JSON document." },
      { q: "What happens to null and booleans?", a: "Null becomes the literal null, and true and false are emitted as lowercase literals, which YAML reads as booleans." },
      { q: "Can I convert YAML back to JSON?", a: "Not with this tool. Convert in the direction you need and keep the original JSON if you may need to go back." },
      { q: "Why does my result fail to parse downstream?", a: "Usually indentation or an ambiguous value. Check that no tab characters crept in, and quote values that look like dates, numbers or booleans but must stay strings." },
    ],
    useCases: [
      "Turning a JSON config into a Kubernetes manifest.",
      "Preparing a CI pipeline file from an existing JSON definition.",
      "Converting an API response into a readable fixture file.",
      "Migrating configuration between tools that expect different formats.",
    ],
    tips: [
      "Quote strings that look like dates, numbers or the words yes and no.",
      "Two-space indentation is used; keep it consistent if you edit by hand.",
      "Keep the original JSON around if you might need to convert back.",
    ],
  },
  "email-validator": {
    intro:
      "The Email Validator checks a list of addresses for correct syntax and marks each one valid or invalid, handling several at a time separated by commas, spaces or new lines. It checks the shape of the address, not whether the mailbox exists, which is the honest limit of any client-side check. Use it to clean a mailing list before an import, or to catch typos in a signup form before they turn into bounces.",
    howTo: [
      { step: "Paste the addresses", detail: "One per line, or separated by commas or spaces. Any number of addresses can be checked at once." },
      { step: "Run the check", detail: "Each address is listed with VALID or INVALID next to it, in the order you entered them." },
      { step: "Look at the failures", detail: "A missing @, a missing dot in the domain, a space inside the address or a trailing comma are the usual causes." },
      { step: "Clean and re-run", detail: "Fix the failures and run again to confirm the list is clean." },
    ],
    faq: [
      { q: "Does this prove the address exists?", a: "No. It checks syntax only. Proving a mailbox exists means sending mail or querying the mail server, which no browser tool can do." },
      { q: "Why is a valid-looking address marked invalid?", a: "Usually a stray space, a comma left inside the address, or a missing top-level domain. The check requires an @, a domain, and a dot in the domain." },
      { q: "Does it accept addresses with plus signs or tags?", a: "Yes. Anything before the @ that contains no whitespace or @ is accepted, so plus addressing passes." },
      { q: "Will it catch a typo in the domain?", a: "Only if the typo breaks the syntax. gmial.com is syntactically valid and will pass, because there is no way to tell it apart from a real domain from the browser." },
      { q: "Is my list uploaded?", a: "No. Checking happens in your browser, so customer lists never leave your device." },
    ],
    useCases: [
      "Cleaning a mailing list before importing it into a campaign tool.",
      "Checking a pasted list of signups for typos.",
      "Validating test fixtures before a bulk import.",
      "Finding the one bad row that is breaking an upload.",
    ],
    tips: [
      "Syntax is not existence; a valid address can still bounce.",
      "Separate addresses with new lines rather than commas when they come from a document.",
      "Watch for a trailing comma on the last address of a list.",
    ],
  },
  "list-randomizer": {
    intro:
      "The List Randomizer shuffles a list into a random order using an unbiased shuffle, so every item has the same chance of landing in any position. One item per line, and the result is the same list in a new order rather than a selection, which makes it useful for drawing a running order, assigning review duties or picking teams. Because the shuffle is random, running it again gives a different order.",
    howTo: [
      { step: "Enter your list", detail: "One item per line. Blank lines are dropped before shuffling." },
      { step: "Randomize", detail: "The items are shuffled and returned in their new order, one per line." },
      { step: "Take what you need", detail: "If you only need one name, take the first line. If you need a running order, use the whole list." },
      { step: "Run again for a different order", detail: "Each run is independent, so a new shuffle is produced every time." },
    ],
    faq: [
      { q: "Is the shuffle fair?", a: "Yes. It uses a standard unbiased shuffle, so every ordering is equally likely. That is not true of the naive approach of sorting by a random number." },
      { q: "Can it pick just one item?", a: "It shuffles the whole list, but the first line of the result is a fair single pick." },
      { q: "Does it remove duplicates?", a: "No. Every line is kept, including repeated entries. Remove duplicates first if each entry should appear once." },
      { q: "Can the same order come up twice?", a: "Yes, by chance. With more than a handful of items the odds are small, but it is possible." },
      { q: "Is randomness good enough for a prize draw?", a: "For an informal draw, yes. For anything with real money or legal weight, use a cryptographically secure generator and record the process." },
    ],
    useCases: [
      "Drawing a speaking or presentation order.",
      "Assigning code review duties across a team.",
      "Splitting a group into teams at random.",
      "Picking a winner from a shortlist.",
    ],
    tips: [
      "Take the first line when you just need one pick.",
      "Remove duplicates first if each entry should appear once.",
      "Run it again if you want a different order; each run is independent.",
    ],
  },
  "meta-tag-generator": {
    intro:
      "The Meta Tag Generator builds the head tags a page needs for search and sharing: a title, a description, and the matching Open Graph tags. It emits both the plain meta description used by search results and the og equivalents used when a link is shared, so the same text does not have to be written twice. Paste in a title and a description and copy the block straight into your head element.",
    howTo: [
      { step: "Enter a title and a description", detail: "Separate the two with a vertical bar, for example My Page | A short description of what it does." },
      { step: "Generate", detail: "The tool produces a title tag, a meta description, and og:title and og:description tags." },
      { step: "Copy the block", detail: "Paste the generated tags into the head of your page." },
      { step: "Adjust to taste", detail: "Treat the output as a starting point. A description written for a specific page will always beat a generic one." },
    ],
    faq: [
      { q: "Why both a meta description and og:description?", a: "They are read by different systems. Search engines use the meta description for result snippets, while social platforms use the og tags for link previews. They can be the same text or different." },
      { q: "Does a meta description affect ranking?", a: "Not directly. It does affect how often people click your result, which is why it is worth writing properly rather than leaving empty." },
      { q: "How long should the description be?", a: "Around 150 to 160 characters. Longer text is truncated in search results, so put the important part first." },
      { q: "Is that all a page needs?", a: "No. A canonical tag, a robots directive and og:image are usually wanted as well. This tool covers the two text fields, not the whole head." },
      { q: "Does it escape quotes in my text?", a: "No. If your description contains a double quote, replace it with a single quote or escape it before pasting, or the attribute will break." },
    ],
    useCases: [
      "Generating the head block for a new page.",
      "Adding sharing tags to a page that only has a title.",
      "Producing a consistent starting block across a set of pages.",
      "Checking what a page's tags should look like before handing them to a developer.",
    ],
    tips: [
      "Keep the description near 155 characters so it is not truncated.",
      "Write a distinct description per page; duplicated ones are ignored in practice.",
      "Avoid double quotes in the text, or escape them before pasting.",
    ],
  },
  "prime-checker": {
    intro:
      "Prime Number Checker reads one whole number and prints one line. A prime ends with \"IS prime!\". A composite names the smallest divisor from 2 upward, then stops. Type 97, the placeholder in the box, and click Process. The line is \"97 IS prime!\". Type 9 and the line is \"9 is NOT prime (divisible by 3)\". Type 4 and the divisor is 2. Type 91 and the divisor is 7. Type 2 and the line is \"2 IS prime!\".\n\nThe check is trial division on this tab. It tries every integer from 2 through the square root, including even divisors after 2 has already failed. That is enough to name one divisor. It is not a full factor list. A decimal is cut at the point, so 9.8 is checked as 9 and 2.9 is checked as 2. The read also stops at the first character that is not a digit, and leading spaces are ignored. 97abc is checked as 97. 1e6 and 1,000 are both read as 1. 1, 0, and any negative produce the line \"Enter a number >= 2\". Type 1000000 if you mean one million: that value is not prime, and the divisor is 2.\n\nThe value is a JavaScript number, so integers past 2^53 − 1 are not exact. A long trial division runs on this tab and can stall it. The page does not switch to a faster test, does not search for the next prime, and does not generate a list of primes. Nothing you type is uploaded.",
    howTo: [
      { step: "Enter a whole number", detail: "Type an integer of 2 or more. The placeholder is 97. A decimal is truncated, so 9.8 is checked as 9. A comma or an e stops the reading, so 1,000 and 1e6 are both read as 1." },
      { step: "Click Process", detail: "The button is labeled Process. The check runs in this tab. The result is one line, and Copy copies that line." },
      { step: "Read the line", detail: "A prime ends with IS prime!. A composite names the smallest divisor from 2 upward. 15 is NOT prime (divisible by 3). 25 is NOT prime (divisible by 5). 49 is NOT prime (divisible by 7)." },
      { step: "Divide by the reported divisor", detail: "That division should come out whole. The page does not print the other factors, and it does not step forward to the next prime." },
    ],
    faq: [
      { q: "Is 2 a prime number?", a: "Yes. The checker accepts a whole number of 2 or more, and 2 is prime. The line is \"2 IS prime!\". 1 and anything smaller are turned away with \"Enter a number >= 2\"." },
      { q: "What if I type a decimal?", a: "The checker keeps the whole-number part. 9.8 is checked as 9, which is not prime, and the divisor is 3. 2.9 is checked as 2, which is prime. The page does not round to the nearest integer. Type an integer when you want that exact value." },
      { q: "Why does 1,000 or 1e6 get turned away?", a: "The field is read as a base-10 whole number and stops at the first character that is not a digit. The comma in 1,000 and the e in 1e6 both stop the read at 1, and 1 is rejected. Type 1000 or 1000000. One million is not prime, and the divisor is 2. Trailing letters are ignored the same way: 97abc is checked as 97." },
      { q: "Why does it stop at the square root?", a: "Because if a number has a factor larger than its square root, it must also have one smaller. Testing up to the square root is therefore enough, and much faster. The loop still tries every integer in that range, including even divisors after 2." },
      { q: "Is 1 prime?", a: "No. By definition a prime has exactly two distinct divisors, and 1 has only one. The tool asks for a number of 2 or more and prints \"Enter a number >= 2\"." },
      { q: "Are negative numbers handled?", a: "No. Primality is defined for positive integers above 1. A negative, zero, or an empty box produces \"Enter a number >= 2\"." },
      { q: "Does it list every factor?", a: "No. A composite is reported with the smallest divisor of 2 or more, then the check stops. 91 names 7 and does not also name 13. 25 names 5. 49 names 7. 15 names 3." },
      { q: "What about very large numbers?", a: "Past 2^53 − 1 the input is no longer an exact integer. Below that, trial division still walks every candidate up to the square root on this tab. A number with a large square root can stall the page. There is no probabilistic test here." },
      { q: "What is the largest known prime?", a: "It changes as records are set. This tool checks a number you give it rather than searching for primes. It will not step forward to the next prime for you." },
    ],
    useCases: [
      "Checking a homework number such as 97, 91, or 9.",
      "Confirming a suspected divisor by dividing by the one the page names.",
      "Seeing why 1, a negative, or a number written as 1e6 is rejected.",
      "Checking a candidate before using it as a table size or a modulo.",
    ],
    tips: [
      "Divide the number by the reported divisor. That is the proof the page is offering.",
      "Type digits only. 9.8, 1,000, and 1e6 are not read as the numbers they look like.",
      "Stay inside exact JavaScript integers. A huge composite can stall this tab.",
      "Remember 1 is not prime, and neither is any negative number.",
    ],
  },

  "gcf-calculator": {
    intro:
      "The GCF and LCM Calculator finds the greatest common factor and the least common multiple of two or more whole numbers in one step. The greatest common factor is what you want when you are simplifying a ratio or a fraction; the least common multiple is what you want when you are adding fractions with different denominators or finding when two cycles line up. Both are reported together because they answer different halves of the same question.",
    howTo: [
      { step: "Enter the numbers", detail: "Two or more whole numbers separated by commas, for example 12, 18 or 24, 36, 60." },
      { step: "Run it", detail: "The greatest common factor and the least common multiple are reported for the whole set." },
      { step: "Use the GCF to simplify", detail: "Divide both parts of a ratio by the GCF to reduce it to its simplest form." },
      { step: "Use the LCM to align", detail: "The LCM is the smallest number every input divides into, which is the common denominator or the next alignment point." },
    ],
    faq: [
      { q: "What is the difference between GCF and LCM?", a: "The GCF is the largest number that divides all of them. The LCM is the smallest number that all of them divide into. One reduces, the other aligns." },
      { q: "Can I use more than two numbers?", a: "Yes. Any number of values is accepted, and both results are computed across the whole set." },
      { q: "What if the numbers share no factor?", a: "The GCF is 1, which means the numbers are coprime. The LCM is then simply their product." },
      { q: "Are decimals accepted?", a: "No. Whole numbers only. Multiply decimals by a power of ten first if you need to." },
      { q: "What does a GCF of 1 mean for a fraction?", a: "That the fraction is already in its simplest form. There is no number greater than 1 that divides both the numerator and the denominator." },
    ],
    useCases: [
      "Simplifying a ratio or a fraction to its lowest terms.",
      "Finding a common denominator before adding fractions.",
      "Working out when two repeating schedules next coincide.",
      "Reducing a recipe or a mix ratio to smaller whole numbers.",
    ],
    tips: [
      "A GCF of 1 means the numbers share nothing; stop looking.",
      "Use the LCM as your common denominator when adding fractions.",
      "Whole numbers only; scale decimals up first.",
    ],
  },
  "open-graph-generator": {
    intro:
      "The Open Graph Generator builds the og tags that control how a page looks when its link is shared. It emits og:url, og:title, og:description and og:type from a single line of input, which is the minimum set most platforms read. Paste the result into the head of your page and the preview card stops being whatever the platform guessed.",
    howTo: [
      { step: "Enter the three fields", detail: "URL, title and description, separated by vertical bars, for example https://example.com | Page Title | A short description." },
      { step: "Generate", detail: "Four og tags are produced, including og:type set to website." },
      { step: "Copy the block", detail: "Paste the tags into the head of your page." },
      { step: "Add an image tag separately", detail: "og:image is not included, because it needs a full URL to a real file. Add it yourself pointing at an image that is publicly reachable." },
    ],
    faq: [
      { q: "Why does my shared link still look wrong?", a: "Platforms cache previews aggressively. Once the tags are correct, force a re-scrape with the platform's own sharing debugger, or wait for the cache to expire." },
      { q: "Is og:image required?", a: "Not strictly, but a link with no image gets a plain text card, which is far less likely to be clicked. Add one." },
      { q: "What size should the image be?", a: "Around 1200 by 630 pixels is the common recommendation, because it survives cropping on most platforms." },
      { q: "Do I need Twitter-specific tags too?", a: "Most platforms read the og tags. A card tag for Twitter can override the layout, but it is optional." },
      { q: "Can I use relative URLs?", a: "No. og:image and og:url must be absolute, including the scheme, because an external scraper has no base URL to resolve against." },
    ],
    useCases: [
      "Adding sharing tags to a page that currently has none.",
      "Fixing a link preview that shows the wrong title or description.",
      "Producing a consistent block across a set of landing pages.",
      "Preparing tags for a launch before the page goes live.",
    ],
    tips: [
      "Use absolute URLs; scrapers cannot resolve relative paths.",
      "Add og:image yourself, at about 1200 by 630 pixels.",
      "Re-scrape with the platform debugger after changing tags; previews are cached.",
    ],
  },
  "json-to-csv": {
    intro:
      "The JSON to CSV converter turns an array of JSON objects into a CSV table, using the keys of the first object as the header row. It is the quickest way to get API data into a spreadsheet, since a CSV opens directly in Excel, Google Sheets or any analysis tool. Values are quoted according to CSV rules, so text containing commas survives the round trip.",
    howTo: [
      { step: "Paste a JSON array", detail: "An array of objects, such as a list of records from an API. Each object becomes one row." },
      { step: "Convert", detail: "The keys of the first object become the header row, and each subsequent object becomes a row beneath it." },
      { step: "Check the header", detail: "Only the keys present on the first object are used. Records with extra keys will lose those fields." },
      { step: "Copy and save", detail: "Paste the result into a text editor and save it with a .csv extension, or paste it straight into a spreadsheet." },
    ],
    faq: [
      { q: "Why does it say expected JSON array?", a: "Because the top level is an object rather than a list. Wrap it in square brackets, or convert the object you actually need into an array first." },
      { q: "What happens to nested objects?", a: "They are written as JSON text inside the cell, because CSV has no way to represent nesting. Flatten the structure first if you want one column per field." },
      { q: "What if records have different keys?", a: "The header comes from the first record. Later records with different keys will have missing or empty cells rather than extra columns." },
      { q: "Are commas inside values handled?", a: "Yes. Values are quoted following CSV rules, so a comma inside a value does not create an extra column." },
      { q: "Is my data uploaded?", a: "No. Conversion happens in your browser, so exported customer data stays on your device." },
    ],
    useCases: [
      "Turning an API response into a spreadsheet for analysis.",
      "Preparing a data import file from JSON records.",
      "Sending a data extract to someone who works in Excel.",
      "Spot-checking a set of records in a table rather than as text.",
    ],
    tips: [
      "Flatten nested objects first; CSV has nowhere to put them.",
      "Make sure the first record has every key you want as a column.",
      "Save with a .csv extension and UTF-8 encoding if the data is not ASCII.",
    ],
  },
  "unicode-converter": {
    intro:
      "The Unicode Converter encodes text as \\u plus four hex digits, or decodes groups of that form. It picks the direction from the trimmed input. If every remaining character is a backslash, the letter u, a hex digit, or whitespace, the page treats the input as escapes. It replaces each \\u and four hex digits, and leaves every other character on that path unchanged. Any other character sends the whole string down the encode path.\n\nA string such as cafe, beef, dead, or face is only hex digits. It takes the escape path, no \\uXXXX group matches, and the output stays the same. Those values are never encoded. Hello is encoded, because l and o are outside a to f. Pasting \\u0048\\u0065\\u006c\\u006c\\u006f decodes to Hello. Encoding Hello and decoding that output returns Hello. cafe does not make that round trip, because it never becomes escapes.",
    howTo: [
      { step: "Paste text or escapes", detail: "Hello is ordinary text. \\u0048\\u0065\\u006c\\u006c\\u006f is an escape string. cafe is hex digits only." },
      { step: "Run it", detail: "After trimming, a string made only of backslashes, the letter u, hex digits, and whitespace is treated as escapes. The page replaces \\u plus four hex digits and leaves the rest of that string as it was. Any other character encodes the whole input, one UTF-16 code unit at a time." },
      { step: "Read an unchanged result", detail: "cafe, beef, dead, and face come back unchanged. They were read as escapes, and they contain no \\uXXXX group, so they are not encoded. A letter outside a to f, such as the l in Hello, is what sends a string down the encode path." },
      { step: "Copy the result", detail: "The output is plain text. There is no separate direction control. Decoding the escapes for Hello returns Hello." },
    ],
    faq: [
      { q: "How does it know which way to convert?", a: "It trims the input. If every remaining character is a backslash, the letter u, a hex digit (0-9 or a-f), or whitespace, it decodes. The trimmed input has to contain at least one character, so a blank line is encoded. Otherwise a character outside that set encodes the whole string. Decoding only replaces \\u followed by exactly four hex digits. cafe matches the decode test and has no such group, so the output stays cafe. dead beef stays dead beef for the same reason. Hello does not match, so it is encoded." },
      { q: "Does it handle emoji and characters beyond the basic plane?", a: "Each UTF-16 code unit is escaped separately, so characters outside the basic plane come out as a surrogate pair, which is how JavaScript and JSON represent them." },
      { q: "Is this the same as URL encoding?", a: "No. This produces \\u escapes, which are a JavaScript and JSON convention. Percent encoding for URLs is a different scheme." },
      { q: "Why does my decoded text look wrong?", a: "Because the escapes were produced from a different encoding. These escapes represent Unicode code units, not raw bytes." },
      { q: "Is anything uploaded?", a: "No. Conversion happens in your browser, so logs and response payloads stay on your device." },
    ],
    useCases: [
      "Reading a log line or a response full of escape sequences.",
      "Putting a non-ASCII character into a file that must stay ASCII.",
      "Checking what a translation file actually contains.",
      "Escaping a character before pasting it into a JSON string.",
    ],
    tips: [
      "Characters outside the basic plane become a surrogate pair; that is normal.",
      "Use URL encoding instead if the target is a URL rather than a string.",
      "Hello encodes, and pasting those escapes back decodes to Hello. cafe does not make that round trip.",
    ],
  },
  "text-to-slug": {
    intro:
      "The Text to Slug converter turns a heading or a title into a URL-safe slug: lowercase, with spaces and punctuation replaced by hyphens. The output updates as you type, so you can adjust the title until the slug reads well rather than editing the result afterwards. It is the tool for producing the part of a URL that follows the last slash before you publish a post or a product page.",
    howTo: [
      { step: "Type or paste a title", detail: "Enter the heading exactly as you want it to appear to readers." },
      { step: "Read the slug", detail: "The slug appears below and updates with every keystroke." },
      { step: "Tidy it up", detail: "Remove filler words from the title if the slug is too long. Short slugs are easier to read and to share." },
      { step: "Copy it", detail: "Use the copy button and paste the slug into the URL field of your page." },
    ],
    faq: [
      { q: "What characters are removed?", a: "Anything that is not a letter, a digit, a space or a hyphen. Punctuation and symbols are dropped rather than encoded, which keeps the slug readable." },
      { q: "Are underscores handled?", a: "Yes. Underscores are treated as word separators and become hyphens, which is what most style guides recommend." },
      { q: "Does it handle non-English text?", a: "Letters from other scripts are kept where the browser recognises them as word characters. If a slug must be pure ASCII, transliterate the title first." },
      { q: "Should I change a slug after publishing?", a: "Only with a redirect. Changing a published URL breaks existing links and loses whatever search visibility the old one had." },
      { q: "Can it process a whole list of titles?", a: "One at a time. Paste each title and copy the result." },
    ],
    useCases: [
      "Creating the URL for a new blog post or docs page.",
      "Producing a slug for a product or category page.",
      "Turning a heading into an anchor id for in-page links.",
      "Checking that a slug is readable before you publish.",
    ],
    tips: [
      "Drop filler words from the title so the slug stays short.",
      "Do not change a slug after publishing unless you can redirect the old one.",
      "Hyphens, not underscores, are the convention for word separators.",
    ],
  },
  "html-entity-encoder": {
    intro:
      "The HTML Entity Encoder converts the five characters that matter in HTML into their entity form, and decodes them back again. Encoding is what you do before putting text into a page that came from a user, an API or a database, and it is the minimum defence against that text being treated as markup. Decoding is what you do when you are reading a source file or a feed and want the characters it actually represents.",
    howTo: [
      { step: "Choose a direction", detail: "Press Encode to turn characters into entities, or Decode to turn entities back into characters." },
      { step: "Paste the text", detail: "The field label and the example change to match the direction you picked." },
      { step: "Convert", detail: "Press Convert. The result appears below with a copy button." },
      { step: "Clear between runs", detail: "Press Clear to empty both fields before the next conversion." },
    ],
    faq: [
      { q: "Which characters are encoded?", a: "The ampersand, less-than, greater-than, double quote and single quote. Those are the characters that change how HTML is parsed, so they are the ones that must be escaped." },
      { q: "Is encoding enough to make user input safe?", a: "For putting text into HTML content, yes. It is not enough on its own for attribute values inside a URL, for JavaScript contexts, or for CSS, each of which needs its own rules." },
      { q: "Why is the ampersand encoded first?", a: "Because the entities themselves start with an ampersand. Encoding it first prevents already-encoded text from being encoded twice." },
      { q: "Does it handle numeric entities like &#39;?", a: "Decoding handles the numeric form for the single quote. Other numeric entities are left as they are, since there are thousands of them." },
      { q: "Is my content uploaded?", a: "No. The conversion happens in your browser, so drafts and internal content stay on your device." },
    ],
    useCases: [
      "Escaping text before dropping it into an HTML template.",
      "Reading a snippet of source that is full of entities.",
      "Preparing a code sample for display in a page.",
      "Checking what a feed actually contains before rendering it.",
    ],
    tips: [
      "Encode before you insert text into HTML; do it once, not twice.",
      "Numbers and named entities are not interchangeable everywhere; prefer the named forms here.",
      "URL and JavaScript contexts need different escaping; this is for HTML only.",
    ],
  },
  "random-string": {
    intro:
      "The Random String Generator produces a string of letters and digits at whatever length you ask for, up to a thousand characters. Use it when you need a throwaway identifier, a test value or a short code and do not want to make one up by hand, because made-up strings tend to repeat. Be aware of what it is not: the values come from the browser's ordinary random function, so they are fine for test data and short-lived codes and not for anything secret.",
    howTo: [
      { step: "Enter a length", detail: "Type the number of characters you want. Anything up to a thousand is accepted." },
      { step: "Generate", detail: "A string of that length is produced from upper and lower case letters plus digits." },
      { step: "Copy it", detail: "Use the copy button and paste it where you need it." },
      { step: "Generate again for another value", detail: "Each run is independent, so a new string is produced every time." },
    ],
    faq: [
      { q: "Is it suitable for passwords or tokens?", a: "No. It uses the ordinary random function rather than a cryptographically secure one, so it must not be used where someone could profit from predicting the value. Use the Password Generator for anything secret." },
      { q: "Which characters are used?", a: "Upper case letters, lower case letters and the digits 0 to 9: sixty-two possibilities per character. Symbols are not included." },
      { q: "Can two runs produce the same string?", a: "Yes, in principle. With a long enough string the chance is negligible, but it is not zero, so check for duplicates if uniqueness matters." },
      { q: "Why is there no option to exclude look-alike characters?", a: "Because the character set is fixed. If you need to avoid 1, l, I and 0, generate a string and replace those characters yourself." },
      { q: "Is the string uploaded or stored?", a: "No. It is generated in your browser and forgotten when you leave the page." },
    ],
    useCases: [
      "Generating a test identifier for a fixture or a seed script.",
      "Creating a short code for a demo or a prototype.",
      "Producing filler data that is obviously not real.",
      "Making a unique suffix for a file name in a batch job.",
    ],
    tips: [
      "Use the Password Generator instead if the value needs to be secret.",
      "Longer strings make collisions vanishingly unlikely; sixteen characters is plenty for test data.",
      "Check for duplicates yourself if uniqueness actually matters.",
    ],
  },
  "letter-counter": {
    intro:
      "The Letter Counter counts how often each letter appears in a piece of text and reports each one as a share of the total characters. It is the fastest way to spot an encoding problem, a suspiciously even distribution, or a text that has been through a substitution cipher, since English has a very distinctive letter profile. Counts are case-insensitive and cover a to z only, which keeps the report to what you can act on.",
    howTo: [
      { step: "Paste the text", detail: "Any length works, from a single sentence to a whole document." },
      { step: "Run it", detail: "Each letter from a to z is listed with its count and its percentage, ordered from most to least frequent." },
      { step: "Compare against English", detail: "In ordinary English prose, e, t, a, o and i lead the table. If they do not, the text is probably not plain English." },
      { step: "Use it as evidence, not proof", detail: "A frequency profile narrows things down. It does not decode anything for you." },
    ],
    faq: [
      { q: "Are uppercase and lowercase counted together?", a: "Yes. The text is lowercased before counting, so A and a are the same letter." },
      { q: "What about punctuation, digits and spaces?", a: "They are excluded from the per-letter counts. They are included in the total used for the percentages, which is why the shares may not add to 100 percent." },
      { q: "Are accented letters counted?", a: "No. Only the unaccented letters a to z are counted, so e and é are treated separately and only the first appears." },
      { q: "Why do the percentages not add up to 100?", a: "Because the total includes spaces, punctuation and digits, which are not listed as letters." },
      { q: "Can this break a cipher?", a: "Not by itself. Frequency analysis is the starting point for a substitution cipher, but you still have to do the mapping." },
    ],
    useCases: [
      "Checking whether a text is what it claims to be by its letter profile.",
      "Starting a frequency analysis on a substitution cipher.",
      "Spotting a file that has been mangled by the wrong encoding.",
      "Settling an argument about which letter is most common in a document.",
    ],
    tips: [
      "Compare the top of the list against e, t, a, o, i to sanity-check English text.",
      "Accented letters are not counted; normalise the text first if that matters.",
      "Percentages are shares of all characters, so they will not total 100.",
    ],
  },
  "text-repeater": {
    intro:
      "The Text Repeater writes a piece of text out as many times as you ask, separated by spaces. It is a small tool with one job, and it exists because doing this by hand in an editor is slower than it should be: filling a column with placeholder content, generating a long test string, or producing a repeated pattern for a layout test. Anything up to a hundred copies is produced in one run.",
    howTo: [
      { step: "Enter the text and the count", detail: "Type the text, then a vertical bar, then how many times you want it, for example lorem | 20." },
      { step: "Run it", detail: "That many copies are produced, separated by spaces." },
      { step: "Copy the result", detail: "Paste it into your editor, your test fixture or your design tool." },
      { step: "Run again to change the count", detail: "Change the number after the bar and run it once more." },
    ],
    faq: [
      { q: "What if I do not specify a count?", a: "Three copies are produced by default. Adding the bar and a number overrides it." },
      { q: "Is there a maximum?", a: "Yes, a hundred copies. That keeps the output usable rather than overwhelming." },
      { q: "Can I put each copy on its own line?", a: "Not directly. The copies are joined with spaces. Run the result through a text tool if you need one per line." },
      { q: "Does it work with emoji and other characters?", a: "Yes. The text is repeated exactly, whatever characters it contains." },
      { q: "Is the text uploaded?", a: "No. Repetition happens in your browser, so nothing leaves your device." },
    ],
    useCases: [
      "Filling a layout with placeholder text to see how it wraps.",
      "Generating a long string to test a field or a column width.",
      "Producing a repeated pattern for a design mockup.",
      "Creating a large input quickly for a performance check.",
    ],
    tips: [
      "Add the bar and a number to control the count; three is the default.",
      "A hundred copies is the ceiling; run it twice if you need more.",
      "Copies are joined by spaces; convert to lines afterwards if you need them stacked.",
    ],
  },
  "time-converter": {
    intro:
      "The Time Converter converts between seconds, minutes, hours, days, weeks, months, years and the sub-second units, using the second as the reference so any pair converts in one step. It is the tool for turning a duration in a log or a spec into units you can reason about: how long a 90000 millisecond timeout actually is, or how many hours a 600 minute job runs. Months and years use fixed 30 and 365 day conventions, which is what most planning needs.",
    howTo: [
      { step: "Enter one number", detail: "Type the duration you have. There is one value field." },
      { step: "Choose the units", detail: "Pick From and To. Hours to minutes is the default. A month is 30 days and a year is 365 days." },
      { step: "Click Convert", detail: "The result keeps up to six decimal places and strips trailing zeros." },
      { step: "Convert the other way", detail: "Swap the units and click Convert again. The page does not update as you type." },
    ],
    faq: [
      { q: "How are months and years counted?", a: "The menu labels are Months (30d) and Years (365d). One month is 30 days, stored as 2592000 seconds, and one year is 365 days, stored as 31536000 seconds. That is a planning convention, not a calendar calculation, so use the Date Difference tool when the real calendar matters." },
      { q: "Does it account for time zones or daylight saving?", a: "No. It converts a duration, not a moment. A duration of one hour is one hour everywhere; only wall-clock times are affected by time zones." },
      { q: "Can it convert microseconds and milliseconds?", a: "Yes. Both are included, so values from profiling output and high-resolution timers convert directly." },
      { q: "Why does my month conversion look wrong?", a: "Because real months are 28 to 31 days. If you need calendar months between two dates, use the Date Difference tool instead." },
    ],
    useCases: [
      "Turning a millisecond timeout into something readable.",
      "Working out how many hours a long-running job takes.",
      "Converting a log duration into seconds for a dashboard.",
      "Estimating a total from a per-unit figure.",
    ],
    tips: [
      "Use fixed 30-day months for planning, and the Date Difference tool for real dates.",
      "This converts durations, not clock times, so time zones do not apply.",
      "Click Convert after you change the units. There is only one value field.",
    ],
  },
  "area-converter": {
    intro:
      "The Area Converter turns one area into another through square metres. The menu has eight units. The labels are Square Meters, Square Kilometers, Square Centimeters, Square Feet, Square Yards, Acres, Hectares, and Square Inches: square metres, square kilometres, square centimetres, square feet, square yards, acres, hectares, and square inches. The box starts at 1, From is Square Meters, and To is Square Feet. Nothing is calculated until you click Convert. The result keeps at most six decimal places and drops trailing zeros. Changing a unit does not refresh the result until you click Convert again.\n\n1 square metre converts to 10.763915 square feet. 1 square foot converts to 0.092903 square metres, which is the factor stored for Square Feet. A square kilometre is 1000000 square metres, a hectare is 10000 square metres, and a square metre is 10000 square centimetres. Those three are exact in the code. An acre is stored as 4046.86 square metres, so 1 acre converts to 4046.86 square metres and to 0.404686 hectares. That same acre converts to 43560.057264 square feet. The page does not store a separate identity of 43560 square feet. 1 square foot converts to 143.999938 square inches, not 144, because the foot factor is the rounded 0.092903 and the inch factor is 0.00064516 square metres.\n\nThe page converts one pair at a time. It does not print the other six units beside the answer, and it does not convert length or volume. A comma is not a thousands separator, so 1,000 is read as 1. 1e6 is read as 1000000, and 1e6 square metres converts to 1 square kilometre.",
    howTo: [
      { step: "Enter one number", detail: "Type the area you have. The box starts at 1. A comma does not mark thousands: 1,000 is read as 1. 1e6 is read as 1000000." },
      { step: "Choose the units", detail: "Pick From and To. Square metres to square feet is the default. The menu is the eight units listed above, with square metres as the reference." },
      { step: "Click Convert", detail: "1 square metre becomes 10.763915 square feet. The result keeps up to six decimal places and strips trailing zeros. The square-foot factor on this page is 0.092903." },
      { step: "Convert the other way", detail: "Swap the units and click Convert again. The result does not update when you only change a menu." },
    ],
    faq: [
      { q: "Which units are in the menu?", a: "Square Meters, Square Kilometers, Square Centimeters, Square Feet, Square Yards, Acres, Hectares, and Square Inches. Square meters are the reference unit. Click Convert after you change a unit." },
      { q: "How many square feet are in a square metre?", a: "1 square metre converts to 10.763915 square feet. This page uses 0.092903 square metres per square foot, which is a rounded factor, and then shows at most six decimal places. 1 square foot converts back to 0.092903 square metres." },
      { q: "How big is an acre?", a: "On this page an acre is 4,046.86 square metres. 1 acre converts to 0.404686 hectares and to 43560.057264 square feet. A record that defines an acre as 43,560 square feet is using that survey identity. This page does not store it separately. A hectare is 10,000 square metres." },
      { q: "Why is 1 square foot not 144 square inches here?", a: "Each unit converts through square metres with its own factor. 1 square foot becomes 143.999938 square inches. The inch factor is 0.00064516 square metres. The foot factor is the rounded 0.092903." },
      { q: "Why does my hectare figure differ from a land register?", a: "Because official records are often rounded to a few decimal places, and some use local units that differ slightly from the factors on this page. 1 hectare here is exactly 10,000 square metres, and 1 acre is 4,046.86 square metres." },
      { q: "Can it convert to cubic units?", a: "No. This is an area tool. Use the Volume Converter for cubic or capacity units. This page also does not convert length." },
    ],
    useCases: [
      "Turning 1 square metre into 10.763915 square feet before comparing two floor areas.",
      "Checking 1 acre as 0.404686 hectares, using the factor this page actually stores.",
      "Converting a plot between hectares and square metres, where 1 hectare is 10,000 square metres.",
      "Reading a listing in square feet when the plan you have is in square metres.",
    ],
    tips: [
      "Click Convert after you change either unit. The result does not update as you type.",
      "Quote the number this page prints. 1 acre here is 43560.057264 square feet, not a hard-coded 43,560.",
      "Do not type a thousands comma. 1,000 is read as 1.",
    ],
  },

  "volume-converter": {
    intro:
      "The Volume Converter turns one volume into another through litres. The menu has ten units. The labels are Liters, Milliliters, Cubic Meters, Gallons (US), Gallons (UK), Quarts, Pints, Cups, Fluid Ounces, and Tablespoons. Quarts, pints, cups, fluid ounces, and tablespoons are the US measures stored on this page. There is no UK pint and no metric cup. The box starts at 1, From is Liters, and To is Gallons (US). Nothing is calculated until you click Convert. The result keeps at most six decimal places and drops trailing zeros. Changing a unit does not refresh the result until you click Convert again.\n\n1 US gallon converts to 3.78541 litres. 1 UK gallon converts to 4.54609 litres. 1 litre converts to 0.264172 US gallons and to 0.219969 UK gallons. 1 US gallon converts to 0.832674 UK gallons. 1 litre converts to 4.226757 cups. 1 fluid ounce converts to 29.5735 millilitres. A cubic metre is 1000 litres, and a litre is 1000 millilitres. Those two are exact in the code. The cup factor is 0.236588 litres, the quart is 0.946353 litres, the pint is 0.473176 litres, and a tablespoon is 0.0147868 litres.\n\nThe page converts one pair at a time. It does not print the other units beside the answer, and it does not convert weight. A comma is not a thousands separator, so 1,000 is read as 1. 1e3 is read as 1000.",
    howTo: [
      { step: "Enter one number", detail: "Type the volume you have. The box starts at 1. A comma does not mark thousands: 1,000 is read as 1." },
      { step: "Choose the units", detail: "Pick From and To. Litres to Gallons (US) is the default. Gallons (UK) is a separate entry. Quarts, pints, cups, fluid ounces, and tablespoons are US measures." },
      { step: "Click Convert", detail: "1 litre becomes 0.264172 US gallons. 1 US gallon becomes 3.78541 litres. The result keeps up to six decimal places and strips trailing zeros." },
      { step: "Convert the other way", detail: "Swap the units and click Convert again. The result does not update when you only change a menu." },
    ],
    faq: [
      { q: "Which units are in the menu?", a: "Liters, Milliliters, Cubic Meters, Gallons (US), Gallons (UK), Quarts, Pints, Cups, Fluid Ounces, and Tablespoons. Only the two gallon entries distinguish US and UK. The other liquid measures are US. Click Convert after you change a unit." },
      { q: "What is the difference between a US and a UK gallon?", a: "A US gallon is stored as 3.78541 litres, and a UK gallon as 4.54609 litres. 1 litre converts to 0.264172 US gallons and to 0.219969 UK gallons. 1 US gallon converts to 0.832674 UK gallons. The page does not round those factors to 3.785 and 4.546." },
      { q: "Are fluid ounces the same as ounces of weight?", a: "No. 1 fluid ounce on this page converts to 29.5735 millilitres. An ounce of weight is a different unit. Use the Weight Converter for that." },
      { q: "How many cups are in a litre?", a: "1 litre converts to 4.226757 cups. The stored cup is 0.236588 litres. That is not a metric cup of 250 millilitres, and it is not a 240 millilitre legal cup. There is no UK cup in the menu." },
      { q: "Can it convert cubic metres?", a: "Yes. 1 cubic metre converts to 1000 litres, and 1 litre converts to 1000 millilitres. The page still converts one pair at a time." },
    ],
    useCases: [
      "Turning 1 litre into 0.264172 US gallons before comparing a recipe with a US measure.",
      "Checking 1 UK gallon as 4.54609 litres, using the factor this page actually stores.",
      "Reading a tank volume in cubic metres when the figure you have is in litres, where 1 cubic metre is 1000 litres.",
    ],
    tips: [
      "Pick Gallons (US) or Gallons (UK) on purpose. 1 US gallon here is 3.78541 litres, not 4.54609.",
      "Quote the number this page prints. 1 litre is 4.226757 cups, not a rounded 4.23.",
      "Do not type a thousands comma. 1,000 is read as 1.",
    ],
  },
  "text-trimmer": {
    intro:
      "The Text Trimmer removes the whitespace you did not mean to keep: spaces at the start and end of every line, repeated blank lines, and whitespace around the whole block. It runs on each line independently, so a list pasted out of a document comes back clean without you touching it. This is the step to run before comparing two blocks of text, since invisible whitespace is the usual reason two identical-looking strings do not match.",
    howTo: [
      { step: "Paste the text", detail: "Any block works: a list, a code snippet, or text pasted out of a document." },
      { step: "Run it", detail: "Each line is trimmed, runs of blank lines collapse to one, and the whole block is trimmed at both ends." },
      { step: "Check what changed", detail: "Blank lines separating paragraphs are kept as single blank lines, so the structure survives." },
      { step: "Copy the result", detail: "Paste the cleaned text wherever it needs to go." },
    ],
    faq: [
      { q: "Does it remove blank lines entirely?", a: "No. Runs of blank lines collapse to a single blank line, so paragraph breaks are preserved." },
      { q: "Does it trim inside lines?", a: "No. Spaces between words are left alone. Only leading and trailing whitespace on each line is removed." },
      { q: "Does it remove tabs?", a: "Yes, when they are at the start or end of a line. Tabs inside a line are kept, since they may be meaningful." },
      { q: "Why does my code still not match?", a: "Because the difference is not whitespace, or it is indentation that is meaningful. This tool strips whitespace only; it does not change content." },
      { q: "Is my text uploaded?", a: "No. Trimming happens in your browser, so pasted documents and code stay on your device." },
    ],
    useCases: [
      "Cleaning a list pasted out of a document or a spreadsheet.",
      "Making two blocks of text comparable before a diff.",
      "Removing stray indentation from a pasted code snippet.",
      "Tidying up text before importing it into a system that is strict about whitespace.",
    ],
    tips: [
      "Run this before comparing two strings that look identical but do not match.",
      "Paragraph breaks survive; only repeated blank lines are collapsed.",
      "Indentation at the start of a line is removed, so do not run it on code where indentation matters.",
    ],
  },
  "line-number-adder": {
    intro:
      "The Line Number Adder puts a number in front of every line of a block of text, which is what you want when you need to refer to a specific line in a review, a paste or a screenshot. It numbers from one and keeps the original lines untouched, so the result can be pasted into a ticket or a chat message and read back line by line. Removing the numbers afterwards takes one pass with a text editor.",
    howTo: [
      { step: "Paste the text", detail: "Any block of text or code, one item per line." },
      { step: "Run it", detail: "Each line gets a number and a full stop placed in front of it, starting at one." },
      { step: "Copy the result", detail: "Paste it wherever people need to reference lines by number." },
      { step: "Strip the numbers when you are done", detail: "Removing the prefix is a single find-and-replace on the numbering pattern." },
    ],
    faq: [
      { q: "Does it start at one?", a: "Yes, and every line is numbered, including blank ones, so the numbering matches what you see." },
      { q: "Can I start at a different number?", a: "No. Numbering always starts at one. If you need an offset, add it yourself afterwards." },
      { q: "Is the numbering padded or aligned?", a: "Not padded. Each line gets its number followed by a full stop and a space, so columns shift once you pass nine lines." },
      { q: "Can it remove line numbers too?", a: "Not with this tool. It only adds them." },
      { q: "Does it change the content of the lines?", a: "No. Only a prefix is added; the rest of each line is left exactly as it was." },
    ],
    useCases: [
      "Numbering a code snippet so someone can point at a specific line.",
      "Preparing a log excerpt for a bug report.",
      "Making a long list easier to discuss line by line.",
      "Adding references to a pasted configuration before a review.",
    ],
    tips: [
      "Every line is numbered, blank ones included, so the numbers match the original.",
      "Strip the prefix with a find-and-replace when you need the clean text back.",
      "Columns shift after line nine because the numbers are not padded.",
    ],
  },
  "list-sorter": {
    intro:
      "List Sorter takes one item per line, drops blank lines, and prints two lists. A to Z uses JavaScript's default sort, which orders by UTF-16 code units. Uppercase letters come before lowercase letters, and an accented letter is not grouped with its base letter. Z to A uses localeCompare, so it is not a perfect reverse of the A to Z list.\n\nNumbers are text. 10 comes before 2. Duplicates are kept.",
    howTo: [
      { step: "Paste one item per line", detail: "Empty lines are dropped. A line that is only spaces is kept, because it is not an empty string." },
      { step: "Run it", detail: "You get an A to Z block and a Z to A block." },
      { step: "Do not assume the two blocks mirror each other", detail: "A to Z is code-unit order. Z to A is localeCompare. Mixed case and accents can land in different relative positions." },
    ],
    faq: [
      { q: "Why do capital letters come first in A to Z?", a: "That block uses the default sort. Uppercase code units come before lowercase ones. Make the case consistent first if you want dictionary order." },
      { q: "Is Z to A the reverse of A to Z?", a: "Not always. Z to A uses localeCompare, which can order accents and case differently from the default sort." },
      { q: "Does it sort numbers numerically?", a: "No. 10 comes before 2. Pad numbers to a fixed width if you need numeric order." },
      { q: "Does it remove duplicates?", a: "No. Duplicate Line Remover does that, and it keeps the first exact copy. Trim first if trailing spaces should not count as different lines." },
    ],
    useCases: [
      "Alphabetising a list of names or keywords before publishing it.",
      "Ordering a set of filenames or tags for a review.",
      "Finding the first and last entries in a long list quickly.",
      "Checking whether an item is missing from an unordered list.",
    ],
    tips: [
      "Lowercase the list first if mixed case gives a strange order.",
      "Pad numbers to a fixed width when you need numeric rather than text order.",
      "Remove duplicates before sorting if you want a clean unique list.",
    ],
  },
  "rot13-encoder": {
    intro:
      "The ROT13 Encoder shifts every letter thirteen places through the alphabet, which is the classic way to hide a spoiler, a puzzle answer or a punchline in plain sight. The trick is that thirteen is half of twenty-six, so the same operation both encodes and decodes: running the tool twice returns the original text. Only letters move; digits, punctuation and spacing are left alone.",
    howTo: [
      { step: "Paste the text", detail: "Type or paste anything. Letters are shifted; everything else passes through unchanged." },
      { step: "Run it", detail: "Each letter moves thirteen places, wrapping around at the end of the alphabet." },
      { step: "Share the result", detail: "The output is unreadable at a glance but trivially reversible, which is exactly what a spoiler needs." },
      { step: "Run it again to reveal", detail: "Because ROT13 is its own inverse, pasting the result back in restores the original text." },
    ],
    faq: [
      { q: "Is ROT13 encryption?", a: "No. It provides no security at all. Anyone can reverse it, which is the point when you are hiding a spoiler rather than protecting a secret." },
      { q: "Why does it work both ways?", a: "Because there are twenty-six letters and the shift is thirteen. Shifting by thirteen twice is a shift of twenty-six, which is a full turn back to the start." },
      { q: "What happens to numbers and punctuation?", a: "Nothing. Only the letters a to z and A to Z are shifted, and case is preserved." },
      { q: "Is it the same as a Caesar cipher?", a: "It is one specific case of it, with a shift of thirteen. The Caesar Cipher tool lets you use any shift." },
      { q: "Does it handle accented letters?", a: "No. Only the unaccented English alphabet is shifted; accented characters are passed through unchanged." },
    ],
    useCases: [
      "Hiding a spoiler or a puzzle answer in plain text.",
      "Obfuscating a punchline that someone might read by accident.",
      "Teaching how a simple substitution cipher works.",
      "Making a string unreadable at a glance without any real security.",
    ],
    tips: [
      "Run it twice to get your original text back.",
      "Never use it for anything that actually needs protecting.",
      "Use the Caesar Cipher tool if you want a shift other than thirteen.",
    ],
  },
  "scientific-notation": {
    intro:
      "The Scientific Notation Converter expresses a number in the form mantissa times ten to a power, and shows the plain decimal form alongside it. It is the tool for reading values that arrive as 1.23e+8 or 4.5E-6, and for producing that form when a field, a spreadsheet or a spec wants it. Both directions come out of a single input, so you can check one against the other.",
    howTo: [
      { step: "Enter a number", detail: "Either plain form such as 0.000045, or exponential form such as 4.5e-5." },
      { step: "Run it", detail: "The exponential form is shown with its mantissa and exponent, and the plain decimal form underneath." },
      { step: "Read the exponent", detail: "A positive exponent means a large number, a negative one a small number. The exponent is the number of places the decimal point moves." },
      { step: "Copy the form you need", detail: "Both are plain text, ready to paste." },
    ],
    faq: [
      { q: "What does e mean in a number?", a: "It means times ten to the power of. So 1.5e3 is 1.5 times ten cubed, which is 1500. It is a compact way to write very large or very small values." },
      { q: "Why does the mantissa have so many digits?", a: "Six figures are shown after the point, which is more precision than most sources provide. Round it to whatever your context needs." },
      { q: "Why does a long number lose digits?", a: "Because the value is held as a standard floating point number with limited precision. Very long integers will not survive the conversion exactly." },
      { q: "Is the e notation the same as engineering notation?", a: "No. Engineering notation forces the exponent to a multiple of three so it matches SI prefixes. This tool uses plain scientific notation." },
      { q: "Can I convert text that is not a number?", a: "No. Anything that does not parse as a number is reported as invalid." },
    ],
    useCases: [
      "Reading a value from a log, a config or a spec that uses e notation.",
      "Producing a compact form for a field that requires one.",
      "Checking the magnitude of a very small or very large figure.",
      "Converting measurements from an instrument into plain decimals.",
    ],
    tips: [
      "The exponent is simply how far the decimal point moves.",
      "Round the mantissa; six decimals is more precision than most sources justify.",
      "Very long integers lose precision; keep them as strings if exactness matters.",
    ],
  },
  "decimal-fraction": {
    intro:
      "The Decimal to Fraction converter turns a decimal into a fraction in its lowest terms, using the number of decimal places you typed as the starting denominator and then dividing out the common factor. It is the tool for turning 0.375 into three-eighths, or for checking a measurement against a fraction you are expected to use. Whole numbers are reported as themselves over one.",
    howTo: [
      { step: "Enter a decimal", detail: "Type a single decimal number, such as 0.375 or 2.5." },
      { step: "Run it", detail: "The equivalent fraction is shown in its lowest terms." },
      { step: "Check the precision", detail: "The denominator comes from the digits you typed, so 0.33 becomes thirty-three hundredths rather than a third." },
      { step: "Round first if you meant a simpler fraction", detail: "If the value is a rounded version of a common fraction, convert that fraction instead." },
    ],
    faq: [
      { q: "Why is 0.33 not one third?", a: "Because 0.33 is thirty-three hundredths, which is not the same as a third. The tool converts exactly what you typed, not the value you were rounding to." },
      { q: "Does it handle repeating decimals?", a: "No. A repeating decimal has to be typed to a finite number of places, so the result is the fraction for that finite value." },
      { q: "What about a value greater than one?", a: "It is converted to an improper fraction, so 2.5 becomes five halves. Converting to a mixed number is a separate step." },
      { q: "Are negative decimals handled?", a: "A negative decimal keeps its sign on the number you typed. The fraction after the ≈ sign is unsigned. -0.5 prints as -0.5 ≈ 1/2, not as -1/2. A whole number prints the sign on both sides, so -2 prints as -2 = -2/1." },
      { q: "Why is the result approximate?", a: "Because the conversion rounds to the precision you typed. More decimal places give a closer fraction, usually with a larger denominator." },
    ],
    useCases: [
      "Converting a measurement into the fraction a plan or a recipe expects.",
      "Checking a decimal against a known fraction.",
      "Turning a ratio into whole numbers for a mix or a scale.",
      "Simplifying a value for a report or a specification.",
    ],
    tips: [
      "Type the full precision you have; fewer digits give a cruder fraction.",
      "A repeating decimal needs to be entered to a finite number of places.",
      "Values above one come out as improper fractions.",
    ],
  },
  "factorial-calculator": {
    intro:
      "Factorial Calculator multiplies 1 × 2 × … × n with an arbitrary-precision integer and prints every digit. It accepts whole numbers from 1 through 170. Above 170 the page says the value is too large. That cap is a limit in the page. The integer math itself is not running out of digits at 170.\n\nZero is rejected, even though 0! is defined as 1 in mathematics. A decimal is not rejected as a decimal: parseInt keeps the whole part, so 2.9 is computed as 2!. Negatives and values that are not numbers are rejected.",
    howTo: [
      { step: "Enter a whole number from 1 to 170", detail: "Zero is rejected. A decimal is truncated to the digits before the point." },
      { step: "Run it", detail: "The product is printed in full, not in scientific notation." },
      { step: "Stop at 170", detail: "A larger input returns \"Too large (max 170)\" and no digits." },
    ],
    faq: [
      { q: "Why does 0 come back as an error?", a: "The page treats 0 as empty input and asks for a positive integer. It does not return 1, even though 0! is 1 by definition." },
      { q: "Why stop at 170?", a: "The page refuses anything larger. The product up to 170 is an exact integer. The cutoff is not the point where this integer math overflows." },
      { q: "What happens if I type 2.9?", a: "It is read as 2. The page does not tell you it dropped the fraction." },
      { q: "Can I get a rounded or scientific-notation result for a larger n?", a: "No. Above 170 there is no result, only the too-large message." },
    ],
    useCases: [
      "Working out the number of orderings for a set of items.",
      "Checking a combinations or permutations calculation.",
      "Computing an exact factorial for a maths exercise.",
      "Seeing how fast factorial growth becomes unmanageable.",
    ],
    tips: [
      "Do not type 0 and expect 1. This page rejects it.",
      "Results past about twenty are enormous; check you meant that input.",
      "Above 170 the page refuses the input. It does not switch to scientific notation.",
    ],
  },
  "video-compressor": {
    intro:
      "Video Compressor is for a clip that will not fit an email, a form, or an upload limit, when you would rather not send the original to someone else's server. It re-encodes to H.264 in an MP4, in this browser, with ffmpeg. No account is required, and the file is not uploaded.\n\nThree modes match three different constraints. Quality uses a CRF slider from 18 to 32. A lower number keeps more detail and a larger file. The control starts at 28. Bitrate pins the video to a megabit rate you choose, from 0.5 to 10. Target size starts from a megabyte budget and derives a bitrate from the clip's real duration, so wait until that duration is known. Audio is AAC at 128 kbps in each mode. Compression always spends some picture quality. Check the preview. The page does not promise a savings percentage before the encode finishes.\n\nThe first run in a browser downloads the ffmpeg engine from a CDN and later runs reuse it. A long video, or a phone with little free memory, can be slow or fail. Keep the tab open.",
    howTo: [
      { step: "Drop in your video", detail: "Select or drag an MP4, MOV, WebM or MKV file. The tool reads the duration from the video itself, which the target-size mode needs." },
      { step: "Pick a mode", detail: "Quality mode: drag the CRF slider (lower is better). Bitrate mode: choose a Mbps value. Target-size mode: enter the megabyte budget." },
      { step: "Compress", detail: "Click Compress. The progress bar tracks the real encode progress. Stay on the tab; the first run downloads the ffmpeg engine, which takes a few seconds." },
      { step: "Download", detail: "Compare the before/after sizes, preview the result inline, and download the MP4. Nothing was uploaded at any point." },
    ],
    faq: [
      { q: "Is there a file size limit?", a: "The practical limit is your device's memory, not a server quota. Videos up to about 500 MB work comfortably on a desktop; phones handle smaller files better. There is no artificial cap and nothing is uploaded." },
      { q: "Why is the first compression slow to start?", a: "The first video job in this browser downloads the ffmpeg engine from a CDN. Later runs reuse that download. The encode itself still takes time, because the whole clip is re-encoded." },
      { q: "Does compression lose quality?", a: "Yes. Quality mode lets you choose how hard to push, from CRF 18 to 32. Target-size mode spends whatever quality is required to approach the megabyte budget. Watch the preview before you replace the original." },
      { q: "Can I compress for a specific platform?", a: "Yes. Bitrate mode with 8 Mbps suits most HD uploads; target-size mode is for hard caps like email attachments or form uploads." },
      { q: "Does it work on mobile?", a: "It runs in mobile browsers, but large videos can exhaust phone memory. For files over roughly 100 MB, a desktop is strongly recommended." },
    ],
    useCases: [
      "Shrinking a phone video before emailing it or attaching it to a ticket.",
      "Meeting a platform's upload size cap without visible quality loss.",
      "Making a portfolio or client review copy that loads fast.",
      "Freeing storage on a camera roll before a trip.",
    ],
    tips: [
      "Start at the default CRF of 28 and move toward 18 only if the preview is too soft and you can accept a larger file.",
      "Target-size mode needs the real duration. Wait until the player has loaded it.",
      "A screen recording often tolerates a higher CRF than a detailed camera clip. The preview is the check, not a rule of thumb.",
    ],
  },
  "video-converter": {
    intro:
      "Video Converter changes the container when a player or an editor refuses the file you have. The choices are MP4, WebM, MOV, MKV, and AVI. The work runs in this browser with ffmpeg. The video is not uploaded, and no account is required.\n\nMP4 and MOV are re-encoded to H.264 with AAC audio. WebM is re-encoded to VP9 with Opus, at a 1 Mbps video target, and that mode is the slow one. MKV copies the video stream and the audio stream when it can, so that path does not recompress the picture. AVI copies the video and re-encodes the audio as MP3. Copying a stream can fail when the source codec does not belong in that container. Re-encoding spends some quality, and converting the same file twice spends it again. Start from the original.\n\nThe first run downloads the ffmpeg engine. A long or very large file can run out of memory, especially on a phone.",
    howTo: [
      { step: "Add your video", detail: "Drop in any common video file. The source format does not matter; ffmpeg reads almost everything." },
      { step: "Choose the target", detail: "Pick MP4, WebM, MOV, MKV or AVI. H.264 targets re-encode; MKV and AVI copy the video stream when possible." },
      { step: "Convert", detail: "Click convert and watch the progress. WebM (VP9) is the slowest mode; everything else is quick." },
      { step: "Download", detail: "The converted file is offered for download immediately, with the original size shown for comparison." },
    ],
    faq: [
      { q: "Which format should I choose?", a: "MP4 for sharing and phones, WebM for websites, MOV if an Apple tool asks for it, MKV when you want to copy the picture instead of re-encoding it, and AVI only for a legacy tool. MKV copies the video stream and the audio stream ffmpeg selects. The command does not map every stream, so it does not keep every extra audio track or every subtitle." },
      { q: "Does converting lose quality?", a: "MP4, MOV, and WebM are re-encoded, so yes, some. MKV copies the video stream when the copy succeeds, which does not recompress that picture. AVI copies the video and re-encodes the audio. Convert from the original if you need another pass." },
      { q: "Can it convert 4K video?", a: "Technically yes, but browser memory is the limit. 1080p is comfortable on desktop; 4K may fail on phones or low-memory machines." },
      { q: "Is my video uploaded anywhere?", a: "No. The entire pipeline runs in your browser. The only network traffic is the ffmpeg engine download on first use." },
    ],
    useCases: [
      "Turning camera-produced MOV into universally playable MP4.",
      "Preparing WebM versions of a video for a website.",
      "Changing the container to MKV without recompressing the picture.",
      "Fixing files an editor or platform refuses to import.",
    ],
    tips: [
      "If MP4 output will not play somewhere, try WebM as a fallback for web players.",
      "Converting the same file twice degrades quality; convert from the original each time.",
    ],
  },
  "video-merger": {
    intro:
      "Video Merger joins two or more clips into one MP4, in the order you set with the up and down arrows. A file is added only when the browser reports it as video, and the list stops at ten. The button stays disabled until there are two clips. With two or three, it reads Merge 2 videos or Merge 3 videos. With four files it reads Merge the first 3 of 4, and with more files the 3 stays while the second number is how many are in the list. The drop zone says a run merges the first 3.\n\nThe join is one re-encode: H.264 video with the veryfast preset, and AAC audio. The download is named merged.mp4. The page does not play that file back. Clips do not need the same frame size: each clip is scaled to fit the largest width and height among the clips, padded with black bars, and given square pixels and a common frame rate before they are joined. A clip with no audio track gets silence for its length. A silent clip, or a missing audio track, no longer fails the run. There is no crossfade. If the encode fails or produces an empty file, the page shows an error instead of a download. If the ffmpeg engine itself cannot be downloaded, the page says the engine failed to load.\n\nThe clips stay on this device. They are not sent to a Toolbox Hub server. No account is required. The first run downloads the ffmpeg engine from the unpkg CDN, and later runs in the same tab reuse it. Keep the tab open while the encode runs.",
    howTo: [
      { step: "Add clips in order", detail: "Select video files. They appear in a numbered list, up to ten. Use the arrows to reorder before merging. A file the browser does not call video is left off the list." },
      { step: "Check the batch and the tracks", detail: "Two or three clips run as selected. Four or more run as the first three. Each clip needs a readable video stream. Different frame sizes and clips with no audio are handled automatically." },
      { step: "Merge", detail: "The button names the count it will actually encode. The pass is H.264, veryfast, with AAC audio. Keep the tab open." },
      { step: "Download merged.mp4", detail: "The page shows the file size and a download. It does not preview the joined file." },
    ],
    faq: [
      { q: "Are the clips uploaded?", a: "No. ffmpeg runs in this browser. The first run downloads the ffmpeg engine from the unpkg CDN. Later runs in the same tab reuse it. The clips are not sent to a Toolbox Hub server." },
      { q: "Why did my merge fail?", a: "Every clip needs a readable video stream. Different frame sizes, frame rates, and silent clips are handled automatically. If the message says the video engine could not load, the download of ffmpeg from the CDN failed; check the connection or anything that blocks downloads and try again. Otherwise the message starts with \"Merge failed:\" and includes the encoder error." },
      { q: "Is there a limit on how many clips?", a: "The list accepts up to ten. The run uses the first three. Four files make the button read Merge the first 3 of 4. Ten is also a practical limit for memory and encoding time. One clip cannot be merged: the button stays disabled until there are two." },
      { q: "How long does it take?", a: "Roughly as long as the kept clips take to re-encode, plus the setup. The page does not show a preview when it finishes. It offers merged.mp4." },
      { q: "Does merging lose quality?", a: "Yes, some. The clips are re-encoded once to H.264 with the veryfast preset, and the audio is AAC. It is one generation of loss, not a lossless join. There is no quality slider. Keep the source clips if you may need to cut again." },
      { q: "Can it add a transition or join a silent clip?", a: "There is no crossfade and no title card. A silent clip can be joined: a clip with no audio track gets silence for its length. Clips with different frame sizes are scaled and padded to match." },
    ],
    useCases: [
      "Joining an intro and a talk that share a frame size and both have audio.",
      "Stitching two or three takes from the same camera into one MP4.",
      "Putting several short clips in order with the arrows before one encode.",
    ],
    tips: [
      "Put the clips in play order with the arrows before you merge. The run keeps the first three.",
      "Give every clip an audio track and the same frame size. The filter does not fix either gap.",
    ],
  },

  "video-speed-changer": {
    intro:
      "Video Speed Changer retimes a clip from 0.25× to 4× and downloads an MP4. Use 2× or 4× when a lecture or a screen recording is longer than you want to watch, and 0.5× or 0.75× when you want to look at a motion that is already in the file. The presets are 0.25, 0.5, 0.75, 1.5, 2, 3, and 4. The page shows the new duration before you run it.\n\nVideo frames are retimed. Audio, if you keep it, is stretched in steps so the pitch stays put rather than rising with the speed. You can drop the audio instead. Slow motion here only repeats or stretches frames that were recorded. It does not invent the in-between frames of footage shot at a high frame rate, so an extreme speed can look stepped. The encode runs in this browser. The file is not uploaded, and no account is required.",
    howTo: [
      { step: "Add a video", detail: "Drop in a clip. The tool reads its duration so it can show the new runtime before you commit." },
      { step: "Pick a speed", detail: "Choose from 0.25x to 4x presets. The new duration updates instantly." },
      { step: "Choose audio", detail: "Keep audio with pitch preserved, or drop it for a silent result." },
      { step: "Apply and download", detail: "The retimed MP4 is encoded locally and offered for download." },
    ],
    faq: [
      { q: "Does the audio pitch change?", a: "Not when you keep the audio. Time is stretched without shifting pitch. Dropping the audio removes the track entirely." },
      { q: "What speeds are available?", a: "Presets run from 0.25× to 4×. Speeds far from 1× can look stepped, because frames are retimed rather than newly drawn." },
      { q: "Can it create slow motion from ordinary footage?", a: "It can only stretch frames that are already in the file. Footage that was not shot at a high frame rate will not gain new in-between frames." },
      { q: "How long does processing take?", a: "About the video's duration at encoding speed. A one-minute clip typically takes under a minute on desktop." },
    ],
    useCases: [
      "Condensing a lecture or meeting recording to skim key points.",
      "Slow-motion analysis of a technique or a play.",
      "Making a short clip fit a time limit on social platforms.",
    ],
    tips: [
      "Speeds above 2x read better without audio for talking-head footage.",
      "The tool reports the new duration before you run it, so you can hit a target length exactly.",
    ],
  },
  "video-transformer": {
    intro:
      "Flip, Rotate and Reverse Video fixes orientation, or plays a clip backwards, in one encode. Horizontal and vertical flips mirror the picture. Each rotate click adds 90 degrees, so 90 and 270 swap width and height and 180 keeps the frame size. Reverse plays the pictures backwards and reverses the audio with them, so speech runs backwards in sync.\n\nStack the transforms you need and export once. A second encode is not applied on top of the first inside this run, so you do not pay the quality cost twice for combining a flip and a rotate. The result is still one H.264 MP4, so there is a single re-encode. The file stays on this device. No account is required. The first run downloads the ffmpeg engine.",
    howTo: [
      { step: "Add a video", detail: "Drop in a clip and preview it in the player." },
      { step: "Stack transforms", detail: "Toggle flip H, flip V, rotate (each click adds 90 degrees) and reverse. Combine as many as you need." },
      { step: "Apply and export", detail: "One encode applies the whole chain. Watch the progress bar." },
      { step: "Download", detail: "Preview and download the transformed MP4." },
    ],
    faq: [
      { q: "Can I combine several transforms?", a: "Yes. Flip plus rotate plus reverse all apply in one pass, with a single encode." },
      { q: "Does reverse work with audio?", a: "Yes, the audio track is reversed too, so speech and effects play backwards in sync." },
      { q: "Why does rotate change the dimensions?", a: "A 90 or 270-degree rotation swaps width and height; that is expected. 180 keeps the frame size." },
      { q: "Is quality lost?", a: "Once. The whole chain is encoded to H.264 in a single pass. Combining flip, rotate, and reverse does not encode the file three times." },
    ],
    useCases: [
      "Fixing portrait or upside-down footage before posting.",
      "Creating a mirror effect for choreography and transitions.",
      "Producing reverse-motion clips for comedy or drama.",
    ],
    tips: [
      "Fix orientation first when combining transforms; the chain handles it in one encode either way.",
      "Reverse needs audio re-encoded, so it takes slightly longer than visual-only transforms.",
    ],
  },
  "video-trimmer": {
    intro:
      "Video Trimmer keeps the part of one clip between a start time and an end time, and downloads that span as an MP4. The sliders move in steps of a tenth of a second. The clock is minutes and seconds to one decimal, and the minute count is not wrapped into hours, so 90 seconds reads 1:30.0. A file whose duration is 12.4 seconds opens selected from 0:00.0 to 0:12.4, and the length line reads Clip length: 12.4s. Move the start to 0:02.0 and the end to 0:07.5 and the length line reads Clip length: 5.5s. The sliders will not leave a gap shorter than 0.1s, and Trim does not run on a shorter gap.\n\nThe trim copies the audio and video streams instead of re-encoding them. The page labels that stream copy mode, and it is why the cut is quick and does not add another generation of compression. A stream copy can only start on a keyframe, so the cut can land a fraction of a second, sometimes longer, away from the slider. If a player stutters on the result, re-encode that file once with Video Converter. The download name starts with trimmed- and ends with .mp4, and the page previews that file with its own clock.\n\nOne video at a time. The file stays on this device. No account is required. The first run downloads the ffmpeg engine from the unpkg CDN, and later runs in the same tab reuse it. The output container is MP4 even when the source was another container. If the copy cannot be written, the alert starts with \"Trim failed:\" and there is no partial download.",
    howTo: [
      { step: "Add one video", detail: "Drop in a clip. Its duration is read from the player, and both sliders start at the full range. One file at a time." },
      { step: "Set start and end", detail: "The sliders step by 0.1s. The clock shows minutes and seconds to one decimal. The length line updates as you drag, and the gap cannot be shorter than 0.1s." },
      { step: "Trim", detail: "Stream copy keeps the source frames. The cut can start on a nearby keyframe rather than the exact slider time." },
      { step: "Download", detail: "The file name starts with trimmed- and ends with .mp4. Preview it on the page, then download. No watermark, no upload." },
    ],
    faq: [
      { q: "How short can the trimmed clip be?", a: "A tenth of a second. The sliders step by 0.1s and will not form a shorter gap. A shorter span does not run. The download is an MP4, and the streams are copied rather than re-encoded." },
      { q: "Why is trimming so fast?", a: "The streams are copied. The picture is not re-encoded. Only the container around the kept span is rewritten. The page calls this stream copy mode." },
      { q: "The cut point is off the time I set. Why?", a: "A stream copy can only begin on a keyframe. A 0:02.0 slider can therefore keep a few extra frames from before that mark. Trim a little wide, or run the result through Video Converter when the cut has to land on a specific frame." },
      { q: "Does it work with any format?", a: "The input can be anything the player and ffmpeg can read, such as MP4, MOV, MKV, or WebM. The output container is always MP4, and the streams are copied into it. If that copy cannot be written, the alert starts with \"Trim failed:\"." },
      { q: "Is my video uploaded?", a: "No. The whole process runs locally in your browser. The first run downloads the ffmpeg engine from the unpkg CDN. The video is not sent to a Toolbox Hub server." },
      { q: "Can it crop, change speed, or save the audio alone?", a: "No. This page only keeps a start and an end. Resize, crop, speed, and audio extract are separate tools. One video at a time." },
    ],
    useCases: [
      "Dropping the silence at the head of a recording by moving the start slider in 0.1s steps.",
      "Lifting a 5.5s span, for example 0:02.0 to 0:07.5, out of a longer file.",
      "Keeping the original frames when a re-encode would cost quality.",
    ],
    tips: [
      "If the trimmed file stutters in one player, re-encode it once with the Video Converter.",
      "Cut a little wide. The copy starts on a keyframe, and you can trim again.",
    ],
  },

  "video-resizer": {
    intro:
      "Resize Video changes the frame size and downloads an MP4. Use it when a 1080p clip should be 720p before you send it, or when you need a specific width and height. Presets are 1080p, 720p, 480p, and 360p. You can type a custom size. Keep aspect ratio is on by default, so the picture is scaled to fit instead of stretched. A portrait clip uses a portrait frame for those presets.\n\nA larger frame does not add detail. When the output is bigger than the original, the page says the upscale will not add real detail. The H.264 encoder needs even width and height, so the output line can differ by a pixel from what you typed. A very long side is capped so the tab is less likely to run out of memory. Encoding uses ffmpeg in this tab. Nothing is uploaded, and no account is required. A long video, or a phone with little free memory, can be slow or fail. The first run downloads the ffmpeg engine, and later runs reuse it.",
    howTo: [
      { step: "Add a video", detail: "Choose a file. It stays on this device. The page reads the source width and height from the preview." },
      { step: "Pick a size", detail: "Use 1080p, 720p, 480p, or 360p, or type a width and height. Keep aspect ratio locks the other side to the original shape." },
      { step: "Check the output line", detail: "The output line is the even size that will be encoded. If it is larger than the source, the note says upscaling will not add real detail." },
      { step: "Resize and download", detail: "The MP4 is encoded locally. Keep the tab open. Download it when the preview of the result appears." },
    ],
    faq: [
      { q: "Will a bigger preset make a soft video look sharp?", a: "No. Upscaling only stretches the frames you already have. It does not recover detail. The page warns you when the output is larger than the source." },
      { q: "Is the file uploaded?", a: "No. ffmpeg runs in your browser. The only download is the ffmpeg engine itself, the first time you use a video tool in this browser." },
      { q: "Why is the size slightly different from what I typed?", a: "The H.264 encoder needs even width and height. The output line shows the size that will actually be written." },
      { q: "Can a phone resize a long video?", a: "Sometimes. Large or long videos can be slow or run out of memory, especially on a phone. A short clip on a desktop is the comfortable case." },
    ],
    useCases: [
      "Making a 1080p clip into 720p before sending it.",
      "Fitting a landscape video into a smaller 16:9 frame.",
      "Checking a custom width and height without installing an editor.",
    ],
    tips: [
      "Leave keep aspect ratio on unless you mean to stretch the picture.",
      "If you need a smaller file as well as a smaller frame, compress the result afterwards.",
    ],
  },
  "video-cropper": {
    intro:
      "Crop Video keeps one rectangle for the whole duration and downloads that region as an MP4. Use 9:16 or 4:5 when a landscape clip needs a vertical frame, 1:1 for a square, or 16:9 to drop empty bars. Freeform is any shape. Custom takes a ratio you type. Drag the box, drag a handle, or type x, y, width, and height. The highlighted rectangle is the crop, in pixels, so the file matches the preview.\n\nThe preview player is muted so you can line the frame up. The exported MP4 keeps the soundtrack when the file has one. Width and height are even because the encoder uses 4:2:0. The whole duration is cropped, not a single frame. Nothing is uploaded, and no account is required. A long video can be slow, and a phone may run out of memory. The first run downloads the ffmpeg engine.",
    howTo: [
      { step: "Add a video", detail: "Choose a file. A crop box appears on the preview once the dimensions are known." },
      { step: "Set the region", detail: "Drag the box, drag a handle, or type X, Y, width, and height. Free is any shape. 16:9, 9:16, 1:1, and 4:5 lock the shape. Custom takes a ratio of your own." },
      { step: "Read the pixel line", detail: "The line under the preview is the exact rectangle the encoder will keep. The box on the picture uses those same pixels." },
      { step: "Crop and download", detail: "Encoding runs locally. The result preview shows the cropped MP4, and you can download it." },
    ],
    faq: [
      { q: "Does the file match the box I see?", a: "Yes. The box and the encoder use the same pixel rectangle. Width and height are even because the encoder uses 4:2:0." },
      { q: "Is the video uploaded?", a: "No. The crop runs in your browser. The preview is muted; the download still includes the audio track when there is one." },
      { q: "What if the clip is long?", a: "The whole duration is cropped, not just one frame. A long video can take a while, and a phone can run out of memory. Keep the tab open until the result appears." },
      { q: "Can I crop to a vertical frame?", a: "Yes. 9:16 and 4:5 are built in, and Custom takes any ratio. Free lets you drag any rectangle." },
    ],
    useCases: [
      "Cutting a landscape clip down to a 9:16 frame.",
      "Keeping a square region for a thumbnail-style loop.",
      "Removing empty space at the edge of a screen recording.",
    ],
    tips: [
      "Scrub the preview to a frame where the subject is in the box before you export.",
      "If the box jumps by a pixel, that is the even-size snap. The readout is what you will download.",
    ],
  },
  "video-to-gif": {
    intro:
      "Video to GIF turns a short span of a video into an animated GIF you can drop into a README, a chat, or a slide that will not play MP4. You set the start, the length, the frame rate, and the width. The default is 15 frames per second and 480 pixels wide. Length is capped at 30 seconds, because a GIF stores a palette frame for every tick and the file grows quickly.\n\nThe encode is two passes in this browser. The first builds a palette from the colors in your clip. The second draws the GIF with that palette, which keeps the colors closer to the source than a single fixed web palette would. It is still a GIF: fast motion and a wide frame make a large file, and the result has no audio. The input has to be a video the page can read, not an existing GIF. Nothing is uploaded, and no account is required. The first run downloads the ffmpeg engine.",
    howTo: [
      { step: "Add a video", detail: "Drop in a clip. Duration is read for validation." },
      { step: "Set the segment", detail: "Choose the start time and length in seconds, the frame rate and the output width." },
      { step: "Convert", detail: "Two ffmpeg passes run: palette generation, then GIF rendering. Progress is shown." },
      { step: "Download", detail: "Preview the GIF inline and download it. The original video never left your device." },
    ],
    faq: [
      { q: "Why is my GIF so large?", a: "GIF stores every frame uncompressed-ish. Lower the width, drop the frame rate to 12, and shorten the clip. Under 30 seconds is strongly recommended." },
      { q: "Why are there two passes?", a: "The first pass builds a 256-color palette from this clip. The second draws the GIF with that palette, so the colors come from the footage rather than from one fixed web palette." },
      { q: "Can I make a GIF from a GIF?", a: "No, the input must be a video file. Use a video source." },
      { q: "Is there a length limit?", a: "30 seconds per clip, enforced to keep output sizes and memory use sane." },
    ],
    useCases: [
      "Turning a reaction or a fail into a shareable GIF.",
      "Making a looping demo of a UI interaction.",
      "Creating a lightweight animated preview for a README.",
    ],
    tips: [
      "480 px wide at 15 fps is the default sweet spot; halve the width to roughly halve the file.",
      "Avoid fast camera pans in source clips; they inflate GIF size the most.",
    ],
  },
  "video-to-audio": {
    intro:
      "Video to Audio saves the soundtrack of a file you already have. The formats are MP3, AAC/M4A, WAV, OGG, Opus, and FLAC. Use MP3 or M4A when you need a small file another device will play, WAV or FLAC when the next step is an editor and you do not want another lossy pass, and Opus when size matters more than old-player support. A start time and a length are optional, so you can keep thirty seconds instead of the whole track.\n\nIf the file has no audio track, the extract fails instead of writing a silent file. Decoding the source is not where the loss happens. Re-encoding to a lossy format is. The video stays on this device. No account is required. The first run downloads the ffmpeg engine.",
    howTo: [
      { step: "Add a video", detail: "Drop in any video file. Its duration is read for the trim fields." },
      { step: "Pick format and quality", detail: "Choose the output format; set bitrate for lossy formats. WAV and FLAC are lossless." },
      { step: "Trim if needed", detail: "Set a start time and length to extract just a segment, or leave both at zero for the full track." },
      { step: "Extract and download", detail: "Encoding runs locally with a progress bar, then the audio file downloads." },
    ],
    faq: [
      { q: "Which format should I choose?", a: "MP3 for compatibility, M4A for efficiency at the same quality, WAV or FLAC when you need lossless for editing, Opus for the best quality per byte." },
      { q: "Does extraction lose quality?", a: "Decoding the source audio is lossless; re-encoding to a lossy format loses a little. FLAC and WAV keep everything the source had." },
      { q: "Can I extract from a video with no audio?", a: "If the file truly has no audio track, the extract fails with a clear error rather than producing a silent file." },
      { q: "Is the video uploaded?", a: "No. Reading, decoding and encoding all happen in your browser." },
    ],
    useCases: [
      "Saving a song or soundtrack from a video clip.",
      "Lifting narration out of a screen recording.",
      "Making a 30-second ringtone from a longer video.",
    ],
    tips: [
      "For ringtones, set start and length to hit the platform's duration cap exactly.",
      "Extract to WAV first if you plan to edit; encode to MP3 only at the end.",
    ],
  },
  "video-frame-capture": {
    intro:
      "Video Frame Capture saves one JPG or PNG, or an even-spread zip. The batch field accepts 1 to 30. A run exports up to 8 evenly spaced frames. Asking for more still exports the first 8. Scrub to one moment for a cover image. Use the even spread when you want a contact sheet and do not already know the timestamp.\n\nFrames come from the decoded picture at the video's own resolution. A 1080p file gives a 1080p still. The even spread is not a scene detector: the frames land on the clock, not on the cuts. This page does not look for a hard cut between shots, and it does not read timestamps from a subtitle file. The video is read by the player in this tab. It is not uploaded, and no account is required. This page does not download the ffmpeg engine.",
    howTo: [
      { step: "Add a video", detail: "Drop in a clip. The player and timeline slider appear." },
      { step: "Capture a single frame", detail: "Drag the timestamp slider, choose JPG or PNG, and capture. The frame appears in the grid below." },
      { step: "Or batch capture", detail: "The field accepts 1 to 30. A run exports up to 8 evenly spaced frames, and asking for more still exports the first 8." },
      { step: "Download", detail: "Save frames individually or download everything as a ZIP." },
    ],
    faq: [
      { q: "What resolution are the frames?", a: "The video's native resolution. A 1080p video yields 1080p frames; the canvas captures the decoded frame at full size." },
      { q: "Why do batch frames land slightly off my expectation?", a: "They are placed at even intervals of the duration, which is ideal for coverage but not for specific moments. Use single-frame mode for precision." },
      { q: "Is there a batch limit?", a: "The field max is 30. A run exports up to 8 evenly spaced frames. Asking for 30 still exports the first 8." },
      { q: "Can I capture from any video format?", a: "Any format your browser can play: MP4, WebM, MOV and more. If the player shows it, the capture works." },
      { q: "Is the video uploaded?", a: "No. The video element reads the local file directly; frames are drawn on a canvas in your browser." },
    ],
    useCases: [
      "Pulling a clean cover frame for a video post.",
      "Building a contact sheet to review a long take.",
      "Grabbing a reference frame for design or animation work.",
    ],
    tips: [
      "Scrub with the slider while paused for frame-accurate placement.",
      "PNG keeps the most detail; JPG is smaller and fine for covers.",
    ],
  },
  "audio-converter": {
    intro:
      "The Audio Converter changes one audio file between WAV, MP3, M4A, and OGG in this browser. It opens on MP3 at 44.1 kHz and 192 kbps. The browser decodes the file. If you pick another sample rate, the page resamples with OfflineAudioContext before it encodes. The rates are 44.1 kHz, 48 kHz, 22.05 kHz, and 16 kHz.\n\nWAV is 16-bit PCM written in the page, with no extra script. The first MP3 conversion downloads the lamejs script from https://unpkg.com/lamejs@1.2.1/lame.min.js and runs that JavaScript encoder in the page. The bitrate menu appears only for MP3, and the choices are 96, 128, 192, 256, and 320 kbps. M4A asks the browser MediaRecorder for audio/mp4. OGG asks for audio/ogg with Opus. Those two have no bitrate control. If this browser cannot record that type, the alert reads \"Conversion failed: Browser does not support this format. Use WAV or MP3.\"\n\nThe audio file is not uploaded. One file at a time, and the source has to be something this browser can decode. The result plays on the page, the new size is shown beside the original, and the download keeps the original name with the new extension. A WAV made from an MP3 does not restore detail the MP3 already dropped. MP3 to MP3 decodes and encodes again. The page does not trim, fade, or offer a channel mixer. A mono file stays mono. A stereo file stays stereo.",
    howTo: [
      { step: "Add one audio file", detail: "Drop in a file this browser can decode, such as MP3, WAV, OGG, M4A, or FLAC. One file at a time." },
      { step: "Pick the output", detail: "The page opens on MP3, 44.1 kHz, and 192 kbps. WAV, MP3, M4A, and OGG are the targets. The bitrate menu is only shown for MP3." },
      { step: "Convert", detail: "Decoding and encoding run in this browser. MP3 uses the lamejs script from unpkg. WAV is written in the page. M4A and OGG use MediaRecorder." },
      { step: "Play and download", detail: "The result has an audio player and a size. The download keeps the original file name and changes the extension." },
    ],
    faq: [
      { q: "Which formats can I convert from?", a: "Anything your browser can decode, which in practice means MP3, WAV, OGG, M4A/AAC, FLAC, and Opus. If decoding fails, the alert starts with \"Conversion failed:\"." },
      { q: "Is MP3 encoding really local?", a: "The audio file stays in this browser. The first MP3 conversion downloads the lamejs script from the unpkg CDN, at https://unpkg.com/lamejs@1.2.1/lame.min.js, and runs that JavaScript encoder in the page. WAV is encoded in the page without that download. The bitrate choices are 96, 128, 192, 256, and 320 kbps, and the page opens at 192." },
      { q: "Why is M4A or OGG sometimes unavailable?", a: "Those formats depend on MediaRecorder. M4A requests audio/mp4, and OGG requests audio/ogg with Opus. There is no bitrate control for either. If the browser refuses, the alert says \"Conversion failed: Browser does not support this format. Use WAV or MP3.\" WAV and MP3 do not use MediaRecorder." },
      { q: "Does sample rate conversion lose quality?", a: "Converting to a lower rate discards data by definition. Converting upward does not add detail. The choices are 44.1, 48, 22.05, and 16 kHz. If the file is already at the rate you pick, it is not resampled." },
      { q: "Will WAV make a compressed file lossless?", a: "No. WAV here is 16-bit PCM of whatever the browser decoded. An MP3 turned into WAV is a larger copy of that decoded audio, not the detail the MP3 encoder removed. MP3 to MP3 is another lossy pass." },
      { q: "Can it trim or mix channels?", a: "No. This page converts the whole decoded file. It does not trim, fade, or downmix. Mono stays mono and stereo stays stereo. Use Audio Trimmer when you need a shorter span." },
    ],
    useCases: [
      "Turning a WAV master into an MP3 at 192 kbps, or at 320 kbps when you want the highest MP3 setting on this page.",
      "Making a 16 kHz file for a voice note from a 44.1 kHz recording.",
      "Saving a browser-decoded file as 16-bit WAV before another edit.",
    ],
    tips: [
      "Convert to WAV when you will edit further, and to MP3 last. A second MP3 pass loses more.",
      "If M4A or OGG fails in this browser, use WAV or MP3. Those two do not depend on MediaRecorder.",
    ],
  },

  "audio-trimmer": {
    intro:
      "The Audio Trimmer cuts any audio file down to the segment you need, in your browser, with a waveform so you can see what you are cutting. Drag the start and end markers, preview the selection, and export as MP3 or lossless WAV.\n\nEditing happens on the decoded audio buffer, so cuts are sample-accurate rather than snapped to keyframes like video trims. Decoding uses the Web Audio API. MP3 export downloads the lamejs script from the unpkg CDN on first use. The audio file is not uploaded.\n\nIt is the fastest way to make a ringtone, strip silence from a recording, or pull one section out of a long file for an edit.",
    howTo: [
      { step: "Add an audio file", detail: "Drop in a track; the waveform renders as soon as it decodes." },
      { step: "Set the cut", detail: "Drag start and end on the timeline sliders; the selected length updates live." },
      { step: "Preview", detail: "Play the selection to check the boundaries before exporting." },
      { step: "Export", detail: "Choose MP3 or WAV and download the trimmed file." },
    ],
    faq: [
      { q: "How accurate are the cuts?", a: "Sample-accurate. The trim operates on decoded PCM, so the boundaries land exactly where you drop them, unlike keyframe-snapped video cuts." },
      { q: "Does trimming re-encode?", a: "The selection is re-encoded on export: MP3 at 192 kbps, or WAV if you need lossless. Quality loss is minimal." },
      { q: "Can I fade in or out?", a: "Not in this tool. Export the trim and apply fades in your editor, or keep the cut tight." },
      { q: "Is the audio uploaded?", a: "No. The file stays in this browser. Decoding and the trim run here. MP3 export downloads the lamejs script from the unpkg CDN the first time you use it." },
    ],
    useCases: [
      "Cutting a 30-second ringtone from a full track.",
      "Trimming dead air from the start of a voice memo.",
      "Isolating one section of a long recording for an edit.",
    ],
    tips: [
      "Zoom your ears, not your eyes: preview the selection before exporting.",
      "Export WAV if the trim feeds into another edit; MP3 for final delivery.",
    ],
  },
  "pilko-frame-studio": {
    intro:
      "Video Frame Studio is the stills page for a cut you want to review, not a one-off screenshot. It can grab a frame by hand, sample a frame at each scene change, lay the stills out as a contact sheet, stamp a timecode, or capture the timestamps listed in an SRT file. Scene detection looks for a hard change from one frame to the next, so it fits edited footage with cuts better than a slow dissolve.\n\nDecoding uses the browser's own video element and a canvas. Toolbox Hub does not receive the file, and no account is required. Stills come out at the video's resolution, up to what this device can decode, and you can save them one by one or as a zip. The studio is the open-source Pilko Frame Capture Studio, MIT licensed, embedded on this page. It may contact its own services. It is a larger app than Video Frame Capture, so the first open takes longer.",
    howTo: [
      { step: "Drop in a video", detail: "Any format your browser can play. The studio loads it locally and shows the duration." },
      { step: "Choose a capture mode", detail: "Manual: scrub and grab. Auto: scene detection samples every cut. Contact sheet: grid layout. SRT: capture at subtitle timestamps." },
      { step: "Adjust output", detail: "Set the image format, watermark options and grid density before capturing." },
      { step: "Download", detail: "Save frames individually or as a ZIP archive." },
    ],
    faq: [
      { q: "What is scene detection?", a: "The studio analyses frame-to-frame differences and captures a still at each significant change, so a multi-scene clip yields one image per scene automatically." },
      { q: "What is the SRT mode for?", a: "It reads timestamps from a subtitle file and captures a frame at each one. Useful for building a visual index of a video that already has subtitles." },
      { q: "Is the video uploaded?", a: "Toolbox Hub does not receive the file. Decoding uses the browser's video element and a canvas. The studio is an embedded third-party application and may contact its own services." },
      { q: "What resolution are the frames?", a: "The video's native resolution, up to what your device can decode. A 1080p video gives 1080p frames." },
    ],
    useCases: [
      "Building a contact sheet to review a long video quickly.",
      "Capturing one frame per scene for a storyboard or edit list.",
      "Indexing a subtitled video visually via SRT timestamps.",
    ],
    tips: [
      "Scene detection works best on edited content with hard cuts.",
      "Use the watermark option when sharing frames for review.",
    ],
  },
  "viral-video-studio": {
    intro:
      "Short Video Script Workshop helps you draft a short script before you film. You pick a track, type a topic and the points you want to cover, and the page fills a hook, a shot list, and caption lines from built-in templates. The same inputs produce the same draft. Treat that draft as a skeleton and rewrite it. The page does not call a language model. Toolbox Hub does not receive what you type, and no account is required.\n\nThe 9:16 frame cycles the storyboard lines so you can read the pacing. It is not a rendered video, and export is a cover image or the text, not an MP4. The workshop on this page is in English. It is the open-source Viral Video Studio, MIT licensed, embedded here. It may contact its own services.",
    howTo: [
      { step: "Pick your track", detail: "Choose a content category that matches your video topic." },
      { step: "Fill the brief", detail: "Enter the topic and key points. Templates generate hooks, storyboard and copy." },
      { step: "Preview vertically", detail: "The 9:16 frame cycles the storyboard lines so you can read the pacing. It is not a rendered video." },
      { step: "Export", detail: "Copy the script or export the cover image for your post." },
    ],
    faq: [
      { q: "Does it use AI?", a: "No. It is entirely template-based, which is why the draft is instant. Treat the output as a structured draft, not finished copy." },
      { q: "Does the phone preview export a video file?", a: "No. It cycles the storyboard lines inside a 9:16 frame so you can read the pacing. Export gives a cover image or a storyboard card, not a rendered video." },
      { q: "Is my input uploaded?", a: "Toolbox Hub does not receive what you type. The workshop is an embedded third-party application and may contact its own services." },
      { q: "Can I use the output commercially?", a: "Yes. The output is yours; the tool adds no watermark and claims no rights." },
    ],
    useCases: [
      "Breaking a blank page when planning a short video.",
      "Structuring a hook-storyboard-caption skeleton fast.",
      "Exporting a vertical cover image for a post.",
    ],
    tips: [
      "The template only supplies a structure. Replace the sample lines with the specific example you actually mean to say.",
      "Run it once per track and compare which skeleton fits your topic.",
    ],
  },
  "teleprompter": {
    intro:
      "The teleprompter scrolls a script while you record somewhere else. It is not a video editor, and it does not record. Paste the words, or import a .txt, .srt, or .vtt file. A .txt file is kept as written, including blank lines. A .srt or .vtt file drops the WEBVTT header, any line that is only digits, and any line that contains the timing arrow. A cue written as a number, a timing line, and Hello there., then a second cue Second line., becomes those two narration lines with one blank line between them. A line that is only a number is removed even if you meant to say that number.\n\nPlay scrolls at a constant speed. The speed control starts at 40 and runs from 5 to 300. That number is pixels per second, and the label shows the number alone. The up and down arrows change it by 10 when focus is not in the script box or on a slider. Font size starts at 32 and runs from 16 to 72. Line height starts at 1.8 and runs from 1.2 to 3.0 in steps of 0.1. A guide line sits one third of the way down the panel, not at the vertical center. The scroll stops on its own at the bottom. Blank space after the last line lets that line reach the guide.\n\nSpace plays or pauses. R jumps back to the top and pauses. Those keys do nothing while you are typing or while a slider has focus. Mirror flips the whole block horizontally for a beam-splitter rig. Fullscreen fills the display. The script is stored in this browser, one script only. If a saved script exists, reopening the page starts on the prompter. Edit script returns to the box, and Clear on that screen deletes the saved copy. The text is not uploaded, and no account is required. The scroll does not use the microphone, and it does not highlight the word you are saying. After the page has loaded, scrolling works without another network request.",
    howTo: [
      { step: "Add your script", detail: "Paste text, or import a .txt, .srt, or .vtt file. Subtitle timecodes and number-only lines are removed. A .txt file is kept as written. Start presenting stays disabled until the box has text that is not only whitespace." },
      { step: "Set speed, size, and line height", detail: "Speed starts at 40 pixels per second, from 5 to 300. Font size starts at 32, from 16 to 72. Line height starts at 1.8, from 1.2 to 3.0. The guide line is one third of the way down." },
      { step: "Present", detail: "Press Space or Play. The scroll is a constant speed, and it stops at the end. Mirror flips the text horizontally. Fullscreen fills the display." },
      { step: "Reuse or clear", detail: "The script stays in this browser. Reopen the page to land back on the prompter. Edit script changes the words. Clear on the edit screen deletes the saved copy." },
    ],
    faq: [
      { q: "Does it work on my phone?", a: "Yes. Any modern browser works, and a phone or tablet makes a second-screen prompter. The guide line stays one third of the way down the panel. A larger font, up to 72, is there for the distance between you and the screen." },
      { q: "Can I use it with a physical teleprompter rig?", a: "Yes. Mirror mode flips the text horizontally for beam-splitter setups. It does not flip the text vertically. Landscape gives the lines more room." },
      { q: "Is my script uploaded?", a: "No. It is stored only in this browser, one script, and never sent anywhere. Reopening the page restores it and opens the prompter. Clear on the edit screen deletes that copy. Another browser or another device does not have it." },
      { q: "Does it support SRT files?", a: "Yes. Import a .srt or .vtt and the timecodes are stripped, leaving the narration. Lines that are only digits are removed too, which drops cue numbers and also a line that is nothing but a number. A .txt file is not stripped. The page does not follow the cue times. It scrolls at the speed you set." },
      { q: "Does the scroll follow my voice?", a: "No. Speed is a constant rate in pixels per second, from 5 to 300, starting at 40. The page does not use the microphone, and it does not highlight the current word. Space pauses. R restarts at the top and pauses." },
      { q: "What do the three sliders control?", a: "Speed starts at 40 and is pixels per second. Font size starts at 32 pixels. Line height starts at 1.8. Dragging a slider moves it by small steps. The arrow keys jump the speed by 10, unless focus is already in the script box or on a slider." },
    ],
    useCases: [
      "Reading a talking-head script from a second screen without memorising the lines.",
      "Turning an SRT or VTT export into scrolling narration, with the timecodes removed.",
      "Flipping the line horizontally for a beam-splitter rig.",
    ],
    tips: [
      "Start slower than feels natural. The speed number is pixels per second, so a larger font moves fewer words past the guide at the same setting.",
      "Short lines read better than a long paragraph. Blank lines in a .txt file stay.",
    ],
  },

  "subtitle-editor": {
    intro:
      "Subtitle Editor changes the subtitle file, not the video. Open it when a line is wrong, a cue is early or late by the same amount throughout, or a player wants VTT and you have SRT. It reads SRT, VTT, ASS, SSA, and SBV, lists every cue with editable text and timestamps, and writes SRT, VTT, or ASS.\n\nLoad the matching video if you want the current cue highlighted against the picture. A shift moves the whole track earlier or later by the number of seconds you enter. Negative is earlier. This page does not burn the words into the frames. Add Subtitles is the page that does that and downloads an MP4. The subtitle file is read in this browser. It is not uploaded, and no account is required.",
    howTo: [
      { step: "Import a subtitle file", detail: "Drop in SRT, VTT, ASS, SSA or SBV. Every cue is parsed into an editable list." },
      { step: "Edit cues", detail: "Click a cue to edit its text and timestamps. Delete cues you do not need, or add new ones." },
      { step: "Fix timing", detail: "Load the video for sync preview, or shift the whole track by a fixed offset in seconds." },
      { step: "Export", detail: "Download as SRT, VTT or ASS with correctly formatted timecodes." },
    ],
    faq: [
      { q: "Which formats can it convert between?", a: "It reads SRT, VTT, ASS, SSA and SBV, and writes SRT, VTT and ASS. That covers every platform you are likely to publish to." },
      { q: "How do I fix subtitles that are consistently early or late?", a: "Enter the offset in seconds (negative for earlier) and click Shift all. Positive values push the track later." },
      { q: "Can it burn subtitles into video?", a: "No. This page only edits the subtitle file. Add Subtitles burns SRT, VTT, or ASS cues into the picture and downloads an MP4." },
      { q: "Is my file uploaded?", a: "No. The file is read with the browser's file reader and never leaves your device." },
    ],
    useCases: [
      "Fixing a constant offset in a downloaded subtitle file.",
      "Converting SRT to ASS for styled subtitles.",
      "Correcting a typo or a timing drift against the video.",
    ],
    tips: [
      "Shift in small increments and preview against the video each time.",
      "Export ASS when you need styling; SRT when you need compatibility.",
    ],
  },
  "add-subtitles": {
    intro:
      "Add Subtitles is for a player that will not load a separate caption file. It burns the cues into the picture and downloads an MP4. You provide a video plus an SRT, VTT, ASS, SSA, or SBV file. The preview shows roughly when each line appears, with the size, color, and position you picked: top, center, or bottom. The export is not a sidecar subtitle. This page does not edit the subtitle file. If a line is wrong, or every cue is early or late by the same amount, correct that file before you burn it in.\n\nLatin, common accented European letters, Greek, and Cyrillic use the bundled Noto Sans Regular font. When the subtitle needs Simplified Chinese, a Noto Sans CJK subset loads on demand. Japanese, Korean, Arabic, Hebrew, Thai, and emoji are still outside those fonts. The preview sits on the video picture and scales with the export. The page lists characters it cannot draw before you export.\n\nNothing is uploaded, and no account is required. The first run downloads the ffmpeg engine. A long video can be slow, and a phone may run out of memory. Styling is one size, one color, and one position. It will not match a captioning suite that styles each cue differently.",
    howTo: [
      { step: "Add a video and a subtitle file", detail: "SRT, VTT, ASS, SSA, and SBV are read in the browser. The cue count is shown when the file parses." },
      { step: "Set size, color, and position", detail: "Bottom, center, or top. Play the preview to see roughly when each line appears." },
      { step: "Read the font warning", detail: "If the file contains characters outside Noto Sans, the page lists them before you export." },
      { step: "Burn and download", detail: "Keep the tab open. The result is an MP4 with the words drawn into the frames." },
    ],
    faq: [
      { q: "Does this page edit the subtitle file?", a: "No. This page burns the cues into the video and downloads an MP4. It does not change the subtitle file." },
      { q: "Will Chinese or Arabic show up in the MP4?", a: "Simplified Chinese loads an on-demand Noto Sans CJK subset and should appear in the MP4. Arabic, Japanese, Korean, Hebrew, Thai, and emoji are still outside the bundled fonts, so those can be missing or drawn as boxes." },
      { q: "Is the video uploaded?", a: "No. ffmpeg runs in this browser. The first run downloads the engine, about 25 MB." },
      { q: "Can a phone burn a long video?", a: "Sometimes. Large or long videos can be slow or run out of memory. A short clip on a desktop is the comfortable case." },
    ],
    useCases: ["Hardcoding English captions onto a short clip.", "Burning a VTT file when a player will not load a sidecar.", "Checking that a cue lands near the right moment before you export."],
    tips: ["Correct the subtitle file first if the cues are early or late.", "White text at the bottom is the most readable default."],
  },
  "openreel-video-editor": {
    intro:
      "OpenReel is the timeline, for a cut that is more than one trim. Import video, audio, and images from this device, place them on tracks, trim them, and add transitions, text, effects, color adjustments, and an audio mix, then export. The start screen asks for a frame: vertical 1080×1920, horizontal 1920×1080, or square 1080×1080. Pick the frame you will actually deliver, because that choice sets the composition.\n\nDecoding and export use WebCodecs and WebAssembly in this browser. Toolbox Hub does not receive the footage, and no account is required. The export does not add a Toolbox Hub watermark. A current Chrome, Edge, or other Chromium browser is the comfortable case, because the editor depends on WebCodecs. Safari depends on that browser's WebCodecs support. The editor is the open-source OpenReel Video project, MIT licensed, embedded here. It may contact its own services. It is a full application, so the first load is slower than a single-purpose tool. Later visits use the browser cache. The project is kept in this browser.",
    howTo: [
      { step: "Pick an aspect ratio", detail: "Choose vertical (1080×1920), horizontal (1920×1080) or square (1080×1080) on the start screen." },
      { step: "Import your clips", detail: "Use the Media panel to import video, audio and images from your device. Toolbox Hub does not receive the files. The embedded editor may contact its own services." },
      { step: "Edit on the timeline", detail: "Drag clips onto tracks, trim them, add transitions, text, effects and adjust colour in the inspector." },
      { step: "Preview and export", detail: "Scrub the preview to check the cut, then use Export to render the final video." },
    ],
    faq: [
      { q: "Is this the trimmer?", a: "No. Video Trimmer only keeps a start and end time. This page is a multi-track timeline with transitions, effects, color controls, audio mixing, text, and export. It is the open-source OpenReel Video project." },
      { q: "Is my footage uploaded?", a: "Toolbox Hub does not receive the footage. Decoding and export use WebCodecs and WebAssembly in this browser. The editor is an embedded third-party application and may contact its own services." },
      { q: "Does the export have a watermark?", a: "No. The project is open source and free, and the export is clean." },
      { q: "Why is the first load slow?", a: "The editor is a complete application — several megabytes of code and WebAssembly engines. After the first visit your browser caches it and later loads are much faster." },
      { q: "Which browsers are supported?", a: "Recent Chrome, Edge and other Chromium browsers, which have the WebCodecs support the editor relies on. Safari support depends on its WebCodecs implementation." },
    ],
    useCases: [
      "Cutting a vertical short video without installing an editor.",
      "Trimming and joining clips with transitions and background music.",
      "Adding text, subtitles and colour grading to an existing clip.",
    ],
    tips: [
      "Start from a preset aspect ratio so export matches your target platform.",
      "Keep projects local: the editor autosaves to browser storage, so use one browser for an edit session.",
    ],
  },
  "data-converter": {
    intro:
      "Paste JSON and pretty-print it with two-space indentation, or move the same data between JSON, YAML, XML, and CSV. Leave both sides set to JSON when you only want a formatter: the page parses the input and writes it back with stable indentation. Switch the output to YAML, XML, or CSV when a config file or a spreadsheet needs a different shape.\n\nInvalid input stops with the parser's error instead of a blank success. CSV output uses the keys of the objects as the header row. The conversion runs in the page, so a payload you would rather not upload can still be cleaned up here.",
    howTo: [
      { step: "Choose the formats", detail: "Set From and To. JSON to JSON pretty-prints. Any other pair converts, and the swap button reverses the direction." },
      { step: "Paste the source", detail: "Replace the sample, or start from it if you want to see the shape the converter expects." },
      { step: "Convert", detail: "The result appears under the input. A parse error replaces the output until the source is valid." },
      { step: "Copy or download", detail: "Copy the text, or download it with the extension of the format you chose." },
    ],
    faq: [
      { q: "Does JSON to JSON change values?", a: "No. It parses the document and writes it back with two-space indentation. A trailing comma or a single-quoted string stops with the parser's error." },
      { q: "Where does the CSV header come from?", a: "From the keys of the objects. An array of objects is the shape that becomes a table. Duplicate keys collide." },
      { q: "Is the text uploaded?", a: "No. Parsing and formatting run in this page." },
      { q: "Can it encode a query string?", a: "No. This page converts documents. Percent-encoding a URL is a different tool." },
    ],
    useCases: [
      "Pretty-printing a one-line API response before you read it.",
      "Turning a JSON array into CSV for a spreadsheet.",
      "Moving a config between JSON and YAML.",
    ],
    tips: [
      "Encode a whole URL parameter elsewhere; this page converts documents, not query strings.",
      "Check the error text before reformatting by hand. A trailing comma is a common JSON failure.",
    ],
  },
  "image-format-converter": {
    intro:
      "Image Converter is the page for a file that is in the wrong format. It writes JPG, PNG, WebP, BMP, or ICO from a picture you already have, and it can cap the width, turn the picture by 90 degrees, or make it grayscale in the same pass. Each file is drawn to a canvas in this browser and downloaded from there. Nothing is uploaded, and no account is required.\n\nOpen it when a form rejects a PNG, when a screenshot should be a smaller JPG, or when a site still wants an ICO. The quality slider applies only to JPG and WebP. PNG, BMP, and ICO ignore it, because those exports are not JPEG-style lossy encodes. A max width scales a larger picture down and leaves a smaller original alone. JPG has no transparency, so a logo with a clear background should stay PNG if that background matters. GIF animation is not kept.",
    howTo: [
      { step: "Add the pictures", detail: "Drop one or more files. Each is converted on its own, so a mixed set of screenshots does not have to share one output name." },
      { step: "Choose the format the destination asked for", detail: "JPG, PNG, WebP, BMP, or ICO. Add a max width, a right-angle rotation, or grayscale only if that job needs them." },
      { step: "Set quality when the format uses it", detail: "The slider moves the JPG or WebP encode. It does nothing useful for PNG, BMP, or ICO." },
      { step: "Download each result", detail: "Save the file after its preview appears. Keep the original if you may need the transparency or the animation you just gave up." },
    ],
    faq: [
      { q: "Why did a PNG not get smaller?", a: "This page is a format change, not a PNG quantizer. A PNG written from the canvas is often a similar size. Choose JPG or WebP when a smaller file matters more than an exact lossless copy." },
      { q: "Will a transparent background survive as JPG?", a: "No. JPG has no alpha channel. The transparent pixels are filled when the picture is drawn. Keep PNG if the background has to stay clear." },
      { q: "Does the quality slider affect every format?", a: "No. Only JPG and WebP. PNG, BMP, and ICO are not quality-based encodes here." },
      { q: "Is the picture uploaded?", a: "No. The canvas encode runs in this browser." },
    ],
    useCases: [
      "Turning a PNG screenshot into a JPG a form will accept.",
      "Writing a WebP when a page still needs a PNG fallback from the same source.",
      "Rotating a sideways phone photo in the same pass as the format change.",
      "Making a small ICO from a square logo.",
    ],
    tips: [
      "Cap the width before you chase the quality slider. Fewer pixels usually save more than a small quality change.",
      "Convert from the original each time. A JPG saved again loses a little more.",
    ],
  },
  "pdf-toolkit": {
    intro:
      "This page links to five PDF jobs. Each job has its own page, because they start from different files and finish as different downloads. Merge joins PDFs in the order of the list, and you can move a file up or down before you merge. Split keeps a page range, or writes every page as its own PDF inside a zip. Images to PDF stacks JPG or PNG files into one document. PDF to images renders every page as a PNG in a zip. PDF to text reads the text layer and leaves the words on the page as well as in a .txt file.\n\nOpen the link that matches the file you have. A report that is already a PDF does not need Images to PDF. A scan with no text layer will not yield words from PDF to text. PDF to Word and PDF to PowerPoint are separate pages that upload to the conversion server. This toolkit page does not unlock a password or rewrite sentences inside a page. The files stay in this browser. No account is required. Merge PDF can join up to 50 PDFs in one run. If you select more than three images, the button uses the first three.",
    howTo: [
      { step: "Open the page for that job", detail: "Merge, Split, Images to PDF, PDF to Images, or PDF to Text. An old link ending in #split opens the Split PDF page." },
      { step: "Add the files in the order you want", detail: "Merge needs at least two PDFs. Images to PDF takes JPG or PNG. The other pages take one PDF." },
      { step: "Set the option that job actually has", detail: "Split uses a range such as 1-3, 5, 8-10, unless you tick the box that writes every page as its own file. Images to PDF can cap the width in pixels; 0 keeps the original width. PDF to images has a scale from 1x to 3x." },
      { step: "Download and open the result", detail: "A merge, a page-range extract, or an image PDF is one PDF. Splitting every page, and PDF to images, is a zip. PDF to text also fills the box on the page." },
    ],
    faq: [
      { q: "Does merge follow the order I selected?", a: "Yes. Pages are copied in the list order. Use Move up and Move down on the Merge PDF page before you merge. Organize PDF is the page for moving pages inside one file." },
      { q: "Why did PDF to text come back empty?", a: "It reads the text layer. A scan, or a page made only of pictures, has no characters to extract. That page does not recognize text from the image. Export a page as PNG and use Image to Text if you need OCR." },
      { q: "Can I add a WebP or a GIF to Images to PDF?", a: "No. The PDF embeds PNG and JPG. Other image types are not written into the file." },
      { q: "What happens if I select ten files?", a: "Merge PDF joins up to 50 PDFs in one run. Images to PDF uses the first three images." },
      { q: "Is the PDF uploaded?", a: "No. Merging, splitting, and building a PDF from images use pdf-lib in this browser. Rendering pages and reading text use PDF.js, also in this browser." },
    ],
    useCases: [
      "Joining two exported chapters into one PDF before you send it.",
      "Pulling pages 2 through 4 out of a longer file.",
      "Making one PDF from a set of JPG scans, with the width capped so a camera photo does not land at full sensor size.",
      "Saving each page as a PNG when the next step needs a picture rather than a document.",
    ],
    tips: [
      "Bookmark the standalone page for the job you use: Merge PDF, Split PDF, Images to PDF, PDF to Images, or PDF to Text.",
      "If PDF to text is empty, the file is probably a scan. Do not keep re-running the same page.",
    ],
  },
  "video-download": {
    intro:
      "Video Download is for a share link from Douyin, Kuaishou, Bilibili, or Xiaohongshu. Paste the link, or the share text that contains it, and ask for the download link. A video result can be opened or saved. An image post shows the original pictures.\n\nThis page does not process the video in your browser. The pasted link is sent through Toolbox Hub's parser proxy, which returns the download address. Links from other sites are rejected. YouTube and other Western platforms are not supported on this page.",
    howTo: [
      { step: "Paste the link", detail: "Use a Douyin, Kuaishou, Bilibili, or Xiaohongshu share link." },
      { step: "Get the download link", detail: "The parser returns a video address or the pictures from an image post." },
      { step: "Download", detail: "Open the video download, or open each picture." },
    ],
    faq: [
      { q: "Which sites work?", a: "Douyin, Kuaishou, Bilibili, and Xiaohongshu only. YouTube is not supported here." },
      { q: "Does this page keep a daily limit?", a: "No." },
      { q: "Is the link kept in this browser only?", a: "No. Getting the download sends the pasted link to the parser proxy." },
    ],
  },
  "merge-pdf": {
    intro:
      "Merge PDF combines two or more PDF files into one download. Add the files, then move them up or down so the list order is the page order. Add files appends more PDFs. Remove drops a file from the list only. One run can merge up to 50 PDFs. The merge runs in this browser, and the files are not uploaded.\n\nUse this page when the pages you need are still in separate PDFs. If everything is already in one file and you only need to reorder or drop pages, use Organize PDF instead. The old address /tools/pdf-toolkit/#merge opens this page.",
    howTo: [
      { step: "Select PDF files", detail: "Choose two or more PDFs, or drop them on the page. You can add more after the first selection." },
      { step: "Set the order", detail: "Use Move up and Move down. Add files if you need another PDF. Remove drops one file from the list only." },
      { step: "Merge PDFs", detail: "The combined file downloads as merged.pdf with the pages in list order." },
    ],
    faq: [
      { q: "Can I change the order?", a: "Yes. Move up and Move down change the list before you merge. The download follows that list." },
      { q: "How many PDFs can I merge?", a: "Up to 50 in one run. That is the browser limit this page uses, not a free-tier cut. If you add more, the page keeps the first 50 and says so." },
      { q: "Are the files uploaded?", a: "No. Merging runs in your browser. Closing the tab drops the files from the tool." },
      { q: "Does merge compress the file?", a: "No. This page joins pages. If the result is large because of pictures, open Compress PDF afterward." },
    ],
    useCases: [
      "Joining chapter PDFs into one packet before you send it.",
      "Stacking a cover page PDF in front of a report.",
      "Combining signed pages that arrived as separate files.",
    ],
    tips: [
      "Set the order before you merge. The download does not ask again.",
      "If you only need a range from one file, use Split PDF. Merge is for separate files.",
    ],
  },
  "compress-pdf": {
    intro:
      "Compress PDF is for a file that is large because of its pictures: a photo essay, a scan of ordinary JPEG pages, or a report you need to email. It first recompresses the images embedded in the PDF. Regular keeps those pictures closer to the original. Strong uses a lower JPEG quality and a smaller maximum edge, so the pictures get softer. When that path does not shrink the file, the pages are rendered as JPEG pictures and rebuilt into a new PDF, but only when that rebuild is smaller. You see the original size, the new size, and the percentage saved before you rely on the download. The work happens in this browser. The file is not uploaded, and no account is required.\n\nFax images, JPEG 2000, and some CMYK pictures are left as they are when the browser cannot decode them during the image pass. If neither the image pass nor the page-picture rebuild is smaller, the download is the file you started with.",
    howTo: [
      { step: "Choose a PDF", detail: "Drop one PDF. The original size is shown next to the file name." },
      { step: "Pick Regular or Strong", detail: "Regular keeps pictures closer to the original. Strong uses a lower JPEG quality and a smaller maximum edge." },
      { step: "Compress", detail: "The page reports the new size and the percentage saved, then downloads the PDF." },
    ],
    faq: [
      { q: "Will every PDF get smaller?", a: "No. Pictures that are already compressed may stay about the same size. When neither method shrinks the file, the download is the original. The page says so when the savings are under 5 percent." },
      { q: "Is this as small as a desktop compressor?", a: "Not always. A server-side compressor can sometimes shrink further by rewriting fonts and streams without flattening pages." },
      { q: "Does the text stay selectable?", a: "Yes when the image recompression path shrinks the file, because that path only replaces embedded images. When the page instead rebuilds the PDF from page pictures, text can no longer be selected or copied. The result message says so." },
      { q: "Is the file uploaded?", a: "No. Compression runs in your browser. A very large PDF can still run out of memory, especially on a phone." },
    ],
    useCases: [
      "Shrinking a photo-heavy PDF before emailing it.",
      "Making a text-heavy notice lighter when you can accept pages as pictures.",
      "Making a scan of ordinary JPEG pages lighter without sending it to a server.",
    ],
    tips: [
      "Try Regular first. Use Strong when the file still needs to be smaller and softer pictures are acceptable.",
      "If the savings are tiny, the pictures were probably already compressed. Keeping the original is the right outcome.",
    ],
  },
  "rotate-pdf": {
    intro:
      "Rotate PDF is for a scan that came out sideways, or for the one landscape page inside a portrait document. It turns pages by 90, 180, or 270 degrees. Leave every page selected, or turn that off and pick page numbers. A long document can use a range such as 1-3, 5. The turn is added to any rotation already stored in the file, then the new PDF downloads. The page rotation flag changes. Text and images stay selectable when they were before. The file is not uploaded, and no account is required.\n\nUse it when the whole page is sideways. If the page is upright and only a photo on it is sideways, this tool turns the text as well. Export that page as a PNG from the PDF toolkit, rotate the picture, and leave the rest of the document alone. A range such as 1-3, 5 leaves every page you did not name as it was. The download is a new PDF. The file on your computer is not changed. A 90 degree turn makes a portrait page landscape, because the page itself changes orientation. A second 90 degree turn is 180 degrees from the file you started with, not a second copy of the first result, unless you upload the download and turn that.",
    howTo: [
      { step: "Choose a PDF", detail: "The page count appears after the file loads." },
      { step: "Pick a turn", detail: "Choose 90, 180, or 270 degrees." },
      { step: "Choose the pages", detail: "Leave All pages on, or turn it off and tap the page numbers. Long documents use a page range such as 1-3, 5." },
      { step: "Download", detail: "The rotated PDF downloads when the job finishes." },
    ],
    faq: [
      { q: "Can I rotate a single page?", a: "Yes. Turn off All pages and select that page." },
      { q: "Does this flatten the PDF?", a: "No. It changes the page rotation flag and keeps the existing text and images." },
      { q: "Is the file uploaded?", a: "No. The rotation is applied in your browser." },
    ],
    useCases: [
      "Fixing a scan that came out sideways.",
      "Turning one landscape page inside a portrait document.",
    ],
    tips: ["If a page was already rotated, the new angle is added to that rotation."],
  },
  "organize-pdf": {
    intro:
      "Organize PDF is for a file whose pages are in the wrong order, or that still contains a blank or a cover you do not want. Each page is a large card with Up, Down, and Remove, so the same controls work with a thumb on a phone. Download builds a new PDF in the order left on screen. At least one page has to stay. The small line under a moved card is the page number it had in the original file. Thumbnails are small JPEG previews, so a very long PDF can still be heavy on a phone. The file stays in this browser, and no account is required.\n\nThis page reorders one PDF. It does not join two documents. If the pages you want live in separate files, merge them first, then come back here. Up and Down move a card by one place. There is no drag handle. The number under a card stays the original page number while the card moves, so you can see that page 7 is now first. Remove drops that page from the download only. It does not delete the file on your computer, and the last remaining page cannot be removed.",
    howTo: [
      { step: "Choose a PDF", detail: "Thumbnails appear as each page is drawn. A long file can take a moment." },
      { step: "Move or remove pages", detail: "Up and Down change the order. Remove drops a page. At least one page has to stay." },
      { step: "Download", detail: "The new document uses the order on screen." },
    ],
    faq: [
      { q: "Can I delete every page?", a: "No. A PDF needs at least one page, so the last remaining page cannot be removed." },
      { q: "Will thumbnails use a lot of memory?", a: "They are small JPEG previews, but a very long PDF can still be heavy on a phone. The download itself does not need the pictures." },
      { q: "Is the file uploaded?", a: "No." },
    ],
    useCases: [
      "Pulling a cover page to the front.",
      "Dropping a blank page from a scan.",
    ],
    tips: ["The small line under a moved card shows the page number it had in the original file."],
  },
  "watermark-pdf": {
    intro:
      "Watermark PDF stamps every page before you send a draft or add a small logo. The stamp can be text, a PNG or JPG, or both. You set the position, the opacity, the rotation, the text size, and, for an image, how wide it is relative to the page. Those values are written into the downloaded PDF, not only drawn in a preview. WebP is not an image stamp here. Open the result in a viewer, because a stamp in the margin can cover a footer that was already there. The file is not uploaded, and no account is required.\n\nText and an image use the same position, so they stack when you use both. The stamp is drawn on top of the page content. It is not a header that flows around the words. A large stamp in the center will cover a paragraph. A corner and a lower opacity keep a draft mark visible without hiding the line under it. The controls start at the word DRAFT, 35 percent opacity, and 45 degrees. The image width is a share of the page width, from 10 to 80 percent, and it only appears after you choose a PNG or JPG. If the words and the logo need to sit in different corners, stamp once, then stamp the download again.",
    howTo: [
      { step: "Choose a PDF", detail: "One PDF per run." },
      { step: "Set the stamp", detail: "Type the text, add a PNG or JPG if you want one, then set position, opacity, and rotation." },
      { step: "Download", detail: "Open the result in a viewer to confirm the stamp landed where you expected." },
    ],
    faq: [
      { q: "Can I use a transparent PNG?", a: "Yes. PNG and JPG are the image formats this tool embeds. WebP is not." },
      { q: "Does opacity actually change the file?", a: "Yes. The opacity, rotation, size, and position are applied when the PDF is written, not only in a preview." },
      { q: "Is the file uploaded?", a: "No." },
    ],
    useCases: [
      "Marking a draft before you send it.",
      "Adding a small logo to the corner of each page.",
    ],
    tips: ["Start with a low opacity if the stamp should sit behind the reading, not cover it."],
  },
  "pdf-page-numbers": {
    intro:
      "Page Numbers is for a packet that was merged from several files, or for a section that should not start at 1. It writes a number on every page. You choose a corner or the center of the top or bottom edge, Helvetica, Times, or Courier, a font size, the number the first page shows, and a label: the number alone, \"Page 5\", or \"5 of 12\". Later pages count up from the start value. The number sits in the margin you picked, so check a page that already has a footer. The file stays in this browser, and no account is required.\n\nThe number is drawn in Helvetica, Times, or Courier. It does not use a font already embedded in the PDF, so it will not match a custom typeface on the page. Start at is the number printed on the first page of this file. Later pages count up from that value. There is no switch here to leave the cover unnumbered and start at 1 on the second page. If the packet is still several files, merge it first so one count runs across the whole document. \"5 of 12\" uses the page count of the file you opened, not the count of a longer work this file was cut from.",
    howTo: [
      { step: "Choose a PDF", detail: "One file is numbered in a single pass." },
      { step: "Set the style", detail: "Pick a position, Helvetica, Times, or Courier, a size, a starting number, and a format." },
      { step: "Download", detail: "The numbered PDF downloads when the job finishes." },
    ],
    faq: [
      { q: "Can the first page be something other than 1?", a: "Yes. Set Start at to the number the first page should show. Later pages count up from there." },
      { q: "Will this cover existing footer text?", a: "It can. The number sits in the margin you choose. Check a page that already has a footer." },
      { q: "Is the file uploaded?", a: "No." },
    ],
    useCases: [
      "Numbering a packet that was merged from several files.",
      "Starting at page 12 because the PDF is a section of a longer document.",
    ],
    tips: ["Bottom center at 12 points is the usual choice for a report."],
  },
  "protect-pdf": {
    intro:
      "Protect PDF is for a file that should not open for someone who does not have the password. It encrypts the PDF in this browser with the standard security handler, revision 3, 128-bit RC4. The same password is both the open password and the owner password. A normal viewer then asks for it before showing the file. Permissions still allow printing and editing once the file is open. The password is what gates opening.\n\nThis is casual deterrence, not a claim that the file cannot be attacked offline. Only the first 32 characters are stored. Accented characters and emoji may not match what another reader types back, because the password is mapped one byte per character. The page cannot unlock a PDF, it will not replace a password that is already set, and it cannot recover a password you forget. The file and the password are not uploaded. No account is required. Write the password down before you close the tab.",
    howTo: [
      { step: "Choose a PDF", detail: "The file must not already be password-protected. This tool does not remove an existing password." },
      { step: "Enter the password twice", detail: "The two fields have to match. A short password still works, with a warning that it is easy to guess." },
      { step: "Download", detail: "Open the download in a PDF viewer and confirm it asks for the password. Keep the password somewhere else. This site does not store it." },
    ],
    faq: [
      { q: "Does this make the PDF impossible to crack?", a: "No. It uses standard PDF password protection so a viewer asks before opening. It is not modern disk encryption, and a weak password can be guessed." },
      { q: "Can I remove the password later on this site?", a: "No. This page does not unlock PDFs." },
      { q: "What if the file is already protected?", a: "The tool stops and tells you. It will not replace or strip an existing password." },
      { q: "Is the file uploaded?", a: "No. The password and the PDF stay in your browser." },
    ],
    useCases: [
      "Sending a PDF that should not open for someone who does not have the password.",
      "Keeping a local copy that a casual viewer cannot read.",
    ],
    tips: [
      "Write the password down before you close the tab. The site never sees it and cannot email it back.",
      "Prefer a long password made of words you can type on another computer.",
    ],
  },
  "pdf-to-word": {
    intro:
      "PDF to Word turns a PDF into an editable .docx. The file is uploaded to the Toolbox Hub conversion server, converted with a layout-preserving method that places the text at its original positions and keeps titles, lines, tables, and images, and deleted afterward. Scanned pages are kept as page images. Complex layouts may need a manual check in Word.\n\nUnlike Merge PDF or Compress PDF on this site, this tool does not keep the file in the browser.",
    howTo: [
      { step: "Choose a PDF", detail: "One PDF per run." },
      { step: "Convert", detail: "Click Convert to Word and wait for the server to finish." },
      { step: "Download", detail: "Open the .docx in Word or LibreOffice and check the layout." },
    ],
    faq: [
      { q: "Is the file uploaded?", a: "Yes. This conversion runs on the server. The upload is deleted after the file is converted and returned." },
      { q: "Will every PDF look perfect in Word?", a: "Text PDFs keep a close layout with positioned text. Scans become page images. Very complex designs may still need cleanup." },
      { q: "Do you keep my file?", a: "No. Temporary files on the server are removed after the response." },
      { q: "How large can the PDF be?", a: "Up to 60 MB." },
    ],
    useCases: [
      "Editing a notice that only exists as a PDF.",
      "Pulling a contract draft into Word for tracked changes.",
      "Recovering text from a digital PDF when you need a .docx.",
    ],
    tips: [
      "Prefer a text PDF over a photograph of a page when you need editable text.",
      "After download, skim page breaks and fonts before you send the file on.",
    ],
  },
  "pdf-to-powerpoint": {
    intro:
      "PDF to PowerPoint turns a PDF into a .pptx. The file is uploaded to the conversion server, imported with LibreOffice Impress, and deleted afterward. Each PDF page becomes a slide with editable text boxes when the PDF has text.\n\nThis is a server conversion. Browser-only PDF tools on this site do not upload your file.",
    howTo: [
      { step: "Choose a PDF", detail: "One PDF per run." },
      { step: "Convert", detail: "Click Convert to PowerPoint and wait for the server." },
      { step: "Download", detail: "Check each slide in PowerPoint or LibreOffice." },
    ],
    faq: [
      { q: "Is the file uploaded?", a: "Yes. The server converts the file and deletes the upload afterward." },
      { q: "Can I edit the text on each slide?", a: "When the PDF has real text, LibreOffice places it in text boxes you can edit. Image-only pages stay as pictures." },
      { q: "How large can the PDF be?", a: "Up to 25 MB." },
    ],
    useCases: [
      "Turning a PDF handout into slides you can reorder.",
      "Reusing a one-pager as the start of a deck.",
    ],
    tips: [
      "Wide landscape PDFs usually map more cleanly to slides than tall portrait pages.",
    ],
  },
  "word-to-pdf": {
    intro:
      "Word to PDF converts a .doc or .docx to PDF on the conversion server. The upload is deleted afterward. Layout uses LibreOffice Writer, so fonts that are missing on the server are substituted.",
    howTo: [
      { step: "Choose a Word file", detail: "Accepts .doc or .docx." },
      { step: "Convert", detail: "Click Convert to PDF." },
      { step: "Download", detail: "Spot-check the pages in a PDF viewer." },
    ],
    faq: [
      { q: "Is the file uploaded?", a: "Yes. Conversion runs on the server and the upload is deleted afterward." },
      { q: "Which Word formats work?", a: ".doc and .docx. Macros are not executed." },
      { q: "How large can the Word file be?", a: "Up to 60 MB." },
    ],
    useCases: [
      "Sending a fixed layout copy of a Word draft.",
      "Archiving a .docx as PDF before email.",
    ],
    tips: [
      "Embed uncommon fonts in Word when you can, or stick to common fonts for closer matches.",
    ],
  },
  "powerpoint-to-pdf": {
    intro:
      "PowerPoint to PDF converts a .ppt or .pptx to PDF on the conversion server. The upload is deleted afterward. LibreOffice Impress renders the slides.",
    howTo: [
      { step: "Choose a PowerPoint file", detail: "Accepts .ppt or .pptx." },
      { step: "Convert", detail: "Click Convert to PDF." },
      { step: "Download", detail: "Check each slide page in a PDF viewer." },
    ],
    faq: [
      { q: "Is the file uploaded?", a: "Yes. The server converts the file and deletes the upload afterward." },
      { q: "Are animations preserved?", a: "No. A PDF is a static page per slide." },
      { q: "How large can the PowerPoint file be?", a: "Up to 60 MB." },
    ],
    useCases: [
      "Sharing a deck as a fixed PDF handout.",
      "Printing slides without opening PowerPoint.",
    ],
    tips: [
      "Complex SmartArt may flatten; skim the PDF before you distribute it.",
    ],
  },
  "archive-tool": {
    intro:
      "Create a ZIP or a TAR from files on your computer, or open a ZIP or TAR and download what is inside. Create accepts up to 50 files. The run packs the first 3. The create tab lets you pick the format before you pack the files. The extract tab reads the archive and lists the entries so you can save them.\n\nZIP is handled by JSZip. TAR is read and written in the page. 7z and RAR are not supported, because those formats need a different decoder. Nothing is uploaded: the archive is built or unpacked in the browser.",
    howTo: [
      { step: "Choose create or extract", detail: "Create packs files you select. Extract opens an archive you already have." },
      { step: "Add the files", detail: "For a new archive, drop the files and choose ZIP or TAR. Four or more still pack only the first three. For an existing archive, drop the ZIP or TAR." },
      { step: "Run it", detail: "Create downloads the archive. Extract lists the entries inside." },
      { step: "Save what you need", detail: "Download individual extracted files, or the new archive, from the page." },
    ],
    faq: [
      { q: "Which archives open here?", a: "ZIP and uncompressed TAR. 7z and RAR do not. A .tar.gz still has to be gunzipped before this page can read the TAR inside." },
      { q: "Is the archive uploaded?", a: "No. ZIP uses JSZip in this browser. TAR is read and written on the page." },
      { q: "Is there a limit on how many files I can pack?", a: "Create accepts up to 50 files. The run packs the first 3. With ZIP selected, five files make the button read Create ZIP from the first 3 of 5." },
      { q: "Can I save just one file from a ZIP?", a: "Yes. Extract lists the entries, and each one can be downloaded on its own." },
    ],
    useCases: [
      "Bundling a few files into a ZIP without installing an archiver.",
      "Checking what is inside a TAR before you unpack it elsewhere.",
      "Pulling one file out of a ZIP.",
    ],
    tips: [
      "If an archive will not open, check the extension. 7z and RAR need a different tool.",
      "TAR here is an uncompressed archive. A .tar.gz still needs to be gunzipped first.",
    ],
  },
  "gitignore-generator": {
    intro:
      "Build a .gitignore by picking templates for languages, frameworks, editors, and operating systems. Search for Node, Python, macOS, or any other name in the list, select the ones that match the repo, and the page concatenates them in catalog order with a header for each template.\n\nThe templates follow the GitHub gitignore collection. Copy the result or download it as .gitignore. Generating the file does not need a network call after the page has loaded.",
    howTo: [
      { step: "Search the catalog", detail: "Type a language, framework, editor, or OS. The list filters as you type." },
      { step: "Select templates", detail: "Turn on each stack you use. The count above the list tracks the selection." },
      { step: "Read the preview", detail: "The combined file appears on the right, with a comment naming each template." },
      { step: "Copy or download", detail: "Copy it into a repo, or download a file named .gitignore." },
    ],
    faq: [
      { q: "Where do the rules come from?", a: "The templates follow the GitHub gitignore collection. The same selection always produces the same file, in catalog order, with a comment naming each template." },
      { q: "Does building the file call the network?", a: "Not after the page has loaded. The catalog is already in the page." },
      { q: "Will a template hide a secret that only my repo has?", a: "No. Templates are a starting point. A local path or a credential file that is unique to the repo still has to be added by hand." },
    ],
    useCases: [
      "Starting a Node or Python repo without hand-writing ignore rules.",
      "Adding macOS and editor junk rules to a project that already ignores build output.",
      "Checking which paths a known template excludes before you commit them.",
    ],
    tips: [
      "Order is stable: the same selection always produces the same file.",
      "A template is a starting point. Secrets and local paths that are unique to your repo still belong in the file by hand.",
    ],
  },
  "mermaid-diagram": {
    intro:
      "Write a Mermaid diagram and see it render beside the source. The examples cover a flowchart, a sequence diagram, a class diagram, an ER diagram, a Gantt chart, and a pie chart, and you can replace the sample with your own syntax. When the diagram is valid, download it as SVG or PNG.\n\nThe Mermaid library loads when you open the tool and renders in the browser. A syntax error is shown in place of the picture, so you can fix the line and render again. SVG stays sharp when you drop it into a document.",
    howTo: [
      { step: "Start from an example or paste your own", detail: "The flowchart sample is loaded first. Switch examples if you want a different diagram type." },
      { step: "Edit the source", detail: "The preview updates after you pause typing. A syntax error replaces the picture until the source parses." },
      { step: "Download SVG or PNG", detail: "SVG is the better default for docs. PNG is easier to drop into a slide that does not accept SVG." },
    ],
    faq: [
      { q: "What if the diagram is blank?", a: "Read the error in place of the picture. A missing arrow or an unclosed quote is the usual cause. The preview returns when the source parses." },
      { q: "Is the source uploaded?", a: "No. The Mermaid library loads with the tool and renders in this browser." },
      { q: "SVG or PNG?", a: "SVG stays sharp in a document. PNG is the easier file for a slide that does not accept SVG." },
    ],
    useCases: [
      "Drafting a flowchart for a README without opening a drawing app.",
      "Checking a sequence diagram before you commit the Mermaid block.",
      "Exporting an ER sketch as SVG for a design doc.",
    ],
    tips: [
      "Keep node IDs short and put the readable name in the label. That makes the source easier to diff.",
      "If the picture is blank, read the error first. A missing arrow or an unclosed quote is the usual cause.",
    ],
  },
  "image-to-text": {
    intro:
      "Image to Text is for a picture you cannot select: a screenshot, a photo of a slide, or a printed page. Tesseract runs in this browser, you pick the language of the script in the image, and you can edit the result before you copy it or download extracted-text.txt. English is the default. Simplified and Traditional Chinese, Japanese, Korean, Spanish, French, German, Italian, Portuguese, Arabic, and Russian are in the list.\n\nThe picture is not uploaded. The OCR engine and the language data come from a third-party CDN the first time you use a language, then the browser caches them, so a new language needs a connection. This is recognition, not a guaranteed transcript. A clean screenshot of printed type is the case it handles. Handwriting, tiny type, and a photo taken at an angle are less reliable. It does not translate the text.",
    howTo: [
      { step: "Choose the picture", detail: "Use a PNG, JPG, or another image the browser can display. A preview sits beside the output so you can see what the engine is reading." },
      { step: "Match the language to the script", detail: "A Chinese screenshot read with the English model will miss most of the characters. Change language before you extract." },
      { step: "Wait for the model if this language is new", detail: "The first run downloads the language data and shows progress on the page. Later runs of the same language start from the cache." },
      { step: "Correct the text, then copy or download", detail: "The result is editable on purpose. Fix a wrong character, then copy it or save extracted-text.txt." },
    ],
    faq: [
      { q: "Is the image uploaded?", a: "No. Tesseract.js runs in this browser. The download is the OCR engine and the language model, not your picture." },
      { q: "Why is the text wrong?", a: "The usual causes are the wrong language, a blurry photo, handwriting, or type that is very small. Crop to the paragraph if the picture is mostly background, then run it again." },
      { q: "Will it read a scanned PDF?", a: "Not directly. This page takes an image. PDF to Text reads a text layer and is empty on a scan. Export a page as PNG from the PDF toolkit, then open that PNG here." },
      { q: "Does it translate?", a: "No. It copies the characters it recognizes. Translation is a separate job." },
    ],
    useCases: [
      "Copying a paragraph out of a screenshot that will not let you select the text.",
      "Reading a photo of a slide or a printed page into a file you can edit.",
      "Getting the words off one exported PDF page when that PDF has no text layer.",
    ],
    tips: [
      "Crop to the text first. A busy background gives the engine more chances to invent characters.",
      "If the language has not been used in this browser before, leave the tab open until the download finishes.",
    ],
  },
  "excel-converter": {
    intro:
      "Open an XLSX, XLS, or CSV file and export it as JSON, CSV, or XLSX. When a workbook has more than one sheet, pick the sheet before you export. JSON is an array of row objects using the header row as keys. CSV is written with a UTF-8 BOM so spreadsheet apps keep non-ASCII characters.\n\nYou can also paste a table or JSON and download an XLSX. Parsing uses SheetJS in the browser. The workbook is not uploaded.",
    howTo: [
      { step: "Open a spreadsheet", detail: "Choose an .xlsx, .xls, or .csv file. The first rows show up so you can confirm the sheet." },
      { step: "Pick the sheet", detail: "If the file has several sheets, the menu lists them. Export uses the one you select." },
      { step: "Export", detail: "JSON, CSV, or XLSX. The download keeps the original file name with the new extension." },
      { step: "Or go the other way", detail: "Paste tabular text or JSON when you need a fresh XLSX instead of converting an existing file." },
    ],
    faq: [
      { q: "Which sheet is exported?", a: "Only the sheet you select. Several sheets are not merged into one file." },
      { q: "Why does the CSV start with a hidden mark?", a: "It is a UTF-8 BOM, so Excel on Windows keeps non-ASCII characters. That prefix is intentional." },
      { q: "Is the workbook uploaded?", a: "No. SheetJS reads it in this browser." },
      { q: "What becomes a JSON key?", a: "The header cell. Two columns with the same header collide, so rename one of them before you export." },
    ],
    useCases: [
      "Turning an Excel export into JSON for a script.",
      "Saving one sheet of a workbook as CSV.",
      "Building a small XLSX from JSON without opening Excel.",
    ],
    tips: [
      "Header names become JSON keys. Rename duplicate headers in the sheet first if two columns would collide.",
      "CSV from this page includes a BOM. That is intentional for Excel on Windows.",
    ],
  },
  "split-pdf": {
    intro:
      "Split PDF pulls pages out of one PDF. Type a range such as 1-3, 5 to download those pages as a new PDF named split.pdf, or tick Split every page into a separate file to download split-pages.zip, which holds one PDF per page named page-1.pdf, page-2.pdf, and so on. The pages in split.pdf follow the page order of the original, not the order you typed, and a page listed twice is kept once. The original file on your computer is not changed. The work runs in this browser, and the file is not uploaded.\n\nUse this when you need fewer pages from a document that is already one file. If the pages you want are still in different PDFs, merge them first. This page does not join files, and it does not compress pictures.",
    howTo: [
      { step: "Choose a PDF", detail: "The page count appears after the file loads." },
      { step: "Pick the pages", detail: "Type a range such as 1-3, 5, or turn on the option that saves every page as its own PDF." },
      { step: "Download", detail: "A range downloads as split.pdf. The every-page option downloads split-pages.zip, with one PDF per page." },
    ],
    faq: [
      { q: "Does Split PDF change my original file?", a: "No. The download is a new file. The PDF you opened stays as it was on your computer." },
      { q: "What happens if a range is past the last page?", a: "Pages that do not exist are ignored. You still get the pages that were valid." },
      { q: "Can I split and merge in one step?", a: "No. This page only extracts. Merge PDF joins separate files afterward if you need that." },
      { q: "Can I reorder pages while splitting?", a: "No. The extracted pages stay in the page order of the original, even if you type 5, 1-3. Use Organize PDF to reorder pages inside one file." },
      { q: "Is the file uploaded?", a: "No. The split runs in your browser." },
    ],
    useCases: [
      "Sending only the pages a client asked for.",
      "Pulling a signed signature page out of a longer packet.",
      "Saving each page as its own PDF for a print queue.",
    ],
    tips: [
      "A blank page you want gone is Organize PDF, not a split that keeps the blank page elsewhere.",
      "Ranges use ordinary page numbers as shown in the viewer, starting at 1. Ranges and single pages can be mixed with commas, for example 1-3, 5, 8-10.",
    ],
  },
  "images-to-pdf": {
    intro:
      "Images to PDF turns JPG or PNG files into one PDF named images.pdf, one picture per page, in the order you add them. One run uses the first three images. If you select more, the button says it will build the PDF from the first three. Max width starts at 1600 pixels. A picture wider than the max width gets a page scaled down to that width, with the height scaled by the same ratio. A max width of 0 keeps each picture at its own width. The pictures stay in this browser and are not uploaded.\n\nOther image types are not the job of this page. Convert those first with Image Converter, then come back. If the PDF is still too heavy after you build it, Compress PDF can recompress embedded pictures.",
    howTo: [
      { step: "Choose pictures", detail: "Pick JPG or PNG files in the order they should appear. You can add more after the first selection." },
      { step: "Set max width", detail: "It starts at 1600 pixels. Enter 0 to keep each picture's own width, or a smaller width when camera photos would make an oversized PDF." },
      { step: "Build the PDF", detail: "Each picture becomes one page. The download is one PDF named images.pdf." },
    ],
    faq: [
      { q: "Which image types work?", a: "JPG and PNG. Convert other formats on Image Converter first." },
      { q: "Does the order follow my selection?", a: "Yes. The list order is the page order. Re-add files if you need a different order." },
      { q: "Will the PDF be email-sized?", a: "Not automatically. Cap the width for large photos, or open Compress PDF after the PDF is built." },
      { q: "How many images can I add in one run?", a: "The first three images. If you select more than three, the button says it will build the PDF from the first three." },
      { q: "Are the pictures uploaded?", a: "No. The PDF is built in your browser." },
    ],
    useCases: [
      "Stapling phone photos into one PDF for a claim form.",
      "Turning scanned page images into a single document.",
      "Building a short picture packet without opening a desktop suite.",
    ],
    tips: [
      "Shrink wide camera photos with max width before you build the PDF.",
      "Transparent PNGs keep transparency in the page image data; many viewers still show a flat page.",
    ],
  },
  "pdf-to-images": {
    intro:
      "PDF to Images renders every page of a PDF as a PNG and downloads pdf-pages.zip, with files named page-1.png, page-2.png, and so on. Pick a resolution scale from 1x to 3x in steps of 0.5. It starts at 2x. Use a higher scale when the next step needs a sharper picture; use 1x when you only need a quick preview-sized export. The work runs in this browser, and the PDF is not uploaded.\n\nUse this when the next step needs a picture rather than a document. It does not edit the PDF, it does not OCR the text, and it does not keep a text layer inside the PNG. If you need the words as text, use PDF to Text when the file already has a text layer, or Image to Text when the words are only in a scan.",
    howTo: [
      { step: "Choose a PDF", detail: "One file per run. The page count appears after it loads." },
      { step: "Pick a scale", detail: "1x is the page at its normal render size. 2x and 3x make larger PNGs." },
      { step: "Export", detail: "Every page is rendered as a PNG. The download is pdf-pages.zip." },
    ],
    faq: [
      { q: "Does the PNG keep selectable text?", a: "No. A PNG is a picture. Copy the words with PDF to Text or Image to Text instead." },
      { q: "Why is the zip large?", a: "Higher scale means more pixels. Try 1x when you only need a preview." },
      { q: "Can I export one page only?", a: "This page exports every page. Split the PDF first when you only need one page as a picture." },
      { q: "Is the PDF uploaded?", a: "No. Rendering runs in your browser. A long high-scale export can still run out of memory on a phone." },
    ],
    useCases: [
      "Turning each page into a PNG for a slide deck or chat upload that rejects PDFs.",
      "Making preview images from a multi-page handout.",
      "Preparing scan-like pictures before OCR on Image to Text.",
    ],
    tips: [
      "Split first when you only need one page as a picture.",
      "3x is for detail. It is slower and heavier than 1x.",
    ],
  },
  "pdf-to-text": {
    intro:
      "PDF to Text copies the text layer out of a PDF into a box and a .txt download named extracted.txt. Choose one PDF that already has selectable text. The words appear in order as the PDF stores them. Text on each page is joined with spaces, and pages are separated by a blank line. The file is not uploaded, and no account is required.\n\nA scan with no text layer comes back empty. This page does not run OCR. When the words are only inside a picture, export a page with PDF to Images, then open Image to Text. Protected PDFs that need a password are not unlocked here.",
    howTo: [
      { step: "Choose a PDF", detail: "Pick a file that already lets you select words in an ordinary viewer." },
      { step: "Extract", detail: "The text appears in the box on the page." },
      { step: "Copy or download", detail: "Copy from the box, or download extracted.txt." },
    ],
    faq: [
      { q: "Why is the box empty?", a: "The PDF has no text layer, or the pages are pictures of text. Use Image to Text after exporting a page as a PNG." },
      { q: "Does this unlock a password PDF?", a: "No. Protect PDF can add a password. This page does not remove one." },
      { q: "Is the layout preserved?", a: "You get the text stream, not a perfect replica of columns and tables. Check anything that depends on layout." },
      { q: "Is the file uploaded?", a: "No. Extraction runs in your browser." },
    ],
    useCases: [
      "Pulling wording from a text PDF into another document.",
      "Searching a long handout after copying it into a text editor.",
      "Checking whether a PDF actually has a text layer before you send it.",
    ],
    tips: [
      "If you can select a sentence in a normal PDF viewer, this page should return text.",
      "Empty output usually means a scan. That is an OCR job, not a text-layer job.",
    ],
  },
};

export function getToolContent(slug: string): ToolContent {
  const base = overrides[slug] ?? generic();
  const example = FILE_TOOL_EXAMPLES[slug];
  const withExample = example ? { ...base, example } : base;
  const instead = toolAlternatives[slug];
  return instead ? { ...withExample, instead } : withExample;
}

/** 供构建期翻译脚本读取英文源（generic 模板 + 自定义覆盖 + 工具列表） */
export const contentOverrides = overrides;
export const getGenericTemplate = generic;

export const toolContentList = tools.map((t) => ({
  slug: t.slug,
  content: getToolContent(t.slug),
}));
