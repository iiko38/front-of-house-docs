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

function removeGeneratedMarkdown(dirPath) {
  if (!fs.existsSync(dirPath)) return;
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      removeGeneratedMarkdown(fullPath);
      continue;
    }
    if (entry.isFile() && entry.name.toLowerCase().endsWith(".md")) {
      fs.rmSync(fullPath, { force: true });
    }
  }
}

function listMarkdownFiles(dirPath, rootDir = dirPath) {
  if (!fs.existsSync(dirPath)) return [];
  const collected = [];
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      collected.push(...listMarkdownFiles(fullPath, rootDir));
      continue;
    }
    if (entry.isFile() && entry.name.toLowerCase().endsWith(".md")) {
      collected.push(path.relative(rootDir, fullPath));
    }
  }
  return collected;
}

function fallbackTitleFromPath(relativePath) {
  const baseName = path.basename(relativePath, path.extname(relativePath));
  return baseName
    .split(/[-_]+/g)
    .filter(Boolean)
    .map((part) => part.slice(0, 1).toUpperCase() + part.slice(1))
    .join(" ");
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

const guidesSourceRoot = path.join(sourceRoot, "guides");
const referenceSourceRoot = path.join(sourceRoot, "reference");
const guidesTargetRoot = path.join(docsRoot, "guides");
const referenceTargetRoot = path.join(docsRoot, "reference");

removeGeneratedMarkdown(guidesTargetRoot);
removeGeneratedMarkdown(referenceTargetRoot);

const guides = listMarkdownFiles(guidesSourceRoot).sort((a, b) => a.localeCompare(b));
const references = listMarkdownFiles(referenceSourceRoot).sort((a, b) => a.localeCompare(b));

for (const relativeFile of guides) {
  const sourceRelative = path.join("guides", relativeFile);
  const targetRelative = path.join("guides", relativeFile);
  convertMarkdownSource(sourceRelative, targetRelative, fallbackTitleFromPath(relativeFile));
}

for (const relativeFile of references) {
  const sourceRelative = path.join("reference", relativeFile);
  const targetRelative = path.join("reference", relativeFile);
  convertMarkdownSource(sourceRelative, targetRelative, fallbackTitleFromPath(relativeFile));
}

writeText(path.join(publicRoot, "llms.txt"), readText(path.join(sourceRoot, "llms.txt")));
writeText(path.join(publicRoot, "openapi", "partner-openapi.yaml"), readText(path.join(sourceRoot, "openapi", "partner-openapi.yaml")));

console.log(JSON.stringify({
  status: "passed",
  synced_files: guides.length + references.length + 2,
  guides_count: guides.length,
  references_count: references.length,
  source_root: "docs-source"
}, null, 2));
