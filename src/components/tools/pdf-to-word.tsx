"use client";

import { ServerOfficeConvert } from "./server-office-convert";

export default function PdfToWord() {
  return (
    <ServerOfficeConvert
      kind="pdf-to-word"
      slug="pdf-to-word"
      accept="application/pdf,.pdf"
      acceptExt={[".pdf"]}
      acceptLabel="Drop a PDF, or click to choose one"
      runLabel="Convert to Word"
      outputExt="docx"
    />
  );
}
