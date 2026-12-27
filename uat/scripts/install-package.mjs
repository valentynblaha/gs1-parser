// Packs the built library exactly as `pnpm publish` would, then unpacks the
// tarball into uat/node_modules so the tests import the published artifact,
// never the workspace sources.
//
// The library has no runtime dependencies, so unpacking the tarball gives the same
// result as `npm install <tarball>`. The script fails if that ever changes.

import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const PACKAGE_NAME = "@valentynb/gs1-parser";
const REQUIRED_BUILD_FILES = ["index.js", "index.cjs", "index.d.ts", "index.d.cts", "index.iife.js"];

const uatRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const libRoot = resolve(uatRoot, "../gs1-parser");
const target = join(uatRoot, "node_modules", ...PACKAGE_NAME.split("/"));

const missing = REQUIRED_BUILD_FILES.filter(f => !existsSync(join(libRoot, "dist", f)));
if (missing.length > 0) {
  console.error(
    `Missing build output in gs1-parser/dist: ${missing.join(", ")}\n` +
      "Run `pnpm run build && pnpm run build:iife` first (or `pnpm run uat` from the repo root).",
  );
  process.exit(1);
}

/** Runs pnpm via the same binary that launched this script, when available. */
function pnpm(args, cwd) {
  const execPath = process.env.npm_execpath;
  if (execPath && /\.[cm]?js$/.test(execPath)) {
    execFileSync(process.execPath, [execPath, ...args], { cwd, stdio: "inherit" });
  } else if (execPath && /pnpm[^\\/]*$/i.test(execPath)) {
    execFileSync(execPath, args, { cwd, stdio: "inherit" });
  } else {
    execFileSync("pnpm", args, { cwd, stdio: "inherit", shell: process.platform === "win32" });
  }
}

const packDir = mkdtempSync(join(tmpdir(), "gs1-parser-uat-"));
try {
  pnpm(["pack", "--pack-destination", packDir], libRoot);

  const tarball = readdirSync(packDir).find(f => f.endsWith(".tgz"));
  if (!tarball) throw new Error(`pnpm pack produced no tarball in ${packDir}`);

  // Relative paths and cwd keep this working with both bsdtar (Windows) and GNU tar
  // (GNU tar reads "C:\..." as a remote host).
  execFileSync("tar", ["-xzf", tarball], { cwd: packDir, stdio: "inherit" });

  const manifest = JSON.parse(readFileSync(join(packDir, "package", "package.json"), "utf8"));
  for (const field of ["dependencies", "peerDependencies", "optionalDependencies"]) {
    if (manifest[field] && Object.keys(manifest[field]).length > 0) {
      throw new Error(
        `${PACKAGE_NAME} now declares ${field}; unpacking the tarball is no longer ` +
          "equivalent to installing it. Switch this script to a real package-manager install.",
      );
    }
  }

  rmSync(target, { recursive: true, force: true });
  cpSync(join(packDir, "package"), target, { recursive: true });
  console.log(`Installed ${PACKAGE_NAME}@${manifest.version} from ${tarball} into ${target}`);
} finally {
  rmSync(packDir, { recursive: true, force: true });
}
