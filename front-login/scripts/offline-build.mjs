import { readFile, writeFile, readdir } from "node:fs/promises";
import { createHash } from "node:crypto";
const assets = (await readdir(new URL("../dist/assets/", import.meta.url))).map(
  (n) => "/assets/" + n,
);
const html = await readFile(
  new URL("../dist/index.html", import.meta.url),
  "utf8",
);
const id = createHash("sha256")
  .update(html + assets.join(","))
  .digest("hex")
  .slice(0, 16);
const sw = await readFile(new URL("../public/sw.js", import.meta.url), "utf8");
await writeFile(
  new URL("../dist/sw.js", import.meta.url),
  sw
    .replace("__BUILD_ID__", id)
    .replace("__PRECACHE__", JSON.stringify(["/index.html", ...assets])),
);
