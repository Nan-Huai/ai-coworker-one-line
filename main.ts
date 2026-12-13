import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Final line: the AI coworker forges the whole floor's warmth on one
// birthday card — 40 handwritings, one signer. The AI trait (generating
// handwriting on demand) is the office ritual itself, and the punchline
// lands in the last word, "cares".
const entry =
  "My AI coworker signed the birthday card in 40 handwritings, so it looks like the whole floor cares.";

function validate(text: string): { chars: number; words: number } {
  const chars = [...text].length;
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  if (chars < 1 || chars > 120) {
    throw new Error(`entry must be 1-120 characters, got ${chars}`);
  }
  if (text.trim().length === 0) {
    throw new Error("entry must not be blank");
  }
  if (text !== text.trim()) {
    throw new Error("entry must not have leading or trailing whitespace");
  }
  if (/[\r\n]/.test(text)) {
    throw new Error("entry must be a single line");
  }
  if (/\s{2,}/.test(text)) {
    throw new Error("entry must not contain repeated whitespace");
  }
  if (!/[.!?]$/.test(text)) {
    throw new Error("entry must end with sentence punctuation");
  }
  const sentenceEnds = text.match(/[.!?](?=\s|$)/g) ?? [];
  if (sentenceEnds.length !== 1) {
    throw new Error(
      `entry must be exactly one sentence, got ${sentenceEnds.length}`,
    );
  }
  return { chars, words };
}

function assertEntryLine(text: string): void {
  // Hard gate for the contest rules: one line, 1-120 characters.
  // Runs after validate() so a bad edit to the final line fails loudly
  // here instead of shipping a disqualified entry.txt.
  const chars = [...text].length;
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  if (/[\r\n]/.test(text)) {
    throw new Error("assertEntryLine: entry must be a single line");
  }
  if (chars < 1 || chars > 120) {
    throw new Error(
      `assertEntryLine: entry must be 1-120 characters, got ${chars}`,
    );
  }
  if (words < 1) {
    throw new Error("assertEntryLine: entry must contain at least one word");
  }
  if (text !== text.trim()) {
    throw new Error(
      "assertEntryLine: entry must not have leading or trailing whitespace",
    );
  }
  console.log(`assertEntryLine ok: ${chars} characters, ${words} words`);
}

function resolveOutputDir(): string {
  const preferred = process.env.MAKEFUN_OUTPUT_DIR;
  if (preferred) {
    mkdirSync(preferred, { recursive: true });
    return preferred;
  }
  try {
    mkdirSync("/output", { recursive: true });
    return "/output";
  } catch {
    const fallback = join(process.cwd(), "out");
    mkdirSync(fallback, { recursive: true });
    return fallback;
  }
}

const { chars, words } = validate(entry);
assertEntryLine(entry);
const outDir = resolveOutputDir();
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, entry, "utf8");
console.log(entry);
console.log(
  `${chars} characters, ${words} words, ${Buffer.byteLength(entry, "utf8")} bytes -> ${outPath}`,
);
