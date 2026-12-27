"use client";

import { ServerOfficeConvert } from "./server-office-convert";

export default function WordToPdf() {
  return (
    <ServerOfficeConvert
      kind="word-to-pdf"
      slug="word-to-pdf"
      accept=".doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      acceptExt={[".doc",".docx"]}
      acceptLabel="Drop a Word file (.doc or .docx), or click to choose one"
      runLabel="Convert to PDF"
      outputExt="pdf"
    />
  );
}
