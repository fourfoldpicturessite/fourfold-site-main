/**
 * Lets scripts import the site's own modules: resolves "@/..." to src/ and adds the .ts extension
 * Node needs. Used as `node --import ./scripts/alias.mjs ...`.
 */
import { register } from "node:module";

register(
  `data:text/javascript,${encodeURIComponent(`
import { existsSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
const SRC = ${JSON.stringify(new URL("../src/", import.meta.url).href)};
export async function resolve(specifier, context, next) {
  let target = specifier.startsWith("@/") ? SRC + specifier.slice(2) : specifier;
  if (target.startsWith("file:") || ((target.startsWith(".") ) && context.parentURL?.startsWith("file:"))) {
    const url = new URL(target, context.parentURL);
    const path = fileURLToPath(url);
    if (!existsSync(path) && existsSync(path + ".ts")) target = pathToFileURL(path + ".ts").href;
    else target = url.href;
  }
  return next(target, context);
}
`)}`,
  import.meta.url,
);
