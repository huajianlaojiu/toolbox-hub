import type { Post } from "./posts";

/**
 * 英文文件指南。故意不进机器翻译：语言版没有译文时保持 noindex。
 * 每篇都按这个站点真实的限制来写，不介绍不存在的工具。
 */
export const fileGuidePosts: Post[] = [
  {
    slug: "shrink-a-pdf-for-email",
    metaTitle: "Shrink a PDF Before You Email It",
    title: "Shrink a PDF Before You Email It",
    description:
      "Compress PDF first recompresses embedded pictures, then tries page pictures only when that helps. A text-only report often will not shrink. Here is how to tell which job you actually have, and which page on Toolbox Hub does that job.",
    date: "2026-11-30",
    updated: "2026-12-22",
    readingTime: "8 min read",
    category: "PDF",
    blocks: [
      {
        p:
          "A mail form that says the attachment is too large is not asking you to \"compress a PDF\" in the abstract. It is asking for a smaller file that still opens as the same document. On this site that is often [[compress-pdf|Compress PDF]], and often it is a different page. The difference is what the PDF is made of.",
      },
      { h: "Look at the file before you pick a tool" },
      {
        p:
          "Open the PDF and scroll one page. If you can select a sentence and copy it, the page has a text layer. If the page is a photograph of a page, or a scan where the cursor never selects a word, the weight is in the pictures. Compress PDF first recompresses embedded images. It does not subset fonts, and it does not rebuild the content streams the way a desktop compressor can. When that does not shrink the file, it renders each page as a JPEG picture and rebuilds the PDF, and keeps that rebuild only when it is smaller. A text-only report often barely shrinks, and a page-picture rebuild means the text can no longer be selected. When the savings are under about 5 percent, the page says so, and the honest result is to keep the original.",
      },
      {
        b:
          "Regular keeps the pictures closer to the original. Strong uses a lower JPEG quality and a smaller maximum edge, so the pictures get softer. Try Regular first. Use Strong when the file still has to be smaller and a softer photo is acceptable.",
      },
      { h: "A photo-heavy report" },
      {
        p:
          "This is the case Compress PDF is for: a photo essay, a scan of ordinary JPEG pages, or a report you need to email. You see the original size, the new size, and the percentage saved before you rely on the download. Fax images, JPEG 2000, and some CMYK pictures are left as they are when the browser cannot decode them. If the rewritten file is not smaller, the download is the file you started with.",
      },
      {
        p:
          "The text stays selectable when the image recompression shrinks the file, because that path only replaces embedded images it can decode. When the tool instead rebuilds the PDF from page pictures, the text can no longer be selected or copied, and the result message says so. A very large PDF can still run out of memory, especially on a phone, because the work uses this device. Nothing is uploaded.",
      },
      { h: "When the pictures are not in a PDF yet" },
      {
        p:
          "Camera photos that you plan to staple into one document should be shrunk before they become pages. [[image-compressor|Compress Image]] shows the original size next to the new size. JPEG and WebP have a quality control. Keeping PNG is lossless and often barely shrinks. Then [[pdf-toolkit|Images to PDF]] stacks JPG or PNG files into one document, and you can cap the width so a camera photo does not land at full sensor size. If you select more than three images, the button uses the first three.",
      },
      { h: "When the file is long, not heavy" },
      {
        p:
          "Ten pages of a contract do not need to be smaller. They need to be the ten pages the other person asked for, or they need a blank page removed.",
      },
      {
        l: [
          "[[pdf-toolkit|Split PDF]] keeps a range such as 1-3, 5, or writes every page as its own PDF inside a zip.",
          "[[organize-pdf|Organize PDF]] reorders one file and drops a page you do not want. It does not join two documents. Merge first if the pages are still in separate files.",
          "[[rotate-pdf|Rotate PDF]] turns a whole page that came out sideways. If only a photo on an upright page is sideways, rotating the PDF turns the text as well. Export the page as a PNG and use [[image-rotator|Rotate Image]].",
        ],
      },
      { h: "When you need the words, not a smaller file" },
      {
        p:
          "[[pdf-toolkit|PDF to Text]] reads the text layer and can come back empty on a scan. That is not a failure you fix by running it again. Export a page as a PNG with PDF to Images, then open that PNG in [[image-to-text|Image to Text]]. The picture is not uploaded. The OCR engine and the language data are downloaded the first time you use a language. It is recognition, not a guaranteed transcript, and it does not translate.",
      },
      { h: "What this site will not do to a PDF" },
      {
        l: [
          "PDF to Word and PDF to PowerPoint upload the file to the conversion server and delete it afterward.",
          "There is no tool that removes a password. [[protect-pdf|Protect PDF]] can add standard 128-bit RC4 protection. It stores only the first 32 characters, it will not replace a password that is already set, and it cannot recover a password you forget.",
          "There is no editor for rewriting the sentences already on a page.",
          "[[watermark-pdf|Watermark PDF]] and [[pdf-page-numbers|Page Numbers]] add a stamp or a number. They do not make the file smaller.",
        ],
      },
      { h: "A path that matches a 25 MB photo PDF" },
      {
        s: "Confirm the weight is pictures",
        p:
          "If you can select the captions but the pages are full of photos, open Compress PDF. If you cannot select anything, the pages are images. Compress PDF is still the right first try, because those images are what it recompresses.",
      },
      {
        s: "Run Regular, then read the sizes",
        p:
          "The page shows the original size, the new size, and the percentage. If Regular is already under the mail limit, stop. Softening the pictures further does not help a file that already fits.",
      },
      {
        s: "Use Strong only if the file still does not fit",
        p:
          "Open the download and look at a photo page, not only the file size. Strong is a lower JPEG quality and a smaller edge. If the photos are the point of the document, a softer file can be the wrong trade.",
      },
      {
        s: "If it barely moved, change the job",
        p:
          "A text-only file that stays the same size is finished. Send it another way, or split out the pages you actually need. Do not keep re-running the same PDF through Strong and expecting a different kind of compression.",
      },
      { h: "Where the file goes" },
      {
        p:
          "For the browser PDF tools in this guide, the PDF stays in the browser tab. PDF to Word and PDF to PowerPoint, named above, upload the file to the conversion server and delete it afterward. Closing or refreshing the page drops it from the tool. The original on your computer is not replaced until you choose to replace it. Write the password down before you close the tab if you used Protect PDF. This site never sees that password and cannot email it back.",
      },
    ],
  },
  {
    slug: "which-image-file-to-send",
    metaTitle: "JPG, PNG, or WebP: Which Image File to Send",
    title: "Which Image File to Send",
    description:
      "A form that rejects a picture is usually asking for a format, a pixel size, or a file size. This is how those three jobs map to the image tools on Toolbox Hub, including the limits.",
    date: "2026-11-30",
    updated: "2026-11-30",
    readingTime: "8 min read",
    category: "Images",
    blocks: [
      {
        p:
          "\"Send the picture\" is three different requests. One is a format: the form wants JPG and you have a PNG. One is a pixel size: the picture is 4000 pixels wide and the page will show it at 800. One is a file size: the bytes are over the limit. [[image-format-converter|Image Converter]], [[image-resizer|Resize Image]], and [[image-compressor|Compress Image]] each do one of those. Using the wrong one is why a file comes back the same size.",
      },
      { h: "Format, pixels, then bytes" },
      {
        p:
          "Change the format only when the destination named one. Then set the pixel size to something close to how the picture will be shown. Then compress, if the file is still too heavy. Compressing a 4000 pixel photo spends its effort on pixels you were going to throw away. Resize first.",
      },
      {
        b:
          "A larger pixel size does not add detail. Resize Image says so when the output is bigger than the source. Upscaling a soft photo does not make it sharp.",
      },
      { h: "JPG, PNG, and WebP on this site" },
      {
        l: [
          "**JPG** has no transparency. A logo with a clear background becomes a filled background. Keep PNG if that background has to stay clear. The quality slider applies to JPG.",
          "**PNG** here is a lossless canvas encode. It often saves little or nothing and can make the file larger. This is not a PNG quantizer. If a photo needs to be smaller and PNG is optional, choose JPG or WebP yourself.",
          "**WebP** uses the quality slider, like JPG. Use it when the destination accepts WebP. Do not convert a WebP back and forth. Each lossy save spends a little more.",
          "**BMP** and **ICO** ignore the quality slider. ICO is for a small icon. A square logo that should become a 64×64 favicon is [[favicon-generator|Favicon Generator]], which square-crops. Image Converter can also write an ICO.",
        ],
      },
      { h: "GIF and a transparent logo" },
      {
        p:
          "GIF animation is not kept. Compress Image, Resize Image, Crop Image, and Rotate Image give you a still of the first frame, and the page says so. If the animation is the thing you needed to send, none of these pages is the right job.",
      },
      {
        p:
          "A screenshot of an interface, with flat color and hard edges, is a bad candidate for a low-quality JPG. The edges ring. PNG is the format that keeps those edges, even when the file does not get much smaller. A photograph is the opposite: JPG or WebP at a moderate quality is usually the file a person can email.",
      },
      { h: "The shape is a different job" },
      {
        p:
          "[[image-cropper|Crop Image]] throws away everything outside one rectangle: 1:1, 4:5, 16:9, 9:16, or the box you drag. The download matches that rectangle. [[image-rotator|Rotate Image]] turns in 90 degree steps or flips. It does not offer 15 degrees, because a partial turn would add empty corners. Turn the picture before you crop if the subject is sideways. Image Converter can turn by a right angle in the same pass as a format change. It is still not a free angle.",
      },
      { h: "Words in the picture are not a format" },
      {
        p:
          "[[image-to-text|Image to Text]] reads a screenshot, a slide, or a photo of a page. It does not convert the file to JPG, and it does not translate. Pick the language of the script in the image before you run it. A Chinese screenshot read with the English model misses most of the characters. The first use of a language downloads the OCR data. Handwriting and tiny type are less reliable than a clean screenshot. Crop to the paragraph if the picture is mostly background.",
      },
      {
        p:
          "A scanned PDF is not an image until you make it one. [[pdf-toolkit|PDF to Text]] is empty when there is no text layer. PDF to Images writes a PNG, and that PNG is what Image to Text can read.",
      },
      { h: "A data URI is larger, not smaller" },
      {
        p:
          "[[image-to-base64|Image to Base64]] turns a file into a string you can paste into HTML or CSS. The string is about a third larger than the file. That suits a small icon. It is the wrong move for a photograph you are trying to email.",
      },
      { h: "A stamp is not a conversion" },
      {
        p:
          "[[image-watermark|Watermark Image]] puts text or a logo on the picture. Text and the image stamp share one position, so they overlap when you use both. Characters render only if this device already has a font for them. The page does not bundle a CJK or Arabic font for watermarks. If you needed the words that are already in the photo, that is Image to Text, not a watermark.",
      },
      { h: "Two files people actually send" },
      {
        s: "A phone photo of a receipt, rejected for size",
        p:
          "Resize Image to a width someone can read, often 1280 or 1600, with the aspect ratio left on. Then Compress Image as JPEG if the file is still over the limit. Do not keep PNG unless you need a lossless copy. Do not upscale.",
      },
      {
        s: "A logo with a clear background, rejected as JPG",
        p:
          "Stay on PNG if the background has to remain clear. JPG will fill it. If the destination insists on JPG, you have accepted a filled background. Image Converter is the page that makes that choice visible. Compress Image will not invent transparency that JPG cannot store.",
      },
      { h: "What stays on this device" },
      {
        p:
          "These pages draw the picture on a canvas in the browser. The file is not uploaded, and no account is required. A very large photo can be slow or run out of memory on a phone. Keep the original. A JPG saved again loses a little more, so the next edit should start from the file you had, not from the export.",
      },
    ],
  },
  {
    slug: "prepare-a-video-without-uploading",
    metaTitle: "Prepare a Video Without Uploading It",
    title: "Prepare a Video Without Uploading It",
    description:
      "Trim copies the frames. Compress, resize, and burned-in captions re-encode them. This is which Toolbox Hub video page matches the file you have, and the limits of doing it in a browser tab.",
    date: "2026-11-30",
    updated: "2026-12-12",
    readingTime: "9 min read",
    category: "Video",
    blocks: [
      {
        p:
          "A video that will not send is usually one of four files: too long, too heavy, the wrong shape, or missing captions the player can see. Those are [[video-trimmer|Video Trimmer]], [[video-compressor|Video Compressor]], [[video-resizer|Resize Video]] or [[video-cropper|Crop Video]], and [[add-subtitles|Add Subtitles]]. They all run in this browser. None of them is a downloader for YouTube, TikTok, or any other site. You need a file you already have.",
      },
      { h: "The first run downloads an engine, not your video" },
      {
        p:
          "The first video job in a browser downloads an ffmpeg engine from a third-party CDN. Later jobs reuse it. The video you selected is not sent to a Toolbox Hub server. Keep the tab open. A long video, or a phone with little free memory, can be slow or fail. A short clip on a desktop is the comfortable case.",
      },
      { h: "Cutting time without spending the picture" },
      {
        p:
          "Video Trimmer keeps the span between a start and an end and copies the audio and video streams. The kept frames are the source frames, which is why a trim is quick and does not add another generation of compression. A stream copy can only start on a keyframe, so the cut can land a fraction of a second, sometimes longer, away from the slider. The minimum span is a tenth of a second. If a player stutters on the result, re-encode that file once with [[video-converter|Video Converter]].",
      },
      {
        b:
          "Trim when you can throw away the head or the tail. Compress when you need the whole clip and the file is the problem. Trimming also makes a file smaller, but that is because you kept less of it, not because the pictures were recompressed.",
      },
      { h: "Making the whole file smaller" },
      {
        p:
          "Video Compressor re-encodes to H.264 in an MP4. Quality uses a CRF slider from 18 to 32. A lower number keeps more detail and a larger file. The control starts at 28. Bitrate pins the video to a megabit rate from 0.5 to 10. Target size starts from a megabyte budget and derives a bitrate from the clip's real duration, so wait until that duration is known. Audio is AAC at 128 kbps. Compression always spends some picture quality. The page does not promise a savings percentage before the encode finishes.",
      },
      { h: "Frame size and a vertical crop" },
      {
        p:
          "Resize Video uses 1080p, 720p, 480p, 360p, or a size you type. Keep aspect ratio is on by default, so the picture is scaled to fit instead of stretched. A larger frame does not add detail. The encoder needs even width and height, so the output can differ by a pixel from what you typed. A portrait clip uses a portrait frame for the presets.",
      },
      {
        p:
          "Crop Video keeps one rectangle for the whole duration. Use 9:16 or 4:5 when a landscape clip needs a vertical frame, 1:1 for a square, or 16:9 to drop empty bars. The preview is muted so you can line the frame up. The exported MP4 keeps the soundtrack when the file has one. The whole duration is cropped, not a single frame. If you also need to drop time, trim separately. These pages do one job each.",
      },
      { h: "Joining clips" },
      {
        p:
          "[[video-merger|Video Merger]] joins clips in the order you set and re-encodes once to H.264. You can add up to ten. If you add more than three, the run uses the first three. Clips with different frame sizes are scaled and padded to match, and a clip with no audio track gets silence, so mixed resolutions no longer fail the merge.",
      },
      { h: "Captions in the picture, or in a file" },
      {
        p:
          "[[add-subtitles|Add Subtitles]] burns an SRT, VTT, ASS, SSA, or SBV file into the picture and downloads an MP4. It does not edit that subtitle file, and it does not hand one back. If every cue is early or late by the same amount, correct the file before you burn it in.",
      },
      {
        p:
          "Latin, common accented European letters, Greek, and Cyrillic use Noto Sans Regular. When the subtitle needs Simplified Chinese, a Noto Sans CJK subset loads on demand. Japanese, Korean, Arabic, Hebrew, Thai, and emoji are still outside those fonts. If the page lists characters before you export, leave those in the subtitle file. A player that loads captions can use its own fonts for scripts this page cannot burn.",
      },
      { h: "A GIF, a soundtrack, and stills" },
      {
        l: [
          "[[video-to-gif|Video to GIF]] builds a palette from the clip and refuses anything longer than 30 seconds. The result has no audio. Fast motion and a wide frame make a large file.",
          "[[video-to-audio|Video to Audio]] saves the soundtrack as MP3, AAC, WAV, OGG, Opus, or FLAC. If the file has no audio track, the extract fails instead of writing a silent file.",
          "[[video-frame-capture|Video Frame Capture]] saves stills from a file you already have, in this browser. One capture is the frame on the slider. A batch spreads frames evenly across the duration, on the clock, not on the cuts. It does not detect a scene change, and it does not read timestamps from a subtitle file. It does not download a video.",
        ],
      },
      { h: "A 12 minute screen recording that should be a short MP4" },
      {
        s: "Cut the span first",
        p:
          "If two minutes of the recording are the part you want to send, trim that span. Stream copy keeps those frames. You have not spent a generation of compression yet.",
      },
      {
        s: "Shrink the frame if it is a full-desktop capture",
        p:
          "A 1080p or larger screen recording that will be watched in a window can go to 720p. Leave keep aspect ratio on. Do not pick a size larger than the source and expect a sharper picture.",
      },
      {
        s: "Compress the result if it still will not send",
        p:
          "Start at CRF 28. A screen recording often tolerates a higher CRF than a detailed camera clip. Watch the preview. Target size is the mode for a hard megabyte cap, and it needs the real duration.",
      },
      {
        s: "Add captions only if the player will not load a file",
        p:
          "If you can ship an SRT next to the MP4, edit that file and stop. Burn the captions in when the destination shows the video alone. Check the font warning before you export.",
      },
      { h: "What a tab will not do" },
      {
        p:
          "It will not fetch a video from a streaming site. It will not invent frames that were never recorded, so slow motion only stretches frames that exist. It will not cut a stream-copy trim on an arbitrary frame. The jobs above each do one thing: none of them is a multi-track timeline with transitions or a separate text track. It will not burn Japanese, Korean, Arabic, Hebrew, Thai, or emoji with the bundled fonts; Simplified Chinese uses an on-demand subset. And a phone may run out of memory on a long file, because the work uses this device. Those limits are the reason the pages say them before you click.",
      },
    ],
  },
];
