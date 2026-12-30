/**
 * 工具名是动词短语，或 “Image to Base64” 这种不能加 the 的名字时，
 * 「About the Compress Image」读起来不像英文。
 * 名词名（Video Compressor）仍走原来的 “the {title}” 模板，这里返回 null。
 */
const VERB_HEADINGS: Record<string, { about: string; how: string; where: string }> = {
  "Compress Image": {
    about: "About the image compressor",
    how: "How to use the image compressor",
    where: "Where people use the image compressor",
  },
  "Compress PDF": {
    about: "About the PDF compressor",
    how: "How to use the PDF compressor",
    where: "Where people use the PDF compressor",
  },
  "Crop Image": {
    about: "About the image cropper",
    how: "How to use the image cropper",
    where: "Where people use the image cropper",
  },
  "Crop Video": {
    about: "About the video cropper",
    how: "How to use the video cropper",
    where: "Where people use the video cropper",
  },
  "Resize Image": {
    about: "About the image resizer",
    how: "How to use the image resizer",
    where: "Where people use the image resizer",
  },
  "Resize Video": {
    about: "About the video resizer",
    how: "How to use the video resizer",
    where: "Where people use the video resizer",
  },
  "Rotate Image": {
    about: "About the image rotator",
    how: "How to use the image rotator",
    where: "Where people use the image rotator",
  },
  "Rotate PDF": {
    about: "About the PDF rotator",
    how: "How to use the PDF rotator",
    where: "Where people use the PDF rotator",
  },
  "Organize PDF": {
    about: "About organizing a PDF",
    how: "How to organize a PDF",
    where: "Where people organize a PDF",
  },
  "Watermark Image": {
    about: "About watermarking an image",
    how: "How to watermark an image",
    where: "Where people watermark an image",
  },
  "Watermark PDF": {
    about: "About watermarking a PDF",
    how: "How to watermark a PDF",
    where: "Where people watermark a PDF",
  },
  "Protect PDF": {
    about: "About protecting a PDF",
    how: "How to protect a PDF",
    where: "Where people protect a PDF",
  },
  "Add Subtitles": {
    about: "About adding subtitles",
    how: "How to add subtitles",
    where: "Where people add subtitles",
  },
  "Add Page Numbers to a PDF": {
    about: "About adding page numbers to a PDF",
    how: "How to add page numbers to a PDF",
    where: "Where people add page numbers to a PDF",
  },
  "Merge, Split, and Convert PDF": {
    about: "About the PDF toolkit",
    how: "How to merge, split, or convert a PDF",
    where: "Where people merge, split, or convert a PDF",
  },
  "Flip, Rotate and Reverse Video": {
    about: "About flipping, rotating, or reversing a video",
    how: "How to flip, rotate, or reverse a video",
    where: "Where people flip, rotate, or reverse a video",
  },
  "Image to Base64": {
    about: "About converting an image to Base64",
    how: "How to convert an image to Base64",
    where: "Where people convert an image to Base64",
  },
  "Image to Text OCR": {
    about: "About reading text from an image",
    how: "How to read text from an image",
    where: "Where people read text from an image",
  },
  "Video to GIF": {
    about: "About turning a video into a GIF",
    how: "How to turn a video into a GIF",
    where: "Where people turn a video into a GIF",
  },
  "Video to Audio": {
    about: "About saving audio from a video",
    how: "How to save audio from a video",
    where: "Where people save audio from a video",
  },
  "Merge PDF": {
    about: "About merging PDFs",
    how: "How to merge PDFs",
    where: "Where people merge PDFs",
  },
  "Split PDF": {
    about: "About splitting a PDF",
    how: "How to split a PDF",
    where: "Where people split a PDF",
  },
  "Images to PDF": {
    about: "About turning images into a PDF",
    how: "How to turn images into a PDF",
    where: "Where people turn images into a PDF",
  },
  "PDF to Images": {
    about: "About turning PDF pages into images",
    how: "How to turn PDF pages into images",
    where: "Where people turn PDF pages into images",
  },
  "PDF to Text": {
    about: "About extracting text from a PDF",
    how: "How to extract text from a PDF",
    where: "Where people extract text from a PDF",
  },
  "PDF to Word": {
    about: "About converting a PDF to Word",
    how: "How to convert a PDF to Word",
    where: "Where people convert a PDF to Word",
  },
  "Word to PDF": {
    about: "About converting Word to PDF",
    how: "How to convert Word to PDF",
    where: "Where people convert Word to PDF",
  },
  "PDF to PowerPoint": {
    about: "About converting a PDF to PowerPoint",
    how: "How to convert a PDF to PowerPoint",
    where: "Where people convert a PDF to PowerPoint",
  },
  "PowerPoint to PDF": {
    about: "About converting PowerPoint to PDF",
    how: "How to convert PowerPoint to PDF",
    where: "Where people convert PowerPoint to PDF",
  },
  "Video Download": {
    about: "About downloading a video from a share link",
    how: "How to download a video from a share link",
    where: "Where people download a video from a share link",
  },
};

export function aboutHeading(title: string): string | null {
  return VERB_HEADINGS[title]?.about ?? null;
}

export function howHeading(title: string): string | null {
  return VERB_HEADINGS[title]?.how ?? null;
}

export function whereHeading(title: string): string | null {
  return VERB_HEADINGS[title]?.where ?? null;
}
