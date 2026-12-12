import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

// Physics constants such as 1.602176634e-19 must not be mistaken for phone numbers.
const OLD = String.raw`(?:\+?\d[\s().-]*){10,}`;
const FIXED = String.raw`(?:\+?\d[\s()-]*){10,}`;
for (const file of ["workers/atlas-ai.mjs", "atlas-ai-v31.js", "atlas-knowledge-v34.js"]) {
 const source = readFileSync(new URL("../" + file, import.meta.url), "utf8");
 assert.ok(!source.includes(OLD), file + " still treats decimal numbers as phone numbers");
 assert.ok(source.includes(FIXED), file + " is missing the corrected private-data pattern");
}

const privateData = /[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?:\+?\d[\s()-]*){10,}|(?:password|parol|şifrə|mot de passe|пароль)\s*[:=]/iu;
for (const ok of ["e = 1.602176634e-19 C", "R = 8.314462618 J/(mol K)", "6.62607015e-34 J s", "c = 299792458 m/s"]) {
 assert.equal(privateData.test(ok), false, ok);
}
for (const blocked of ["email@example.com", "+994 50 123 45 67", "050 123 45 67", "password: abc"]) {
 assert.equal(privateData.test(blocked), true, blocked);
}
console.log("private-data pattern ok");
