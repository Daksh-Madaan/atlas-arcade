import { readdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
export const root = fileURLToPath(new URL("..", import.meta.url));
export const production = join(root, "dist");
export const pictures = [
  "assets/images/globe.png",
  "assets/images/landscapes.png",
  "assets/images/earth.jpg",
];
export const webp = (name) => name.replace(/\.(png|jpg)$/, ".webp");
export async function files(built = false) {
  const list = [
    "index.html",
    "src/style.css",
    "assets/fonts/fonts.css",
    "docs/credits.html",
    "docs/numbers-credits.html",
    "assets/pennants/LICENSE.txt",
    "assets/fonts/Instrument-Serif-OFL.txt",
    "assets/fonts/Inter-OFL.txt",
    "assets/fonts/JetBrains-Mono-OFL.txt",
    "src/arcade.js",
    "src/flags.js",
    "data/atlas.js",
    "src/words.js",
    "data/word-deck.js",
    "src/word-globe.js",
    "src/effects.js",
    "src/finale.js",
    "src/numbers.js",
    "data/number-data.js",
    "data/countries.js",
    "data/facts.js",
  ];
  const fonts = await readFile(join(root, "assets/fonts/fonts.css"), "utf8");
  list.push(
    ...new Set(
      [...fonts.matchAll(/url\(['"]?([\w-]+\.woff2)/g)].map(
        (m) => "assets/fonts/" + m[1],
      ),
    ),
  );
  for (const name of await readdir(join(root, "assets/pennants")))
    if (/^[A-Z]{3}\.svg$/.test(name)) list.push("assets/pennants/" + name);
  const deck = await readFile(join(root, "data/word-deck.js"), "utf8");
  const languages = JSON.parse(
    deck.slice(deck.indexOf("["), deck.lastIndexOf("]") + 1),
  );
  for (const { phrases } of languages)
    for (const [, , id] of phrases) {
      if (!/^\d+$/.test(id)) throw Error("Invalid recording ID");
      list.push("assets/speech/t-" + id + ".mp3");
    }
  return [
    ...new Set([
      ...list,
      ...pictures.map((name) => (built ? webp(name) : name)),
    ]),
  ];
}
