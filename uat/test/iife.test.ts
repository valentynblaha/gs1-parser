// Browser <script> consumer: the IIFE bundle is evaluated in a fresh VM context that
// has only the JavaScript built-ins (no `require`, `module`, `process`, `window`),
// the same way a classic script runs in a page. It must define the `GS1Parser` global.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import vm from "node:vm";
import { expect, it } from "vitest";
import { describeAcceptance, type GS1Api } from "./scenarios.ts";
import { INSTALLED_PACKAGE_DIR } from "./installed.ts";

const code = readFileSync(join(INSTALLED_PACKAGE_DIR, "dist", "index.iife.js"), "utf8");
const context = vm.createContext({});
vm.runInContext(code, context, { filename: "index.iife.js" });
const api = (context as { GS1Parser?: GS1Api }).GS1Parser;

it("defines the GS1Parser global and nothing else", () => {
  expect(api).toBeDefined();
  expect(Object.keys(context)).toEqual(["GS1Parser"]);
});

describeAcceptance("IIFE", api!);
