import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

/** Where scripts/install-package.mjs unpacks the tarball. */
export const INSTALLED_PACKAGE_DIR = join(
  dirname(fileURLToPath(import.meta.url)),
  "..",
  "node_modules",
  "@valentynb",
  "gs1-parser",
);
