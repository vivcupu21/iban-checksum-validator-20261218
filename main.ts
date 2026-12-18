import { readdirSync, readFileSync, writeFileSync } from "node:fs";

// Bulk IBAN mod-97 validator: one pass over the raw bytes.
// Spaces are skipped, a-z is upper-cased on the fly, and the rearranged
// number (chars 4..end, then chars 0..3) is reduced mod 97 as it grows.

const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

let data: Buffer;
let outPath: string | null = null;
try {
  const name = readdirSync(inDir).find((n) => n.endsWith(".in"));
  if (!name) throw new Error("no input file");
  data = readFileSync(inDir + "/" + name);
  outPath = outDir + "/" + name.slice(0, -3) + ".out";
} catch {
  data = readFileSync(0);
}

// Prebuilt answer lines for every country-code pair, plus the XX pair.
const ANSWERS: string[][] = [];
for (let a = 0; a < 26; a++) {
  const row: string[] = [];
  for (let b = 0; b < 26; b++) {
    const cc = String.fromCharCode(65 + a, 65 + b);
    row.push(cc + " INVALID\n", cc + " VALID\n");
  }
  ANSWERS.push(row);
}
const XX_INVALID = "XX INVALID\n";

const out: string[] = [];
const n = data.length;
let i = 0;

while (i < n) {
  // Per-line state.
  let pos = 0; // index within the cleaned (space-free) line
  let cc0 = 0; // first cleaned byte, upper-cased
  let cc1 = 0; // second cleaned byte, upper-cased
  let f0 = 0; // value of char 0 (letter -> 10..35)
  let f1 = 0; // value of char 1
  let f2 = 0; // digit of char 2
  let f3 = 0; // digit of char 3
  let rem = 0; // running remainder over chars 4..end
  let ok = true;

  while (i < n) {
    let b = data[i++];
    if (b === 10) break; // LF ends the line
    if (b === 32) continue; // strip spaces
    if (b >= 97 && b <= 122) b -= 32; // upper-case a-z

    if (pos === 0) {
      cc0 = b;
      if (b >= 65 && b <= 90) f0 = b - 55;
      else ok = false;
    } else if (pos === 1) {
      cc1 = b;
      if (b >= 65 && b <= 90) f1 = b - 55;
      else ok = false;
    } else if (pos === 2) {
      if (b >= 48 && b <= 57) f2 = b - 48;
      else ok = false;
    } else if (pos === 3) {
      if (b >= 48 && b <= 57) f3 = b - 48;
      else ok = false;
    } else if (b >= 48 && b <= 57) {
      rem = rem * 10 + (b - 48);
      if (rem >= 1000000000000) rem %= 97;
    } else if (b >= 65 && b <= 90) {
      rem = rem * 100 + (b - 55);
      if (rem >= 1000000000000) rem %= 97;
    } else {
      ok = false;
    }
    pos++;
    if (!ok || pos > 34) {
      // Verdict and country code are already settled; skip to the LF.
      const lf = data.indexOf(10, i);
      i = lf === -1 ? n : lf + 1;
      break;
    }
  }

  let valid = false;
  if (ok && pos >= 15 && pos <= 34) {
    rem = (rem * 100 + f0) % 97;
    rem = (rem * 100 + f1) % 97;
    rem = (rem * 10 + f2) % 97;
    rem = (rem * 10 + f3) % 97;
    valid = rem === 1;
  }
  if (cc0 >= 65 && cc0 <= 90 && cc1 >= 65 && cc1 <= 90) {
    out.push(ANSWERS[cc0 - 65][(cc1 - 65) * 2 + (valid ? 1 : 0)]);
  } else {
    out.push(XX_INVALID);
  }
}

const text = out.join("");
if (outPath) writeFileSync(outPath, text);
else process.stdout.write(text);
