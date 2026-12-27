"use client";

import { ServerOfficeConvert } from "./server-office-convert";

export default function PowerpointToPdf() {
  return (
    <ServerOfficeConvert
      kind="powerpoint-to-pdf"
      slug="powerpoint-to-pdf"
      accept=".ppt,.pptx,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation"
      acceptExt={[".ppt",".pptx"]}
      acceptLabel="Drop a PowerPoint file (.ppt or .pptx), or click to choose one"
      runLabel="Convert to PDF"
      outputExt="pdf"
    />
  );
}
