// CommonJS consumer: Node's native `require` resolves through the "require" export condition.

import { createRequire } from "node:module";
import { expect, it } from "vitest";
import { describeAcceptance, type GS1Api } from "./scenarios.ts";
import { INSTALLED_PACKAGE_DIR } from "./installed.ts";

const require = createRequire(import.meta.url);

it("resolves to the installed tarball's CJS bundle", () => {
  const resolved = require.resolve("@valentynb/gs1-parser");
  expect(resolved.startsWith(INSTALLED_PACKAGE_DIR)).toBe(true);
  expect(resolved.endsWith("index.cjs")).toBe(true);
});

describeAcceptance("CJS", require("@valentynb/gs1-parser") as GS1Api);
