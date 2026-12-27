"use client";

import { ServerOfficeConvert } from "./server-office-convert";

export default function PdfToPowerpoint() {
  return (
    <ServerOfficeConvert
      kind="pdf-to-powerpoint"
      slug="pdf-to-powerpoint"
      accept="application/pdf,.pdf"
      acceptExt={[".pdf"]}
      acceptLabel="Drop a PDF, or click to choose one"
      runLabel="Convert to PowerPoint"
      outputExt="pptx"
    />
  );
}
