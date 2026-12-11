import { readSheet } from "read-excel-file/node";
import { writeFile } from "node:fs/promises";
import path from "node:path";

const DEFAULT_SOURCE = "../rapidflare-take-home/output/nvidia_marketplace_catalog.xlsx";
const OUTPUT = "lib/catalog.js";
const STATS_OUTPUT = "src/data/catalogStats.json";

const sourcePath = path.resolve(process.argv[2] ?? DEFAULT_SOURCE);

async function sheetRows(sheetName) {
  const [header, ...rows] = await readSheet(sourcePath, sheetName);
  return rows
    .filter((row) => row.some((cell) => cell !== null && cell !== ""))
    .map((row) => Object.fromEntries(header.map((name, index) => [name, row[index] ?? ""])));
}

const text = (value) => (value === null || value === undefined ? "" : String(value));

const catalog = await sheetRows("Catalog");
const specs = await sheetRows("Specs");
const issues = await sheetRows("Data Issues");

const lines = [];
for (const product of catalog) {
  const name = text(product["Product"]);
  lines.push(
    `## ${name}`,
    `type: ${text(product["Product type"])} | family: ${text(product["Module family"])} | file: ${text(product["Source datasheet"])}`,
  );
  const builtOn = text(product["Built on module"]);
  if (builtOn) lines.push(`built on module: ${builtOn}`);
  lines.push(`summary (marketing text, table values win): ${text(product["Datasheet summary"])}`);

  const bySpecType = new Map();
  for (const spec of specs.filter((row) => text(row["Product"]) === name)) {
    const group = text(spec["Spec type"]) || "Other";
    if (!bySpecType.has(group)) bySpecType.set(group, []);
    bySpecType.get(group).push(`${text(spec["Attribute"])}=${text(spec["Value as written"])} [p${text(spec["Page"])}]`);
  }
  for (const [group, values] of bySpecType) lines.push(`${group}: ${values.join("; ")}`);
  lines.push("");
}

lines.push("# KNOWN DATA ISSUES");
for (const issue of issues) {
  lines.push(`- [${text(issue["Severity"])}] ${text(issue["Product"])}: ${text(issue["Detail"])} (${text(issue["Source"])})`);
}

const context = lines.join("\n");
const stats = { products: catalog.length, specs: specs.length, issues: issues.length };
const output = `export const CATALOG_STATS = ${JSON.stringify(stats)};\n\nexport const CATALOG_CONTEXT = ${JSON.stringify(context)};\n`;
await writeFile(OUTPUT, output, "utf8");
await writeFile(STATS_OUTPUT, `${JSON.stringify(stats, null, 2)}\n`, "utf8");

console.log(`Read ${sourcePath}`);
console.log(`Wrote ${OUTPUT}: ${stats.products} products, ${stats.specs} specs, ${stats.issues} issues, ${context.length} characters (~${Math.round(context.length / 4)} tokens)`);
