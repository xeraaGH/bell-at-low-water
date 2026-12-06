// main.ts — hands The Bell at Low Water in: copies game/ and screenshots/
// from this repository to the output directory and writes dossier.json
// with buildDossier from the kit's vendor library, unchanged.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.
import { copyFileSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

// The gate's caps, as the competition states them.
const DOSSIER_CAPS = {
  text_max_bytes: 163_840,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

function copyTreeSorted(fromDir: string, toDir: string): number {
  let copied = 0;
  mkdirSync(toDir, { recursive: true });
  const entries = readdirSync(fromDir).sort();
  for (const name of entries) {
    const from = join(fromDir, name);
    const to = join(toDir, name);
    if (statSync(from).isDirectory()) {
      copied += copyTreeSorted(from, to);
    } else {
      copyFileSync(from, to);
      copied += 1;
    }
  }
  return copied;
}

function handInGame(): void {
  const gameDir = join(repoRoot, "game");
  const shotsDir = join(repoRoot, "screenshots");
  if (!existsSync(join(gameDir, "index.html"))) {
    throw new Error("game/index.html is missing: there is no game to hand in");
  }
  const shotNames = readdirSync(shotsDir)
    .filter((name) => /\.(png|jpe?g)$/i.test(name));
  if (shotNames.length < 3 || shotNames.length > 4) {
    throw new Error(
      `screenshots/ holds ${shotNames.length} images: the game hands in 3 or 4`);
  }
  mkdirSync(outputDir, { recursive: true });
  const gameFiles = copyTreeSorted(gameDir, join(outputDir, "game"));
  const shotFiles = copyTreeSorted(shotsDir, join(outputDir, "screenshots"));
  const dossier = buildDossier(outputDir, DOSSIER_CAPS);
  writeFileSync(join(outputDir, "dossier.json"), dossier);
  console.log(
    `The Bell at Low Water: copied ${gameFiles} game files and ` +
    `${shotFiles} screenshots, wrote dossier.json (${dossier.length} bytes)`);
}

handInGame();
