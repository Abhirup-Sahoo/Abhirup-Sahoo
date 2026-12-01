import { readFile, writeFile } from "node:fs/promises";

const birthDate = process.env.BIRTH_DATE;
if (!/^\d{4}-\d{2}-\d{2}$/.test(birthDate ?? "")) {
  throw new Error("BIRTH_DATE must be a private YYYY-MM-DD GitHub Actions secret.");
}

const [birthYear, birthMonth, birthDay] = birthDate.split("-").map(Number);
const today = new Date();
let age = today.getUTCFullYear() - birthYear;
const birthdayReached =
  today.getUTCMonth() + 1 > birthMonth ||
  (today.getUTCMonth() + 1 === birthMonth && today.getUTCDate() >= birthDay);

if (!birthdayReached) age -= 1;

const readme = await readFile("README.md", "utf8");
const updatedReadme = readme.replace(
  /<!-- AGE:START -->.*?<!-- AGE:END -->/,
  `<!-- AGE:START -->${age}<!-- AGE:END -->`,
);

if (updatedReadme === readme) {
  throw new Error("Age markers were not found in README.md.");
}

await writeFile("README.md", updatedReadme);
