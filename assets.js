import { readdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
export const root = fileURLToPath(new URL(".", import.meta.url));
export const production = join(root, "dist");
export const pictures = ["globe.png", "landscapes.png", "earth.jpg"];
export const webp = (name) => name.replace(/\.(png|jpg)$/, ".webp");
export async function files(built = false) {
  const list = [
    "index.html",
    "style.css",
    "fonts.css",
    "credits.html",
    "numbers-credits.html",
    "pennants/LICENSE.txt",
    "Instrument-Serif-OFL.txt",
    "Inter-OFL.txt",
    "JetBrains-Mono-OFL.txt",
    "app.js",
    "flags.js",
    "atlas.js",
    "words.js",
    "word-deck.js",
    "word-globe.js",
    "effects.js",
    "finale.js",
    "numbers.js",
    "number-data.js",
    "countries.js",
    "facts.js",
  ];
  const fonts = await readFile(join(root, "fonts.css"), "utf8");
  list.push(
    ...new Set(
      [...fonts.matchAll(/url\(['"]?([\w-]+\.woff2)/g)].map((m) => m[1]),
    ),
  );
  for (const name of await readdir(join(root, "pennants")))
    if (/^[A-Z]{3}\.svg$/.test(name)) list.push("pennants/" + name);
  const deck = await readFile(join(root, "word-deck.js"), "utf8");
  const languages = JSON.parse(
    deck.slice(deck.indexOf("["), deck.lastIndexOf("]") + 1),
  );
  for (const { phrases } of languages)
    for (const [, , id] of phrases) {
      if (!/^\d+$/.test(id)) throw Error("Invalid recording ID");
      list.push("speech/t-" + id + ".mp3");
    }
  return [
    ...new Set([
      ...list,
      ...pictures.map((name) => (built ? webp(name) : name)),
    ]),
  ];
}
