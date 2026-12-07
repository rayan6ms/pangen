import { rmSync } from "node:fs";
import { execFileSync } from "node:child_process";

rmSync("dist", { recursive: true, force: true });

execFileSync(
  "bun",
  [
    "build",
    "src/index.ts",
    "--outdir",
    "dist",
    "--format",
    "esm",
    "--target",
    "browser",
    "--minify",
  ],
  { stdio: "inherit" },
);

execFileSync(
  "bun",
  [
    "build",
    "src/index.ts",
    "--outfile",
    "dist/index.cjs",
    "--format",
    "cjs",
    "--target",
    "node",
    "--minify",
  ],
  { stdio: "inherit" },
);

execFileSync("bunx", ["tsc", "--emitDeclarationOnly"], { stdio: "inherit" });
