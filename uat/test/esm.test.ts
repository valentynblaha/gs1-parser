// ESM consumer: `import` resolves through the package's "import" export condition.

import { fileURLToPath } from "node:url";
import { expect, it } from "vitest";
import * as api from "@valentynb/gs1-parser";
import { describeAcceptance } from "./scenarios.ts";
import { INSTALLED_PACKAGE_DIR } from "./installed.ts";

it("resolves to the installed tarball's ESM bundle", () => {
  const resolved = fileURLToPath(import.meta.resolve("@valentynb/gs1-parser"));
  expect(resolved.startsWith(INSTALLED_PACKAGE_DIR)).toBe(true);
  expect(resolved.endsWith("index.js")).toBe(true);
});

describeAcceptance("ESM", api);
