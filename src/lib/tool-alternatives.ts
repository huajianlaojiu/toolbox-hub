import type { ToolAlternative } from "@/lib/tool-content";

/**
 * 英文工具页上的「换一页」。有链接的条目指向已经上线、并且可索引的工具。
 * 没有链接的条目只说明这一页做不到的事，不把读者送进 noindex 页。
 * 只挂在 getToolContent 的英文结果上；整篇译文替换时不带这组句子，避免中英混排。
 */
export const toolAlternatives: Record<string, ToolAlternative[]> = {
  "pdf-to-word": [
    {
      when: "You only need the words in a text file, not a Word layout.",
      href: "/tools/pdf-to-text/",
      label: "PDF to Text",
    },
    {
      when: "You need slides instead of a Word document.",
      href: "/tools/pdf-to-powerpoint/",
      label: "PDF to PowerPoint",
    },
  ],
  "pdf-to-powerpoint": [
    {
      when: "You need a Word document instead of slides.",
      href: "/tools/pdf-to-word/",
      label: "PDF to Word",
    },
    {
      when: "You only need page pictures, not editable slides.",
      href: "/tools/pdf-to-images/",
      label: "PDF to Images",
    },
  ],
  "word-to-pdf": [
    {
      when: "You already have a PDF and need Word again.",
      href: "/tools/pdf-to-word/",
      label: "PDF to Word",
    },
    {
      when: "You only need the text of a PDF, not a Word file.",
      href: "/tools/pdf-to-text/",
      label: "PDF to Text",
    },
  ],
  "powerpoint-to-pdf": [
    {
      when: "You already have a PDF and need slides again.",
      href: "/tools/pdf-to-powerpoint/",
      label: "PDF to PowerPoint",
    },
    {
      when: "You only need page pictures of the PDF, not slides.",
      href: "/tools/pdf-to-images/",
      label: "PDF to Images",
    },
  ],

  "pdf-toolkit": [
    {
      when: "The PDF is one file and it is large because of the pictures inside it.",
      href: "/tools/compress-pdf/",
      label: "Compress PDF",
    },
    {
      when: "The pages are already in one file and they are in the wrong order, or one of them should be dropped.",
      href: "/tools/organize-pdf/",
      label: "Organize PDF",
    },
    {
      when: "A whole page is sideways. Rotating here is not a tab in this toolkit.",
      href: "/tools/rotate-pdf/",
      label: "Rotate PDF",
    },
    {
      when: "PDF to text came back empty because the page is a scan. Export a PNG, then read the picture.",
      href: "/tools/image-to-text/",
      label: "Image to Text",
    },
  ],
  "compress-pdf": [
    {
      when: "You need fewer pages, not a smaller picture of the same pages.",
      href: "/tools/split-pdf/",
      label: "Split PDF",
    },
    {
      when: "The pages are pictures on your computer and are not in a PDF yet. Shrink those first, then build the PDF.",
      href: "/tools/image-compressor/",
      label: "Compress Image",
    },
    {
      when: "The file is a video, not a document.",
      href: "/tools/video-compressor/",
      label: "Video Compressor",
    },
  ],
  "rotate-pdf": [
    {
      when: "The page is upright and only a photo on it is sideways. Export the page, then turn the picture.",
      href: "/tools/image-rotator/",
      label: "Rotate Image",
    },
    {
      when: "The page is facing the right way and it is in the wrong place in the file.",
      href: "/tools/organize-pdf/",
      label: "Organize PDF",
    },
    {
      when: "You need one page out of the file, not a turn.",
      href: "/tools/split-pdf/",
      label: "Split PDF",
    },
  ],
  "organize-pdf": [
    {
      when: "The pages you want are still in different PDFs.",
      href: "/tools/merge-pdf/",
      label: "Merge PDF",
    },
    {
      when: "The order is fine and a page is sideways.",
      href: "/tools/rotate-pdf/",
      label: "Rotate PDF",
    },
    {
      when: "You want a copy of a range and the original file should stay complete.",
      href: "/tools/split-pdf/",
      label: "Split PDF",
    },
  ],
  "watermark-pdf": [
    {
      when: "You are marking a picture, not a PDF.",
      href: "/tools/image-watermark/",
      label: "Watermark Image",
    },
    {
      when: "You want a page number in the margin, not a draft stamp.",
      href: "/tools/pdf-page-numbers/",
      label: "Page Numbers",
    },
    {
      when: "The file should ask for a password before it opens.",
      href: "/tools/protect-pdf/",
      label: "Protect PDF",
    },
  ],
  "pdf-page-numbers": [
    {
      when: "You want the word DRAFT or a logo, not a count.",
      href: "/tools/watermark-pdf/",
      label: "Watermark PDF",
    },
    {
      when: "The packet is still several files, so the count cannot run across all of them yet.",
      href: "/tools/merge-pdf/",
      label: "Merge PDF",
    },
    {
      when: "A blank page should be removed before you number what remains.",
      href: "/tools/organize-pdf/",
      label: "Organize PDF",
    },
  ],
  "protect-pdf": [
    {
      when: "The file should stay open, and you only want a visible draft mark.",
      href: "/tools/watermark-pdf/",
      label: "Watermark PDF",
    },
    {
      when: "You need the words out of a PDF that is not already protected. This page does not unlock a file.",
      href: "/tools/pdf-to-text/",
      label: "PDF to Text",
    },
  ],
  "image-compressor": [
    {
      when: "The picture has more pixels than the destination asked for. Fewer pixels usually save more than another quality pass.",
      href: "/tools/image-resizer/",
      label: "Resize Image",
    },
    {
      when: "The destination rejected the format, or a transparent background has to become a JPG.",
      href: "/tools/image-format-converter/",
      label: "Image Converter",
    },
    {
      when: "The heavy file is a PDF full of pictures, not a single photo.",
      href: "/tools/compress-pdf/",
      label: "Compress PDF",
    },
  ],
  "image-resizer": [
    {
      when: "The pixel size is already right and only the file is too heavy.",
      href: "/tools/image-compressor/",
      label: "Compress Image",
    },
    {
      when: "You need one region, not a scaled copy of the whole picture.",
      href: "/tools/image-cropper/",
      label: "Crop Image",
    },
    {
      when: "The picture is sideways and should be turned before you scale it.",
      href: "/tools/image-rotator/",
      label: "Rotate Image",
    },
  ],
  "image-cropper": [
    {
      when: "You need the whole picture at a new pixel size.",
      href: "/tools/image-resizer/",
      label: "Resize Image",
    },
    {
      when: "The subject is sideways and you have not turned it yet.",
      href: "/tools/image-rotator/",
      label: "Rotate Image",
    },
  ],
  "image-rotator": [
    {
      when: "You also need to throw away everything outside a rectangle.",
      href: "/tools/image-cropper/",
      label: "Crop Image",
    },
    {
      when: "You need a format change in the same pass as a right-angle turn.",
      href: "/tools/image-format-converter/",
      label: "Image Converter",
    },
    {
      when: "The sideways thing is a PDF page, not a picture file.",
      href: "/tools/rotate-pdf/",
      label: "Rotate PDF",
    },
  ],
  "image-format-converter": [
    {
      when: "The format is already the one you need, and the file is too heavy.",
      href: "/tools/image-compressor/",
      label: "Compress Image",
    },
    {
      when: "You need the words in the picture, not a new file format.",
      href: "/tools/image-to-text/",
      label: "Image to Text",
    },
    {
      when: "A square logo should become a 64×64 favicon, which is a crop as well as a file.",
      href: "/tools/favicon-generator/",
      label: "Favicon Generator",
    },
  ],
  "image-watermark": [
    {
      when: "You are stamping a PDF, not a picture.",
      href: "/tools/watermark-pdf/",
      label: "Watermark PDF",
    },
    {
      when: "You need the words already in the photo, not a new line of text on top.",
      href: "/tools/image-to-text/",
      label: "Image to Text",
    },
  ],
  "image-to-text": [
    {
      when: "The PDF already has a text layer. Reading the picture is the wrong job.",
      href: "/tools/pdf-to-text/",
      label: "PDF to Text",
    },
    {
      when: "You need a PNG of the page before this page can read it.",
      href: "/tools/pdf-to-images/",
      label: "PDF to Images",
    },
    {
      when: "You need a different image format, not the words.",
      href: "/tools/image-format-converter/",
      label: "Image Converter",
    },
  ],
  "image-to-base64": [
    {
      when: "You need a smaller image file. A data URI is about a third larger than the file.",
      href: "/tools/image-compressor/",
      label: "Compress Image",
    },
    {
      when: "You need a format change, not a string you can paste into CSS.",
      href: "/tools/image-format-converter/",
      label: "Image Converter",
    },
  ],
  "video-trimmer": [
    {
      when: "You need the whole clip in a smaller file, not a shorter span.",
      href: "/tools/video-compressor/",
      label: "Video Compressor",
    },
    {
      when: "You need to join clips, not cut one.",
      href: "/tools/video-merger/",
      label: "Video Merger",
    },
    {
      when: "The result stutters because the cut did not land on a keyframe. Re-encode that file.",
      href: "/tools/video-converter/",
      label: "Video Converter",
    },
  ],
  "video-compressor": [
    {
      when: "You can drop the start or the end and you want to keep the original frames.",
      href: "/tools/video-trimmer/",
      label: "Video Trimmer",
    },
    {
      when: "The frame itself is larger than it needs to be.",
      href: "/tools/video-resizer/",
      label: "Resize Video",
    },
    {
      when: "A player refused the container and size is not the problem.",
      href: "/tools/video-converter/",
      label: "Video Converter",
    },
  ],
  "video-merger": [
    {
      when: "You have one clip and you only need part of it.",
      href: "/tools/video-trimmer/",
      label: "Video Trimmer",
    },
    {
      when: "The clips do not share a frame size. Make them match before you join them.",
      href: "/tools/video-resizer/",
      label: "Resize Video",
    },
    {
      when: "The joined file is still too large to send.",
      href: "/tools/video-compressor/",
      label: "Video Compressor",
    },
  ],
  "video-converter": [
    {
      when: "You want a smaller MP4, not a different container.",
      href: "/tools/video-compressor/",
      label: "Video Compressor",
    },
    {
      when: "You want a shorter clip and the current format already plays.",
      href: "/tools/video-trimmer/",
      label: "Video Trimmer",
    },
  ],
  "video-resizer": [
    {
      when: "You need one rectangle, not a scaled copy of the whole frame.",
      href: "/tools/video-cropper/",
      label: "Crop Video",
    },
    {
      when: "The frame size is fine and the file is the problem.",
      href: "/tools/video-compressor/",
      label: "Video Compressor",
    },
  ],
  "video-cropper": [
    {
      when: "You need the whole frame at a smaller size.",
      href: "/tools/video-resizer/",
      label: "Resize Video",
    },
    {
      when: "You need to drop time, not the edges of the picture.",
      href: "/tools/video-trimmer/",
      label: "Video Trimmer",
    },
  ],
  "add-subtitles": [
    {
      when: "You need a shorter clip, and the words are not the problem.",
      href: "/tools/video-trimmer/",
      label: "Video Trimmer",
    },
    {
      when: "A player refused the container, and burning words into the picture is not the job.",
      href: "/tools/video-converter/",
      label: "Video Converter",
    },
    {
      when: "The words are Japanese, Korean, Arabic, Hebrew, Thai, or emoji. Simplified Chinese is covered by an on-demand font, but those other scripts are not. Keep unsupported words in the subtitle file you already have. This page does not edit that file, and it does not hand one back.",
    },
  ],
  "subtitle-editor": [
    {
      when: "The player will not load a separate caption file, and the letters are in the bundled Latin, Greek, or Cyrillic font.",
      href: "/tools/add-subtitles/",
      label: "Add Subtitles",
    },
    {
      when: "You need a still from the video, not a change to the text. Frames are spaced on the clock, not on each cue.",
      href: "/tools/video-frame-capture/",
      label: "Video Frame Capture",
    },
  ],
  "video-to-gif": [
    {
      when: "The clip is longer than 30 seconds. Cut it down first. This page refuses a longer span.",
      href: "/tools/video-trimmer/",
      label: "Video Trimmer",
    },
    {
      when: "You need the sound. A GIF from this page has no audio.",
      href: "/tools/video-to-audio/",
      label: "Video to Audio",
    },
  ],
  "video-to-audio": [
    {
      when: "You still need the picture.",
      href: "/tools/video-converter/",
      label: "Video Converter",
    },
    {
      when: "You only need a short piece of the soundtrack.",
      href: "/tools/audio-trimmer/",
      label: "Audio Trimmer",
    },
  ],
  "color-converter": [
    {
      when: "You need the contrast ratio of text on a background. This page does not measure contrast.",
      href: "/tools/contrast-checker/",
      label: "Contrast Checker",
    },
    {
      when: "You need a set of related colors from one hex value, not a single conversion.",
      href: "/tools/color-palette/",
      label: "Color Palette",
    },
  ],
  "age-calculator": [
    {
      when: "You need years, months, and days between two dates, or a weekday count.",
      href: "/tools/date-difference/",
      label: "Date Difference",
    },
    {
      when: "You need a countdown to one date, not completed years.",
      href: "/tools/days-until/",
      label: "Days Until",
    },
  ],
  "days-until": [
    {
      when: "You need the calendar gap between two dates, weekdays, or an inclusive count.",
      href: "/tools/date-difference/",
      label: "Date Difference",
    },
    {
      when: "You need completed years from a birth date. This page does not compute an age.",
      href: "/tools/age-calculator/",
      label: "Age Calculator",
    },
  ],
  "list-sorter": [
    {
      when: "You need each line once, not a new order.",
      href: "/tools/duplicate-line-remover/",
      label: "Duplicate Line Remover",
    },
    {
      when: "Mixed case is why A to Z looks wrong. Make the case consistent first.",
      href: "/tools/text-case-converter/",
      label: "Text Case Converter",
    },
  ],
  "factorial-calculator": [
    {
      when: "You need to know whether a number is prime, not the product from 1 through n.",
      href: "/tools/prime-checker/",
      label: "Prime Checker",
    },
    {
      when: "You need the greatest common factor or the least common multiple.",
      href: "/tools/gcf-calculator/",
      label: "GCF and LCM",
    },
  ],
  "length-converter": [
    {
      when: "The figure is an area. Squaring a length conversion is not what this page does.",
      href: "/tools/area-converter/",
      label: "Area Converter",
    },
    {
      when: "The figure is a volume or a capacity.",
      href: "/tools/volume-converter/",
      label: "Volume Converter",
    },
  ],
  "area-converter": [
    {
      when: "The figure is a length, not a square measure.",
      href: "/tools/length-converter/",
      label: "Length Converter",
    },
    {
      when: "The figure is a volume.",
      href: "/tools/volume-converter/",
      label: "Volume Converter",
    },
  ],
  "volume-converter": [
    {
      when: "The ounce is a weight, not a fluid ounce.",
      href: "/tools/weight-converter/",
      label: "Weight Converter",
    },
    {
      when: "The figure is an area, such as a floor plan.",
      href: "/tools/area-converter/",
      label: "Area Converter",
    },
  ],
  "weight-converter": [
    {
      when: "The ounce is a fluid ounce in a recipe, not a mass.",
      href: "/tools/volume-converter/",
      label: "Volume Converter",
    },
    {
      when: "You want a BMI category from a height and a weight, not a unit conversion.",
      href: "/tools/bmi-calculator/",
      label: "BMI Calculator",
    },
  ],
  "time-converter": [
    {
      when: "You need the calendar gap between two dates. A month here is 30 days.",
      href: "/tools/date-difference/",
      label: "Date Difference",
    },
    {
      when: "You have a Unix timestamp, not a duration.",
      href: "/tools/timestamp-converter/",
      label: "Timestamp Converter",
    },
  ],
  "merge-pdf": [
    {
      when: "The pages are already in one file and you only need to reorder or drop some of them.",
      href: "/tools/organize-pdf/",
      label: "Organize PDF",
    },
    {
      when: "You need a range from one PDF, not a join of separate files.",
      href: "/tools/split-pdf/",
      label: "Split PDF",
    },
    {
      when: "The pictures are still JPG or PNG files and are not in a PDF yet.",
      href: "/tools/images-to-pdf/",
      label: "Images to PDF",
    },
  ],
  "split-pdf": [
    {
      when: "The pages you want are still in different PDFs.",
      href: "/tools/merge-pdf/",
      label: "Merge PDF",
    },
    {
      when: "You want to reorder or delete pages and keep one file, not extract a copy.",
      href: "/tools/organize-pdf/",
      label: "Organize PDF",
    },
    {
      when: "You need each page as a PNG, not as a smaller PDF.",
      href: "/tools/pdf-to-images/",
      label: "PDF to Images",
    },
  ],
  "images-to-pdf": [
    {
      when: "The pictures are already pages inside a PDF and you only need some of them.",
      href: "/tools/split-pdf/",
      label: "Split PDF",
    },
    {
      when: "Camera photos are too heavy before you staple them into a PDF.",
      href: "/tools/image-compressor/",
      label: "Compress Image",
    },
    {
      when: "The file is already a PDF and it is large because of the pictures inside it.",
      href: "/tools/compress-pdf/",
      label: "Compress PDF",
    },
  ],
  "pdf-to-images": [
    {
      when: "You need the words as text, and the PDF already has a text layer.",
      href: "/tools/pdf-to-text/",
      label: "PDF to Text",
    },
    {
      when: "You only need one page as a picture. Split that page first.",
      href: "/tools/split-pdf/",
      label: "Split PDF",
    },
    {
      when: "The words are only inside a scan picture and you need OCR.",
      href: "/tools/image-to-text/",
      label: "Image to Text",
    },
  ],
  "pdf-to-text": [
    {
      when: "The box came back empty because the pages are pictures of text.",
      href: "/tools/image-to-text/",
      label: "Image to Text",
    },
    {
      when: "You need a PNG of the page, not the words.",
      href: "/tools/pdf-to-images/",
      label: "PDF to Images",
    },
    {
      when: "You only need some pages before you copy the text.",
      href: "/tools/split-pdf/",
      label: "Split PDF",
    },
  ],
};
