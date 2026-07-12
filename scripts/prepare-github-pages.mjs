import { copyFile, writeFile } from "node:fs/promises";

await writeFile("dist/.nojekyll", "");
await copyFile("dist/index.html", "dist/404.html");
