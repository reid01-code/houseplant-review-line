// houseplant-review-line
// Exactly one line: a houseplant's annual performance review of its
// owner, in corporate review-speak, touching watering, light, a
// yellowing leaf, and long absences. Validates, writes entry.txt to
// MAKEFUN_OUTPUT_DIR, reads it back, and prints the line to stdout.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE: string =
  "Exceeds expectations at apologizing to a fern; watering remains aspirational, light placement accidental, and my yellowing leaf has been promoted to a warning.";

const MAX_LENGTH = 220;
const MIN_LENGTH = 60;

function fail(reason: string): never {
  throw new Error(`houseplant-review-line validation failed: ${reason}`);
}

function countOccurrences(haystack: string, needle: string): number {
  let count = 0;
  let index = haystack.indexOf(needle);
  while (index !== -1) {
    count += 1;
    index = haystack.indexOf(needle, index + needle.length);
  }
  return count;
}

function validate(line: string): void {
  if (line.length > MAX_LENGTH) fail(`too long: ${line.length} > ${MAX_LENGTH}`);
  if (line.length < MIN_LENGTH) fail(`too short: ${line.length}`);
  if (line.includes("\n") || line.includes("\r")) fail("contains a newline");
  if (line !== line.trim()) fail("has leading or trailing whitespace");
  if (line.includes("  ")) fail("contains a double space");
  for (const ch of line) {
    const code = ch.codePointAt(0) ?? 0;
    if (code < 0x20 || code > 0x7e) fail(`non-ASCII character: ${JSON.stringify(ch)}`);
  }
  if (!/[.!?]$/.test(line)) fail("must end with . ! or ?");
  const terminalMarks = (line.match(/[.!?]/g) ?? []).length;
  if (terminalMarks !== 1) fail(`expected 1 terminal mark, found ${terminalMarks}`);
  if (line.startsWith('"') || line.startsWith("'")) fail("starts with a quote");
  if (line.endsWith('"') || line.endsWith("'")) fail("ends with a quote");

  const lower = line.toLowerCase();
  // Corporate review-speak opener and topic coverage.
  for (const word of ["exceeds expectations", "watering", "light", "yellowing", "leaf"]) {
    if (!lower.includes(word)) fail(`missing topic word: ${word}`);
  }
  // The plant speaks: first-person possessive for its own leaf.
  if (!lower.includes("my yellowing leaf")) fail("plant's own voice missing");

  // Beat order: praise first, then watering, light, yellowing-leaf warning.
  const praiseAt = lower.indexOf("exceeds expectations");
  const waterAt = lower.indexOf("watering");
  const lightAt = lower.indexOf("light");
  const yellowAt = lower.indexOf("yellowing");
  const punchAt = lower.indexOf("promoted to a warning");
  if ([praiseAt, waterAt, lightAt, yellowAt, punchAt].includes(-1)) {
    fail("a review beat is missing");
  }
  if (!(praiseAt < waterAt && waterAt < lightAt && lightAt < yellowAt && yellowAt < punchAt)) {
    fail("review beats are out of order");
  }
  if (punchAt < line.length / 2) fail("punchline lands too early");
  // Long absences surface as the apology ritual; corporate euphemisms
  // ("aspirational", "accidental", "promoted") must carry the criticism.
  if (!lower.includes("apologizing")) fail("absence/apology beat missing");
  for (const word of ["aspirational", "accidental", "promoted"]) {
    if (!lower.includes(word)) fail(`missing corporate euphemism: ${word}`);
  }
  if (countOccurrences(line, ",") !== 2) fail("expected 2 commas pacing the findings");
  if (countOccurrences(line, ";") !== 1) fail("expected exactly one semicolon hinge");
  if (line.includes("...")) fail("ellipsis trails off instead of landing");
  if (line.endsWith("!")) fail("exclamation mark breaks corporate deadpan");
  const wordTotal = line.split(" ").length;
  if (wordTotal < 15 || wordTotal > 35) fail(`word count ${wordTotal} out of range`);
  const words = lower.replace(/[^a-z ]/g, "").split(" ");
  for (let i = 1; i < words.length; i += 1) {
    if (words[i] !== "" && words[i] === words[i - 1]) fail(`repeated word: ${words[i]}`);
  }
}

function main(): void {
  validate(LINE);
  const outDir = process.env.MAKEFUN_OUTPUT_DIR;
  if (!outDir) fail("MAKEFUN_OUTPUT_DIR is not set");
  mkdirSync(outDir, { recursive: true });
  const entryPath = join(outDir, "entry.txt");
  writeFileSync(entryPath, LINE + "\n", "utf8");
  const readBack = readFileSync(entryPath, "utf8");
  if (readBack !== LINE + "\n") fail("entry.txt read-back mismatch");
  validate(readBack.trimEnd());
  process.stdout.write(LINE + "\n");
}

main();
