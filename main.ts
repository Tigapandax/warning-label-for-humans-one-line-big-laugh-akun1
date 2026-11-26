// Warning Label for Humans — one-line entry writer.
//
// The entry is a single printed-style safety label for a human being.
// It lives here as one frozen string so the program's output is
// deterministic: the same label on every run, byte for byte.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const LABEL =
  "WARNING: Contains one (1) human who did not read the instructions, will not read the instructions, and will now ask you how it works.";

const OUTPUT_PATH = "/output/entry.txt";
const MAX_CHARS = 160;

// Count what a reader sees: Unicode code points, not UTF-16 units,
// so an emoji or accented letter counts once, the way the gate counts it.
function charCount(text: string): number {
  return [...text].length;
}

function problemsWith(text: string): string[] {
  const found: string[] = [];
  if (text.trim().length === 0) found.push("label is empty or only whitespace");
  if (charCount(text) < 1 || charCount(text) > MAX_CHARS) {
    found.push(`label is ${charCount(text)} characters, outside 1-${MAX_CHARS}`);
  }
  if (text.includes("\n") || text.includes("\r")) {
    found.push("label spans more than one line");
  }
  if (!text.startsWith("WARNING:") && !text.startsWith("CAUTION:")) {
    found.push("label does not open with a printed warning header");
  }
  for (const ch of text) {
    const code = ch.codePointAt(0) ?? 0;
    if (code < 0x20 || code === 0x7f) {
      found.push(`label holds a control character U+${code.toString(16).padStart(4, "0")}`);
      break;
    }
  }
  return found;
}

function main(): void {
  const issues = problemsWith(LABEL);
  if (issues.length > 0) {
    for (const issue of issues) console.error(`invalid label: ${issue}`);
    process.exit(1);
  }
  mkdirSync(dirname(OUTPUT_PATH), { recursive: true });
  writeFileSync(OUTPUT_PATH, LABEL, "utf8");
  // Round-trip: read the file back and confirm it is exactly the label,
  // so a partial or mangled write can never pass silently.
  const written = readFileSync(OUTPUT_PATH, "utf8");
  if (written !== LABEL) {
    console.error("round-trip check failed: file differs from the label");
    process.exit(1);
  }
  console.log(`wrote ${charCount(LABEL)} characters to ${OUTPUT_PATH}`);
}

main();
