// What actually ends up in the published tarball.

import { lstatSync, readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import { INSTALLED_PACKAGE_DIR } from "./installed.ts";

function listFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((e) => e.isFile())
    .map((e) => relative(INSTALLED_PACKAGE_DIR, join(e.parentPath, e.name)).replaceAll("\\", "/"))
    .sort();
}

describe("published package", () => {
  it("is a real unpacked copy, not a link to the workspace sources", () => {
    expect(lstatSync(INSTALLED_PACKAGE_DIR).isSymbolicLink()).toBe(false);
  });

  it("contains exactly the expected files", () => {
    expect(listFiles(INSTALLED_PACKAGE_DIR)).toEqual([
      "CHANGELOG.md",
      "LICENSE",
      "README.md",
      "dist/index.cjs",
      "dist/index.d.cts",
      "dist/index.d.ts",
      "dist/index.iife.js",
      "dist/index.js",
      "package.json",
    ]);
  });

  it("points every manifest entry at a shipped file", () => {
    const pkg = JSON.parse(readFileSync(join(INSTALLED_PACKAGE_DIR, "package.json"), "utf8"));
    const files = new Set(listFiles(INSTALLED_PACKAGE_DIR));
    const entries = [pkg.main, pkg.types, pkg.exports["."].import, pkg.exports["."].require];
    for (const entry of entries) {
      expect(files.has(entry.replace(/^\.\//, "")), entry).toBe(true);
    }
  });
});
