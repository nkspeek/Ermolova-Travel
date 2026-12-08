import { cpSync, existsSync, mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";

const root = process.cwd();
const staging = mkdtempSync(join(tmpdir(), "ermolova-pages-"));
for (const entry of ["app", "components", "lib", "public", "next.config.ts", "postcss.config.mjs", "tsconfig.json", "package.json", "package-lock.json"]) {
  cpSync(join(root, entry), join(staging, entry), {
    recursive: true,
    filter: (file) => file !== join(root, "app", "api"),
  });
}
const npm = process.platform === "win32" ? "npm.cmd" : "npm";
const installed = spawnSync(npm, ["ci", "--no-audit", "--no-fund"], {
  cwd: staging, stdio: "inherit", shell: process.platform === "win32",
});
if (installed.status !== 0) process.exit(installed.status ?? 1);
const result = spawnSync(process.execPath, [join(staging, "node_modules/next/dist/bin/next"), "build"], {
  cwd: staging, stdio: "inherit",
  env: { ...process.env, PAGES_BUILD: "1", NEXT_PUBLIC_PAGES_BUILD: "1", NEXT_PUBLIC_BASE_PATH: process.env.NEXT_PUBLIC_BASE_PATH ?? "/Ermolova-Travel" },
});
if (result.status !== 0) process.exit(result.status ?? 1);
const output = resolve(process.argv[2] ?? "out");
if (existsSync(output)) throw new Error("Choose an empty output path.");
mkdirSync(output, { recursive: true });
cpSync(join(staging, "out"), output, { recursive: true });
writeFileSync(join(output, ".nojekyll"), "");




