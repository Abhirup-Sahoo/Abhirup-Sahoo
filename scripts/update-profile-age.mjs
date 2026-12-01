const birthDate = process.env.BIRTH_DATE;
const repository = process.env.GITHUB_REPOSITORY;
const token = process.env.GITHUB_TOKEN;

if (!/^\d{4}-\d{2}-\d{2}$/.test(birthDate ?? "")) {
  throw new Error("BIRTH_DATE must be a private YYYY-MM-DD GitHub Actions secret.");
}
if (!repository || !token) {
  throw new Error("This script must run in GitHub Actions with GITHUB_TOKEN enabled.");
}

const [birthYear, birthMonth, birthDay] = birthDate.split("-").map(Number);
const today = new Date();
let age = today.getUTCFullYear() - birthYear;
const birthdayReached =
  today.getUTCMonth() + 1 > birthMonth ||
  (today.getUTCMonth() + 1 === birthMonth && today.getUTCDate() >= birthDay);

if (!birthdayReached) age -= 1;

const endpoint = `https://api.github.com/repos/${repository}/contents/README.md`;
const headers = {
  Accept: "application/vnd.github+json",
  Authorization: `Bearer ${token}`,
  "X-GitHub-Api-Version": "2022-11-28",
};
const response = await fetch(`${endpoint}?ref=main`, { headers });
if (!response.ok) throw new Error(`Could not read README.md: ${response.status}`);

const { content, sha } = await response.json();
const readme = Buffer.from(content.replace(/\n/g, ""), "base64").toString("utf8");
const updatedReadme = readme.replace(
  /<!-- AGE:START -->.*?<!-- AGE:END -->/,
  `<!-- AGE:START -->${age}<!-- AGE:END -->`,
);

if (updatedReadme === readme) {
  console.log("Profile age is already current.");
  process.exit(0);
}

const update = await fetch(endpoint, {
  method: "PUT",
  headers,
  body: JSON.stringify({
    message: "chore: update profile age",
    content: Buffer.from(updatedReadme).toString("base64"),
    sha,
  }),
});

if (!update.ok) throw new Error(`Could not update README.md: ${update.status}`);
console.log(`Updated profile age to ${age}.`);
