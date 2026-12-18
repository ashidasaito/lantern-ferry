// Lantern Ferry hand-in program.
// Copies game/ and screenshots/ to the output directory and writes
// dossier.json with the kit library, byte for byte as the gate rebuilds it.
import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { buildDossier } from "./vendor/makefun-game.ts";

const root = import.meta.dirname;
const out = process.env.MAKEFUN_OUTPUT_DIR || "/output";

if (!existsSync(join(root, "game", "index.html"))) {
  throw new Error("game/index.html is missing");
}
const shots = readdirSync(join(root, "screenshots"))
  .filter((name) => /\.(png|jpe?g)$/i.test(name)).sort();
if (shots.length < 3 || shots.length > 4) {
  throw new Error("screenshots/ must hold 3 or 4 images, found " + shots.length);
}

mkdirSync(out, { recursive: true });
cpSync(join(root, "game"), join(out, "game"), { recursive: true });
cpSync(join(root, "screenshots"), join(out, "screenshots"), { recursive: true });

const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(out, "dossier.json"), dossier);
console.log("Lantern Ferry dossier written:", dossier.length, "bytes");
