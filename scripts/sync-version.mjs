#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

const version = process.argv[2];
const semverPattern = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;

if (!version || !semverPattern.test(version)) {
  console.error("Usage: node scripts/sync-version.mjs <semver>");
  console.error("Example: node scripts/sync-version.mjs 1.2.3");
  process.exit(1);
}

function updateJson(filePath, mutator) {
  const absolute = path.join(root, filePath);
  const data = JSON.parse(fs.readFileSync(absolute, "utf8"));
  mutator(data);
  fs.writeFileSync(absolute, `${JSON.stringify(data, null, 2)}\n`);
}

updateJson("package.json", (pkg) => {
  pkg.version = version;
});

updateJson("src-tauri/tauri.conf.json", (config) => {
  config.version = version;
});

const cargoPath = path.join(root, "src-tauri/Cargo.toml");
const cargo = fs.readFileSync(cargoPath, "utf8");
const updatedCargo = cargo.replace(
  /^version\s*=\s*"[^"]+"/m,
  `version = "${version}"`,
);

if (updatedCargo === cargo) {
  console.error("Could not update version in src-tauri/Cargo.toml");
  process.exit(1);
}

fs.writeFileSync(cargoPath, updatedCargo);
console.log(`Synced version to ${version}`);
