import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { renderLlmsFullTxt, renderLlmsTxt } from "../src/lib/llms-txt.ts";

const root = process.cwd();
const llms = renderLlmsTxt();
const full = renderLlmsFullTxt();
writeFileSync(join(root, "public/llms.txt"), llms);
writeFileSync(join(root, "public/llms-full.txt"), full);
const bytes = (text) => Buffer.byteLength(text);
console.log(`llms: public/llms.txt (${bytes(llms)} bytes), public/llms-full.txt (${bytes(full)} bytes)`);
