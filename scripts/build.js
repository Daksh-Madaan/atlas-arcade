import {
  copyFile,
  mkdir,
  readFile,
  writeFile,
  stat,
  readdir,
} from "node:fs/promises";
import { join, dirname } from "node:path";
import sharp from "sharp";
import { root, production, files, pictures, webp } from "./assets.js";
const output = new Set(await files(true));
await mkdir(production, { recursive: true });
for (const item of await readdir(production, {
  recursive: true,
  withFileTypes: true,
})) {
  const path = join(item.parentPath, item.name);
  if (
    item.isSymbolicLink() ||
    (!item.isDirectory() &&
      !output.has(path.slice(production.length + 1).replaceAll("\\", "/")))
  )
    throw Error("Unexpected file in dist, check before publishing: " + path);
}
let bytes = 0;
for (const name of await files()) {
  const source = join(root, name),
    dest = join(production, webp(name));
  await mkdir(dirname(dest), { recursive: true });
  if (pictures.includes(name)) {
    const image = sharp(source);
    if (name === "assets/images/globe.png")
      image.resize({ width: 1280, withoutEnlargement: true });
    await image.webp({ quality: 86 }).toFile(dest);
  } else if (name === "src/arcade.js") {
    let app = await readFile(source, "utf8");
    for (const picture of pictures)
      app = app.replaceAll(picture, webp(picture));
    await writeFile(dest, app);
  } else await copyFile(source, dest);
  bytes += (await stat(dest)).size;
}
console.log(
  "Built " +
    output.size +
    " files in dist (" +
    (bytes / 1e6).toFixed(2) +
    " MB).",
);
