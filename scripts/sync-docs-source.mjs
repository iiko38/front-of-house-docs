import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");
const sourceRoot = path.join(repoRoot, "docs-source");
const docsRoot = path.join(repoRoot, "src", "content", "docs");
const publicRoot = path.join(repoRoot, "public");

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function readText(filePath) {
  return fs.readFileSync(filePath, "utf8");
}

function writeText(filePath, value) {
  ensureDir(path.dirname(filePath));
  fs.writeFileSync(filePath, value, "utf8");
}

function escapeYaml(value) {
  return String(value).replaceAll('"', '\\"');
}

function extractTitleAndDescription(markdown, fallbackTitle) {
  const normalized = String(markdown).replace(/\r\n/g, "\n");
  const headingMatch = normalized.match(/^#\s+(.+)$/m);
  const title = headingMatch ? headingMatch[1].trim() : fallbackTitle;
  const bodyWithoutHeading = headingMatch
    ? normalized.slice(headingMatch.index + headingMatch[0].length).replace(/^\n+/, "")
    : normalized;
  const paragraphMatch = bodyWithoutHeading.match(/^(?![-#`>\|\*\d])(.*\S.*)$/m);
  const description = paragraphMatch ? paragraphMatch[1].trim() : `${title} for Front Of House developers.`;
  return { title, description, body: bodyWithoutHeading.trimStart() };
}

function convertMarkdownSource(sourceRelative, targetRelative, fallbackTitle) {
  const sourcePath = path.join(sourceRoot, sourceRelative);
  const targetPath = path.join(docsRoot, targetRelative);
  const raw = readText(sourcePath);
  const { title, description, body } = extractTitleAndDescription(raw, fallbackTitle);
  const output = `---\ntitle: \"${escapeYaml(title)}\"\ndescription: \"${escapeYaml(description)}\"\n---\n\n${body}`;
  writeText(targetPath, output);
}

if (!fs.existsSync(sourceRoot)) {
  throw new Error(`Missing docs-source directory: ${sourceRoot}`);
}

for (const filePath of [
  path.join(docsRoot, "guides", "partner-quickstart.md"),
  path.join(docsRoot, "guides", "agent-testing.md"),
  path.join(docsRoot, "reference", "partner-api-versioning.md"),
  path.join(docsRoot, "reference", "partner-api-changelog.md")
]) {
  if (fs.existsSync(filePath)) fs.rmSync(filePath, { force: true });
}

convertMarkdownSource(path.join("guides", "partner-quickstart.md"), path.join("guides", "partner-quickstart.md"), "Partner Quickstart");
convertMarkdownSource(path.join("guides", "agent-testing.md"), path.join("guides", "agent-testing.md"), "External Agent Testing Guide");
convertMarkdownSource(path.join("reference", "partner-api-versioning.md"), path.join("reference", "partner-api-versioning.md"), "Partner API Versioning Policy");
convertMarkdownSource(path.join("reference", "partner-api-changelog.md"), path.join("reference", "partner-api-changelog.md"), "Partner API Changelog");

writeText(path.join(publicRoot, "llms.txt"), readText(path.join(sourceRoot, "llms.txt")));
writeText(path.join(publicRoot, "openapi", "partner-openapi.yaml"), readText(path.join(sourceRoot, "openapi", "partner-openapi.yaml")));

console.log(JSON.stringify({
  status: "passed",
  synced_files: 6,
  source_root: "docs-source"
}, null, 2));
